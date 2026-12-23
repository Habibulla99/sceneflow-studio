import React, { useCallback, useEffect, useState } from 'react';
import {
  Clapperboard,
  FolderKanban,
  KeyRound,
  LayoutGrid,
  Sparkles,
  X,
} from 'lucide-react';
import type { CaptionStyle, CfKeyEntry, PipelineProgress, ProjectRecord, SceneItem } from './types';
import {
  addCfKey,
  deleteCfKey,
  exportKeysJson,
  importKeysJson,
  loadCfKeys,
  loadGeminiKey,
  resetKeyStatus,
  saveGeminiKey,
} from './lib/keyManager';
import {
  generateImagesWithConcurrency,
  generateSceneImage,
  generateTtsGemini,
  generateTtsMelo,
  planScenesWithLlm,
  transcribeAndPlanWithGemini,
  transcribeAudioWhisper,
} from './lib/aiPipeline';
import {
  deleteProjectLocal,
  getLastActiveProjectId,
  getProjectLocal,
  listProjectsLocal,
  saveProjectLocal,
} from './lib/storage';
import {
  connectGoogleDrive,
  deleteDriveProject,
  disconnectGoogleDrive,
  isGoogleDriveConfigured,
  isGoogleDriveConnected,
  listDriveProjects,
  openDriveProject,
  saveProjectToDrive,
  type DriveProjectSummary,
} from './lib/googleDrive';
import { buildSrtFromScenes } from './lib/srt';
import { exportPremiereZip } from './lib/exportZip';
import { renderProjectMp4 } from './lib/videoRenderer';
import { CreateProjectTab } from './components/CreateProjectTab';
import { StoryboardTab } from './components/StoryboardTab';
import { MyProjectsTab } from './components/MyProjectsTab';
import { ApiKeysTab } from './components/ApiKeysTab';
import { PrivacyPolicyPage } from './components/PrivacyPolicyPage';

type TabId = 'create' | 'storyboard' | 'projects' | 'settings';

function createBlankProject(): ProjectRecord {
  return {
    id: crypto.randomUUID(),
    name: 'Untitled SceneFlow Project',
    createdAt: Date.now(),
    updatedAt: Date.now(),
    aspectRatio: '9:16',
    stylePreset: 'luxury_corporate',
    studioMode: 'executive_growth',
    contentNiche: 'auto',
    customStyle: '',
    characterLock: '',
    inputMode: 'upload',
    ttsEngine: 'melotts',
    scriptText: '',
    transcriptSegments: [],
    scenes: [],
    srtContent: '',
  };
}

