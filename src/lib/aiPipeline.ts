import {
  CONTENT_NICHES,
  STUDIO_MODES,
  STYLE_PRESETS,
  type AspectRatio,
  type CameraMotion,
  type CfKeyEntry,
  type ContentNicheId,
  type MgData,
  type MgTemplate,
  type SceneItem,
  type SceneType,
  type StudioMode,
  type StylePresetId,
  type WhisperSegment,
} from '../types';
import { loadGeminiKey, runCfWithRotation } from './keyManager';

function base64ToUint8Array(base64: string): Uint8Array {
  const clean = base64.replace(/^data:[^;]+;base64,/, '');
  const binary = atob(clean);
  const bytes = new Uint8Array(binary.length);
  for (let i = 0; i < binary.length; i++) {
    bytes[i] = binary.charCodeAt(i);
  }
  return bytes;
}

async function blobToBase64(blob: Blob): Promise<string> {
  const buffer = await blob.arrayBuffer();
  const bytes = new Uint8Array(buffer);
  const chunkSize = 0x8000;
  let binary = '';
  for (let i = 0; i < bytes.length; i += chunkSize) {
    binary += String.fromCharCode(...bytes.subarray(i, i + chunkSize));
  }
  return btoa(binary);
}

/**
 * Converts raw 16-bit signed little-endian PCM bytes to a standard RIFF WAV Blob.
 */
function pcm16ToWavBlob(pcmBytes: Uint8Array, sampleRate = 24000, numChannels = 1): Blob {
  const bitsPerSample = 16;
  const byteRate = (sampleRate * numChannels * bitsPerSample) / 8;
  const blockAlign = (numChannels * bitsPerSample) / 8;
  const dataSize = pcmBytes.byteLength;
  const buffer = new ArrayBuffer(44 + dataSize);
  const view = new DataView(buffer);

  const writeString = (offset: number, str: string) => {
    for (let i = 0; i < str.length; i++) {
      view.setUint8(offset + i, str.charCodeAt(i));
    }
  };

  writeString(0, 'RIFF');
  view.setUint32(4, 36 + dataSize, true);
  writeString(8, 'WAVE');
  writeString(12, 'fmt ');
  view.setUint32(16, 16, true); // PCM chunk size
  view.setUint16(20, 1, true); // AudioFormat = 1 (PCM)
  view.setUint16(22, numChannels, true);
  view.setUint32(24, sampleRate, true);
  view.setUint32(28, byteRate, true);
  view.setUint16(32, blockAlign, true);
  view.setUint16(34, bitsPerSample, true);
  writeString(36, 'data');
  view.setUint32(40, dataSize, true);

  new Uint8Array(buffer, 44).set(pcmBytes);
  return new Blob([buffer], { type: 'audio/wav' });
}

export async function generateTtsMelo(
  scriptText: string,
  onKeysUpdated?: (keys: CfKeyEntry[]) => void
): Promise<{ blob: Blob; mimeType: string; fileName: string }> {
  const res = await runCfWithRotation(
    '@cf/myshell-ai/melotts',
    { prompt: scriptText.trim(), lang: 'en' },
    onKeysUpdated
  );

  if (res.responseType === 'binary' && res.blob) {
    const mimeType = res.contentType.includes('wav') ? 'audio/wav' : 'audio/mpeg';
    const ext = mimeType === 'audio/wav' ? 'wav' : 'mp3';
    return { blob: res.blob, mimeType, fileName: `voiceover_melotts.${ext}` };
  }

  const json = res.json as { result?: { audio?: string } };
  const audioB64 = json?.result?.audio;
  if (!audioB64) {
    throw new Error('MeloTTS did not return audio data.');
  }
  const bytes = base64ToUint8Array(audioB64);
  const blob = new Blob([bytes.buffer as ArrayBuffer], { type: 'audio/mpeg' });
  return { blob, mimeType: 'audio/mpeg', fileName: 'voiceover_melotts.mp3' };
}

