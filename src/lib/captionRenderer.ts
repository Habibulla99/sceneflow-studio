import type {
  CameraMotion,
  CaptionStyle,
  ContentNicheId,
  SceneItem,
  StudioMode,
  StylePresetId,
  WhisperSegment,
} from '../types';
import {
  easeOutBack,
  getColorTheme,
  renderMotionGraphicScene,
  rgba,
  type ColorTheme,
} from './motionGraphics';

export function easeInOutSine(t: number): number {
  const clamped = Math.max(0, Math.min(1, t));
  return -(Math.cos(Math.PI * clamped) - 1) / 2;
}

export function easeOutCubic(t: number): number {
  const clamped = Math.max(0, Math.min(1, t));
  return 1 - Math.pow(1 - clamped, 3);
}

/**
 * Computes a smoothed [0..1] RMS amplitude envelope at `fps` frames per second
 * so Live Preview and Exported Video render identical audio-reactive waveforms.
 */
export function computeAudioRmsEnvelope(audioBuffer: AudioBuffer, fps = 30): number[] {
  const channel = audioBuffer.getChannelData(0);
  const samplesPerFrame = Math.max(1, Math.floor(audioBuffer.sampleRate / fps));
  const totalFrames = Math.ceil(audioBuffer.duration * fps);
  const raw: number[] = new Array(totalFrames).fill(0);

  let maxRms = 0.001;
  for (let f = 0; f < totalFrames; f++) {
    const start = f * samplesPerFrame;
    const end = Math.min(channel.length, start + samplesPerFrame);
    let sumSq = 0;
    for (let i = start; i < end; i++) {
      const s = channel[i];
      sumSq += s * s;
    }
    const rms = Math.sqrt(sumSq / Math.max(1, end - start));
    raw[f] = rms;
    if (rms > maxRms) maxRms = rms;
  }

  // Normalize and apply light temporal smoothing
  const smoothed: number[] = new Array(totalFrames).fill(0);
  let prev = 0;
  for (let f = 0; f < totalFrames; f++) {
    const norm = Math.min(1, (raw[f] / maxRms) * 1.35);
    prev = prev * 0.45 + norm * 0.55;
    smoothed[f] = prev;
  }
  return smoothed;
}

export function drawCoverWithKenBurns(
  ctx: CanvasRenderingContext2D,
  img: HTMLImageElement,
  canvasW: number,
  canvasH: number,
  progress: number, // 0..1
  motion: CameraMotion,
  alpha = 1,
  extraScale = 1,
  extraOffsetX = 0
): void {
  if (!img.naturalWidth || !img.naturalHeight) return;

  ctx.save();
  ctx.globalAlpha = alpha;

  const eased = easeInOutSine(progress);
  const imgAspect = img.naturalWidth / img.naturalHeight;
  const canvasAspect = canvasW / canvasH;

  // object-fit: cover math
  let baseW: number;
  let baseH: number;
  if (imgAspect > canvasAspect) {
    baseH = canvasH;
    baseW = canvasH * imgAspect;
  } else {
    baseW = canvasW;
    baseH = canvasW / imgAspect;
  }

  let scale = 1.03;
  let offsetX = 0;
  const maxPan = 0.035;

  switch (motion) {
    case 'zoom_in':
      scale = 1.03 + 0.08 * eased; // 1.03 -> 1.11
      break;
    case 'zoom_out':
      scale = 1.11 - 0.08 * eased;
      break;
    case 'pan_left':
      scale = 1.08;
      offsetX = canvasW * maxPan * (1 - 2 * eased);
      break;
    case 'pan_right':
      scale = 1.08;
      offsetX = canvasW * maxPan * (-1 + 2 * eased);
      break;
  }

  const finalScale = scale * extraScale;
  const drawW = baseW * finalScale;
  const drawH = baseH * finalScale;
  const x = (canvasW - drawW) / 2 + offsetX + extraOffsetX;
  const y = (canvasH - drawH) / 2;

  // Clean dark studio contrast grade on photo scenes (zero sepia/amber tint)
  ctx.filter = 'contrast(1.06) saturate(0.95)';
  ctx.drawImage(img, x, y, drawW, drawH);
  ctx.filter = 'none';

  // Subtle gray hairline edge framing on photo B-roll
  const inset = Math.round(Math.min(canvasW, canvasH) * 0.025);
  ctx.strokeStyle = 'rgba(255, 255, 255, 0.10)';
  ctx.lineWidth = 1;
  ctx.strokeRect(inset, inset, canvasW - inset * 2, canvasH - inset * 2);
  ctx.restore();
}

