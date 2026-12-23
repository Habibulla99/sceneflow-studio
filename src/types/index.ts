export type AspectRatio = '9:16' | '16:9';

export type StylePresetId =
  | 'luxury_corporate'
  | 'real_estate_editorial'
  | 'modern_educator'
  | 'humanitarian_doc'
  | 'policy_analysis'
  | 'ultra_minimal_dark';

export interface StylePreset {
  id: StylePresetId;
  system: StudioMode;
  name: string;
  description: string;
  promptSuffix: string;
}

export const STYLE_PRESETS: StylePreset[] = [
  {
    id: 'luxury_corporate',
    system: 'executive_growth',
    name: 'Luxury Corporate',
    description:
      'Executive obsidian & champagne gold, tailored modern boardroom lighting, sharp editorial contrast',
    promptSuffix:
      'editorial corporate photography, clean architectural office, soft warm rim light, shallow depth of field, luxury minimalist color grade',
  },
  {
    id: 'real_estate_editorial',
    system: 'executive_growth',
    name: 'Real Estate Editorial',
    description:
      'Architectural daylight luxury, crisp property geometry, warm forest-slate & gold aesthetic',
    promptSuffix:
      'high-end architectural real estate photography, golden hour lighting, wide clean framing, crisp lines, subtle luxury color grading',
  },
  {
    id: 'modern_educator',
    system: 'executive_growth',
    name: 'Modern Educator',
    description:
      'Clean course-creator aesthetic, studio depth, crisp indigo & luminous cyan accents',
    promptSuffix:
      'clean modern studio portrait, soft key light, minimalist dark backdrop, crisp editorial focus, authentic confident educator',
  },
  {
    id: 'humanitarian_doc',
    system: 'leadership_impact',
    name: 'Humanitarian Doc',
    description:
      'Dignified warm photojournalism, authentic community moments, soft amber & charcoal',
    promptSuffix:
      'authentic documentary photojournalism, natural daylight, dignified empathetic framing, warm muted film grain, South Asian context',
  },
  {
    id: 'policy_analysis',
    system: 'leadership_impact',
    name: 'Policy & Analysis',
    description:
      'Vox/BBC editorial commentary style, authoritative slate & muted crimson accents',
    promptSuffix:
      'editorial news photography, calm authoritative composition, crisp architectural/civic context, neutral desaturated tones',
  },
  {
    id: 'ultra_minimal_dark',
    system: 'leadership_impact',
    name: 'Ultra-Minimal Dark',
    description:
      'Pure luxury minimalism, deep negative space, subtle architectural light & knowledge mood',
    promptSuffix:
      'minimalist monochrome dark studio photography, dramatic chiaroscuro light, generous negative space, refined architectural shadows',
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
  | 'chapter_stamp'
  | 'sales_funnel'
  | 'location_pin_card'
  | 'swot_matrix'
  | 'lesson_framework'
  | 'impact_counter'
  | 'editorial_breaking';

export type StudioMode = 'executive_growth' | 'leadership_impact';

export interface StudioModeInfo {
  id: StudioMode;
  name: string;
  topicsSubtitle: string;
  subTopics: ContentNicheId[];
  preferredTemplates: MgTemplate[];
  photoDirection: string;
}

export const STUDIO_MODES: StudioModeInfo[] = [
  {
    id: 'executive_growth',
    name: 'Executive & Growth',
    topicsSubtitle:
      'Marketing, Branding & Sales • Real Estate & Land • Corporate & Growth • Online Teaching & Knowledge',
    subTopics: ['auto', 'marketing_sales', 'real_estate', 'corporate_growth', 'online_teaching'],
    preferredTemplates: [
      'sales_funnel',
      'location_pin_card',
      'swot_matrix',
      'lesson_framework',
      'dual_metric',
      'line_graph',
      'bar_chart',
      'donut_breakdown',
      'checklist_reveal',
      'pyramid_hierarchy',
      'comparison',
      'chapter_stamp',
      'stat_counter',
      'kinetic_title',
    ],
    photoDirection:
      'Clean modern corporate, real estate, architecture, branding studio, and educator moments',
  },
  {
    id: 'leadership_impact',
    name: 'Leadership & Public Impact',
    topicsSubtitle:
      'Humanitarian Leadership • Politics & Public Policy • Helpful • Knowledge',
    subTopics: ['auto', 'humanitarian', 'politics_policy'],
    preferredTemplates: [
      'impact_counter',
      'editorial_breaking',
      'quote_pull',
      'myth_vs_fact',
      'timeline_flow',
      'warning_alert',
      'headline_highlight',
      'callout_card',
      'spotlight_word',
      'kinetic_title',
      'bullet_list',
      'chapter_stamp',
      'bar_chart',
    ],
    photoDirection:
      'Authentic documentary, community leadership, public dialogue, and humanitarian/social impact moments',
  },
];

export type ContentNicheId =
  | 'auto'
  | 'marketing_sales'
  | 'real_estate'
  | 'corporate_growth'
  | 'online_teaching'
  | 'humanitarian'
  | 'politics_policy';

export interface ContentNicheInfo {
  id: ContentNicheId;
  name: string;
  subtitle: string;
  preferredTemplates: MgTemplate[];
  promptGuidance: string;
}

export const CONTENT_NICHES: ContentNicheInfo[] = [
  {
    id: 'auto',
    name: 'Auto-Detect',
    subtitle: 'Let AI choose the best visual mood & templates from your audio',
    preferredTemplates: ['kinetic_title', 'callout_card', 'stat_counter', 'bullet_list'],
    promptGuidance: 'Adapt visual mood and template choices naturally to the script topic.',
  },
  {
    id: 'marketing_sales',
    name: 'Marketing, Branding & Sales',
    subtitle: 'Obsidian & Champagne Gold — Funnels, ROI, hooks & conversions',
    preferredTemplates: ['sales_funnel', 'dual_metric', 'headline_highlight', 'comparison'],
    promptGuidance:
      'Focus on branding, buyer psychology, conversion funnels, and persuasive business visuals.',
  },
  {
    id: 'real_estate',
    name: 'Real Estate & Land Marketing',
    subtitle: 'Deep Forest Slate & Warm Gold — Locations, appreciation & plots',
    preferredTemplates: ['location_pin_card', 'line_graph', 'dual_metric', 'bar_chart'],
    promptGuidance:
      'Focus on land development, architectural photography, location value, ROI, and property specs.',
  },
  {
    id: 'corporate_growth',
    name: 'Corporate, Business & Growth',
    subtitle: 'Carbon & Platinum Ice — Strategy, SWOT, KPIs & scale',
    preferredTemplates: ['swot_matrix', 'donut_breakdown', 'line_graph', 'pyramid_hierarchy'],
    promptGuidance:
      'Focus on executive strategy, corporate growth, market share, frameworks, and leadership.',
  },
  {
    id: 'online_teaching',
    name: 'Online Teaching & Courses',
    subtitle: 'Deep Indigo & Luminous Cyan — Modules, steps & checklists',
    preferredTemplates: ['lesson_framework', 'timeline_flow', 'checklist_reveal', 'chapter_stamp'],
    promptGuidance:
      'Focus on clear educational clarity, step-by-step frameworks, modules, and student takeaways.',
  },
  {
    id: 'humanitarian',
    name: 'Humanitarian & Impact',
    subtitle: 'Warm Charcoal & Amber-Ivory — Community, relief & mission',
    preferredTemplates: ['impact_counter', 'quote_pull', 'donut_breakdown', 'spotlight_word'],
    promptGuidance:
      'Focus on dignified human impact, community resilience, charitable metrics, and inspiring leadership.',
  },
  {
    id: 'politics_policy',
    name: 'Politics & Public Policy',
    subtitle: 'Editorial Slate & Muted Crimson — Commentary, facts & policy',
    preferredTemplates: ['editorial_breaking', 'myth_vs_fact', 'timeline_flow', 'bar_chart'],
    promptGuidance:
      'Focus on journalistic neutrality, civic policy analysis, fact-checking, and historical timelines.',
  },
];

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
  studioMode?: StudioMode;
  contentNiche?: ContentNicheId;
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
