import type { SceneItem, WhisperSegment } from '../types';

export function formatSrtTimestamp(seconds: number): string {
  const clamped = Math.max(0, seconds);
  const hrs = Math.floor(clamped / 3600);
  const mins = Math.floor((clamped % 3600) / 60);
  const secs = Math.floor(clamped % 60);
  const ms = Math.round((clamped - Math.floor(clamped)) * 1000);

  const pad2 = (n: number) => String(n).padStart(2, '0');
  const pad3 = (n: number) => String(n).padStart(3, '0');
  return `${pad2(hrs)}:${pad2(mins)}:${pad2(secs)},${pad3(ms === 1000 ? 999 : ms)}`;
}

export function formatFilenameTimestamp(seconds: number): string {
  const clamped = Math.max(0, Math.floor(seconds));
  const mins = Math.floor(clamped / 60);
  const secs = clamped % 60;
  return `${String(mins).padStart(2, '0')}-${String(secs).padStart(2, '0')}`;
}

export function buildSrtFromScenes(scenes: SceneItem[], segments?: WhisperSegment[]): string {
  // Prefer Whisper segments when available for tighter subtitle timing, fallback to scenes
  if (segments && segments.length > 0) {
    return segments
      .filter((seg) => seg.text.trim().length > 0)
      .map((seg, idx) => {
        const start = formatSrtTimestamp(seg.start);
        const end = formatSrtTimestamp(Math.max(seg.end, seg.start + 0.3));
        return `${idx + 1}\n${start} --> ${end}\n${seg.text.trim()}`;
      })
      .join('\n\n')
      .concat('\n');
  }

  return scenes
    .filter((s) => s.narrationText.trim().length > 0)
    .map((scene, idx) => {
      const start = formatSrtTimestamp(scene.startSec);
      const end = formatSrtTimestamp(Math.max(scene.endSec, scene.startSec + 0.5));
      return `${idx + 1}\n${start} --> ${end}\n${scene.narrationText.trim()}`;
    })
    .join('\n\n')
    .concat('\n');
}
