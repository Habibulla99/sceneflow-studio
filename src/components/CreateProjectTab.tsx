import React, { useEffect, useState } from 'react';
import {
  AudioLines,
  Clapperboard,
  FileAudio,
  Loader2,
  Lock,
  Sparkles,
  Upload,
  Volume2,
} from 'lucide-react';
import {
  CONTENT_NICHES,
  STUDIO_MODES,
  STYLE_PRESETS,
  type AspectRatio,
  type ContentNicheId,
  type InputMode,
  type PipelineProgress,
  type ProjectRecord,
  type StudioMode,
  type StylePresetId,
  type TtsEngine,
} from '../types';

interface CreateProjectTabProps {
  project: ProjectRecord;
  progress: PipelineProgress;
  onUpdateProject: (patch: Partial<ProjectRecord>) => void;
  onGenerateTtsOnly: () => Promise<void>;
  onGenerateAllScenes: () => Promise<void>;
}

export const CreateProjectTab: React.FC<CreateProjectTabProps> = ({
  project,
  progress,
  onUpdateProject,
  onGenerateTtsOnly,
  onGenerateAllScenes,
}) => {
  const [audioPreviewUrl, setAudioPreviewUrl] = useState<string | null>(null);
  const [ttsBusy, setTtsBusy] = useState(false);

  useEffect(() => {
    if (!project.audioBlob) {
      setAudioPreviewUrl(null);
      return;
    }
    const url = URL.createObjectURL(project.audioBlob);
    setAudioPreviewUrl(url);
    return () => URL.revokeObjectURL(url);
  }, [project.audioBlob]);

  const isRunning =
    progress.stage !== 'idle' && progress.stage !== 'done' && progress.stage !== 'error';

  const handleAudioFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    onUpdateProject({
      audioBlob: file,
      audioFileName: file.name,
      audioMimeType: file.type || 'audio/mpeg',
    });
  };

  const handleTtsClick = async () => {
    setTtsBusy(true);
    try {
      await onGenerateTtsOnly();
    } finally {
      setTtsBusy(false);
    }
  };

  const activeStudioMode: StudioMode = project.studioMode || 'executive_growth';
  const activeModeInfo =
    STUDIO_MODES.find((m) => m.id === activeStudioMode) ?? STUDIO_MODES[0];

  return (
    <div className="space-y-6">
      {/* 2-System Studio Mode Switcher */}
      <div className="rounded-xl border border-zinc-800 bg-zinc-900/70 p-5 space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <h2 className="text-base font-semibold text-zinc-100">Studio Mode</h2>
            <p className="text-xs text-zinc-400">
              Choose your editorial color system, motion pacing, and preferred template family.
            </p>
          </div>

          <div className="flex items-center gap-2">
            <span className="text-xs text-zinc-400">Sub-Topic:</span>
            <select
              value={
                activeModeInfo.subTopics.includes(project.contentNiche || 'auto')
                  ? project.contentNiche || 'auto'
                  : 'auto'
              }
              onChange={(e) => onUpdateProject({ contentNiche: e.target.value as ContentNicheId })}
              className="rounded-lg border border-zinc-700 bg-zinc-950 px-3 py-1.5 text-xs font-medium text-zinc-100 focus:border-amber-400 focus:outline-none"
            >
              {activeModeInfo.subTopics.map((subId) => {
                const info = CONTENT_NICHES.find((n) => n.id === subId);
                return (
                  <option key={subId} value={subId} className="bg-zinc-900">
                    {info?.name || subId}
                  </option>
                );
              })}
            </select>
          </div>
        </div>

        <div className="grid grid-cols-1 gap-3 md:grid-cols-2">
          {STUDIO_MODES.map((mode) => {
            const active = activeStudioMode === mode.id;
            const isExec = mode.id === 'executive_growth';
            return (
              <button
                key={mode.id}
                type="button"
                onClick={() => {
                  const keepSub = mode.subTopics.includes(project.contentNiche || 'auto')
                    ? project.contentNiche
                    : 'auto';
                  onUpdateProject({ studioMode: mode.id, contentNiche: keepSub });
                }}
                className={`rounded-xl border p-4 text-left transition ${
                  active
                    ? isExec
                      ? 'border-amber-400/70 bg-amber-500/10'
                      : 'border-orange-400/70 bg-orange-500/10'
                    : 'border-zinc-800 bg-zinc-950/80 hover:border-zinc-700'
                }`}
              >
                <div className="flex items-center justify-between gap-2">
                  <span className="text-sm font-semibold text-zinc-100">{mode.name}</span>
                  <span
                    className={`rounded-full px-2 py-0.5 text-[10px] font-semibold ${
                      active
                        ? isExec
                          ? 'bg-amber-400/20 text-amber-200'
                          : 'bg-orange-400/20 text-orange-200'
                        : 'bg-zinc-800 text-zinc-400'
                    }`}
                  >
                    {isExec ? 'Obsidian & Gold' : 'Charcoal & Amber'}
                  </span>
                </div>
                <p className="mt-1.5 text-xs text-zinc-400 leading-relaxed">
                  {mode.topicsSubtitle}
                </p>
              </button>
            );
          })}
        </div>
      </div>

      {/* Project Name & Aspect Ratio */}
      <div className="grid grid-cols-1 gap-4 lg:grid-cols-3">
        <div className="lg:col-span-2 rounded-xl border border-zinc-800 bg-zinc-900/60 p-5">
          <label className="block text-xs font-medium uppercase tracking-wider text-zinc-400">
            Project Title
          </label>
          <input
            type="text"
            value={project.name}
            onChange={(e) => onUpdateProject({ name: e.target.value })}
            placeholder="e.g., Dhaka Tech Story — Reel #12"
            className="mt-2 w-full rounded-lg border border-zinc-700 bg-zinc-950 px-3.5 py-2.5 text-sm text-zinc-100 placeholder-zinc-500 focus:border-violet-500 focus:outline-none"
          />
        </div>

        <div className="rounded-xl border border-zinc-800 bg-zinc-900/60 p-5">
          <label className="block text-xs font-medium uppercase tracking-wider text-zinc-400">
            Aspect Ratio
          </label>
          <div className="mt-2 grid grid-cols-2 gap-2.5">
            {(['9:16', '16:9'] as AspectRatio[]).map((ratio) => {
              const active = project.aspectRatio === ratio;
              return (
                <button
                  key={ratio}
                  type="button"
                  onClick={() => onUpdateProject({ aspectRatio: ratio })}
                  className={`flex items-center justify-center gap-2 rounded-lg border px-3 py-2.5 text-sm font-medium transition ${
                    active
                      ? 'border-violet-500 bg-violet-500/15 text-violet-200'
                      : 'border-zinc-700 bg-zinc-950 text-zinc-400 hover:border-zinc-600 hover:text-zinc-200'
                  }`}
                >
                  <span
                    className={`inline-block rounded-xs border border-current ${
                      ratio === '9:16' ? 'h-4 w-2.5' : 'h-2.5 w-4'
                    }`}
                  />
                  <span>{ratio}</span>
                  <span className="text-xs opacity-70">
                    {ratio === '9:16' ? 'Shorts' : 'YouTube'}
                  </span>
                </button>
              );
            })}
          </div>
        </div>
      </div>

      {/* Dual Audio Input Section */}
      <div className="rounded-xl border border-zinc-800 bg-zinc-900/60 p-5">
        <div className="flex flex-wrap items-center justify-between gap-3 border-b border-zinc-800 pb-4">
          <div>
            <h2 className="text-base font-semibold text-zinc-100">1. Voiceover Audio Input</h2>
            <p className="text-xs text-zinc-400">
              Upload an existing MP3/WAV voiceover or generate one from your Bangla/English script.
            </p>
          </div>
          <div className="inline-flex rounded-lg border border-zinc-700 bg-zinc-950 p-1">
            {(
              [
                { id: 'upload', label: 'Upload Audio (MP3/WAV)', icon: Upload },
                { id: 'tts', label: 'Script-to-Audio (TTS)', icon: Volume2 },
              ] as Array<{ id: InputMode; label: string; icon: React.ComponentType<{ className?: string }> }>
            ).map((mode) => {
              const Icon = mode.icon;
              const active = project.inputMode === mode.id;
              return (
                <button
                  key={mode.id}
                  type="button"
                  onClick={() => onUpdateProject({ inputMode: mode.id })}
                  className={`flex items-center gap-1.5 rounded-md px-3 py-1.5 text-xs font-medium transition ${
                    active
                      ? 'bg-violet-600 text-white'
                      : 'text-zinc-400 hover:text-zinc-200'
                  }`}
                >
                  <Icon className="h-3.5 w-3.5" />
                  {mode.label}
                </button>
              );
            })}
          </div>
        </div>

        {project.inputMode === 'upload' ? (
          <div className="mt-4 grid grid-cols-1 gap-4 lg:grid-cols-2">
            <div>
              <label className="flex cursor-pointer flex-col items-center justify-center rounded-xl border border-dashed border-zinc-700 bg-zinc-950/70 p-6 text-center transition hover:border-violet-500/70 hover:bg-zinc-950">
                <FileAudio className="h-8 w-8 text-violet-400" />
                <span className="mt-2 text-sm font-medium text-zinc-200">
                  {project.audioFileName || 'Click to upload MP3 or WAV voiceover'}
                </span>
                <span className="mt-1 text-xs text-zinc-500">
                  Supports Bangla & English narration
                </span>
                <input
                  type="file"
                  accept="audio/mpeg,audio/mp3,audio/wav,audio/*"
                  onChange={handleAudioFileChange}
                  className="hidden"
                />
              </label>
            </div>

            <div>
              <label className="block text-xs font-medium text-zinc-400">
                Optional Reference Script (Bangla or English)
              </label>
              <textarea
                rows={4}
                value={project.scriptText}
                onChange={(e) => onUpdateProject({ scriptText: e.target.value })}
                placeholder="Paste your Bangla or English script here to help the LLM scene planner understand names, terms, and context..."
                className="mt-1.5 w-full rounded-lg border border-zinc-700 bg-zinc-950 p-3 text-sm text-zinc-100 placeholder-zinc-500 focus:border-violet-500 focus:outline-none"
              />
            </div>
          </div>
        ) : (
          <div className="mt-4 space-y-4">
            <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
              {(
                [
                  {
                    id: 'melotts',
                    title: 'Cloudflare MeloTTS',
                    subtitle: 'Free via Cloudflare Workers AI — English voiceover',
                  },
                  {
                    id: 'gemini',
                    title: 'Gemini API TTS (BYOK)',
                    subtitle: 'Natural Bangla & English voiceover via your Gemini key',
                  },
                ] as Array<{ id: TtsEngine; title: string; subtitle: string }>
              ).map((eng) => {
                const active = project.ttsEngine === eng.id;
                return (
                  <button
                    key={eng.id}
                    type="button"
                    onClick={() => onUpdateProject({ ttsEngine: eng.id })}
                    className={`rounded-lg border p-3.5 text-left transition ${
                      active
                        ? 'border-violet-500 bg-violet-500/10'
                        : 'border-zinc-800 bg-zinc-950 hover:border-zinc-700'
                    }`}
                  >
                    <div className="flex items-center justify-between">
                      <span className="text-sm font-medium text-zinc-100">{eng.title}</span>
                      <span
                        className={`h-2.5 w-2.5 rounded-full ${
                          active ? 'bg-violet-400' : 'bg-zinc-700'
                        }`}
                      />
                    </div>
                    <p className="mt-1 text-xs text-zinc-400">{eng.subtitle}</p>
                  </button>
                );
              })}
            </div>

            <div>
              <label className="block text-xs font-medium text-zinc-400">
                Narration Script (Bangla or English)
              </label>
              <textarea
                rows={4}
                value={project.scriptText}
                onChange={(e) => onUpdateProject({ scriptText: e.target.value })}
                placeholder="Paste your narration script here... (e.g., আজকের ভিডিওতে আমরা দেখবো কীভাবে একটি ছোট্ট আইডিয়া বিশ্ব বদলে দিতে পারে।)"
                className="mt-1.5 w-full rounded-lg border border-zinc-700 bg-zinc-950 p-3 text-sm text-zinc-100 placeholder-zinc-500 focus:border-violet-500 focus:outline-none"
              />
            </div>

            <div className="flex flex-wrap items-center gap-3">
              <button
                type="button"
                disabled={ttsBusy || isRunning || !project.scriptText.trim()}
                onClick={handleTtsClick}
                className="inline-flex items-center gap-2 rounded-lg border border-zinc-700 bg-zinc-800 px-4 py-2 text-xs font-medium text-zinc-100 transition hover:bg-zinc-700 disabled:opacity-50"
              >
                {ttsBusy ? (
                  <Loader2 className="h-3.5 w-3.5 animate-spin" />
                ) : (
                  <AudioLines className="h-3.5 w-3.5 text-violet-400" />
                )}
                {ttsBusy ? 'Generating Voiceover...' : 'Generate Voiceover Preview'}
              </button>
              <span className="text-xs text-zinc-500">
                Or click "Generate All Scenes" below to run TTS + Whisper + Scenes automatically.
              </span>
            </div>
          </div>
        )}

        {audioPreviewUrl && (
          <div className="mt-4 flex flex-wrap items-center gap-3 rounded-lg border border-zinc-800 bg-zinc-950/80 p-3">
            <span className="text-xs font-medium text-emerald-400">Audio Ready:</span>
            <span className="text-xs text-zinc-300">{project.audioFileName || 'voiceover'}</span>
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
            <audio controls src={audioPreviewUrl} className="h-8 flex-1 min-w-[220px]" />
          </div>
        )}
      </div>

      {/* Visual Style Presets & Character Lock */}
      <div className="rounded-xl border border-zinc-800 bg-zinc-900/60 p-5 space-y-4">
        <div>
          <h2 className="text-base font-semibold text-zinc-100">
            2. Visual Style & Character Lock
          </h2>
          <p className="text-xs text-zinc-400">
            Choose a base aesthetic and lock recurring characters or themes across every scene.
          </p>
        </div>

        <div className="space-y-4">
          <div>
            <p className="mb-2 text-[11px] font-semibold uppercase tracking-wider text-amber-300/90">
              System 1 — Executive &amp; Growth
            </p>
            <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
              {STYLE_PRESETS.filter((p) => p.system === 'executive_growth').map((preset) => {
                const active = project.stylePreset === preset.id;
                return (
                  <button
                    key={preset.id}
                    type="button"
                    onClick={() => onUpdateProject({ stylePreset: preset.id as StylePresetId })}
                    className={`rounded-xl border p-3.5 text-left transition ${
                      active
                        ? 'border-amber-400/80 bg-amber-500/10'
                        : 'border-zinc-800 bg-zinc-950/80 hover:border-zinc-700'
                    }`}
                  >
                    <div className="flex items-center justify-between">
                      <span className="text-sm font-semibold text-zinc-100">{preset.name}</span>
                      {active && <Sparkles className="h-4 w-4 text-amber-400" />}
                    </div>
                    <p className="mt-1 text-xs text-zinc-400 line-clamp-2">{preset.description}</p>
                  </button>
                );
              })}
            </div>
          </div>

          <div>
            <p className="mb-2 text-[11px] font-semibold uppercase tracking-wider text-orange-300/90">
              System 2 — Leadership &amp; Public Impact
            </p>
            <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
              {STYLE_PRESETS.filter((p) => p.system === 'leadership_impact').map((preset) => {
                const active = project.stylePreset === preset.id;
                return (
                  <button
                    key={preset.id}
                    type="button"
                    onClick={() => onUpdateProject({ stylePreset: preset.id as StylePresetId })}
                    className={`rounded-xl border p-3.5 text-left transition ${
                      active
                        ? 'border-orange-400/80 bg-orange-500/10'
                        : 'border-zinc-800 bg-zinc-950/80 hover:border-zinc-700'
                    }`}
                  >
                    <div className="flex items-center justify-between">
                      <span className="text-sm font-semibold text-zinc-100">{preset.name}</span>
                      {active && <Sparkles className="h-4 w-4 text-orange-400" />}
                    </div>
                    <p className="mt-1 text-xs text-zinc-400 line-clamp-2">{preset.description}</p>
                  </button>
                );
              })}
            </div>
          </div>
        </div>

        <div className="grid grid-cols-1 gap-4 lg:grid-cols-2">
          <div>
            <label className="block text-xs font-medium text-zinc-400">
              Custom Style Modifier (Optional)
            </label>
            <input
              type="text"
              value={project.customStyle}
              onChange={(e) => onUpdateProject({ customStyle: e.target.value })}
              placeholder="e.g., golden hour architectural shadows, subtle warm film grain"
              className="mt-1.5 w-full rounded-lg border border-zinc-700 bg-zinc-950 px-3.5 py-2.5 text-sm text-zinc-100 placeholder-zinc-500 focus:border-violet-500 focus:outline-none"
            />
          </div>

          <div>
            <label className="flex items-center gap-1.5 text-xs font-medium text-zinc-400">
              <Lock className="h-3.5 w-3.5 text-violet-400" />
              Character / Theme Lock (Optional)
            </label>
            <input
              type="text"
              value={project.characterLock}
              onChange={(e) => onUpdateProject({ characterLock: e.target.value })}
              placeholder="e.g., Bangladeshi executive in a tailored navy blazer, clean modern background"
              className="mt-1.5 w-full rounded-lg border border-zinc-700 bg-zinc-950 px-3.5 py-2.5 text-sm text-zinc-100 placeholder-zinc-500 focus:border-violet-500 focus:outline-none"
            />
          </div>
        </div>
      </div>

      {/* Generate CTA & Live Progress */}
      <div className="rounded-xl border border-zinc-800 bg-zinc-900/80 p-5">
        <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
          <div>
            <h3 className="text-sm font-semibold text-zinc-100">
              3. Run Auto Scene Pipeline
            </h3>
            <p className="text-xs text-zinc-400">
              Whisper Timestamps → Llama-4 Scene Planner → FLUX-1-Schnell (3x Parallel)
            </p>
          </div>

          <button
            type="button"
            disabled={isRunning}
            onClick={onGenerateAllScenes}
            className="inline-flex items-center justify-center gap-2 rounded-xl bg-violet-600 px-6 py-3 text-sm font-semibold text-white shadow-lg shadow-violet-950/50 transition hover:bg-violet-500 disabled:cursor-not-allowed disabled:opacity-50"
          >
            {isRunning ? (
              <Loader2 className="h-4 w-4 animate-spin" />
            ) : (
              <Clapperboard className="h-4 w-4" />
            )}
            {isRunning ? 'Generating Scenes...' : 'Generate All Scenes'}
          </button>
        </div>

        {progress.stage !== 'idle' && (
          <div className="mt-4 rounded-lg border border-zinc-800 bg-zinc-950 p-3.5">
            <div className="flex items-center justify-between text-xs">
              <span
                className={`font-medium ${
                  progress.stage === 'error'
                    ? 'text-red-400'
                    : progress.stage === 'done'
                    ? 'text-emerald-400'
                    : 'text-violet-300'
                }`}
              >
                {progress.message}
              </span>
              {progress.totalScenes > 0 && (
                <span className="text-zinc-400">
                  {progress.completedScenes} / {progress.totalScenes} scenes
                </span>
              )}
            </div>
            {progress.totalScenes > 0 && (
              <div className="mt-2 h-1.5 w-full overflow-hidden rounded-full bg-zinc-800">
                <div
                  className="h-full bg-violet-500 transition-all duration-300"
                  style={{
                    width: `${Math.round(
                      (progress.completedScenes / Math.max(1, progress.totalScenes)) * 100
                    )}%`,
                  }}
                />
              </div>
            )}
          </div>
        )}
      </div>
    </div>
  );
};
