import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import {
  AlertTriangle,
  AudioWaveform,
  Captions,
  CloudUpload,
  Download,
  FileArchive,
  Film,
  ImagePlus,
  Loader2,
  Pause,
  Play,
  RefreshCw,
} from 'lucide-react';
import type {
  CameraMotion,
  CaptionStyle,
  MgTemplate,
  ProjectRecord,
  SceneItem,
} from '../types';
import { formatFilenameTimestamp } from '../lib/srt';
import { computeAudioRmsEnvelope, renderCompositionFrame } from '../lib/captionRenderer';
import { renderMotionGraphicScene } from '../lib/motionGraphics';
import { loadImageFromBlob } from '../lib/videoRenderer';

interface StoryboardTabProps {
  project: ProjectRecord;
  driveConfigured: boolean;
  isRendering: boolean;
  renderProgress: { percent: number; label: string };
  captionStyle: CaptionStyle;
  podcastMode: boolean;
  onChangeCaptionStyle: (style: CaptionStyle) => void;
  onTogglePodcastMode: (val: boolean) => void;
  onUpdateScene: (sceneId: number, patch: Partial<SceneItem>) => void;
  onRegenerateScene: (sceneId: number) => Promise<void>;
  onReplaceSceneImage: (sceneId: number, file: File) => void;
  onRenderMp4: () => Promise<void>;
  onDownloadZip: () => Promise<void>;
  onSaveToDrive: () => Promise<void>;
  isSavingDrive: boolean;
}

function formatClock(seconds: number): string {
  const s = Math.max(0, Math.floor(seconds));
  const mins = Math.floor(s / 60);
  const secs = s % 60;
  return `${String(mins).padStart(2, '0')}:${String(secs).padStart(2, '0')}`;
}