function drawVignetteGradients(
  ctx: CanvasRenderingContext2D,
  canvasW: number,
  canvasH: number
): void {
  ctx.save();
  // Top vignette
  const topGrad = ctx.createLinearGradient(0, 0, 0, canvasH * 0.24);
  topGrad.addColorStop(0, 'rgba(9, 9, 11, 0.62)');
  topGrad.addColorStop(1, 'rgba(9, 9, 11, 0)');
  ctx.fillStyle = topGrad;
  ctx.fillRect(0, 0, canvasW, canvasH * 0.24);

  // Bottom vignette for crisp subtitles & waveform
  const botGrad = ctx.createLinearGradient(0, canvasH * 0.58, 0, canvasH);
  botGrad.addColorStop(0, 'rgba(9, 9, 11, 0)');
  botGrad.addColorStop(1, 'rgba(9, 9, 11, 0.85)');
  ctx.fillStyle = botGrad;
  ctx.fillRect(0, canvasH * 0.58, canvasW, canvasH * 0.42);
  ctx.restore();
}

function drawFloatingParticles(
  ctx: CanvasRenderingContext2D,
  canvasW: number,
  canvasH: number,
  t: number
): void {
  ctx.save();
  const count = 18;
  for (let i = 0; i < count; i++) {
    // Deterministic pseudo-random seed per particle
    const seed1 = Math.sin(i * 12.9898) * 43758.5453;
    const seed2 = Math.sin(i * 78.233) * 19341.123;
    const fx = seed1 - Math.floor(seed1);
    const fy = seed2 - Math.floor(seed2);

    const speed = 0.03 + (i % 4) * 0.012;
    const yNorm = (fy - t * speed + 10) % 1;
    const xNorm = (fx + Math.sin(t * 0.7 + i) * 0.02 + 1) % 1;

    const px = xNorm * canvasW;
    const py = yNorm * canvasH;
    const radius = (canvasW * 0.0028) * (0.7 + (i % 3) * 0.45);
    const alpha = 0.14 + 0.14 * Math.sin(t * 1.4 + i);

    ctx.fillStyle = i % 2 === 0 ? `rgba(56, 189, 248, ${alpha.toFixed(3)})` : `rgba(16, 185, 129, ${alpha.toFixed(3)})`;
    ctx.beginPath();
    ctx.arc(px, py, radius, 0, Math.PI * 2);
    ctx.fill();
  }
  ctx.restore();
}

function drawTopProgressBar(
  ctx: CanvasRenderingContext2D,
  canvasW: number,
  _canvasH: number,
  progress: number,
  _theme: ColorTheme
): void {
  ctx.save();
  const barH = 2;
  ctx.fillStyle = 'rgba(255, 255, 255, 0.10)';
  ctx.fillRect(0, 0, canvasW, barH);

  const grad = ctx.createLinearGradient(0, 0, canvasW, 0);
  grad.addColorStop(0, '#3B82F6');
  grad.addColorStop(1, '#10B981');
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, canvasW * Math.max(0, Math.min(1, progress)), barH);
  ctx.restore();
}

function drawAudioWaveform(
  ctx: CanvasRenderingContext2D,
  canvasW: number,
  canvasH: number,
  t: number,
  energy: number,
  _theme: ColorTheme
): void {
  ctx.save();
  const barCount = 32;
  const isVertical = canvasW < canvasH;
  const totalW = canvasW * (isVertical ? 0.56 : 0.32);
  const gap = totalW / (barCount * 1.6);
  const barW = Math.max(2, (totalW - gap * (barCount - 1)) / barCount);
  const startX = (canvasW - totalW) / 2;
  const centerY = isVertical ? canvasH * 0.855 : canvasH * 0.9;
  const maxBarH = canvasH * (isVertical ? 0.028 : 0.038);
  const minBarH = 2;

  for (let i = 0; i < barCount; i++) {
    const distFromCenter = Math.abs(i - (barCount - 1) / 2) / (barCount / 2);
    const envelope = 1 - distFromCenter * 0.6;
    const wave = 0.55 + 0.45 * Math.sin(t * 10 + i * 0.6);
    const level = Math.max(0.08, energy * envelope * wave);
    const h = minBarH + (maxBarH - minBarH) * level;
    const x = startX + i * (barW + gap);
    const y = centerY - h / 2;

    ctx.fillStyle =
      i % 2 === 0 ? 'rgba(56, 189, 248, 0.85)' : 'rgba(16, 185, 129, 0.78)';
    ctx.beginPath();
    ctx.roundRect(x, y, barW, h, barW / 2);
    ctx.fill();
  }
  ctx.restore();
}

