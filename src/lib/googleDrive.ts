import JSZip from 'jszip';
import type { ProjectRecord, SceneItem } from '../types';

const DRIVE_FOLDER_NAME = 'SceneFlow Studio Projects';
const DRIVE_SCOPE = 'https://www.googleapis.com/auth/drive.file';

interface GoogleTokenClient {
  requestAccessToken: (overrideConfig?: { prompt?: string }) => void;
}

declare global {
  interface Window {
    google?: {
      accounts?: {
        oauth2?: {
          initTokenClient: (config: {
            client_id: string;
            scope: string;
            callback: (resp: { access_token?: string; expires_in?: number; error?: string }) => void;
          }) => GoogleTokenClient;
          revoke: (token: string, done?: () => void) => void;
        };
      };
    };
  }
}

let cachedAccessToken: string | null = null;
let tokenExpiresAt = 0;

export function getGoogleClientId(): string {
  return (import.meta.env.VITE_GOOGLE_CLIENT_ID as string | undefined)?.trim() || '';
}

export function isGoogleDriveConfigured(): boolean {
  return getGoogleClientId().length > 0;
}

export function isGoogleDriveConnected(): boolean {
  return Boolean(cachedAccessToken && Date.now() < tokenExpiresAt - 10_000);
}

export async function connectGoogleDrive(): Promise<string> {
  const clientId = getGoogleClientId();
  if (!clientId) {
    throw new Error('VITE_GOOGLE_CLIENT_ID is not configured.');
  }
  if (!window.google?.accounts?.oauth2) {
    throw new Error('Google Identity Services script is still loading or blocked.');
  }

  if (cachedAccessToken && Date.now() < tokenExpiresAt - 30_000) {
    return cachedAccessToken;
  }

  return new Promise<string>((resolve, reject) => {
    const client = window.google!.accounts!.oauth2!.initTokenClient({
      client_id: clientId,
      scope: DRIVE_SCOPE,
      callback: (resp) => {
        if (resp.error || !resp.access_token) {
          reject(new Error(resp.error || 'Google Drive authorization failed.'));
          return;
        }
        cachedAccessToken = resp.access_token;
        tokenExpiresAt = Date.now() + (Number(resp.expires_in) || 3600) * 1000;
        resolve(resp.access_token);
      },
    });
    client.requestAccessToken({ prompt: cachedAccessToken ? '' : 'consent' });
  });
}

export function disconnectGoogleDrive(): void {
  if (cachedAccessToken && window.google?.accounts?.oauth2?.revoke) {
    window.google.accounts.oauth2.revoke(cachedAccessToken);
  }
  cachedAccessToken = null;
  tokenExpiresAt = 0;
}

async function ensureToken(): Promise<string> {
  if (cachedAccessToken && Date.now() < tokenExpiresAt - 30_000) {
    return cachedAccessToken;
  }
  return connectGoogleDrive();
}

async function findOrCreateFolder(token: string): Promise<string> {
  const q = encodeURIComponent(
    `name = '${DRIVE_FOLDER_NAME}' and mimeType = 'application/vnd.google-apps.folder' and trashed = false`
  );
  const searchRes = await fetch(
    `https://www.googleapis.com/drive/v3/files?q=${q}&fields=files(id,name)&spaces=drive`,
    { headers: { Authorization: `Bearer ${token}` } }
  );
  if (!searchRes.ok) {
    throw new Error(`Drive folder search failed (${searchRes.status})`);
  }
  const searchData = (await searchRes.json()) as { files?: Array<{ id: string; name: string }> };
  if (searchData.files && searchData.files.length > 0) {
    return searchData.files[0].id;
  }

  const createRes = await fetch('https://www.googleapis.com/drive/v3/files', {
    method: 'POST',
    headers: {
      Authorization: `Bearer ${token}`,
      'Content-Type': 'application/json',
    },
    body: JSON.stringify({
      name: DRIVE_FOLDER_NAME,
      mimeType: 'application/vnd.google-apps.folder',
    }),
  });
  if (!createRes.ok) {
    throw new Error(`Failed to create Drive folder (${createRes.status})`);
  }
  const created = (await createRes.json()) as { id: string };
  return created.id;
}

async function serializeProjectBundle(project: ProjectRecord): Promise<Blob> {
  const zip = new JSZip();
  const serializableScenes = project.scenes.map((s) => ({
    sceneId: s.sceneId,
    startSec: s.startSec,
    endSec: s.endSec,
    sceneType: s.sceneType,
    mgTemplate: s.mgTemplate,
    mgData: s.mgData,
    narrationText: s.narrationText,
    visualPromptEn: s.visualPromptEn,
    cameraMotion: s.cameraMotion,
    imageMimeType: s.imageMimeType,
    status: s.status,
    imageFileName: s.imageBlob ? `scenes/scene_${String(s.sceneId).padStart(3, '0')}.png` : undefined,
  }));

  const meta = {
    ...project,
    audioBlob: undefined,
    renderedVideoBlob: undefined,
    scenes: serializableScenes,
  };
  zip.file('project.json', JSON.stringify(meta, null, 2));

  if (project.audioBlob) {
    const ext = project.audioMimeType?.includes('wav') ? 'wav' : 'mp3';
    zip.file(`audio/voiceover.${ext}`, project.audioBlob);
  }

  for (const scene of project.scenes) {
    if (scene.imageBlob) {
      zip.file(`scenes/scene_${String(scene.sceneId).padStart(3, '0')}.png`, scene.imageBlob);
    }
  }

  return zip.generateAsync({ type: 'blob', compression: 'DEFLATE', compressionOptions: { level: 6 } });
}