const LivePreviewPlayer: React.FC<{
  project: ProjectRecord;
  captionStyle: CaptionStyle;
  podcastMode: boolean;
}> = ({ project, captionStyle, podcastMode }) => {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const audioRef = useRef<HTMLAudioElement | null>(null);
  const rafRef = useRef<number | null>(null);
  const lastFrameTsRef = useRef<number>(0);

  const [isPlaying, setIsPlaying] = useState(false);
  const [currentTime, setCurrentTime] = useState(0);
  const [imagesBySceneId, setImagesBySceneId] = useState<Map<number, HTMLImageElement>>(
    () => new Map()
  );
  const [audioUrl, setAudioUrl] = useState<string | null>(null);
  const [rmsEnvelope, setRmsEnvelope] = useState<number[] | undefined>(undefined);

  const readyScenes = useMemo(
    () => project.scenes.filter((s) => s.sceneType === 'motion_graphic' || Boolean(s.imageBlob)),
    [project.scenes]
  );

  const totalDuration = useMemo(() => {
    if (readyScenes.length === 0) return 0;
    return Math.max(readyScenes[readyScenes.length - 1].endSec, 1);
  }, [readyScenes]);

  const previewW = project.aspectRatio === '9:16' ? 540 : 960;
  const previewH = project.aspectRatio === '9:16' ? 960 : 540;

  useEffect(() => {
    if (!project.audioBlob) {
      setAudioUrl(null);
      setRmsEnvelope(undefined);
      return;
    }
    const url = URL.createObjectURL(project.audioBlob);
    setAudioUrl(url);

    let cancelled = false;
    (async () => {
      try {
        const audioCtx = new AudioContext();
        const buf = await project.audioBlob!.arrayBuffer();
        const decoded = await audioCtx.decodeAudioData(buf);
        await audioCtx.close();
        if (!cancelled) {
          setRmsEnvelope(computeAudioRmsEnvelope(decoded, 30));
        }
      } catch {
        if (!cancelled) setRmsEnvelope(undefined);
      }
    })();

    return () => {
      cancelled = true;
      URL.revokeObjectURL(url);
    };
  }, [project.audioBlob]);

  useEffect(() => {
    let cancelled = false;
    (async () => {
      const photoScenes = readyScenes.filter((s) => s.sceneType !== 'motion_graphic' && s.imageBlob);
      if (photoScenes.length === 0) {
        setImagesBySceneId(new Map());
        return;
      }
      try {
        const nextMap = new Map<number, HTMLImageElement>();
        await Promise.all(
          photoScenes.map(async (s) => {
            const img = await loadImageFromBlob(s.imageBlob!);
            nextMap.set(s.sceneId, img);
          })
        );
        if (!cancelled) setImagesBySceneId(nextMap);
      } catch {
        if (!cancelled) setImagesBySceneId(new Map());
      }
    })();
    return () => {
      cancelled = true;
    };
  }, [readyScenes]);

  const drawFrameAt = useCallback(
    (t: number) => {
      const canvas = canvasRef.current;
      if (!canvas) return;
      const ctx = canvas.getContext('2d');
      if (!ctx) return;

      renderCompositionFrame({
        ctx,
        canvasW: previewW,
        canvasH: previewH,
        t,
        totalDuration,
        scenes: readyScenes,
        imagesBySceneId,
        transcriptSegments: project.transcriptSegments,
        captionStyle,
        stylePreset: project.stylePreset,
        contentNiche: project.contentNiche,
        studioMode: project.studioMode,
        podcastMode,
        rmsEnvelope,
        fps: 30,
        crossfadeSec: 0.35,
      });
    },
    [
      previewW,
      previewH,
      totalDuration,
      readyScenes,
      imagesBySceneId,
      project.transcriptSegments,
      project.stylePreset,
      project.contentNiche,
      project.studioMode,
      captionStyle,
      podcastMode,
      rmsEnvelope,
    ]
  );

  // Redraw immediately when paused or parameters change
  useEffect(() => {
    drawFrameAt(currentTime);
  }, [currentTime, drawFrameAt]);

  // Playback loop
  useEffect(() => {
    if (!isPlaying) {
      if (rafRef.current) cancelAnimationFrame(rafRef.current);
      return;
    }

    lastFrameTsRef.current = performance.now();

    const tick = (now: number) => {
      const audio = audioRef.current;
      let nextTime = currentTime;

      if (audio && audioUrl && !audio.paused) {
        nextTime = audio.currentTime;
      } else {
        const dt = (now - lastFrameTsRef.current) / 1000;
        lastFrameTsRef.current = now;
        nextTime = currentTime + dt;
      }

      if (nextTime >= totalDuration) {
        setIsPlaying(false);
        setCurrentTime(0);
        if (audio) {
          audio.pause();
          audio.currentTime = 0;
        }
        drawFrameAt(0);
        return;
      }

      setCurrentTime(nextTime);
      drawFrameAt(nextTime);
      rafRef.current = requestAnimationFrame(tick);
    };

    rafRef.current = requestAnimationFrame(tick);
    return () => {
      if (rafRef.current) cancelAnimationFrame(rafRef.current);
    };
  }, [isPlaying, audioUrl, totalDuration, currentTime, drawFrameAt]);

  const togglePlay = async () => {
    if (readyScenes.length === 0) return;
    const audio = audioRef.current;
    if (isPlaying) {
      audio?.pause();
      setIsPlaying(false);
    } else {
      if (audio && audioUrl) {
        audio.currentTime = currentTime >= totalDuration ? 0 : currentTime;
        await audio.play().catch(() => {});
      }
      lastFrameTsRef.current = performance.now();
      setIsPlaying(true);
    }
  };

  const handleSeek = (e: React.ChangeEvent<HTMLInputElement>) => {
    const val = Number(e.target.value);
    setCurrentTime(val);
    if (audioRef.current) {
      audioRef.current.currentTime = val;
    }
    drawFrameAt(val);
  };

  if (readyScenes.length === 0) return null;

  return (
    <div className="rounded-xl border border-zinc-800 bg-zinc-900/70 p-4">
      <div className="flex flex-wrap items-center justify-between gap-2 mb-3">
        <div>
          <h2 className="text-sm font-semibold text-zinc-100">Live Full-Video Preview</h2>
          <p className="text-[11px] text-zinc-400">
            Real-time Canvas preview with Ken Burns motion, 0.35s crossfades, and Reels Motion
            Typography
          </p>
        </div>
        <span className="rounded-full bg-zinc-800 px-2.5 py-1 text-[11px] font-medium text-zinc-300">
          {project.aspectRatio} • {readyScenes.length} scenes • {formatClock(totalDuration)}
        </span>
      </div>

      <div className="flex flex-col items-center gap-3">
        <div
          className={`overflow-hidden rounded-xl border border-zinc-800 bg-black shadow-2xl ${
            project.aspectRatio === '9:16' ? 'w-full max-w-[290px] aspect-[9/16]' : 'w-full max-w-2xl aspect-video'
          }`}
        >
          <canvas
            ref={canvasRef}
            width={previewW}
            height={previewH}
            onClick={togglePlay}
            className="h-full w-full cursor-pointer object-contain"
          />
        </div>

        {audioUrl && <audio ref={audioRef} src={audioUrl} preload="auto" className="hidden" />}

        <div className="flex w-full max-w-2xl items-center gap-3 rounded-lg border border-zinc-800 bg-zinc-950 px-3 py-2">
          <button
            type="button"
            onClick={togglePlay}
            className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-violet-600 text-white hover:bg-violet-500"
          >
            {isPlaying ? <Pause className="h-4 w-4" /> : <Play className="h-4 w-4 ml-0.5" />}
          </button>

          <span className="w-11 text-right font-mono text-[11px] text-zinc-300">
            {formatClock(currentTime)}
          </span>

          <input
            type="range"
            min={0}
            max={totalDuration}
            step={0.05}
            value={Math.min(currentTime, totalDuration)}
            onChange={handleSeek}
            className="flex-1 accent-violet-500 cursor-pointer"
          />

          <span className="w-11 font-mono text-[11px] text-zinc-500">
            {formatClock(totalDuration)}
          </span>
        </div>
      </div>
    </div>
  );
};