export async function generateTtsGemini(
  scriptText: string,
  voiceName = 'Kore'
): Promise<{ blob: Blob; mimeType: string; fileName: string }> {
  const geminiKey = loadGeminiKey();
  if (!geminiKey) {
    throw new Error(
      'Gemini API Key is missing. Add your optional Gemini API Key in "API Keys & Settings" to use Gemini TTS.'
    );
  }

  const endpoint = `https://generativelanguage.googleapis.com/v1beta/models/gemini-2.5-flash-preview-tts:generateContent?key=${encodeURIComponent(
    geminiKey
  )}`;

  const response = await fetch(endpoint, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({
      contents: [
        {
          parts: [
            {
              text: `Read the following narration naturally and clearly:\n\n${scriptText.trim()}`,
            },
          ],
        },
      ],
      generationConfig: {
        responseModalities: ['AUDIO'],
        speechConfig: {
          voiceConfig: {
            prebuiltVoiceConfig: { voiceName },
          },
        },
      },
    }),
  });

  if (!response.ok) {
    const errText = await response.text().catch(() => `HTTP ${response.status}`);
    throw new Error(`Gemini TTS error (${response.status}): ${errText.slice(0, 300)}`);
  }

  const data = (await response.json()) as {
    candidates?: Array<{
      content?: {
        parts?: Array<{
          inlineData?: { mimeType?: string; data?: string };
        }>;
      };
    }>;
  };

  const inline = data.candidates?.[0]?.content?.parts?.find((p) => p.inlineData?.data)?.inlineData;
  if (!inline?.data) {
    throw new Error('Gemini TTS returned no audio payload.');
  }

  const mime = inline.mimeType || 'audio/L16;rate=24000';
  const rawBytes = base64ToUint8Array(inline.data);

  if (mime.includes('wav')) {
    return {
      blob: new Blob([rawBytes.buffer as ArrayBuffer], { type: 'audio/wav' }),
      mimeType: 'audio/wav',
      fileName: 'voiceover_gemini.wav',
    };
  }

  if (mime.includes('mp3') || mime.includes('mpeg')) {
    return {
      blob: new Blob([rawBytes.buffer as ArrayBuffer], { type: 'audio/mpeg' }),
      mimeType: 'audio/mpeg',
      fileName: 'voiceover_gemini.mp3',
    };
  }

  // Extract sample rate if specified (e.g. audio/L16;rate=24000)
  const rateMatch = mime.match(/rate=(\d+)/i);
  const sampleRate = rateMatch ? Number(rateMatch[1]) : 24000;
  const wavBlob = pcm16ToWavBlob(rawBytes, sampleRate, 1);

  return {
    blob: wavBlob,
    mimeType: 'audio/wav',
    fileName: 'voiceover_gemini.wav',
  };
}

export async function getAudioDurationSeconds(blob: Blob): Promise<number> {
  return new Promise((resolve) => {
    const url = URL.createObjectURL(blob);
    const audio = new Audio();
    audio.preload = 'metadata';
    audio.onloadedmetadata = () => {
      const dur = Number.isFinite(audio.duration) && audio.duration > 0 ? audio.duration : 10;
      URL.revokeObjectURL(url);
      resolve(dur);
    };
    audio.onerror = () => {
      URL.revokeObjectURL(url);
      resolve(10);
    };
    audio.src = url;
  });
}

export async function transcribeAudioWhisper(
  audioBlob: Blob,
  onKeysUpdated?: (keys: CfKeyEntry[]) => void
): Promise<WhisperSegment[]> {
  const base64Audio = (await blobToBase64(audioBlob)).replace(/^data:[^;]+;base64,/, '');

  let res;
  try {
    res = await runCfWithRotation(
      '@cf/openai/whisper-large-v3-turbo',
      { audio: base64Audio },
      onKeysUpdated
    );
  } catch {
    // Fallback to @cf/openai/whisper which expects an array of uint8 bytes
    const bytes = new Uint8Array(await audioBlob.arrayBuffer());
    res = await runCfWithRotation(
      '@cf/openai/whisper',
      { audio: Array.from(bytes) },
      onKeysUpdated
    );
  }

  const json = res.json as {
    result?: {
      text?: string;
      segments?: Array<{ start?: number; end?: number; text?: string }>;
      words?: Array<{ start?: number; end?: number; word?: string }>;
    };
  };

  const segments = json?.result?.segments;
  if (Array.isArray(segments) && segments.length > 0) {
    return segments
      .map((s) => ({
        start: Number(s.start) || 0,
        end: Number(s.end) || (Number(s.start) || 0) + 3,
        text: (s.text || '').trim(),
      }))
      .filter((s) => s.text.length > 0);
  }

  const fullText = (json?.result?.text || '').trim();
  const duration = await getAudioDurationSeconds(audioBlob);
  if (!fullText) {
    throw new Error('Whisper transcription returned empty text.');
  }

  return [{ start: 0, end: duration, text: fullText }];
}

const CAMERA_MOTIONS: CameraMotion[] = ['zoom_in', 'zoom_out', 'pan_left', 'pan_right'];
const MG_TEMPLATES: MgTemplate[] = [
  'kinetic_title',
  'stat_counter',
  'callout_card',
  'bullet_list',
  'comparison',
  'timeline_flow',
  'bar_chart',
  'quote_pull',
  'myth_vs_fact',
  'spotlight_word',
  'line_graph',
  'donut_breakdown',
  'checklist_reveal',
  'headline_highlight',
  'dual_metric',
  'warning_alert',
  'pyramid_hierarchy',
  'chapter_stamp',
  'sales_funnel',
  'location_pin_card',
  'swot_matrix',
  'lesson_framework',
  'impact_counter',
  'editorial_breaking',
];

