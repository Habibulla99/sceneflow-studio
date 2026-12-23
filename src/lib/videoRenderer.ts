import { Muxer, ArrayBufferTarget } from 'mp4-muxer';
import type {
  AspectRatio,
  CaptionStyle,
  ContentNicheId,
  SceneItem,
  StudioMode,
  StylePresetId,
  WhisperSegment,
} from '../types';
import { computeAudioRmsEnvelope, renderCompositionFrame } from './captionRenderer';

export interface RenderVideoOptions {
  aspectRatio: AspectRatio;
  scenes: SceneItem[];
  transcriptSegments: WhisperSegment[];
  audioBlob?: Blob;
  captionStyle: CaptionStyle;
  stylePreset?: StylePresetId;
  contentNiche?: ContentNicheId;
  studioMode?: StudioMode;
  podcastMode: boolean;
  onProgress: (percent: number, stageLabel: string) => void;
}

export interface RenderedVideoResult {
  blob: Blob;
  extension: 'mp4' | 'webm';
}

export function loadImageFromBlob(blob: Blob): Promise<HTMLImageElement> {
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

async function selectSupportedVideoConfig(
  width: number,
  height: number,
  fps: number
): Promise<VideoEncoderConfig> {
  const candidates = ['avc1.420028', 'avc1.4d002a', 'avc1.640028'];
  for (const codec of candidates) {
    const config: VideoEncoderConfig = {
      codec,
      width,
      height,
      bitrate: 6_000_000,
      framerate: fps,
    };
    try {
      const support = await VideoEncoder.isConfigSupported(config);
      if (support.supported) {
        return support.config ?? config;
      }
    } catch {
      // Try next profile
    }
  }
  return {
    codec: 'avc1.420028',
    width,
    height,
    bitrate: 6_000_000,
    framerate: fps,
  };
}

async function isAacSupported(sampleRate: number, numberOfChannels: number): Promise<boolean> {
  if (typeof AudioEncoder === 'undefined') return false;
  try {
    const support = await AudioEncoder.isConfigSupported({
      codec: 'mp4a.40.2',
      sampleRate,
      numberOfChannels,
      bitrate: 128_000,
    });
    return Boolean(support.supported);
  } catch {
    return false;
  }
}

async function renderWithWebCodecs(params: {
  width: number;
  height: number;
  fps: number;
  totalDuration: number;
  totalFrames: number;
  readyScenes: SceneItem[];
  imagesBySceneId: Map<number, HTMLImageElement>;
  decodedAudio: AudioBuffer | null;
  rmsEnvelope?: number[];
  options: RenderVideoOptions;
}): Promise<RenderedVideoResult> {
  const {
    width,
    height,
    fps,
    totalDuration,
    totalFrames,
    readyScenes,
    imagesBySceneId,
    decodedAudio,
    rmsEnvelope,
    options,
  } = params;

  if (typeof VideoEncoder === 'undefined') {
    throw new Error('WebCodecs VideoEncoder unavailable');
  }

  const audioChannels = decodedAudio ? Math.min(2, decodedAudio.numberOfChannels) : 0;
  const canEncodeAudio =
    decodedAudio !== null && (await isAacSupported(decodedAudio.sampleRate, audioChannels));

  const videoConfig = await selectSupportedVideoConfig(width, height, fps);

  const muxerTarget = new ArrayBufferTarget();
  const muxer = new Muxer({
    target: muxerTarget,
    video: {
      codec: 'avc',
      width,
      height,
    },
    audio:
      decodedAudio && canEncodeAudio
        ? {
            codec: 'aac',
            numberOfChannels: audioChannels,
            sampleRate: decodedAudio.sampleRate,
          }
        : undefined,
    fastStart: 'in-memory',
  });

  let encoderError: Error | null = null;

  const videoEncoder = new VideoEncoder({
    output: (chunk, meta) => {
      try {
        // Ensure decoderConfig.colorSpace is ALWAYS a valid non-null object for mp4-muxer
        let safeMeta: EncodedVideoChunkMetadata | undefined = meta;
        if (meta?.decoderConfig) {
          const cs = meta.decoderConfig.colorSpace;
          safeMeta = {
            ...meta,
            decoderConfig: {
              ...meta.decoderConfig,
              colorSpace: {
                primaries: cs?.primaries ?? 'bt709',
                transfer: cs?.transfer ?? 'bt709',
                matrix: cs?.matrix ?? 'bt709',
                fullRange: cs?.fullRange ?? false,
              },
            },
          };
        }
        muxer.addVideoChunk(chunk, safeMeta);
      } catch (err) {
        encoderError = err instanceof Error ? err : new Error(String(err));
      }
    },
    error: (err) => {
      encoderError = err instanceof Error ? err : new Error('VideoEncoder error');
    },
  });

  videoEncoder.configure(videoConfig);

  if (decodedAudio && canEncodeAudio) {
    try {
      const audioEncoder = new AudioEncoder({
        output: (chunk, meta) => {
          try {
            muxer.addAudioChunk(chunk, meta);
          } catch (muxErr) {
            console.warn('[MP4] Audio mux chunk skipped:', muxErr);
          }
        },
        error: (err) => {
          console.warn('[MP4] AudioEncoder error:', err);
        },
      });

      audioEncoder.configure({
        codec: 'mp4a.40.2',
        numberOfChannels: audioChannels,
        sampleRate: decodedAudio.sampleRate,
        bitrate: 128_000,
      });

      options.onProgress(10, 'Encoding audio track...');
      const chunkFrames = 1024;
      const totalSamples = decodedAudio.length;
      const sampleRate = decodedAudio.sampleRate;

      for (let offset = 0; offset < totalSamples; offset += chunkFrames) {
        const frameCount = Math.min(chunkFrames, totalSamples - offset);
        const planar = new Float32Array(frameCount * audioChannels);
        for (let ch = 0; ch < audioChannels; ch++) {
          const src = decodedAudio.getChannelData(ch);
          planar.set(src.subarray(offset, offset + frameCount), ch * frameCount);
        }

        const audioData = new AudioData({
          format: 'f32-planar',
          sampleRate,
          numberOfFrames: frameCount,
          numberOfChannels: audioChannels,
          timestamp: Math.round((offset / sampleRate) * 1_000_000),
          data: planar,
        });
        audioEncoder.encode(audioData);
        audioData.close();
      }
      await audioEncoder.flush();
    } catch (audioErr) {
      console.warn('[MP4] Audio encoding failed, continuing with video track:', audioErr);
    }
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

    renderCompositionFrame({
      ctx,
      canvasW: width,
      canvasH: height,
      t,
      totalDuration,
      scenes: readyScenes,
      imagesBySceneId,
      transcriptSegments: options.transcriptSegments,
      captionStyle: options.captionStyle,
      stylePreset: options.stylePreset,
      contentNiche: options.contentNiche,
      studioMode: options.studioMode,
      podcastMode: options.podcastMode,
      rmsEnvelope,
      fps,
      crossfadeSec: 0.4,
    });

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

  if (encoderError) throw encoderError;
  options.onProgress(97, 'Finalizing MP4 container...');
  await videoEncoder.flush();
  muxer.finalize();

  options.onProgress(100, 'MP4 render complete!');
  return {
    blob: new Blob([muxerTarget.buffer], { type: 'video/mp4' }),
    extension: 'mp4',
  };
}

async function renderWithMediaRecorderFallback(params: {
  width: number;
  height: number;
  fps: number;
  totalDuration: number;
  readyScenes: SceneItem[];
  imagesBySceneId: Map<number, HTMLImageElement>;
  decodedAudio: AudioBuffer | null;
  rmsEnvelope?: number[];
  options: RenderVideoOptions;
}): Promise<RenderedVideoResult> {
  const {
    width,
    height,
    fps,
    totalDuration,
    readyScenes,
    imagesBySceneId,
    decodedAudio,
    rmsEnvelope,
    options,
  } = params;

  const canvas = document.createElement('canvas');
  canvas.width = width;
  canvas.height = height;
  const ctx = canvas.getContext('2d');
  if (!ctx) throw new Error('Could not acquire 2D canvas context.');

  const stream = canvas.captureStream(fps);
  let audioCtx: AudioContext | null = null;
  let audioSource: AudioBufferSourceNode | null = null;

  if (decodedAudio) {
    audioCtx = new AudioContext();
    const dest = audioCtx.createMediaStreamDestination();
    audioSource = audioCtx.createBufferSource();
    audioSource.buffer = decodedAudio;
    audioSource.connect(dest);
    dest.stream.getAudioTracks().forEach((track) => stream.addTrack(track));
  }

  const mimeCandidates = [
    'video/mp4',
    'video/webm;codecs=vp9,opus',
    'video/webm;codecs=vp8,opus',
    'video/webm',
  ];
  const selectedMime =
    mimeCandidates.find((m) => MediaRecorder.isTypeSupported(m)) || 'video/webm';
  const extension: 'mp4' | 'webm' = selectedMime.includes('mp4') ? 'mp4' : 'webm';

  const recorder = new MediaRecorder(stream, {
    mimeType: selectedMime,
    videoBitsPerSecond: 6_000_000,
  });

  const chunks: Blob[] = [];
  recorder.ondataavailable = (e) => {
    if (e.data && e.data.size > 0) chunks.push(e.data);
  };

  const stoppedPromise = new Promise<Blob>((resolve) => {
    recorder.onstop = () => {
      resolve(new Blob(chunks, { type: selectedMime }));
    };
  });

  recorder.start(250);
  audioSource?.start(0);

  const startMs = performance.now();
  while (true) {
    const t = (performance.now() - startMs) / 1000;
    if (t >= totalDuration) break;

    renderCompositionFrame({
      ctx,
      canvasW: width,
      canvasH: height,
      t,
      totalDuration,
      scenes: readyScenes,
      imagesBySceneId,
      transcriptSegments: options.transcriptSegments,
      captionStyle: options.captionStyle,
      stylePreset: options.stylePreset,
      contentNiche: options.contentNiche,
      studioMode: options.studioMode,
      podcastMode: options.podcastMode,
      rmsEnvelope,
      fps,
      crossfadeSec: 0.4,
    });

    const pct = 12 + Math.round((t / totalDuration) * 84);
    options.onProgress(pct, `Recording fallback ${extension.toUpperCase()} (${Math.round(t)}s / ${Math.round(totalDuration)}s)...`);
    await new Promise((r) => setTimeout(r, 1000 / fps));
  }

  recorder.stop();
  audioSource?.stop();
  const finalBlob = await stoppedPromise;
  await audioCtx?.close();

  options.onProgress(100, `Video render complete (${extension.toUpperCase()})!`);
  return { blob: finalBlob, extension };
}

export async function renderProjectMp4(options: RenderVideoOptions): Promise<RenderedVideoResult> {
  const readyScenes = options.scenes.filter(
    (s) => s.sceneType === 'motion_graphic' || Boolean(s.imageBlob)
  );
  if (readyScenes.length === 0) {
    throw new Error('No ready photo or motion graphic scenes found to render.');
  }

  const width = options.aspectRatio === '9:16' ? 1080 : 1920;
  const height = options.aspectRatio === '9:16' ? 1920 : 1080;
  const fps = 30;

  if (options.captionStyle !== 'off' && document.fonts?.ready) {
    await document.fonts.ready;
  }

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
    const imagesBySceneId = new Map<number, HTMLImageElement>();
    await Promise.all(
      readyScenes
        .filter((s) => s.sceneType !== 'motion_graphic' && s.imageBlob)
        .map(async (s) => {
          const img = await loadImageFromBlob(s.imageBlob!);
          imagesBySceneId.set(s.sceneId, img);
        })
    );

    let decodedAudio: AudioBuffer | null = null;
    if (options.audioBlob) {
      options.onProgress(6, 'Decoding voiceover audio...');
      const audioCtx = new AudioContext();
      try {
        const arrBuf = await options.audioBlob.arrayBuffer();
        decodedAudio = await audioCtx.decodeAudioData(arrBuf);
      } catch (audioDecodeErr) {
        console.warn('[Render] Audio decode failed, rendering video-only:', audioDecodeErr);
        decodedAudio = null;
      } finally {
        await audioCtx.close();
      }
    }

    const rmsEnvelope = decodedAudio ? computeAudioRmsEnvelope(decodedAudio, fps) : undefined;
    const lastSceneEnd = readyScenes[readyScenes.length - 1].endSec;
    const totalDuration = Math.max(lastSceneEnd, decodedAudio?.duration ?? lastSceneEnd, 1);
    const totalFrames = Math.ceil(totalDuration * fps);

    try {
      return await renderWithWebCodecs({
        width,
        height,
        fps,
        totalDuration,
        totalFrames,
        readyScenes,
        imagesBySceneId,
        decodedAudio,
        rmsEnvelope,
        options,
      });
    } catch (webCodecsErr) {
      console.warn(
        '[Render] WebCodecs/mp4-muxer failed, falling back to MediaRecorder:',
        webCodecsErr
      );
      options.onProgress(12, 'Switching to MediaRecorder fallback...');
      return await renderWithMediaRecorderFallback({
        width,
        height,
        fps,
        totalDuration,
        readyScenes,
        imagesBySceneId,
        decodedAudio,
        rmsEnvelope,
        options,
      });
    }
  } finally {
    if (wakeLock) {
      await wakeLock.release().catch(() => {});
    }
  }
}