function splitIntoWordChunks(text: string, wordsPerChunk = 4): string[][] {
  const words = text.trim().split(/\s+/).filter(Boolean);
  if (words.length === 0) return [];
  const chunks: string[][] = [];
  for (let i = 0; i < words.length; i += wordsPerChunk) {
    chunks.push(words.slice(i, i + wordsPerChunk));
  }
  return chunks;
}

export function drawReelsCaption(
  ctx: CanvasRenderingContext2D,
  text: string,
  t: number,
  segStart: number,
  segEnd: number,
  canvasW: number,
  canvasH: number,
  style: CaptionStyle,
  stylePreset?: StylePresetId,
  contentNiche?: ContentNicheId,
  studioMode?: StudioMode
): void {
  if (style === 'off' || !text.trim()) return;

  const theme = getColorTheme(stylePreset, contentNiche, studioMode);
  const chunks = splitIntoWordChunks(text, 5);
  if (chunks.length === 0) return;

  const totalDur = Math.max(0.4, segEnd - segStart);
  const segProgress = Math.max(0, Math.min(0.9999, (t - segStart) / totalDur));

  const chunkIdx = Math.min(chunks.length - 1, Math.floor(segProgress * chunks.length));
  const activeChunk = chunks[chunkIdx];

  const chunkLocalProgress = segProgress * chunks.length - chunkIdx;
  const activeWordIdx = Math.min(
    activeChunk.length - 1,
    Math.floor(chunkLocalProgress * activeChunk.length)
  );
  const wordLocalProgress = chunkLocalProgress * activeChunk.length - activeWordIdx;

  // Smooth micro-scale pop: 1.00 -> 1.09 -> 1.04 via easeOutBack
  const popCurve = easeOutBack(Math.min(1, wordLocalProgress * 1.8));
  const activeScale = 1 + 0.06 * popCurve;

  ctx.save();
  const isVertical = canvasW < canvasH;
  const baseFontSize =
    style === 'bold_pop'
      ? Math.round(canvasW * (isVertical ? 0.054 : 0.034))
      : Math.round(canvasW * (isVertical ? 0.046 : 0.029));

  ctx.font = `700 ${baseFontSize}px "Hind Siliguri", "Inter", sans-serif`;
  ctx.textBaseline = 'middle';
  ctx.textAlign = 'left';

  const maxLineW = canvasW * 0.82; // Never exceed 82% canvas width
  const spaceW = ctx.measureText(' ').width * 1.15;

  // Auto-wrap into max 2 short lines
  interface WordLayout {
    word: string;
    idx: number;
    width: number;
    line: number;
  }
  const layouts: WordLayout[] = [];
  let lineIdx = 0;
  let lineW = 0;

  for (let i = 0; i < activeChunk.length; i++) {
    const w = activeChunk[i];
    const wWidth = ctx.measureText(w).width;
    if (i > 0 && lineW + spaceW + wWidth > maxLineW && lineIdx === 0) {
      lineIdx = 1;
      lineW = wWidth;
    } else {
      lineW += (lineW > 0 ? spaceW : 0) + wWidth;
    }
    layouts.push({ word: w, idx: i, width: wWidth, line: lineIdx });
  }

  const lineCount = lineIdx + 1;
  const lineH = baseFontSize * 1.38;
  const lineWidths = [0, 0];
  for (let l = 0; l < lineCount; l++) {
    const row = layouts.filter((item) => item.line === l);
    lineWidths[l] =
      row.reduce((s, r) => s + r.width, 0) + spaceW * Math.max(0, row.length - 1);
  }
  const widestLine = Math.max(...lineWidths);
  const anchorY = isVertical ? canvasH * 0.745 : canvasH * 0.79;

  if (style === 'highlight_pill' || style === 'clean_minimal') {
    const padX = baseFontSize * 0.55;
    const padY = baseFontSize * 0.34;
    const boxW = Math.min(canvasW * 0.9, widestLine + padX * 2);
    const boxH = lineCount * lineH + padY * 2;
    const boxX = (canvasW - boxW) / 2;
    const boxY = anchorY - boxH / 2;

    ctx.fillStyle =
      style === 'highlight_pill' ? rgba(theme.bgDeep, 0.78) : rgba(theme.bgDeep, 0.62);
    ctx.beginPath();
    ctx.roundRect(boxX, boxY, boxW, boxH, baseFontSize * 0.34);
    ctx.fill();

    if (style === 'highlight_pill') {
      ctx.strokeStyle = theme.glassBorder;
      ctx.lineWidth = 1;
      ctx.stroke();
    }
  }

  for (let l = 0; l < lineCount; l++) {
    const row = layouts.filter((item) => item.line === l);
    const rowY = anchorY + (l - (lineCount - 1) / 2) * lineH;
    let cursorX = (canvasW - lineWidths[l]) / 2;

    for (const item of row) {
      const isActive = item.idx === activeWordIdx;
      const isUpcoming = item.idx > activeWordIdx;

      ctx.save();
      const wordCenterX = cursorX + item.width / 2;
      ctx.translate(wordCenterX, rowY);
      if (isActive && style !== 'clean_minimal') {
        ctx.scale(activeScale, activeScale);
      }

      // Upcoming words softly dimmed (0.58 opacity) so viewer's eye locks on active beat
      ctx.globalAlpha = isUpcoming ? 0.58 : 1;

      if (style === 'highlight_pill' && isActive) {
        const pillPadX = baseFontSize * 0.2;
        const pillPadY = baseFontSize * 0.14;
        ctx.fillStyle = rgba(theme.blue, 0.26);
        ctx.strokeStyle = rgba(theme.blueLight, 0.65);
        ctx.lineWidth = 1;
        ctx.beginPath();
        ctx.roundRect(
          -item.width / 2 - pillPadX,
          -baseFontSize * 0.62 - pillPadY * 0.3,
          item.width + pillPadX * 2,
          baseFontSize * 1.24 + pillPadY * 0.6,
          baseFontSize * 0.2
        );
        ctx.fill();
        ctx.stroke();
      }

      if (style === 'bold_pop') {
        ctx.lineJoin = 'round';
        ctx.miterLimit = 2;
        ctx.strokeStyle = rgba(theme.bgDeep, 0.92);
        ctx.lineWidth = Math.max(3.5, baseFontSize * 0.14);
        ctx.shadowColor = 'rgba(0, 0, 0, 0.85)';
        ctx.shadowBlur = baseFontSize * 0.25;
        ctx.shadowOffsetY = baseFontSize * 0.06;
        ctx.strokeText(item.word, -item.width / 2, 0);
        ctx.fillStyle = isActive ? theme.blueLight : theme.white;
        ctx.fillText(item.word, -item.width / 2, 0);
      } else {
        ctx.fillStyle = isActive ? theme.greenLight : theme.white;
        ctx.fillText(item.word, -item.width / 2, 0);
      }

      ctx.restore();
      cursorX += item.width + spaceW;
    }
  }

  ctx.restore();
}