export function App() {
  const [isPrivacyRoute, setIsPrivacyRoute] = useState(
    () => window.location.pathname === '/privacy'
  );
  const [activeTab, setActiveTab] = useState<TabId>('create');

  useEffect(() => {
    const onPopState = () => {
      setIsPrivacyRoute(window.location.pathname === '/privacy');
    };
    window.addEventListener('popstate', onPopState);
    return () => window.removeEventListener('popstate', onPopState);
  }, []);

  const navigateToPrivacy = (e?: React.MouseEvent) => {
    e?.preventDefault();
    if (window.location.pathname !== '/privacy') {
      window.history.pushState({}, '', '/privacy');
    }
    setIsPrivacyRoute(true);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const navigateHome = (tab?: TabId) => {
    if (window.location.pathname !== '/') {
      window.history.pushState({}, '', '/');
    }
    setIsPrivacyRoute(false);
    if (tab) setActiveTab(tab);
  };
  const [project, setProject] = useState<ProjectRecord>(() => createBlankProject());
  const [localProjects, setLocalProjects] = useState<ProjectRecord[]>([]);
  const [cfKeys, setCfKeys] = useState<CfKeyEntry[]>(() => loadCfKeys());
  const [geminiKey, setGeminiKey] = useState<string>(() => loadGeminiKey());

  const [bannerError, setBannerError] = useState<string | null>(null);
  const [bannerInfo, setBannerInfo] = useState<string | null>(null);

  const [progress, setProgress] = useState<PipelineProgress>({
    stage: 'idle',
    message: '',
    completedScenes: 0,
    totalScenes: 0,
  });

  // Render & Export states
  const [captionStyle, setCaptionStyle] = useState<CaptionStyle>('bold_pop');
  const [podcastMode, setPodcastMode] = useState(true);
  const [isRendering, setIsRendering] = useState(false);
  const [renderProgress, setRenderProgress] = useState({ percent: 0, label: '' });

  // Google Drive states
  const driveConfigured = isGoogleDriveConfigured();
  const [driveConnected, setDriveConnected] = useState(() => isGoogleDriveConnected());
  const [driveProjects, setDriveProjects] = useState<DriveProjectSummary[]>([]);
  const [loadingDrive, setLoadingDrive] = useState(false);
  const [isSavingDrive, setIsSavingDrive] = useState(false);

  const refreshLocalProjects = useCallback(async () => {
    const list = await listProjectsLocal();
    setLocalProjects(list);
  }, []);

  // Load last active project from IndexedDB on mount
  useEffect(() => {
    (async () => {
      await refreshLocalProjects();
      const lastId = getLastActiveProjectId();
      if (lastId) {
        const saved = await getProjectLocal(lastId);
        if (saved) {
          setProject(saved);
        }
      }
    })();
  }, [refreshLocalProjects]);

  // Auto-save active project to IndexedDB whenever it changes
  useEffect(() => {
    const timer = setTimeout(() => {
      saveProjectLocal(project)
        .then(refreshLocalProjects)
        .catch(() => {});
    }, 350);
    return () => clearTimeout(timer);
  }, [project, refreshLocalProjects]);

  const updateProject = useCallback((patch: Partial<ProjectRecord>) => {
    setProject((prev) => ({ ...prev, ...patch, updatedAt: Date.now() }));
  }, []);

  const handleGenerateTtsOnly = async (): Promise<Blob | undefined> => {
    setBannerError(null);
    if (!project.scriptText.trim()) {
      setBannerError('Please paste a narration script first.');
      return undefined;
    }

    try {
      setProgress({
        stage: 'tts',
        message:
          project.ttsEngine === 'gemini'
            ? 'Generating Bangla/English voiceover with Gemini TTS...'
            : 'Generating English voiceover with Cloudflare MeloTTS...',
        completedScenes: 0,
        totalScenes: 0,
      });

      const result =
        project.ttsEngine === 'gemini'
          ? await generateTtsGemini(project.scriptText)
          : await generateTtsMelo(project.scriptText, setCfKeys);

      updateProject({
        audioBlob: result.blob,
        audioMimeType: result.mimeType,
        audioFileName: result.fileName,
      });

      setProgress({
        stage: 'idle',
        message: '',
        completedScenes: 0,
        totalScenes: 0,
      });
      return result.blob;
    } catch (err) {
      const msg = err instanceof Error ? err.message : 'TTS generation failed.';
      setBannerError(msg);
      setProgress({ stage: 'error', message: msg, completedScenes: 0, totalScenes: 0 });
      return undefined;
    }
  };

  const handleGenerateAllScenes = async () => {
    setBannerError(null);
    setBannerInfo(null);

    try {
      let activeAudioBlob = project.audioBlob;

      // Step 1: TTS if in TTS mode and no audio yet (or regenerate if needed)
      if (project.inputMode === 'tts' && !activeAudioBlob) {
        activeAudioBlob = await handleGenerateTtsOnly();
        if (!activeAudioBlob) return;
      }

      if (!activeAudioBlob) {
        setBannerError('Please upload an audio file or generate TTS voiceover first.');
        return;
      }

      let segments = project.transcriptSegments;
      let plannedScenes = project.scenes;

      // When a Gemini API key is saved, use Gemini 2.5 Flash directly (no silent fallback to Whisper)
      if (loadGeminiKey()) {
        setProgress({
          stage: 'transcribing',
          message: 'Transcribing audio & planning scenes with Gemini 3.5 Flash...',
          completedScenes: 0,
          totalScenes: 0,
        });
        const geminiResult = await transcribeAndPlanWithGemini({
          audioBlob: activeAudioBlob,
          audioFileName: project.audioFileName,
          optionalScript: project.scriptText,
          aspectRatio: project.aspectRatio,
          stylePreset: project.stylePreset,
          studioMode: project.studioMode,
          contentNiche: project.contentNiche,
          customStyle: project.customStyle,
          characterLock: project.characterLock,
        });
        segments = geminiResult.segments;
        plannedScenes = geminiResult.scenes;
        updateProject({
          transcriptSegments: segments,
          transcriptionEngine: 'gemini',
        });
      } else {
        // Step 2: Whisper Transcription (when no Gemini key is configured)
        setProgress({
          stage: 'transcribing',
          message: 'Transcribing audio & extracting timestamps with Cloudflare Whisper...',
          completedScenes: 0,
          totalScenes: 0,
        });
        segments = await transcribeAudioWhisper(activeAudioBlob, setCfKeys);
        updateProject({
          transcriptSegments: segments,
          transcriptionEngine: 'whisper',
        });

        // Step 3: LLM Scene Planning
        setProgress({
          stage: 'planning',
          message: 'Planning 3–7s visual scenes with Llama-4-Scout...',
          completedScenes: 0,
          totalScenes: 0,
        });
        plannedScenes = await planScenesWithLlm({
          segments,
          optionalScript: project.scriptText,
          aspectRatio: project.aspectRatio,
          stylePreset: project.stylePreset,
          studioMode: project.studioMode,
          contentNiche: project.contentNiche,
          customStyle: project.customStyle,
          characterLock: project.characterLock,
          onKeysUpdated: setCfKeys,
        });
      }

      const srt = buildSrtFromScenes(plannedScenes, segments);
      updateProject({ scenes: plannedScenes, srtContent: srt });

      // Step 4: Parallel FLUX Image Generation (concurrency = 3)
      let doneCount = 0;
      setProgress({
        stage: 'generating_images',
        message: 'Generating scene images with FLUX-1-Schnell (3x parallel)...',
        completedScenes: 0,
        totalScenes: plannedScenes.length,
      });

      await generateImagesWithConcurrency(
        plannedScenes,
        project.aspectRatio,
        3,
        (sceneId, patch) => {
          if (patch.status === 'done' || patch.status === 'error') {
            doneCount += 1;
            setProgress({
              stage: 'generating_images',
              message: `Generating scene images with FLUX-1-Schnell (${doneCount}/${plannedScenes.length})...`,
              completedScenes: doneCount,
              totalScenes: plannedScenes.length,
            });
          }
          setProject((prev) => ({
            ...prev,
            updatedAt: Date.now(),
            scenes: prev.scenes.map((s) => (s.sceneId === sceneId ? { ...s, ...patch } : s)),
          }));
        },
        setCfKeys
      );

      setProgress({
        stage: 'done',
        message: `All ${plannedScenes.length} scenes generated! Switching to Storyboard...`,
        completedScenes: plannedScenes.length,
        totalScenes: plannedScenes.length,
      });
      setActiveTab('storyboard');
    } catch (err) {
      const msg = err instanceof Error ? err.message : 'Pipeline failed.';
      setBannerError(msg);
      setProgress({ stage: 'error', message: msg, completedScenes: 0, totalScenes: 0 });
    }
  };

  const handleUpdateScene = (sceneId: number, patch: Partial<SceneItem>) => {
    setProject((prev) => ({
      ...prev,
      updatedAt: Date.now(),
      scenes: prev.scenes.map((s) => (s.sceneId === sceneId ? { ...s, ...patch } : s)),
    }));
  };

  const handleRegenerateScene = async (sceneId: number) => {
    const target = project.scenes.find((s) => s.sceneId === sceneId);
    if (!target) return;
    setBannerError(null);
    handleUpdateScene(sceneId, { status: 'generating', errorMessage: undefined });
    try {
      const { blob, mimeType } = await generateSceneImage(
        target.visualPromptEn,
        project.aspectRatio,
        setCfKeys
      );
      handleUpdateScene(sceneId, {
        status: 'done',
        imageBlob: blob,
        imageMimeType: mimeType,
      });
    } catch (err) {
      const msg = err instanceof Error ? err.message : 'Regeneration failed.';
      handleUpdateScene(sceneId, { status: 'error', errorMessage: msg });
      setBannerError(msg);
    }
  };

  const handleReplaceSceneImage = (sceneId: number, file: File) => {
    handleUpdateScene(sceneId, {
      imageBlob: file,
      imageMimeType: file.type || 'image/png',
      status: 'done',
      errorMessage: undefined,
    });
  };

  const handleRenderMp4 = async () => {
    setBannerError(null);
    setIsRendering(true);
    setRenderProgress({ percent: 0, label: 'Preparing WebCodecs renderer...' });
    try {
      const result = await renderProjectMp4({
        aspectRatio: project.aspectRatio,
        scenes: project.scenes,
        transcriptSegments: project.transcriptSegments,
        audioBlob: project.audioBlob,
        captionStyle,
        stylePreset: project.stylePreset,
        contentNiche: project.contentNiche,
        studioMode: project.studioMode,
        podcastMode,
        onProgress: (percent, label) => setRenderProgress({ percent, label }),
      });

      updateProject({ renderedVideoBlob: result.blob });

      const url = URL.createObjectURL(result.blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = `${project.name.replace(/[^\w-]+/g, '_') || 'sceneflow'}.${result.extension}`;
      document.body.appendChild(a);
      a.click();
      document.body.removeChild(a);
      setTimeout(() => URL.revokeObjectURL(url), 5000);

      setBannerInfo(`1080p ${result.extension.toUpperCase()} rendered and downloaded!`);
    } catch (err) {
      setBannerError(err instanceof Error ? err.message : 'MP4 rendering failed.');
    } finally {
      setIsRendering(false);
    }
  };

  const handleDownloadZip = async () => {
    setBannerError(null);
    try {
      await exportPremiereZip(project);
      setBannerInfo('Premiere Pro ZIP downloaded!');
    } catch (err) {
      setBannerError(err instanceof Error ? err.message : 'ZIP export failed.');
    }
  };

  const handleConnectDrive = async () => {
    setBannerError(null);
    try {
      await connectGoogleDrive();
      setDriveConnected(true);
      await handleRefreshDrive();
    } catch (err) {
      setBannerError(err instanceof Error ? err.message : 'Google Drive connection failed.');
    }
  };

  const handleRefreshDrive = async () => {
    setLoadingDrive(true);
    try {
      const list = await listDriveProjects();
      setDriveProjects(list);
    } catch (err) {
      setBannerError(err instanceof Error ? err.message : 'Failed to list Drive projects.');
    } finally {
      setLoadingDrive(false);
    }
  };

  const handleSaveToDrive = async () => {
    setBannerError(null);
    setIsSavingDrive(true);
    try {
      const fileId = await saveProjectToDrive(project);
      setDriveConnected(true);
      updateProject({ driveFileId: fileId });
      setBannerInfo('Project backed up to Google Drive ("SceneFlow Studio Projects").');
      await handleRefreshDrive();
    } catch (err) {
      setBannerError(err instanceof Error ? err.message : 'Failed to save to Google Drive.');
    } finally {
      setIsSavingDrive(false);
    }
  };

  const handleOpenDriveProject = async (fileId: string) => {
    setBannerError(null);
    setLoadingDrive(true);
    try {
      const loaded = await openDriveProject(fileId);
      setProject(loaded);
      await saveProjectLocal(loaded);
      await refreshLocalProjects();
      setActiveTab('storyboard');
      setBannerInfo(`Loaded "${loaded.name}" from Google Drive.`);
    } catch (err) {
      setBannerError(err instanceof Error ? err.message : 'Failed to open Drive project.');
    } finally {
      setLoadingDrive(false);
    }
  };

  const handleDeleteDriveProject = async (fileId: string) => {
    setBannerError(null);
    try {
      await deleteDriveProject(fileId);
      setDriveProjects((prev) => prev.filter((p) => p.id !== fileId));
    } catch (err) {
      setBannerError(err instanceof Error ? err.message : 'Failed to delete Drive project.');
    }
  };

  const navItems: Array<{
    id: TabId;
    label: string;
    icon: React.ComponentType<{ className?: string }>;
  }> = [
    { id: 'create', label: 'Create Project', icon: Sparkles },
    { id: 'storyboard', label: 'Storyboard & Export', icon: LayoutGrid },
    { id: 'projects', label: 'My Projects', icon: FolderKanban },
    { id: 'settings', label: 'API Keys & Settings', icon: KeyRound },
  ];

  return (
    <div className="min-h-screen bg-zinc-950 text-zinc-100 flex flex-col">
      {/* Top Navbar */}
      <header className="sticky top-0 z-30 border-b border-zinc-800/80 bg-zinc-950/90 backdrop-blur-md">
        <div className="mx-auto flex max-w-7xl flex-wrap items-center justify-between gap-4 px-4 py-3 sm:px-6">
          <div className="flex items-center gap-2.5">
            <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-violet-600 shadow-lg shadow-violet-950/60">
              <Clapperboard className="h-5 w-5 text-white" />
            </div>
            <div>
              <h1 className="text-sm font-bold tracking-tight text-zinc-100">SceneFlow Studio</h1>
              <p className="text-[11px] text-zinc-400">
                100% Free Serverless AI Auto Scene Generator
              </p>
            </div>
          </div>

          <nav className="flex flex-wrap items-center gap-1 rounded-xl border border-zinc-800 bg-zinc-900/70 p-1">
            {navItems.map((item) => {
              const Icon = item.icon;
              const active = activeTab === item.id;
              return (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => navigateHome(item.id)}
                  className={`inline-flex items-center gap-1.5 rounded-lg px-3 py-1.5 text-xs font-medium transition ${
                    !isPrivacyRoute && active
                      ? 'bg-violet-600 text-white shadow-xs'
                      : 'text-zinc-400 hover:text-zinc-100'
                  }`}
                >
                  <Icon className="h-3.5 w-3.5" />
                  <span>{item.label}</span>
                  {item.id === 'storyboard' && project.scenes.length > 0 && (
                    <span className="ml-0.5 rounded-full bg-zinc-950/60 px-1.5 py-0.2 text-[10px]">
                      {project.scenes.length}
                    </span>
                  )}
                </button>
              );
            })}
          </nav>
        </div>
      </header>

      {/* Main Content */}
      <main className="mx-auto w-full max-w-7xl flex-1 px-4 py-6 sm:px-6 space-y-5">
        {isPrivacyRoute ? (
          <PrivacyPolicyPage onBack={() => navigateHome()} />
        ) : (
          <>
            {bannerError && (
          <div className="flex items-start justify-between gap-3 rounded-xl border border-red-500/40 bg-red-950/30 px-4 py-3 text-xs text-red-200">
            <span>{bannerError}</span>
            <button
              type="button"
              onClick={() => setBannerError(null)}
              className="text-red-300 hover:text-white"
            >
              <X className="h-4 w-4" />
            </button>
          </div>
        )}

        {bannerInfo && (
          <div className="flex items-start justify-between gap-3 rounded-xl border border-emerald-500/40 bg-emerald-950/30 px-4 py-3 text-xs text-emerald-200">
            <span>{bannerInfo}</span>
            <button
              type="button"
              onClick={() => setBannerInfo(null)}
              className="text-emerald-300 hover:text-white"
            >
              <X className="h-4 w-4" />
            </button>
          </div>
        )}

        {activeTab === 'create' && (
          <CreateProjectTab
            project={project}
            progress={progress}
            onUpdateProject={updateProject}
            onGenerateTtsOnly={async () => {
              await handleGenerateTtsOnly();
            }}
            onGenerateAllScenes={handleGenerateAllScenes}
          />
        )}

        {activeTab === 'storyboard' && (
          <StoryboardTab
            project={project}
            driveConfigured={driveConfigured}
            isRendering={isRendering}
            renderProgress={renderProgress}
            captionStyle={captionStyle}
            podcastMode={podcastMode}
            onChangeCaptionStyle={setCaptionStyle}
            onTogglePodcastMode={setPodcastMode}
            onUpdateScene={handleUpdateScene}
            onRegenerateScene={handleRegenerateScene}
            onReplaceSceneImage={handleReplaceSceneImage}
            onRenderMp4={handleRenderMp4}
            onDownloadZip={handleDownloadZip}
            onSaveToDrive={handleSaveToDrive}
            isSavingDrive={isSavingDrive}
          />
        )}

        {activeTab === 'projects' && (
          <MyProjectsTab
            activeProjectId={project.id}
            localProjects={localProjects}
            driveProjects={driveProjects}
            driveConfigured={driveConfigured}
            driveConnected={driveConnected}
            loadingDrive={loadingDrive}
            onNewProject={() => {
              const fresh = createBlankProject();
              setProject(fresh);
              setActiveTab('create');
            }}
            onOpenLocal={async (id) => {
              const found = await getProjectLocal(id);
              if (found) {
                setProject(found);
                setActiveTab(found.scenes.length > 0 ? 'storyboard' : 'create');
              }
            }}
            onDeleteLocal={async (id) => {
              await deleteProjectLocal(id);
              await refreshLocalProjects();
              if (project.id === id) {
                setProject(createBlankProject());
              }
            }}
            onConnectDrive={handleConnectDrive}
            onRefreshDrive={handleRefreshDrive}
            onOpenDrive={handleOpenDriveProject}
            onDeleteDrive={handleDeleteDriveProject}
          />
        )}

        {activeTab === 'settings' && (
          <ApiKeysTab
            cfKeys={cfKeys}
            geminiKey={geminiKey}
            driveConfigured={driveConfigured}
            driveConnected={driveConnected}
            onAddCfKey={(label, accountId, apiToken) => {
              setCfKeys(addCfKey(label, accountId, apiToken));
            }}
            onDeleteCfKey={(id) => {
              setCfKeys(deleteCfKey(id));
            }}
            onResetCfKey={(id) => {
              setCfKeys(resetKeyStatus(id));
            }}
            onSaveGeminiKey={(key) => {
              saveGeminiKey(key);
              setGeminiKey(key.trim());
              setBannerInfo('Gemini API Key saved to browser localStorage.');
            }}
            onExportKeys={() => {
              const json = exportKeysJson();
              const blob = new Blob([json], { type: 'application/json' });
              const url = URL.createObjectURL(blob);
              const a = document.createElement('a');
              a.href = url;
              a.download = `sceneflow_keys_backup_${new Date().toISOString().slice(0, 10)}.json`;
              a.click();
              setTimeout(() => URL.revokeObjectURL(url), 3000);
            }}
            onImportKeys={(jsonText) => {
              try {
                const res = importKeysJson(jsonText);
                setCfKeys(res.cfKeys);
                setGeminiKey(res.geminiKey);
                setBannerInfo('API keys imported successfully.');
              } catch (err) {
                setBannerError(err instanceof Error ? err.message : 'Failed to import keys.');
              }
            }}
            onConnectDrive={handleConnectDrive}
            onDisconnectDrive={() => {
              disconnectGoogleDrive();
              setDriveConnected(false);
              setDriveProjects([]);
            }}
          />
        )}
          </>
        )}
      </main>

      <footer className="border-t border-zinc-800/80 bg-zinc-950/90 py-4 text-center text-xs text-zinc-500">
        <div className="mx-auto flex max-w-7xl flex-wrap items-center justify-between gap-2 px-4 sm:px-6">
          <span>SceneFlow Studio — 100% Client-Side Serverless AI Video Workspace</span>
          <a
            href="/privacy"
            onClick={navigateToPrivacy}
            className="text-zinc-400 underline-offset-4 hover:text-zinc-200 hover:underline"
          >
            Privacy Policy
          </a>
        </div>
      </footer>
    </div>
  );
}

export default App;