const MG_TEMPLATE_LABELS: Record<MgTemplate, string> = {
  kinetic_title: 'Kinetic Title',
  stat_counter: 'Stat Counter',
  callout_card: 'Callout Card',
  bullet_list: 'Bullet List',
  comparison: 'Comparison',
  timeline_flow: 'Timeline Flow',
  bar_chart: 'Bar Chart',
  quote_pull: 'Quote Pull',
  myth_vs_fact: 'Myth vs Fact',
  spotlight_word: 'Spotlight Word',
  line_graph: 'Line Graph',
  donut_breakdown: 'Donut Breakdown',
  checklist_reveal: 'Checklist Reveal',
  headline_highlight: 'Headline Highlight',
  dual_metric: 'Dual Metric',
  warning_alert: 'Warning Alert',
  pyramid_hierarchy: 'Pyramid Hierarchy',
  chapter_stamp: 'Chapter Stamp',
  sales_funnel: 'Sales Funnel',
  location_pin_card: 'Location Pin Card',
  swot_matrix: 'SWOT Matrix',
  lesson_framework: 'Lesson Framework',
  impact_counter: 'Impact Counter',
  editorial_breaking: 'Editorial Breaking',
};

const SceneCard: React.FC<{
  scene: SceneItem;
  aspectRatio: '9:16' | '16:9';
  stylePreset: ProjectRecord['stylePreset'];
  contentNiche?: ProjectRecord['contentNiche'];
  studioMode?: ProjectRecord['studioMode'];
  onUpdateScene: (sceneId: number, patch: Partial<SceneItem>) => void;
  onRegenerateScene: (sceneId: number) => Promise<void>;
  onReplaceSceneImage: (sceneId: number, file: File) => void;
}> = ({
  scene,
  aspectRatio,
  stylePreset,
  contentNiche,
  studioMode,
  onUpdateScene,
  onRegenerateScene,
  onReplaceSceneImage,
}) => {
  const [imgUrl, setImgUrl] = useState<string | null>(null);
  const mgCanvasRef = useRef<HTMLCanvasElement | null>(null);

  useEffect(() => {
    if (!scene.imageBlob) {
      setImgUrl(null);
      return;
    }
    const url = URL.createObjectURL(scene.imageBlob);
    setImgUrl(url);
    return () => URL.revokeObjectURL(url);
  }, [scene.imageBlob]);

  useEffect(() => {
    if (scene.sceneType !== 'motion_graphic') return;
    const canvas = mgCanvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;
    renderMotionGraphicScene(
      ctx,
      canvas.width,
      canvas.height,
      scene,
      0.78,
      1.5,
      1,
      stylePreset,
      0.3,
      contentNiche,
      studioMode
    );
  }, [scene, stylePreset, contentNiche, studioMode]);

  const timeRange = `${formatFilenameTimestamp(scene.startSec).replace('-', ':')} → ${formatFilenameTimestamp(
    scene.endSec
  ).replace('-', ':')}`;

  const isMg = scene.sceneType === 'motion_graphic';
  const modeSelectValue = isMg ? `mg:${scene.mgTemplate || 'kinetic_title'}` : 'photo';

  const handleModeChange = (val: string) => {
    if (val === 'photo') {
      onUpdateScene(scene.sceneId, {
        sceneType: 'photo',
        status: scene.imageBlob ? 'done' : 'pending',
      });
    } else if (val.startsWith('mg:')) {
      const tpl = val.slice(3) as MgTemplate;
      onUpdateScene(scene.sceneId, {
        sceneType: 'motion_graphic',
        mgTemplate: tpl,
        mgData: scene.mgData ?? {
          badge: 'INSIGHT',
          headline: scene.narrationText,
        },
        status: 'done',
      });
    }
  };

  return (
    <div className="flex flex-col rounded-xl border border-zinc-800 bg-zinc-900/70 overflow-hidden">
      <div
        className={`relative w-full bg-zinc-950 flex items-center justify-center overflow-hidden ${
          aspectRatio === '9:16' ? 'aspect-[9/16] max-h-80' : 'aspect-video'
        }`}
      >
        {isMg ? (
          <canvas
            ref={mgCanvasRef}
            width={aspectRatio === '9:16' ? 360 : 640}
            height={aspectRatio === '9:16' ? 640 : 360}
            className="h-full w-full object-cover"
          />
        ) : imgUrl ? (
          <img
            src={imgUrl}
            alt={`Scene ${scene.sceneId}`}
            className="h-full w-full object-cover"
          />
        ) : (
          <div className="flex flex-col items-center gap-2 p-4 text-center text-xs text-zinc-500">
            {scene.status === 'generating' ? (
              <>
                <Loader2 className="h-6 w-6 animate-spin text-violet-400" />
                <span>Generating FLUX image...</span>
              </>
            ) : scene.status === 'error' ? (
              <>
                <AlertTriangle className="h-6 w-6 text-red-400" />
                <span className="text-red-300">{scene.errorMessage || 'Generation failed'}</span>
              </>
            ) : (
              <span>No image yet — click Regen</span>
            )}
          </div>
        )}

        {scene.status === 'generating' && imgUrl && !isMg && (
          <div className="absolute inset-0 flex items-center justify-center bg-zinc-950/70 backdrop-blur-xs">
            <Loader2 className="h-7 w-7 animate-spin text-violet-400" />
          </div>
        )}

        <div className="absolute top-2.5 left-2.5 flex items-center gap-1.5 rounded-md bg-zinc-950/80 px-2 py-1 text-xs font-semibold text-zinc-100 backdrop-blur-xs">
          <span>#{String(scene.sceneId).padStart(2, '0')}</span>
          <span className="text-zinc-400 font-normal">{timeRange}</span>
        </div>

        <div
          className={`absolute top-2.5 right-2.5 rounded-md px-2 py-0.5 text-[10px] font-semibold backdrop-blur-xs ${
            isMg
              ? 'bg-cyan-500/20 text-cyan-200 border border-cyan-500/40'
              : 'bg-violet-500/20 text-violet-200 border border-violet-500/40'
          }`}
        >
          {isMg ? `MG: ${MG_TEMPLATE_LABELS[scene.mgTemplate || 'kinetic_title']}` : 'Photo'}
        </div>
      </div>

      <div className="flex flex-1 flex-col gap-3 p-4">
        <div className="flex items-center justify-between gap-2">
          <span className="text-[11px] font-medium uppercase tracking-wider text-zinc-500">
            Scene Type
          </span>
          <select
            value={modeSelectValue}
            onChange={(e) => handleModeChange(e.target.value)}
            className="rounded-lg border border-zinc-800 bg-zinc-950 px-2 py-1 text-xs text-zinc-200 focus:border-violet-500 focus:outline-none"
          >
            <option value="photo">Photo (FLUX AI)</option>
            <optgroup label="Editorial & Hooks">
              <option value="mg:kinetic_title">MG: Kinetic Title</option>
              <option value="mg:headline_highlight">MG: Headline Highlight</option>
              <option value="mg:spotlight_word">MG: Spotlight Word</option>
              <option value="mg:quote_pull">MG: Quote Pull</option>
              <option value="mg:callout_card">MG: Callout Card</option>
              <option value="mg:chapter_stamp">MG: Chapter Stamp</option>
              <option value="mg:editorial_breaking">MG: Editorial Breaking</option>
            </optgroup>
            <optgroup label="Data & Charts">
              <option value="mg:stat_counter">MG: Stat Counter</option>
              <option value="mg:impact_counter">MG: Impact Counter</option>
              <option value="mg:dual_metric">MG: Dual Metric</option>
              <option value="mg:bar_chart">MG: Bar Chart</option>
              <option value="mg:line_graph">MG: Line Graph</option>
              <option value="mg:donut_breakdown">MG: Donut Breakdown</option>
            </optgroup>
            <optgroup label="Lists & Frameworks">
              <option value="mg:bullet_list">MG: Bullet List</option>
              <option value="mg:checklist_reveal">MG: Checklist Reveal</option>
              <option value="mg:timeline_flow">MG: Timeline Flow</option>
              <option value="mg:pyramid_hierarchy">MG: Pyramid Hierarchy</option>
              <option value="mg:lesson_framework">MG: Lesson Framework</option>
              <option value="mg:swot_matrix">MG: SWOT Matrix</option>
            </optgroup>
            <optgroup label="Niche, Comparisons & Alerts">
              <option value="mg:sales_funnel">MG: Sales Funnel</option>
              <option value="mg:location_pin_card">MG: Location Pin Card</option>
              <option value="mg:comparison">MG: Comparison</option>
              <option value="mg:myth_vs_fact">MG: Myth vs Fact</option>
              <option value="mg:warning_alert">MG: Warning Alert</option>
            </optgroup>
          </select>
        </div>

        <div>
          <span className="text-[11px] font-medium uppercase tracking-wider text-zinc-500">
            Narration
          </span>
          <p className="mt-0.5 text-xs text-zinc-200 line-clamp-2">
            {scene.narrationText || '(No narration text)'}
          </p>
        </div>

        {isMg ? (
          <div className="flex-1 space-y-2">
            <div className="grid grid-cols-2 gap-2">
              <input
                type="text"
                value={scene.mgData?.badge ?? ''}
                onChange={(e) =>
                  onUpdateScene(scene.sceneId, {
                    mgData: { ...scene.mgData, badge: e.target.value },
                  })
                }
                placeholder="Badge (e.g. PRO TIP)"
                className="rounded-lg border border-zinc-800 bg-zinc-950 px-2.5 py-1.5 text-xs text-zinc-200 focus:border-cyan-500 focus:outline-none"
              />
              {(scene.mgTemplate === 'stat_counter' ||
                scene.mgTemplate === 'spotlight_word' ||
                scene.mgTemplate === 'chapter_stamp' ||
                scene.mgTemplate === 'line_graph' ||
                scene.mgTemplate === 'donut_breakdown' ||
                scene.mgTemplate === 'impact_counter') && (
                <input
                  type="text"
                  value={scene.mgData?.highlightValue ?? ''}
                  onChange={(e) =>
                    onUpdateScene(scene.sceneId, {
                      mgData: { ...scene.mgData, highlightValue: e.target.value },
                    })
                  }
                  placeholder={
                    scene.mgTemplate === 'spotlight_word'
                      ? 'Key word (1-3 words)'
                      : scene.mgTemplate === 'chapter_stamp'
                      ? 'Stamp (e.g. 01)'
                      : 'Value (e.g. 95%)'
                  }
                  className="rounded-lg border border-zinc-800 bg-zinc-950 px-2.5 py-1.5 text-xs text-cyan-300 font-semibold focus:border-cyan-500 focus:outline-none"
                />
              )}
            </div>

            <textarea
              rows={2}
              value={scene.mgData?.headline ?? ''}
              onChange={(e) =>
                onUpdateScene(scene.sceneId, {
                  mgData: { ...scene.mgData, headline: e.target.value },
                })
              }
              placeholder="Headline / Key takeaway..."
              className="w-full rounded-lg border border-zinc-800 bg-zinc-950 p-2 text-xs text-zinc-200 focus:border-cyan-500 focus:outline-none"
            />

            {(scene.mgTemplate === 'bullet_list' ||
              scene.mgTemplate === 'comparison' ||
              scene.mgTemplate === 'timeline_flow' ||
              scene.mgTemplate === 'bar_chart' ||
              scene.mgTemplate === 'myth_vs_fact' ||
              scene.mgTemplate === 'checklist_reveal' ||
              scene.mgTemplate === 'donut_breakdown' ||
              scene.mgTemplate === 'dual_metric' ||
              scene.mgTemplate === 'pyramid_hierarchy' ||
              scene.mgTemplate === 'sales_funnel' ||
              scene.mgTemplate === 'location_pin_card' ||
              scene.mgTemplate === 'swot_matrix' ||
              scene.mgTemplate === 'lesson_framework' ||
              scene.mgTemplate === 'editorial_breaking') && (
              <textarea
                rows={2}
                value={(scene.mgData?.items || []).join('\n')}
                onChange={(e) =>
                  onUpdateScene(scene.sceneId, {
                    mgData: {
                      ...scene.mgData,
                      items: e.target.value.split('\n').map((s) => s.trim()),
                    },
                  })
                }
                placeholder={
                  scene.mgTemplate === 'comparison' ||
                  scene.mgTemplate === 'myth_vs_fact' ||
                  scene.mgTemplate === 'dual_metric'
                    ? 'Line 1: Left / Myth\nLine 2: Right / Fact'
                    : 'One item per line (max 3-4)'
                }
                className="w-full rounded-lg border border-zinc-800 bg-zinc-950 p-2 text-xs text-zinc-200 focus:border-cyan-500 focus:outline-none"
              />
            )}

            {(scene.mgTemplate === 'bar_chart' ||
              scene.mgTemplate === 'line_graph' ||
              scene.mgTemplate === 'donut_breakdown' ||
              scene.mgTemplate === 'sales_funnel') && (
              <input
                type="text"
                value={(scene.mgData?.chartValues || []).join(', ')}
                onChange={(e) =>
                  onUpdateScene(scene.sceneId, {
                    mgData: {
                      ...scene.mgData,
                      chartValues: e.target.value
                        .split(',')
                        .map((v) => Number(v.trim()))
                        .filter((n) => Number.isFinite(n)),
                    },
                  })
                }
                placeholder="Chart values 0-100 (e.g. 25, 50, 75, 92)"
                className="w-full rounded-lg border border-zinc-800 bg-zinc-950 px-2.5 py-1.5 text-xs text-zinc-200 focus:border-cyan-500 focus:outline-none"
              />
            )}
          </div>
        ) : (
          <>
            <div className="flex-1">
              <label className="text-[11px] font-medium uppercase tracking-wider text-zinc-500">
                Visual Prompt (English)
              </label>
              <textarea
                rows={3}
                value={scene.visualPromptEn}
                onChange={(e) => onUpdateScene(scene.sceneId, { visualPromptEn: e.target.value })}
                className="mt-1 w-full rounded-lg border border-zinc-800 bg-zinc-950 p-2 text-xs text-zinc-200 focus:border-violet-500 focus:outline-none"
              />
            </div>

            <div className="flex items-center justify-between gap-2">
              <select
                value={scene.cameraMotion}
                onChange={(e) =>
                  onUpdateScene(scene.sceneId, { cameraMotion: e.target.value as CameraMotion })
                }
                className="rounded-lg border border-zinc-800 bg-zinc-950 px-2.5 py-1.5 text-xs text-zinc-200 focus:border-violet-500 focus:outline-none"
              >
                <option value="zoom_in">Zoom In</option>
                <option value="zoom_out">Zoom Out</option>
                <option value="pan_left">Pan Left</option>
                <option value="pan_right">Pan Right</option>
              </select>

              <div className="flex items-center gap-1.5">
                <button
                  type="button"
                  disabled={scene.status === 'generating'}
                  onClick={() => onRegenerateScene(scene.sceneId)}
                  title="Regenerate Scene Image"
                  className="inline-flex items-center gap-1 rounded-lg border border-zinc-700 bg-zinc-800 px-2.5 py-1.5 text-xs font-medium text-zinc-200 hover:bg-zinc-700 disabled:opacity-50"
                >
                  <RefreshCw
                    className={`h-3.5 w-3.5 ${scene.status === 'generating' ? 'animate-spin' : ''}`}
                  />
                  Regen
                </button>

                <label
                  title="Upload Custom Image"
                  className="inline-flex cursor-pointer items-center gap-1 rounded-lg border border-zinc-700 bg-zinc-800 px-2.5 py-1.5 text-xs font-medium text-zinc-200 hover:bg-zinc-700"
                >
                  <ImagePlus className="h-3.5 w-3.5" />
                  Replace
                  <input
                    type="file"
                    accept="image/png,image/jpeg,image/webp"
                    onChange={(e) => {
                      const file = e.target.files?.[0];
                      if (file) onReplaceSceneImage(scene.sceneId, file);
                    }}
                    className="hidden"
                  />
                </label>
              </div>
            </div>
          </>
        )}
      </div>
    </div>
  );
};