export interface CompositionFrameOptions {
  ctx: CanvasRenderingContext2D;
  canvasW: number;
  canvasH: number;
  t: number;
  totalDuration?: number;
  scenes: SceneItem[];
  imagesBySceneId: Map<number, HTMLImageElement>;
  transcriptSegments: WhisperSegment[];
  captionStyle: CaptionStyle;
  stylePreset?: StylePresetId;
  contentNiche?: ContentNicheId;
  studioMode?: StudioMode;
  podcastMode?: boolean;
  rmsEnvelope?: number[];
  fps?: number;
  crossfadeSec?: number;
}

function drawSceneLayer(
  ctx: CanvasRenderingContext2D,
  canvasW: number,
  canvasH: number,
  scene: SceneItem,
  imagesBySceneId: Map<number, HTMLImageElement>,
  progress: number,
  t: number,
  alpha: number,
  stylePreset: StylePresetId | undefined,
  contentNiche: ContentNicheId | undefined,
  studioMode: StudioMode | undefined,
  audioEnergy: number,
  extraScale = 1,
  extraOffsetX = 0
): void {
  if (scene.sceneType === 'motion_graphic') {
    renderMotionGraphicScene(
      ctx,
      canvasW,
      canvasH,
      scene,
      progress,
      t,
      alpha,
      stylePreset,
      audioEnergy,
      contentNiche,
      studioMode
    );
    return;
  }

  const img = imagesBySceneId.get(scene.sceneId);
  if (img) {
    drawCoverWithKenBurns(
      ctx,
      img,
      canvasW,
      canvasH,
      progress,
      scene.cameraMotion,
      alpha,
      extraScale,
      extraOffsetX
    );
  }
}

