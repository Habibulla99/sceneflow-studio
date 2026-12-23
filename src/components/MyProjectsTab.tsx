import React from 'react';
import {
  Cloud,
  CloudDownload,
  FolderOpen,
  HardDrive,
  Loader2,
  Plus,
  RefreshCw,
  Trash2,
} from 'lucide-react';
import type { ProjectRecord } from '../types';
import type { DriveProjectSummary } from '../lib/googleDrive';

interface MyProjectsTabProps {
  activeProjectId: string;
  localProjects: ProjectRecord[];
  driveProjects: DriveProjectSummary[];
  driveConfigured: boolean;
  driveConnected: boolean;
  loadingDrive: boolean;
  onNewProject: () => void;
  onOpenLocal: (id: string) => void;
  onDeleteLocal: (id: string) => void;
  onConnectDrive: () => Promise<void>;
  onRefreshDrive: () => Promise<void>;
  onOpenDrive: (fileId: string) => Promise<void>;
  onDeleteDrive: (fileId: string) => Promise<void>;
}

export const MyProjectsTab: React.FC<MyProjectsTabProps> = ({
  activeProjectId,
  localProjects,
  driveProjects,
  driveConfigured,
  driveConnected,
  loadingDrive,
  onNewProject,
  onOpenLocal,
  onDeleteLocal,
  onConnectDrive,
  onRefreshDrive,
  onOpenDrive,
  onDeleteDrive,
}) => {
  return (
    <div className="space-y-8">
      {/* Local IndexedDB Drafts */}
      <section className="rounded-xl border border-zinc-800 bg-zinc-900/60 p-5">
        <div className="flex flex-wrap items-center justify-between gap-3 border-b border-zinc-800 pb-4">
          <div className="flex items-center gap-2.5">
            <HardDrive className="h-5 w-5 text-violet-400" />
            <div>
              <h2 className="text-base font-semibold text-zinc-100">
                Local Drafts (IndexedDB Auto-Save)
              </h2>
              <p className="text-xs text-zinc-400">
                Stored privately in your browser. Survives page reloads with zero server cost.
              </p>
            </div>
          </div>

          <button
            type="button"
            onClick={onNewProject}
            className="inline-flex items-center gap-1.5 rounded-lg bg-violet-600 px-3.5 py-2 text-xs font-semibold text-white hover:bg-violet-500"
          >
            <Plus className="h-3.5 w-3.5" />
            New Blank Project
          </button>
        </div>

        {localProjects.length === 0 ? (
          <p className="py-8 text-center text-xs text-zinc-500">
            No local drafts saved yet.
          </p>
        ) : (
          <div className="mt-4 grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-3">
            {localProjects.map((proj) => {
              const isCurrent = proj.id === activeProjectId;
              return (
                <div
                  key={proj.id}
                  className={`flex flex-col justify-between rounded-xl border p-4 transition ${
                    isCurrent
                      ? 'border-violet-500/60 bg-violet-500/10'
                      : 'border-zinc-800 bg-zinc-950/70'
                  }`}
                >
                  <div>
                    <div className="flex items-start justify-between gap-2">
                      <h3 className="text-sm font-semibold text-zinc-100 line-clamp-1">
                        {proj.name || 'Untitled Project'}
                      </h3>
                      {isCurrent && (
                        <span className="shrink-0 rounded-full bg-violet-500/20 px-2 py-0.5 text-[10px] font-semibold text-violet-300">
                          Active
                        </span>
                      )}
                    </div>
                    <p className="mt-1 text-xs text-zinc-400">
                      {proj.aspectRatio} • {proj.scenes.length} scenes • {proj.stylePreset}
                    </p>
                    <p className="mt-1 text-[11px] text-zinc-500">
                      Updated {new Date(proj.updatedAt).toLocaleString()}
                    </p>
                  </div>

                  <div className="mt-4 flex items-center gap-2">
                    <button
                      type="button"
                      onClick={() => onOpenLocal(proj.id)}
                      className="inline-flex flex-1 items-center justify-center gap-1.5 rounded-lg border border-zinc-700 bg-zinc-800 px-3 py-1.5 text-xs font-medium text-zinc-100 hover:bg-zinc-700"
                    >
                      <FolderOpen className="h-3.5 w-3.5" />
                      Open
                    </button>
                    <button
                      type="button"
                      onClick={() => onDeleteLocal(proj.id)}
                      title="Delete Local Draft"
                      className="rounded-lg border border-zinc-800 bg-zinc-900 p-1.5 text-zinc-400 hover:border-red-500/40 hover:text-red-400"
                    >
                      <Trash2 className="h-4 w-4" />
                    </button>
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </section>

      {/* Google Drive Cloud Projects */}
      <section className="rounded-xl border border-zinc-800 bg-zinc-900/60 p-5">
        <div className="flex flex-wrap items-center justify-between gap-3 border-b border-zinc-800 pb-4">
          <div className="flex items-center gap-2.5">
            <Cloud className="h-5 w-5 text-sky-400" />
            <div>
              <h2 className="text-base font-semibold text-zinc-100">
                Google Drive Cloud Backup ("SceneFlow Studio Projects")
              </h2>
              <p className="text-xs text-zinc-400">
                Resume your projects from any PC using your own Google Drive storage.
              </p>
            </div>
          </div>

          {driveConfigured && (
            <div className="flex items-center gap-2">
              {!driveConnected ? (
                <button
                  type="button"
                  onClick={onConnectDrive}
                  className="inline-flex items-center gap-1.5 rounded-lg bg-sky-600 px-3.5 py-2 text-xs font-semibold text-white hover:bg-sky-500"
                >
                  <Cloud className="h-3.5 w-3.5" />
                  Connect Google Drive
                </button>
              ) : (
                <button
                  type="button"
                  disabled={loadingDrive}
                  onClick={onRefreshDrive}
                  className="inline-flex items-center gap-1.5 rounded-lg border border-zinc-700 bg-zinc-800 px-3 py-2 text-xs font-medium text-zinc-100 hover:bg-zinc-700 disabled:opacity-50"
                >
                  <RefreshCw className={`h-3.5 w-3.5 ${loadingDrive ? 'animate-spin' : ''}`} />
                  Refresh Drive
                </button>
              )}
            </div>
          )}
        </div>

        {!driveConfigured ? (
          <div className="mt-4 rounded-lg border border-zinc-800 bg-zinc-950/70 p-4 text-xs text-zinc-400">
            Google Drive sync is disabled because{' '}
            <code className="rounded bg-zinc-800 px-1.5 py-0.5 text-zinc-200">
              VITE_GOOGLE_CLIENT_ID
            </code>{' '}
            is not configured. Local IndexedDB auto-save remains 100% active.
          </div>
        ) : !driveConnected ? (
          <div className="mt-4 py-6 text-center text-xs text-zinc-400">
            Click <strong>Connect Google Drive</strong> above to view and resume your cloud backups.
          </div>
        ) : loadingDrive ? (
          <div className="flex items-center justify-center gap-2 py-8 text-xs text-zinc-400">
            <Loader2 className="h-4 w-4 animate-spin text-sky-400" />
            Loading projects from Google Drive...
          </div>
        ) : driveProjects.length === 0 ? (
          <p className="py-8 text-center text-xs text-zinc-500">
            No backups found in your "SceneFlow Studio Projects" folder yet.
          </p>
        ) : (
          <div className="mt-4 grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-3">
            {driveProjects.map((df) => (
              <div
                key={df.id}
                className="flex flex-col justify-between rounded-xl border border-zinc-800 bg-zinc-950/70 p-4"
              >
                <div>
                  <h3 className="text-sm font-semibold text-zinc-100 line-clamp-1">{df.name}</h3>
                  <p className="mt-1 text-xs text-zinc-400">
                    {(df.sizeBytes / (1024 * 1024)).toFixed(2)} MB
                  </p>
                  <p className="mt-1 text-[11px] text-zinc-500">
                    Modified {new Date(df.modifiedTime).toLocaleString()}
                  </p>
                </div>

                <div className="mt-4 flex items-center gap-2">
                  <button
                    type="button"
                    onClick={() => onOpenDrive(df.id)}
                    className="inline-flex flex-1 items-center justify-center gap-1.5 rounded-lg border border-sky-500/40 bg-sky-500/15 px-3 py-1.5 text-xs font-medium text-sky-200 hover:bg-sky-500/25"
                  >
                    <CloudDownload className="h-3.5 w-3.5" />
                    Open & Resume
                  </button>
                  <button
                    type="button"
                    onClick={() => onDeleteDrive(df.id)}
                    title="Delete from Google Drive"
                    className="rounded-lg border border-zinc-800 bg-zinc-900 p-1.5 text-zinc-400 hover:border-red-500/40 hover:text-red-400"
                  >
                    <Trash2 className="h-4 w-4" />
                  </button>
                </div>
              </div>
            ))}
          </div>
        )}
      </section>
    </div>
  );
};