function normalizeSceneItem(item: Record<string, unknown>, idx: number): SceneItem {
  const rawMotion = String(item.cameraMotion || '');
  const motion: CameraMotion = CAMERA_MOTIONS.includes(rawMotion as CameraMotion)
    ? (rawMotion as CameraMotion)
    : CAMERA_MOTIONS[idx % CAMERA_MOTIONS.length];

  const startSec = Number(item.startSec ?? 0);
  const endSec = Math.max(startSec + 1, Number(item.endSec ?? startSec + 4));

  const rawType = String(item.sceneType || '');
  const sceneType: SceneType =
    rawType === 'motion_graphic' || rawType === 'photo'
      ? rawType
      : item.mgTemplate
      ? 'motion_graphic'
      : 'photo';

  const rawTpl = String(item.mgTemplate || '');
  const mgTemplate: MgTemplate | undefined =
    sceneType === 'motion_graphic'
      ? MG_TEMPLATES.includes(rawTpl as MgTemplate)
        ? (rawTpl as MgTemplate)
        : MG_TEMPLATES[idx % MG_TEMPLATES.length]
      : undefined;

  const rawMg = (item.mgData && typeof item.mgData === 'object' ? item.mgData : {}) as Record<
    string,
    unknown
  >;
  const mgData: MgData | undefined =
    sceneType === 'motion_graphic'
      ? {
          badge: rawMg.badge ? String(rawMg.badge).trim() : undefined,
          headline: rawMg.headline
            ? String(rawMg.headline).trim()
            : String(item.narrationText ?? '').trim(),
          highlightValue: rawMg.highlightValue ? String(rawMg.highlightValue).trim() : undefined,
          items: Array.isArray(rawMg.items)
            ? rawMg.items.map((x) => String(x).trim()).filter(Boolean)
            : undefined,
          chartValues: Array.isArray(rawMg.chartValues)
            ? rawMg.chartValues.map((n) => Math.max(0, Math.min(100, Number(n) || 0)))
            : undefined,
          leftLabel: rawMg.leftLabel ? String(rawMg.leftLabel).trim() : undefined,
          rightLabel: rawMg.rightLabel ? String(rawMg.rightLabel).trim() : undefined,
        }
      : undefined;

  return {
    sceneId: idx + 1,
    startSec: Number(startSec.toFixed(2)),
    endSec: Number(endSec.toFixed(2)),
    sceneType,
    mgTemplate,
    mgData,
    narrationText: String(item.narrationText ?? '').trim(),
    visualPromptEn: String(item.visualPromptEn ?? '').trim(),
    cameraMotion: motion,
    status: sceneType === 'motion_graphic' ? ('done' as const) : ('pending' as const),
  };
}

/**
 * Deterministic post-processor enforcing a HARD 2.5-second cap on all "photo" scenes.
 * Any photo scene longer than 2.5s is split into a <= 2.5s photo hook followed by a
 * motion_graphic scene, while preventing consecutive identical mgTemplate layouts.
 */
function enforceHumanSceneCap(scenes: SceneItem[]): SceneItem[] {
  const MAX_PHOTO_SEC = 2.5;
  const result: SceneItem[] = [];
  let lastMgTemplate: MgTemplate | undefined;

  const pickNextTemplate = (preferred?: MgTemplate): MgTemplate => {
    if (preferred && preferred !== lastMgTemplate) {
      lastMgTemplate = preferred;
      return preferred;
    }
    const next = MG_TEMPLATES.find((t) => t !== lastMgTemplate) ?? 'kinetic_title';
    lastMgTemplate = next;
    return next;
  };

  for (const scene of scenes) {
    const duration = scene.endSec - scene.startSec;

    if (scene.sceneType === 'photo' && duration > MAX_PHOTO_SEC) {
      const splitPoint = Number((scene.startSec + MAX_PHOTO_SEC).toFixed(2));
      // 1. <= 2.5s fast cinematic photo cut
      result.push({
        ...scene,
        endSec: splitPoint,
        sceneType: 'photo',
        mgTemplate: undefined,
        mgData: undefined,
        status: 'pending',
      });

      // 2. Remainder converted into sleek motion_graphic scene
      const tpl = pickNextTemplate();
      result.push({
        sceneId: 0,
        startSec: splitPoint,
        endSec: scene.endSec,
        sceneType: 'motion_graphic',
        mgTemplate: tpl,
        mgData: {
          badge: 'INSIGHT',
          headline: 'KEY FOCUS',
        },
        narrationText: scene.narrationText,
        visualPromptEn: scene.visualPromptEn,
        cameraMotion: scene.cameraMotion,
        status: 'done',
      });
    } else if (scene.sceneType === 'motion_graphic') {
      const tpl = pickNextTemplate(scene.mgTemplate);
      result.push({
        ...scene,
        mgTemplate: tpl,
        status: 'done',
      });
    } else {
      result.push(scene);
    }
  }

  return result.map((sc, idx) => ({
    ...sc,
    sceneId: idx + 1,
  }));
}

