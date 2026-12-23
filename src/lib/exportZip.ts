import JSZip from 'jszip';
import type { ProjectRecord } from '../types';
import { buildSrtFromScenes, formatFilenameTimestamp } from './srt';

function triggerDownload(blob: Blob, filename: string): void {
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = filename;
  document.body.appendChild(a);
  a.click();
  document.body.removeChild(a);
  setTimeout(() => URL.revokeObjectURL(url), 5000);
}

export async function exportPremiereZip(project: ProjectRecord): Promise<void> {
  const zip = new JSZip();

  // 1. Sequentially numbered scene PNGs with timestamps
  for (let i = 0; i < project.scenes.length; i++) {
    const scene = project.scenes[i];
    if (!scene.imageBlob) continue;
    const seq = String(i + 1).padStart(3, '0');
    const startTag = formatFilenameTimestamp(scene.startSec);
    const endTag = formatFilenameTimestamp(scene.endSec);
    zip.file(`scenes/${seq}_${startTag}_to_${endTag}.png`, scene.imageBlob);
  }

  // 2. Voiceover audio
  if (project.audioBlob) {
    const ext = project.audioMimeType?.includes('wav')
      ? 'wav'
      : project.audioFileName?.split('.').pop() || 'mp3';
    zip.file(`audio/voiceover.${ext}`, project.audioBlob);
  }

  // 3. UTF-8 SRT subtitles (ALWAYS included)
  const srtContent =
    project.srtContent?.trim() ||
    buildSrtFromScenes(project.scenes, project.transcriptSegments);
  zip.file('subtitles.srt', srtContent);

  // 4. Scenes manifest JSON
  const manifest = {
    projectName: project.name,
    aspectRatio: project.aspectRatio,
    stylePreset: project.stylePreset,
    customStyle: project.customStyle,
    characterLock: project.characterLock,
    exportedAt: new Date().toISOString(),
    scenes: project.scenes.map((s, i) => ({
      sceneId: s.sceneId,
      fileName: s.imageBlob
        ? `scenes/${String(i + 1).padStart(3, '0')}_${formatFilenameTimestamp(
            s.startSec
          )}_to_${formatFilenameTimestamp(s.endSec)}.png`
        : null,
      startSec: s.startSec,
      endSec: s.endSec,
      durationSec: Number((s.endSec - s.startSec).toFixed(2)),
      narrationText: s.narrationText,
      visualPromptEn: s.visualPromptEn,
      cameraMotion: s.cameraMotion,
    })),
  };
  zip.file('scenes_manifest.json', JSON.stringify(manifest, null, 2));

  // 5. Rendered MP4 if available
  if (project.renderedVideoBlob) {
    zip.file('final_video.mp4', project.renderedVideoBlob);
  }

  const zipBlob = await zip.generateAsync({
    type: 'blob',
    compression: 'DEFLATE',
    compressionOptions: { level: 5 },
  });

  const slug =
    project.name
      .toLowerCase()
      .replace(/[^a-z0-9]+/g, '_')
      .replace(/^_|_$/g, '') || 'sceneflow_project';

  triggerDownload(zipBlob, `${slug}_premiere_export.zip`);
}
