import { Muxer, ArrayBufferTarget } from 'mp4-muxer';
import type { AspectRatio, CameraMotion, SceneItem, WhisperSegment } from '../types';

export interface RenderVideoOptions {
  aspectRatio: AspectRatio;
  scenes: SceneItem[];
  transcriptSegments: WhisperSegment[];
  audioBlob?: Blob;
  burnCaptions: boolean;
  onProgress: (percent: number, stageLabel: string) => void;
}

function loadImageFromBlob(blob: Blob): Promise<HTMLImageElement> {
  return new Promise((resolve, reject) => {
    const url = URL.createObjectURL(blob);
    const img = new Image();
    img.onload = () => {
      URL.revokeObjectURL(url);
      resolve(img);
    };
    img.onerror = () => {
      URL.revokeObjectURL(url);
      reject(new Error('Failed to decode scene image for rendering.'));
    };
    img.src = url;
  });
}

function drawCoverWithKenBurns(
  ctx: CanvasRenderingContext2D,
  img: HTMLImageElement,
  canvasW: number,
  canvasH: number,
  progress: number, // 0..1
  motion: CameraMotion,
  alpha = 1
) {
  ctx.save();
  ctx.globalAlpha = alpha;

  const imgAspect = img.naturalWidth / img.naturalHeight;
  const canvasAspect = canvasW / canvasH;

  let baseW: number;
  let baseH: number;
  if (imgAspect > canvasAspect) {
    baseH = canvasH;
    baseW = canvasH * imgAspect;
  } else {
    baseW = canvasW;
    baseH = canvasW / imgAspect;
  }

  let scale = 1.0;
  let offsetX = 0;
  const maxPan = 0.05;

  switch (motion) {
    case 'zoom_in':
      scale = 1.0 + 0.12 * progress;
      break;
    case 'zoom_out':
      scale = 1.12 - 0.12 * progress;
      break;
    case 'pan_left':
      scale = 1.12;
      offsetX = canvasW * maxPan * (1 - 2 * progress);
      break;
    case 'pan_right':
      scale = 1.12;
      offsetX = canvasW * maxPan * (-1 + 2 * progress);
      break;
  }

  const drawW = baseW * scale;
  const drawH = baseH * scale;
  const x = (canvasW - drawW) / 2 + offsetX;
  const y = (canvasH - drawH) / 2;

  ctx.drawImage(img, x, y, drawW, drawH);
  ctx.restore();
}

function wrapTextLines(
  ctx: CanvasRenderingContext2D,
  text: string,
  maxWidth: number
): string[] {
  const words = text.trim().split(/\s+/);
  const lines: string[] = [];
  let current = '';

  for (const word of words) {
    const test = current ? `${current} ${word}` : word;
    if (ctx.measureText(test).width <= maxWidth) {
      current = test;
    } else {
      if (current) lines.push(current);
      current = word;
    }
  }
  if (current) lines.push(current);
  return lines;
}

function drawCaptionOverlay(
  ctx: CanvasRenderingContext2D,
  text: string,
  canvasW: number,
  canvasH: number
) {
  if (!text.trim()) return;

  ctx.save();
  const fontSize = canvasW < canvasH ? 42 : 40;
  ctx.font = `600 ${fontSize}px "Hind Siliguri", "Inter", sans-serif`;
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';

  const maxTextW = canvasW * 0.84;
  const lines = wrapTextLines(ctx, text, maxTextW);
  const lineHeight = fontSize * 1.32;
  const padX = 28;
  const padY = 16;

  const widest = Math.max(...lines.map((l) => ctx.measureText(l).width), 80);
  const boxW = Math.min(canvasW * 0.92, widest + padX * 2);
  const boxH = lines.length * lineHeight + padY * 2;
  const boxX = (canvasW - boxW) / 2;
  const anchorY = canvasW < canvasH ? canvasH * 0.8 : canvasH * 0.84;
  const boxY = anchorY - boxH / 2;

  // Rounded dark translucent backdrop
  ctx.fillStyle = 'rgba(9, 9, 11, 0.72)';
  ctx.beginPath();
  ctx.roundRect(boxX, boxY, boxW, boxH, 16);
  ctx.fill();

  ctx.strokeStyle = 'rgba(255, 255, 255, 0.14)';
  ctx.lineWidth = 2;
  ctx.stroke();

  ctx.fillStyle = '#ffffff';
  ctx.shadowColor = 'rgba(0, 0, 0, 0.85)';
  ctx.shadowBlur = 6;
  ctx.shadowOffsetY = 2;

  lines.forEach((line, idx) => {
    const lineY = boxY + padY + lineHeight * (idx + 0.5);
    ctx.fillText(line, canvasW / 2, lineY);
  });

  ctx.restore();
}