function extractJsonArray(rawInput: unknown): unknown[] {
  if (Array.isArray(rawInput)) {
    if (rawInput.length === 0) throw new Error('LLM returned an empty scene array.');
    return rawInput;
  }

  if (rawInput && typeof rawInput === 'object') {
    const obj = rawInput as { scenes?: unknown };
    if (Array.isArray(obj.scenes) && obj.scenes.length > 0) {
      return obj.scenes;
    }
  }

  const rawText = typeof rawInput === 'string' ? rawInput : JSON.stringify(rawInput ?? '');
  const stripped = rawText
    .replace(/```json\s*/gi, '')
    .replace(/```\s*/g, '')
    .trim();

  // Handle { "scenes": [...] } wrapper if returned
  if (stripped.startsWith('{')) {
    try {
      const obj = JSON.parse(stripped) as { scenes?: unknown };
      if (Array.isArray(obj.scenes) && obj.scenes.length > 0) {
        return obj.scenes;
      }
    } catch {
      // Fall through to bracket extraction
    }
  }

  const startIdx = stripped.indexOf('[');
  const endIdx = stripped.lastIndexOf(']');
  if (startIdx === -1 || endIdx === -1 || endIdx <= startIdx) {
    throw new Error(`LLM output did not contain a valid JSON array. Raw: ${stripped.slice(0, 180)}`);
  }
  const slice = stripped.slice(startIdx, endIdx + 1);
  const parsed = JSON.parse(slice);
  if (!Array.isArray(parsed) || parsed.length === 0) {
    throw new Error('Parsed scene array is empty.');
  }
  return parsed;
}

export interface PlanScenesParams {
  segments: WhisperSegment[];
  optionalScript: string;
  aspectRatio: AspectRatio;
  stylePreset: StylePresetId;
  studioMode?: StudioMode;
  contentNiche?: ContentNicheId;
  customStyle: string;
  characterLock: string;
  onKeysUpdated?: (keys: CfKeyEntry[]) => void;
}