async function deserializeProjectBundle(blob: Blob, driveFileId: string): Promise<ProjectRecord> {
  const zip = await JSZip.loadAsync(blob);
  const projectJsonText = await zip.file('project.json')?.async('string');
  if (!projectJsonText) {
    throw new Error('Invalid SceneFlow Drive bundle: missing project.json');
  }
  const meta = JSON.parse(projectJsonText) as Omit<ProjectRecord, 'scenes'> & {
    scenes: Array<SceneItem & { imageFileName?: string }>;
  };

  let audioBlob: Blob | undefined;
  const audioEntry = Object.keys(zip.files).find((k) => k.startsWith('audio/voiceover.'));
  if (audioEntry) {
    const raw = await zip.file(audioEntry)!.async('blob');
    audioBlob = new Blob([raw], {
      type: audioEntry.endsWith('.wav') ? 'audio/wav' : 'audio/mpeg',
    });
  }

  const scenes: SceneItem[] = await Promise.all(
    (meta.scenes || []).map(async (s) => {
      let imageBlob: Blob | undefined;
      if (s.imageFileName && zip.file(s.imageFileName)) {
        const rawImg = await zip.file(s.imageFileName)!.async('blob');
        imageBlob = new Blob([rawImg], { type: s.imageMimeType || 'image/png' });
      }
      return {
        sceneId: s.sceneId,
        startSec: s.startSec,
        endSec: s.endSec,
        sceneType: s.sceneType || 'photo',
        mgTemplate: s.mgTemplate,
        mgData: s.mgData,
        narrationText: s.narrationText,
        visualPromptEn: s.visualPromptEn,
        cameraMotion: s.cameraMotion,
        imageMimeType: s.imageMimeType,
        status: imageBlob || s.sceneType === 'motion_graphic' ? 'done' : s.status || 'pending',
        imageBlob,
      };
    })
  );

  return {
    ...meta,
    audioBlob,
    scenes,
    driveFileId,
  };
}

export interface DriveProjectSummary {
  id: string;
  name: string;
  modifiedTime: string;
  sizeBytes: number;
}

export async function saveProjectToDrive(project: ProjectRecord): Promise<string> {
  const token = await ensureToken();
  const folderId = await findOrCreateFolder(token);
  const bundleBlob = await serializeProjectBundle(project);
  const safeName = `${project.name.replace(/[^\w\s-]/g, '').trim() || 'SceneFlow_Project'}.sceneflow.zip`;

  const metadata: Record<string, unknown> = {
    name: safeName,
    mimeType: 'application/zip',
  };
  if (!project.driveFileId) {
    metadata.parents = [folderId];
  }

  const boundary = `sceneflow_${Date.now()}`;
  const metaPart = `--${boundary}\r\nContent-Type: application/json; charset=UTF-8\r\n\r\n${JSON.stringify(
    metadata
  )}\r\n--${boundary}\r\nContent-Type: application/zip\r\n\r\n`;
  const closePart = `\r\n--${boundary}--`;

  const multipartBody = new Blob([metaPart, bundleBlob, closePart]);

  const url = project.driveFileId
    ? `https://www.googleapis.com/upload/drive/v3/files/${project.driveFileId}?uploadType=multipart`
    : 'https://www.googleapis.com/upload/drive/v3/files?uploadType=multipart';

  const res = await fetch(url, {
    method: project.driveFileId ? 'PATCH' : 'POST',
    headers: {
      Authorization: `Bearer ${token}`,
      'Content-Type': `multipart/related; boundary=${boundary}`,
    },
    body: multipartBody,
  });

  if (!res.ok) {
    const errText = await res.text().catch(() => `HTTP ${res.status}`);
    throw new Error(`Google Drive upload failed: ${errText.slice(0, 200)}`);
  }

  const data = (await res.json()) as { id: string };
  return data.id;
}

export async function listDriveProjects(): Promise<DriveProjectSummary[]> {
  const token = await ensureToken();
  const folderId = await findOrCreateFolder(token);
  const q = encodeURIComponent(`'${folderId}' in parents and trashed = false`);
  const res = await fetch(
    `https://www.googleapis.com/drive/v3/files?q=${q}&orderBy=modifiedTime desc&fields=files(id,name,modifiedTime,size)`,
    { headers: { Authorization: `Bearer ${token}` } }
  );
  if (!res.ok) {
    throw new Error(`Failed to list Google Drive projects (${res.status})`);
  }
  const data = (await res.json()) as {
    files?: Array<{ id: string; name: string; modifiedTime?: string; size?: string }>;
  };

  return (data.files || []).map((f) => ({
    id: f.id,
    name: f.name.replace(/\.sceneflow\.zip$/i, ''),
    modifiedTime: f.modifiedTime || new Date().toISOString(),
    sizeBytes: Number(f.size) || 0,
  }));
}

export async function openDriveProject(fileId: string): Promise<ProjectRecord> {
  const token = await ensureToken();
  const res = await fetch(`https://www.googleapis.com/drive/v3/files/${fileId}?alt=media`, {
    headers: { Authorization: `Bearer ${token}` },
  });
  if (!res.ok) {
    throw new Error(`Failed to download project from Google Drive (${res.status})`);
  }
  const blob = await res.blob();
  return deserializeProjectBundle(blob, fileId);
}

export async function deleteDriveProject(fileId: string): Promise<void> {
  const token = await ensureToken();
  const res = await fetch(`https://www.googleapis.com/drive/v3/files/${fileId}`, {
    method: 'DELETE',
    headers: { Authorization: `Bearer ${token}` },
  });
  if (!res.ok) {
    throw new Error(`Failed to delete Google Drive project (${res.status})`);
  }
}
