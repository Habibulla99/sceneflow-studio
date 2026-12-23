export type AspectRatio = '9:16' | '16:9';

export type StylePresetId =
  | 'cinematic'
  | '3d_pixar'
  | 'documentary'
  | 'dark_minimalist'
  | 'realistic'
  | 'anime';

export interface StylePreset {
  id: StylePresetId;
  name: string;
  description: string;
  promptSuffix: string;
}

export const STYLE_PRESETS: StylePreset[] = [
  {
    id: 'cinematic',
    name: 'Cinematic',
    description: 'Anamorphic lens, dramatic rim lighting, film grain, rich color grading',
    promptSuffix:
      'cinematic film still, anamorphic lens, dramatic chiaroscuro lighting, shallow depth of field, 35mm film grain, rich teal and amber color grading, ultra-detailed',
  },
  {
    id: '3d_pixar',
    name: '3D Pixar',
    description: 'Stylized 3D animated film look, soft global illumination, expressive characters',
    promptSuffix:
      '3D Pixar animation style, stylized character proportions, soft global illumination, subsurface scattering, vibrant expressive lighting, high-end CGI render',
  },
  {
    id: 'documentary',
    name: 'Documentary',
    description: 'Authentic handheld realism, natural daylight, editorial photojournalism',
    promptSuffix:
      'editorial documentary photography, authentic candid framing, natural ambient lighting, crisp 50mm lens, realistic textures, National Geographic aesthetic',
  },
  {
    id: 'dark_minimalist',
    name: 'Dark Minimalist',
    description: 'Moody obsidian shadows, negative space, subtle neon or spotlight accents',
    promptSuffix:
      'dark minimalist aesthetic, deep obsidian shadows, clean negative space, subtle rim spotlight, moody monochrome with selective accent glow, sleek modern composition',
  },
  {
    id: 'realistic',
    name: 'Realistic',
    description: 'Photorealistic 8K photography, true-to-life skin, textures, and optics',
    promptSuffix:
      'hyper-realistic photograph, shot on Sony A7R V 85mm f/1.4, natural lighting, intricate real-world textures, sharp focus, zero CGI artifacts',
  },
  {
    id: 'anime',
    name: 'Anime',
    description: 'Modern Makoto Shinkai inspired anime art, luminous skies, crisp linework',
    promptSuffix:
      'high-budget anime film still, Makoto Shinkai lighting style, crisp cel shading, luminous atmospheric sky, detailed painted background, vibrant color harmony',
  },
];

export type CameraMotion = 'zoom_in' | 'zoom_out' | 'pan_left' | 'pan_right';

export type CaptionStyle = 'bold_pop' | 'highlight_pill' | 'clean_minimal' | 'off';

export type SceneType = 'photo' | 'motion_graphic';

export type MgTemplate =
  | 'kinetic_title'
  | 'stat_counter'
  | 'callout_card'
  | 'bullet_list'
  | 'comparison'
  | 'timeline_flow'
  | 'bar_chart'
  | 'quote_pull'
  | 'myth_vs_fact'
  | 'spotlight_word'
  | 'line_graph'
  | 'donut_breakdown'
  | 'checklist_reveal'
  | 'headline_highlight'
  | 'dual_metric'
  | 'warning_alert'
  | 'pyramid_hierarchy'
  | 'chapter_stamp';

export interface MgData {
  badge?: string;
  headline?: string;
  highlightValue?: string;
  items?: string[];
  chartValues?: number[];
  leftLabel?: string;
  rightLabel?: string;
}

export type KeyStatus = 'active' | 'exhausted' | 'invalid';

export interface CfKeyEntry {
  id: string;
  label: string;
  accountId: string;
  apiToken: string;
  estimatedNeuronsUsed: number;
  status: KeyStatus;
  lastResetUtc: string; // YYYY-MM-DD
}

export interface WhisperSegment {
  start: number;
  end: number;
  text: string;
}

export interface SceneItem {
  sceneId: number;
  startSec: number;
  endSec: number;
  sceneType: SceneType;
  mgTemplate?: MgTemplate;
  mgData?: MgData;
  narrationText: string;
  visualPromptEn: string;
  cameraMotion: CameraMotion;
  imageBlob?: Blob;
  imageMimeType?: string;
  status: 'pending' | 'generating' | 'done' | 'error';
  errorMessage?: string;
}

export type InputMode = 'upload' | 'tts';
export type TtsEngine = 'melotts' | 'gemini';

export interface ProjectRecord {
  id: string;
  name: string;
  createdAt: number;
  updatedAt: number;
  aspectRatio: AspectRatio;
  stylePreset: StylePresetId;
  customStyle: string;
  characterLock: string;
  inputMode: InputMode;
  ttsEngine: TtsEngine;
  scriptText: string;
  audioBlob?: Blob;
  audioFileName?: string;
  audioMimeType?: string;
  transcriptionEngine?: 'gemini' | 'whisper';
  transcriptSegments: WhisperSegment[];
  scenes: SceneItem[];
  srtContent: string;
  renderedVideoBlob?: Blob;
  driveFileId?: string;
}

export type PipelineStage =
  | 'idle'
  | 'tts'
  | 'transcribing'
  | 'planning'
  | 'generating_images'
  | 'done'
  | 'error';

export interface PipelineProgress {
  stage: PipelineStage;
  message: string;
  completedScenes: number;
  totalScenes: number;
}