export async function planScenesWithLlm(params: PlanScenesParams): Promise<SceneItem[]> {
  const preset = STYLE_PRESETS.find((p) => p.id === params.stylePreset) ?? STYLE_PRESETS[0];
  const modeInfo =
    STUDIO_MODES.find((m) => m.id === (params.studioMode || 'executive_growth')) ??
    STUDIO_MODES[0];
  const niche = CONTENT_NICHES.find((n) => n.id === params.contentNiche) ?? CONTENT_NICHES[0];
  const preferredList =
    niche.id !== 'auto' ? niche.preferredTemplates : modeInfo.preferredTemplates;
  const styleDesc = [preset.promptSuffix, params.customStyle.trim()].filter(Boolean).join(', ');
  const charLock = params.characterLock.trim()
    ? `Character & Theme Lock (MUST appear consistently in every scene): ${params.characterLock.trim()}`
    : 'No fixed character lock; keep visual continuity across scenes.';

  const systemPrompt = `You are an expert AI podcast video director and motion graphics planner.
Your job is to convert Whisper audio timestamp segments into a tightly synced Hybrid Podcast Reels storyboard of 3 to 7 second scenes.

Rules:
1. Group the narration into natural 3-7 second scenes aligned to audio pauses. Cover the entire audio timeline from start to finish without gaps.
2. HYBRID MIX RULE (STRICT): Only 35-40% of scenes should be "photo" (human/character/story moments, MAX 2.5 seconds each) and 60-65% MUST be "motion_graphic" (concepts, numbers, warnings, steps, tips, comparisons, summaries).
3. STUDIO MODE: "${modeInfo.name}" (${niche.id !== 'auto' ? `Sub-topic: ${niche.name} — ${niche.promptGuidance}` : modeInfo.topicsSubtitle}).
   - Photo Direction: ${modeInfo.photoDirection}.
   - Strongly bias motion graphic templates toward: ${preferredList.join(', ')}.
4. For "motion_graphic" scenes:
   - Choose "mgTemplate" from these 24 templates based on content:
     * "sales_funnel" (Reach->Leads->Sales), "location_pin_card" (real estate/property/region specs),
     * "swot_matrix" (2x2 strategic matrix, 4 items), "lesson_framework" (module + concept + takeaway),
     * "impact_counter" (charitable/humanitarian milestone), "editorial_breaking" (news/policy commentary),
     * "line_graph", "donut_breakdown", "checklist_reveal", "headline_highlight", "dual_metric",
     * "warning_alert", "pyramid_hierarchy", "chapter_stamp", "stat_counter", "bar_chart",
     * "myth_vs_fact", "timeline_flow", "quote_pull", "spotlight_word", "bullet_list", "comparison", "callout_card", "kinetic_title".
   - Never use the same mgTemplate twice in a row.
   - STRICT LANGUAGE & LENGTH RULE FOR MOTION GRAPHICS:
     * Keep "narrationText" in pure Bengali Unicode (বাংলা লিপি) for Bangla audio so bottom subtitles are 100% Bengali.
     * Inside "mgData" (badge, headline, highlightValue, items, leftLabel, rightLabel), use ONLY SHORT, CRISP ENGLISH (1-3 WORDS MAX, e.g., "HIGH RISK", "GROWTH", "STEP 01", "STRATEGY", "CONTROL", "TARGET", "FOCUS"). NEVER put long sentences or Bengali text inside mgData.
4. For "photo" scenes: write a vivid English image prompt in "visualPromptEn" applying this Visual Style: ${styleDesc}. ${charLock} Aspect ratio ${params.aspectRatio}. No text/watermarks.
5. Alternate "cameraMotion" across scenes using ONLY: "zoom_in", "zoom_out", "pan_left", "pan_right".
6. Return ONLY a strict JSON array with no markdown or commentary. Each object must have:
   { "sceneId": number, "startSec": number, "endSec": number, "sceneType": "photo" | "motion_graphic", "mgTemplate"?: string, "mgData"?: object, "narrationText": string, "visualPromptEn": string, "cameraMotion": "zoom_in" | "zoom_out" | "pan_left" | "pan_right" }`;

  const userPrompt = JSON.stringify({
    aspectRatio: params.aspectRatio,
    optionalReferenceScript: params.optionalScript.trim() || undefined,
    whisperSegments: params.segments,
  });

  const modelsToTry = [
    '@cf/meta/llama-4-scout-17b-16e-instruct',
    '@cf/mistralai/mistral-small-3.1-24b-instruct',
  ];

  const errors: string[] = [];

  for (const model of modelsToTry) {
    try {
      const res = await runCfWithRotation(
        model,
        {
          messages: [
            { role: 'system', content: systemPrompt },
            { role: 'user', content: userPrompt },
          ],
          max_tokens: 4096,
          temperature: 0.4,
        },
        params.onKeysUpdated
      );

      const json = res.json as {
        response?: unknown;
        choices?: Array<{ message?: { content?: unknown } }>;
        result?:
          | string
          | unknown[]
          | {
              response?: unknown;
              choices?: Array<{ message?: { content?: unknown } }>;
            };
      };

      const resultObj =
        json?.result && typeof json.result === 'object' && !Array.isArray(json.result)
          ? json.result
          : undefined;

      const rawOutput: unknown =
        resultObj?.response ??
        resultObj?.choices?.[0]?.message?.content ??
        json?.response ??
        json?.choices?.[0]?.message?.content ??
        (typeof json?.result === 'string' || Array.isArray(json?.result) ? json.result : undefined);

      if (rawOutput === undefined || rawOutput === null || rawOutput === '') {
        throw new Error(`${model} returned an empty response.`);
      }

      const arr = extractJsonArray(rawOutput) as Array<Record<string, unknown>>;
      return enforceHumanSceneCap(arr.map((item, idx) => normalizeSceneItem(item, idx)));
    } catch (err) {
      const msg = err instanceof Error ? err.message : String(err);
      console.warn(`[ScenePlanner] ${model} failed:`, msg);
      errors.push(`${model}: ${msg}`);
    }
  }

  throw new Error(`Scene planning failed. ${errors.join(' | Fallback -> ')}`);
}

export function normalizeAudioMimeType(blob: Blob, fileName?: string): string {
  const ext = (fileName || '').split('.').pop()?.toLowerCase() || '';
  const rawType = (blob.type || '').toLowerCase();

  if (ext === 'mpeg' || ext === 'mpga' || ext === 'mp3' || rawType.includes('mpeg') || rawType.includes('mp3')) {
    return 'audio/mpeg';
  }
  if (ext === 'm4a' || ext === 'mp4' || rawType.includes('m4a') || rawType.includes('mp4')) {
    return 'audio/mp4';
  }
  if (ext === 'ogg' || ext === 'opus' || rawType.includes('ogg') || rawType.includes('opus')) {
    return 'audio/ogg';
  }
  if (ext === 'wav' || rawType.includes('wav')) {
    return 'audio/wav';
  }
  if (ext === 'webm' || rawType.includes('webm')) {
    return 'audio/webm';
  }
  if (ext === 'aac' || rawType.includes('aac')) {
    return 'audio/aac';
  }
  if (ext === 'flac' || rawType.includes('flac')) {
    return 'audio/flac';
  }
  return 'audio/mpeg';
}

const DEVANAGARI_REGEX = /[\u0900-\u097F]/;

function hasDevanagari(segments: WhisperSegment[], scenes: SceneItem[]): boolean {
  if (segments.some((s) => DEVANAGARI_REGEX.test(s.text))) return true;
  return scenes.some(
    (sc) =>
      DEVANAGARI_REGEX.test(sc.narrationText) ||
      DEVANAGARI_REGEX.test(sc.mgData?.headline || '') ||
      DEVANAGARI_REGEX.test(sc.mgData?.badge || '') ||
      (sc.mgData?.items || []).some((it) => DEVANAGARI_REGEX.test(it))
  );
}