export const StoryboardTab: React.FC<StoryboardTabProps> = ({
  project,
  driveConfigured,
  isRendering,
  renderProgress,
  captionStyle,
  podcastMode,
  onChangeCaptionStyle,
  onTogglePodcastMode,
  onUpdateScene,
  onRegenerateScene,
  onReplaceSceneImage,
  onRenderMp4,
  onDownloadZip,
  onSaveToDrive,
  isSavingDrive,
}) => {
  const readyCount = useMemo(
    () =>
      project.scenes.filter((s) => s.sceneType === 'motion_graphic' || Boolean(s.imageBlob))
        .length,
    [project.scenes]
  );

  const [renderedVideoUrl, setRenderedVideoUrl] = useState<string | null>(null);
  useEffect(() => {
    if (!project.renderedVideoBlob) {
      setRenderedVideoUrl(null);
      return;
    }
    const url = URL.createObjectURL(project.renderedVideoBlob);
    setRenderedVideoUrl(url);
    return () => URL.revokeObjectURL(url);
  }, [project.renderedVideoBlob]);

  return (
    <div className="space-y-6">
      {/* Top Export & Render Bar */}
      <div className="flex flex-wrap items-center justify-between gap-4 rounded-xl border border-zinc-800 bg-zinc-900/80 p-4">
        <div className="flex flex-wrap items-center gap-3">
          <div className="inline-flex items-center gap-2 rounded-lg border border-zinc-700 bg-zinc-950 px-3 py-1.5">
            <Captions className="h-4 w-4 text-violet-400" />
            <span className="text-xs font-medium text-zinc-400">Captions:</span>
            <select
              value={captionStyle}
              onChange={(e) => onChangeCaptionStyle(e.target.value as CaptionStyle)}
              className="bg-transparent text-xs font-semibold text-zinc-100 focus:outline-none cursor-pointer"
            >
              <option value="bold_pop" className="bg-zinc-900">
                Bold Pop (Reels)
              </option>
              <option value="highlight_pill" className="bg-zinc-900">
                Highlight Pill
              </option>
              <option value="clean_minimal" className="bg-zinc-900">
                Clean Minimal
              </option>
              <option value="off" className="bg-zinc-900">
                Off (Clean Video)
              </option>
            </select>
          </div>

          <button
            type="button"
            onClick={() => onTogglePodcastMode(!podcastMode)}
            title="Toggle Waveform, Top Progress Bar & Floating Particles"
            className={`inline-flex items-center gap-1.5 rounded-lg border px-3 py-1.5 text-xs font-medium transition ${
              podcastMode
                ? 'border-violet-500 bg-violet-500/15 text-violet-200'
                : 'border-zinc-700 bg-zinc-950 text-zinc-400 hover:text-zinc-200'
            }`}
          >
            <AudioWaveform className="h-3.5 w-3.5" />
            Podcast GFX: {podcastMode ? 'ON' : 'OFF'}
          </button>

          <span className="text-xs text-zinc-400">
            {readyCount} / {project.scenes.length} scenes ready
          </span>

          {project.transcriptionEngine && (
            <span
              className={`rounded-full px-2.5 py-0.5 text-[11px] font-semibold ${
                project.transcriptionEngine === 'gemini'
                  ? 'bg-violet-500/20 text-violet-200 border border-violet-500/40'
                  : 'bg-zinc-800 text-zinc-300 border border-zinc-700'
              }`}
            >
              {project.transcriptionEngine === 'gemini'
                ? 'Transcribed by Gemini 3.5 Flash'
                : 'Transcribed by Cloudflare Whisper'}
            </span>
          )}
        </div>

        <div className="flex flex-wrap items-center gap-2.5">
          <button
            type="button"
            disabled={isRendering || readyCount === 0}
            onClick={onRenderMp4}
            className="inline-flex items-center gap-2 rounded-lg bg-violet-600 px-4 py-2 text-xs font-semibold text-white transition hover:bg-violet-500 disabled:opacity-50"
          >
            {isRendering ? (
              <Loader2 className="h-4 w-4 animate-spin" />
            ) : (
              <Film className="h-4 w-4" />
            )}
            {isRendering ? `Rendering ${renderProgress.percent}%` : 'Render & Download MP4'}
          </button>

          <button
            type="button"
            disabled={project.scenes.length === 0}
            onClick={onDownloadZip}
            className="inline-flex items-center gap-2 rounded-lg border border-zinc-700 bg-zinc-800 px-4 py-2 text-xs font-semibold text-zinc-100 transition hover:bg-zinc-700 disabled:opacity-50"
          >
            <FileArchive className="h-4 w-4 text-emerald-400" />
            Download Premiere Pro ZIP (Instant)
          </button>

          <button
            type="button"
            disabled={!driveConfigured || isSavingDrive || project.scenes.length === 0}
            onClick={onSaveToDrive}
            title={
              driveConfigured
                ? 'Backup project to Google Drive'
                : 'Set VITE_GOOGLE_CLIENT_ID in .env to enable Google Drive'
            }
            className="inline-flex items-center gap-2 rounded-lg border border-zinc-700 bg-zinc-800 px-4 py-2 text-xs font-semibold text-zinc-100 transition hover:bg-zinc-700 disabled:opacity-50"
          >
            {isSavingDrive ? (
              <Loader2 className="h-4 w-4 animate-spin" />
            ) : (
              <CloudUpload className="h-4 w-4 text-sky-400" />
            )}
            {isSavingDrive ? 'Saving...' : 'Save to Google Drive'}
          </button>
        </div>
      </div>

      {/* Render Progress Banner */}
      {isRendering && (
        <div className="rounded-xl border border-violet-500/40 bg-violet-950/20 p-4">
          <div className="flex items-center justify-between text-xs">
            <span className="font-medium text-violet-200">{renderProgress.label}</span>
            <span className="font-semibold text-violet-300">{renderProgress.percent}%</span>
          </div>
          <div className="mt-2 h-2 w-full overflow-hidden rounded-full bg-zinc-800">
            <div
              className="h-full bg-violet-500 transition-all duration-200"
              style={{ width: `${renderProgress.percent}%` }}
            />
          </div>
          <p className="mt-2 text-[11px] text-amber-300/90">
            Please keep this Chrome tab open and active during WebCodecs 1080p MP4 rendering.
          </p>
        </div>
      )}

      {/* Rendered MP4 Preview */}
      {renderedVideoUrl && !isRendering && (
        <div className="rounded-xl border border-emerald-500/30 bg-emerald-950/10 p-4">
          <div className="flex flex-wrap items-center justify-between gap-3 mb-3">
            <span className="text-xs font-semibold text-emerald-300">
              Latest Rendered MP4 Ready
            </span>
            <a
              href={renderedVideoUrl}
              download={`${project.name.replace(/[^\w-]+/g, '_') || 'sceneflow'}.mp4`}
              className="inline-flex items-center gap-1.5 rounded-lg bg-emerald-600 px-3 py-1.5 text-xs font-semibold text-white hover:bg-emerald-500"
            >
              <Download className="h-3.5 w-3.5" />
              Download MP4 Again
            </a>
          </div>
          <video
            controls
            src={renderedVideoUrl}
            className="max-h-96 w-full rounded-lg bg-black"
          />
        </div>
      )}

      {/* Instant Live Full-Video Preview Player */}
      <LivePreviewPlayer
        project={project}
        captionStyle={captionStyle}
        podcastMode={podcastMode}
      />

      {/* Scene Cards Grid */}
      {project.scenes.length === 0 ? (
        <div className="rounded-xl border border-dashed border-zinc-800 bg-zinc-900/30 p-12 text-center">
          <p className="text-sm text-zinc-400">
            No scenes generated yet. Go to <strong>Create Project</strong> and click{' '}
            <strong>Generate All Scenes</strong>.
          </p>
        </div>
      ) : (
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
          {project.scenes.map((scene) => (
            <SceneCard
              key={scene.sceneId}
              scene={scene}
              aspectRatio={project.aspectRatio}
              stylePreset={project.stylePreset}
              contentNiche={project.contentNiche}
              studioMode={project.studioMode}
              onUpdateScene={onUpdateScene}
              onRegenerateScene={onRegenerateScene}
              onReplaceSceneImage={onReplaceSceneImage}
            />
          ))}
        </div>
      )}
    </div>
  );
};