export async function renderProjectMp4(options: RenderVideoOptions): Promise<Blob> {
  if (typeof VideoEncoder === 'undefined') {
    throw new Error(
      'WebCodecs VideoEncoder is not supported in this browser. Please use Chrome/Edge desktop.'
    );
  }

  const readyScenes = options.scenes.filter((s) => Boolean(s.imageBlob));
  if (readyScenes.length === 0) {
    throw new Error('No generated scene images found to render.');
  }

  const width = options.aspectRatio === '9:16' ? 1080 : 1920;
  const height = options.aspectRatio === '9:16' ? 1920 : 1080;
  const fps = 30;
  const crossfadeSec = 0.35;

  // Ensure Google Fonts (Hind Siliguri + Inter) are loaded before drawing captions
  if (options.burnCaptions && document.fonts?.ready) {
    await document.fonts.ready;
  }

  // Request Screen Wake Lock so Chrome doesn't sleep mid-render
  let wakeLock: WakeLockSentinel | null = null;
  try {
    if ('wakeLock' in navigator) {
      wakeLock = await navigator.wakeLock.request('screen');
    }
  } catch {
    // Non-fatal if denied
  }

  try {
    options.onProgress(2, 'Loading scene images...');
    const loadedImages = await Promise.all(
      readyScenes.map((s) => loadImageFromBlob(s.imageBlob!))
    );

    // Decode audio if present
    let decodedAudio: AudioBuffer | null = null;
    if (options.audioBlob) {
      options.onProgress(6, 'Decoding voiceover audio...');
      const audioCtx = new AudioContext();
      try {
        const arrBuf = await options.audioBlob.arrayBuffer();
        decodedAudio = await audioCtx.decodeAudioData(arrBuf);
      } finally {
        await audioCtx.close();
      }
    }

    const lastSceneEnd = readyScenes[readyScenes.length - 1].endSec;
    const totalDuration = Math.max(lastSceneEnd, decodedAudio?.duration ?? lastSceneEnd, 1);
    const totalFrames = Math.ceil(totalDuration * fps);

    const muxerTarget = new ArrayBufferTarget();
    const muxer = new Muxer({
      target: muxerTarget,
      video: {
        codec: 'avc',
        width,
        height,
      },
      audio: decodedAudio
        ? {
            codec: 'aac',
            numberOfChannels: Math.min(2, decodedAudio.numberOfChannels),
            sampleRate: decodedAudio.sampleRate,
          }
        : undefined,
      fastStart: 'in-memory',
    });

    let encoderError: Error | null = null;

    const videoEncoder = new VideoEncoder({
      output: (chunk, meta) => muxer.addVideoChunk(chunk, meta),
      error: (err) => {
        encoderError = err instanceof Error ? err : new Error('VideoEncoder error');
      },
    });

    videoEncoder.configure({
      codec: 'avc1.640028', // High Profile Level 4.0 (supports 1080p)
      width,
      height,
      bitrate: 6_000_000,
      framerate: fps,
    });

    let audioEncoder: AudioEncoder | null = null;
    if (decodedAudio && typeof AudioEncoder !== 'undefined') {
      const channels = Math.min(2, decodedAudio.numberOfChannels);
      audioEncoder = new AudioEncoder({
        output: (chunk, meta) => muxer.addAudioChunk(chunk, meta),
        error: (err) => {
          encoderError = err instanceof Error ? err : new Error('AudioEncoder error');
        },
      });
      audioEncoder.configure({
        codec: 'mp4a.40.2',
        numberOfChannels: channels,
        sampleRate: decodedAudio.sampleRate,
        bitrate: 128_000,
      });

      options.onProgress(10, 'Encoding audio track...');
      const chunkFrames = 1024;
      const totalSamples = decodedAudio.length;
      const sampleRate = decodedAudio.sampleRate;

      for (let offset = 0; offset < totalSamples; offset += chunkFrames) {
        if (encoderError) throw encoderError;
        const frameCount = Math.min(chunkFrames, totalSamples - offset);
        const planar = new Float32Array(frameCount * channels);
        for (let ch = 0; ch < channels; ch++) {
          const src = decodedAudio.getChannelData(ch);
          planar.set(src.subarray(offset, offset + frameCount), ch * frameCount);
        }

        const audioData = new AudioData({
          format: 'f32-planar',
          sampleRate,
          numberOfFrames: frameCount,
          numberOfChannels: channels,
          timestamp: Math.round((offset / sampleRate) * 1_000_000),
          data: planar,
        });
        audioEncoder.encode(audioData);
        audioData.close();
      }
      await audioEncoder.flush();
    }

    const canvas = document.createElement('canvas');
    canvas.width = width;
    canvas.height = height;
    const ctx = canvas.getContext('2d');
    if (!ctx) {
      throw new Error('Could not acquire 2D canvas context.');
    }

    for (let f = 0; f < totalFrames; f++) {
      if (encoderError) throw encoderError;
      const t = f / fps;

      // Find current scene index
      let sceneIdx = readyScenes.findIndex((s) => t >= s.startSec && t < s.endSec);
      if (sceneIdx === -1) {
        sceneIdx = t < readyScenes[0].startSec ? 0 : readyScenes.length - 1;
      }

      const scene = readyScenes[sceneIdx];
      const sceneDur = Math.max(0.5, scene.endSec - scene.startSec);
      const sceneProgress = Math.min(1, Math.max(0, (t - scene.startSec) / sceneDur));

      ctx.fillStyle = '#09090b';
      ctx.fillRect(0, 0, width, height);

      drawCoverWithKenBurns(
        ctx,
        loadedImages[sceneIdx],
        width,
        height,
        sceneProgress,
        scene.cameraMotion,
        1
      );

      // 0.35s crossfade into next scene
      if (sceneIdx + 1 < readyScenes.length) {
        const timeToEnd = scene.endSec - t;
        if (timeToEnd >= 0 && timeToEnd <= crossfadeSec) {
          const fadeAlpha = 1 - timeToEnd / crossfadeSec;
          drawCoverWithKenBurns(
            ctx,
            loadedImages[sceneIdx + 1],
            width,
            height,
            0,
            readyScenes[sceneIdx + 1].cameraMotion,
            fadeAlpha
          );
        }
      }

      // Optional burned-in captions
      if (options.burnCaptions) {
        const activeSeg = options.transcriptSegments.find(
          (seg) => t >= seg.start && t <= seg.end
        );
        const captionText = activeSeg?.text || scene.narrationText;
        if (captionText) {
          drawCaptionOverlay(ctx, captionText, width, height);
        }
      }

      const timestampUs = Math.round(t * 1_000_000);
      const frame = new VideoFrame(canvas, { timestamp: timestampUs });
      videoEncoder.encode(frame, { keyFrame: f % (fps * 2) === 0 });
      frame.close();

      if (videoEncoder.encodeQueueSize > 10) {
        await new Promise((r) => setTimeout(r, 15));
      }

      if (f % 10 === 0 || f === totalFrames - 1) {
        const pct = 12 + Math.round(((f + 1) / totalFrames) * 84);
        options.onProgress(pct, `Rendering frame ${f + 1} / ${totalFrames} (${fps}fps)`);
      }
    }

    options.onProgress(97, 'Finalizing MP4 container...');
    await videoEncoder.flush();
    muxer.finalize();

    options.onProgress(100, 'MP4 render complete!');
    return new Blob([muxerTarget.buffer], { type: 'video/mp4' });
  } finally {
    if (wakeLock) {
      await wakeLock.release().catch(() => {});
    }
  }
}