export function renderCompositionFrame(opts: CompositionFrameOptions): void {
  const {
    ctx,
    canvasW,
    canvasH,
    t,
    scenes,
    imagesBySceneId,
    transcriptSegments,
    captionStyle,
    stylePreset,
    contentNiche,
    studioMode,
    podcastMode = true,
    rmsEnvelope,
    fps = 30,
    crossfadeSec = 0.35,
  } = opts;

  const theme = getColorTheme(stylePreset, contentNiche, studioMode);
  ctx.fillStyle = theme.bgDeep;
  ctx.fillRect(0, 0, canvasW, canvasH);

  if (scenes.length === 0) return;

  const totalDuration =
    opts.totalDuration ?? Math.max(scenes[scenes.length - 1].endSec, 1);

  const frameIdx = Math.floor(t * fps);
  const energy =
    rmsEnvelope && rmsEnvelope.length > 0
      ? rmsEnvelope[Math.min(rmsEnvelope.length - 1, Math.max(0, frameIdx))]
      : 0.35 + 0.2 * Math.sin(t * 6);

  let sceneIdx = scenes.findIndex((s) => t >= s.startSec && t < s.endSec);
  if (sceneIdx === -1) {
    sceneIdx = t < scenes[0].startSec ? 0 : scenes.length - 1;
  }

  const scene = scenes[sceneIdx];
  const sceneDur = Math.max(0.5, scene.endSec - scene.startSec);
  const sceneProgress = Math.min(1, Math.max(0, (t - scene.startSec) / sceneDur));

  // Subtle dynamic punch-zoom on scene entry (first 0.35s)
  const timeSinceStart = Math.max(0, t - scene.startSec);
  const entryScale =
    timeSinceStart < crossfadeSec
      ? 1 + 0.05 * (1 - easeOutCubic(timeSinceStart / crossfadeSec))
      : 1;

  drawSceneLayer(
    ctx,
    canvasW,
    canvasH,
    scene,
    imagesBySceneId,
    sceneProgress,
    t,
    1,
    stylePreset,
    contentNiche,
    studioMode,
    energy,
    entryScale,
    0
  );

  // Smooth 0.35s crossfade + subtle slide into next scene
  if (sceneIdx + 1 < scenes.length) {
    const nextScene = scenes[sceneIdx + 1];
    const timeToEnd = scene.endSec - t;
    if (timeToEnd >= 0 && timeToEnd <= crossfadeSec) {
      const fadeProgress = easeInOutSine(1 - timeToEnd / crossfadeSec);
      const slideOffset = canvasW * 0.025 * (1 - fadeProgress);
      drawSceneLayer(
        ctx,
        canvasW,
        canvasH,
        nextScene,
        imagesBySceneId,
        0,
        t,
        fadeProgress,
        stylePreset,
        contentNiche,
        studioMode,
        energy,
        1.04 - 0.04 * fadeProgress,
        slideOffset
      );
    }
  }

  if (podcastMode) {
    drawVignetteGradients(ctx, canvasW, canvasH);
    drawFloatingParticles(ctx, canvasW, canvasH, t);
    drawTopProgressBar(ctx, canvasW, canvasH, t / totalDuration, theme);
    drawAudioWaveform(ctx, canvasW, canvasH, t, energy, theme);
  }

  if (captionStyle !== 'off') {
    const activeSeg = transcriptSegments.find((seg) => t >= seg.start && t <= seg.end);
    const captionText = activeSeg?.text || scene.narrationText;
    const segStart = activeSeg ? activeSeg.start : scene.startSec;
    const segEnd = activeSeg ? activeSeg.end : scene.endSec;

    if (captionText) {
      drawReelsCaption(
        ctx,
        captionText,
        t,
        segStart,
        segEnd,
        canvasW,
        canvasH,
        captionStyle,
        stylePreset,
        contentNiche,
        studioMode
      );
    }
  }
}