async function callGeminiWithFallback(
  geminiKey: string,
  body: Record<string, unknown>
): Promise<{ response: Response; modelUsed: string }> {
  const models = ['gemini-3.5-flash', 'gemini-3.5-flash-lite'];
  let lastRes: Response | null = null;
  let lastModel = models[0];

  for (let i = 0; i < models.length; i++) {
    const model = models[i];
    lastModel = model;
    const endpoint = `https://generativelanguage.googleapis.com/v1beta/models/${model}:generateContent?key=${encodeURIComponent(
      geminiKey
    )}`;
    const res = await fetch(endpoint, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(body),
    });

    if (!res.ok && i < models.length - 1) {
      const errBody = await res
        .clone()
        .text()
        .catch(() => '');
      const lower = errBody.toLowerCase();
      const isRetryable =
        res.status === 404 ||
        res.status === 429 ||
        res.status === 500 ||
        res.status === 503 ||
        lower.includes('unavailable') ||
        lower.includes('high demand');

      if (isRetryable) {
        console.warn(
          `[Gemini] ${model} failed (${res.status}), waiting 800ms before falling back to ${models[i + 1]}...`
        );
        lastRes = res;
        await new Promise((r) => setTimeout(r, 800));
        continue;
      }
    }

    return { response: res, modelUsed: model };
  }

  return { response: lastRes!, modelUsed: lastModel };
}

async function cleanupDevanagariWithGemini(
  segments: WhisperSegment[],
  scenes: SceneItem[],
  geminiKey: string
): Promise<{ segments: WhisperSegment[]; scenes: SceneItem[] }> {
  const payload = {
    segments,
    scenes: scenes.map((s) => ({
      sceneId: s.sceneId,
      narrationText: s.narrationText,
      mgBadge: s.mgData?.badge,
      mgHeadline: s.mgData?.headline,
      mgItems: s.mgData?.items,
      mgLeftLabel: s.mgData?.leftLabel,
      mgRightLabel: s.mgData?.rightLabel,
    })),
  };

  const { response: res } = await callGeminiWithFallback(geminiKey, {
    systemInstruction: {
      parts: [
        {
          text: 'Convert and fix all Devanagari/Hindi characters (U+0900-U+097F) into 100% pure natural Bengali Unicode script (বাংলা লিপি, U+0980-U+09FF). Keep actual English words in English. Return ONLY valid JSON matching the input structure.',
        },
      ],
    },
    contents: [{ parts: [{ text: JSON.stringify(payload) }] }],
    generationConfig: { responseMimeType: 'application/json', temperature: 0.1 },
  });

  if (!res.ok) return { segments, scenes };

  const data = (await res.json()) as {
    candidates?: Array<{ content?: { parts?: Array<{ text?: string }> } }>;
  };
  const rawText = data.candidates?.[0]?.content?.parts?.map((p) => p.text || '').join('') || '';
  if (!rawText.trim()) return { segments, scenes };

  try {
    const fixed = JSON.parse(
      rawText.replace(/```json\s*/gi, '').replace(/```\s*/g, '').trim()
    ) as {
      segments?: WhisperSegment[];
      scenes?: Array<{
        sceneId: number;
        narrationText?: string;
        mgBadge?: string;
        mgHeadline?: string;
        mgItems?: string[];
        mgLeftLabel?: string;
        mgRightLabel?: string;
      }>;
    };

    const nextSegments =
      Array.isArray(fixed.segments) && fixed.segments.length === segments.length
        ? fixed.segments.map((s, i) => ({
            ...segments[i],
            text: String(s.text || segments[i].text).trim(),
          }))
        : segments;

    const fixedMap = new Map((fixed.scenes || []).map((f) => [f.sceneId, f]));
    const nextScenes = scenes.map((sc) => {
      const f = fixedMap.get(sc.sceneId);
      if (!f) return sc;
      return {
        ...sc,
        narrationText: f.narrationText ? String(f.narrationText).trim() : sc.narrationText,
        mgData: sc.mgData
          ? {
              ...sc.mgData,
              badge: f.mgBadge ?? sc.mgData.badge,
              headline: f.mgHeadline ?? sc.mgData.headline,
              items: f.mgItems ?? sc.mgData.items,
              leftLabel: f.mgLeftLabel ?? sc.mgData.leftLabel,
              rightLabel: f.mgRightLabel ?? sc.mgData.rightLabel,
            }
          : sc.mgData,
      };
    });

    return { segments: nextSegments, scenes: nextScenes };
  } catch {
    return { segments, scenes };
  }
}

export async function transcribeAndPlanWithGemini(params: {
  audioBlob: Blob;
  audioFileName?: string;
  optionalScript: string;
  aspectRatio: AspectRatio;
  stylePreset: StylePresetId;
  studioMode?: StudioMode;
  contentNiche?: ContentNicheId;
  customStyle: string;
  characterLock: string;
}): Promise<{ segments: WhisperSegment[]; scenes: SceneItem[] }> {
  const geminiKey = loadGeminiKey();
  if (!geminiKey) {
    throw new Error('No Gemini API key configured.');
  }

  const base64Audio = (await blobToBase64(params.audioBlob)).replace(/^data:[^;]+;base64,/, '');
  const audioMime = normalizeAudioMimeType(params.audioBlob, params.audioFileName);
  const durationSec = await getAudioDurationSeconds(params.audioBlob);
  const preset = STYLE_PRESETS.find((p) => p.id === params.stylePreset) ?? STYLE_PRESETS[0];
  const modeInfo =
    STUDIO_MODES.find((m) => m.id === (params.studioMode || 'executive_growth')) ??
    STUDIO_MODES[0];
  const niche = CONTENT_NICHES.find((n) => n.id === params.contentNiche) ?? CONTENT_NICHES[0];
  const preferredList =
    niche.id !== 'auto' ? niche.preferredTemplates : modeInfo.preferredTemplates;
  const styleDesc = [preset.promptSuffix, params.customStyle.trim()].filter(Boolean).join(', ');
  const charLock = params.characterLock.trim()
    ? `Character & Theme Lock (MUST appear consistently in every scene): ${params.characterLock.trim()}`
    : 'No fixed character lock; keep visual continuity across scenes.';

  const prompt = `Listen carefully to the attached audio (duration ~${durationSec.toFixed(1)}s).
${params.optionalScript.trim() ? `Optional reference script: ${params.optionalScript.trim()}\n` : ''}
Task 1 (Transcription): Transcribe the audio with accurate timestamps. If the audio is in Bangla, write the text strictly in pure Bengali Unicode script (বাংলা লিপি) — NEVER output Hindi/Devanagari. If English, write in English.
Task 2 (Hybrid Podcast Reels Scene Planning): Group the narration into natural 3-7 second scenes covering 0 to ${durationSec.toFixed(1)} seconds.
- STRICT HYBRID RATIO: Only 35-40% of scenes should be "photo" (human/character/story moments, MAX 2.5 seconds each) and 60-65% MUST be "motion_graphic" (concepts, numbers, warnings, steps, tips, comparisons, summaries).
- STUDIO MODE: "${modeInfo.name}" (${niche.id !== 'auto' ? `Sub-topic: ${niche.name} — ${niche.promptGuidance}` : modeInfo.topicsSubtitle}).
- Photo Direction: ${modeInfo.photoDirection}.
- Strongly bias motion graphic templates toward: ${preferredList.join(', ')}.
- For "motion_graphic" scenes:
  - Pick "mgTemplate" from these 24 templates: "kinetic_title" | "stat_counter" | "callout_card" | "bullet_list" | "comparison" | "timeline_flow" | "bar_chart" | "quote_pull" | "myth_vs_fact" | "spotlight_word" | "line_graph" | "donut_breakdown" | "checklist_reveal" | "headline_highlight" | "dual_metric" | "warning_alert" | "pyramid_hierarchy" | "chapter_stamp" | "sales_funnel" | "location_pin_card" | "swot_matrix" | "lesson_framework" | "impact_counter" | "editorial_breaking". Avoid two consecutive identical mgTemplate layouts.
  - Provide concise "mgData": { "badge"?: string, "headline"?: string, "highlightValue"?: string, "items"?: string[], "chartValues"?: number[], "leftLabel"?: string, "rightLabel"?: string }.
  - STRICT LANGUAGE & LENGTH RULE FOR MOTION GRAPHICS: "narrationText" and "segments[].text" MUST be pure Bengali Unicode (বাংলা লিপি) for Bangla audio. Inside "mgData" (badge, headline, highlightValue, items, leftLabel, rightLabel), use ONLY SHORT, CRISP ENGLISH (1-3 WORDS MAX, e.g., "HIGH RISK", "GROWTH", "STEP 01", "STRATEGY", "CONTROL", "TARGET", "FOCUS"). NEVER put long sentences or Bengali text inside mgData.
- For "photo" scenes: write a vivid English image-generation prompt in "visualPromptEn" applying this Visual Style: ${styleDesc}. ${charLock} Aspect ratio ${params.aspectRatio}. No text/subtitles/watermarks.
- Alternate "cameraMotion" across scenes using ONLY: "zoom_in", "zoom_out", "pan_left", "pan_right".

Return ONLY a strict JSON object with this exact shape:
{
  "segments": [{ "start": number, "end": number, "text": string }],
  "scenes": [{ "sceneId": number, "startSec": number, "endSec": number, "sceneType": "photo" | "motion_graphic", "mgTemplate"?: string, "mgData"?: object, "narrationText": string, "visualPromptEn": string, "cameraMotion": "zoom_in" | "zoom_out" | "pan_left" | "pan_right" }]
}`;

  const { response, modelUsed } = await callGeminiWithFallback(geminiKey, {
    systemInstruction: {
      parts: [
        {
          text: 'Transcribe strictly in pure Bengali Unicode script (বাংলা লিপি, U+0980–U+09FF). Zero Devanagari/Hindi characters (U+0900–U+097F). Keep actual English words in English.',
        },
      ],
    },
    contents: [
      {
        parts: [
          {
            inlineData: {
              mimeType: audioMime,
              data: base64Audio,
            },
          },
          { text: prompt },
        ],
      },
    ],
    generationConfig: {
      responseMimeType: 'application/json',
      temperature: 0.3,
    },
  });

  if (!response.ok) {
    const errText = await response.text().catch(() => `HTTP ${response.status}`);
    throw new Error(`${modelUsed} error (${response.status}): ${errText.slice(0, 240)}`);
  }

  const data = (await response.json()) as {
    candidates?: Array<{
      content?: { parts?: Array<{ text?: string }> };
    }>;
  };

  const rawText = data.candidates?.[0]?.content?.parts?.map((p) => p.text || '').join('') || '';
  if (!rawText.trim()) {
    throw new Error(`${modelUsed} returned an empty response.`);
  }

  const cleaned = rawText
    .replace(/```json\s*/gi, '')
    .replace(/```\s*/g, '')
    .trim();
  const parsed = JSON.parse(cleaned) as {
    segments?: Array<{ start?: number; end?: number; text?: string }>;
    scenes?: Array<Record<string, unknown>>;
  };

  if (!Array.isArray(parsed.scenes) || parsed.scenes.length === 0) {
    throw new Error(`${modelUsed} did not return valid scenes.`);
  }

  const scenes: SceneItem[] = enforceHumanSceneCap(
    parsed.scenes.map((item, idx) => normalizeSceneItem(item, idx))
  );

  const segments: WhisperSegment[] = Array.isArray(parsed.segments) && parsed.segments.length > 0
    ? parsed.segments
        .map((s) => ({
          start: Number(s.start) || 0,
          end: Number(s.end) || (Number(s.start) || 0) + 3,
          text: String(s.text || '').trim(),
        }))
        .filter((s) => s.text.length > 0)
    : scenes.map((sc) => ({
        start: sc.startSec,
        end: sc.endSec,
        text: sc.narrationText,
      }));

  if (hasDevanagari(segments, scenes)) {
    return cleanupDevanagariWithGemini(segments, scenes, geminiKey);
  }

  return { segments, scenes };
}

export async function generateSceneImage(
  prompt: string,
  aspectRatio: AspectRatio,
  onKeysUpdated?: (keys: CfKeyEntry[]) => void
): Promise<{ blob: Blob; mimeType: string }> {
  const res = await runCfWithRotation(
    '@cf/black-forest-labs/flux-1-schnell',
    {
      prompt: `${prompt} (aspect ratio ${aspectRatio})`,
      steps: 4,
    },
    onKeysUpdated
  );

  if (res.responseType === 'binary' && res.blob) {
    return {
      blob: res.blob,
      mimeType: res.contentType || 'image/png',
    };
  }

  const json = res.json as { result?: { image?: string } };
  const b64 = json?.result?.image;
  if (!b64) {
    throw new Error('FLUX did not return an image.');
  }
  const bytes = base64ToUint8Array(b64);
  const blob = new Blob([bytes.buffer as ArrayBuffer], { type: 'image/png' });
  return { blob, mimeType: 'image/png' };
}

export async function generateImagesWithConcurrency(
  scenes: SceneItem[],
  aspectRatio: AspectRatio,
  concurrency = 3,
  onSceneUpdate: (sceneId: number, patch: Partial<SceneItem>) => void,
  onKeysUpdated?: (keys: CfKeyEntry[]) => void
): Promise<void> {
  // Motion Graphic scenes do not need FLUX image generation — mark done immediately
  const photoScenes: SceneItem[] = [];
  for (const sc of scenes) {
    if (sc.sceneType === 'motion_graphic') {
      onSceneUpdate(sc.sceneId, { status: 'done', errorMessage: undefined });
    } else {
      photoScenes.push(sc);
    }
  }

  if (photoScenes.length === 0) return;

  let cursor = 0;

  async function worker() {
    while (cursor < photoScenes.length) {
      const idx = cursor++;
      const scene = photoScenes[idx];
      onSceneUpdate(scene.sceneId, { status: 'generating', errorMessage: undefined });
      try {
        const { blob, mimeType } = await generateSceneImage(
          scene.visualPromptEn,
          aspectRatio,
          onKeysUpdated
        );
        onSceneUpdate(scene.sceneId, {
          status: 'done',
          imageBlob: blob,
          imageMimeType: mimeType,
          errorMessage: undefined,
        });
      } catch (err) {
        onSceneUpdate(scene.sceneId, {
          status: 'error',
          errorMessage: err instanceof Error ? err.message : 'Image generation failed',
        });
      }
    }
  }

  const workers = Array.from({ length: Math.min(concurrency, photoScenes.length) }, () => worker());
  await Promise.all(workers);
}
