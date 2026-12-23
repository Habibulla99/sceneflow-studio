import type {
  ContentNicheId,
  MgTemplate,
  SceneItem,
  StudioMode,
  StylePresetId,
} from '../types';

export interface ColorTheme {
  bgDeep: string;
  bgMid: string;
  ivory: string;
  accent: string;
  secondaryGlow: string;
  slate: string;
  glassBg: string;
  glassBorder: string;
}

export const COLOR_THEMES: Record<StylePresetId, ColorTheme> = {
  luxury_corporate: {
    bgDeep: '#08090C',
    bgMid: '#14161D',
    ivory: '#F5F2EB',
    accent: '#D8B458',
    secondaryGlow: '#93C5FD',
    slate: '#9B9CA6',
    glassBg: 'rgba(255, 255, 255, 0.03)',
    glassBorder: 'rgba(255, 255, 255, 0.09)',
  },
  real_estate_editorial: {
    bgDeep: '#080D0B',
    bgMid: '#131E1A',
    ivory: '#F5F2EB',
    accent: '#DFB962',
    secondaryGlow: '#1F3026',
    slate: '#9B9CA6',
    glassBg: 'rgba(255, 255, 255, 0.03)',
    glassBorder: 'rgba(255, 255, 255, 0.09)',
  },
  modern_educator: {
    bgDeep: '#080A16',
    bgMid: '#13172D',
    ivory: '#F5F6FA',
    accent: '#5CE1E6',
    secondaryGlow: '#1C2A4A',
    slate: '#9B9CA6',
    glassBg: 'rgba(255, 255, 255, 0.035)',
    glassBorder: 'rgba(255, 255, 255, 0.10)',
  },
  humanitarian_doc: {
    bgDeep: '#0C0A08',
    bgMid: '#1A1612',
    ivory: '#F5F0E6',
    accent: '#E09F5A',
    secondaryGlow: '#3A2714',
    slate: '#9B9CA6',
    glassBg: 'rgba(255, 255, 255, 0.03)',
    glassBorder: 'rgba(255, 255, 255, 0.09)',
  },
  policy_analysis: {
    bgDeep: '#0A0B0E',
    bgMid: '#16181F',
    ivory: '#F4F1EA',
    accent: '#C95B5B',
    secondaryGlow: '#35191B',
    slate: '#9B9CA6',
    glassBg: 'rgba(255, 255, 255, 0.03)',
    glassBorder: 'rgba(255, 255, 255, 0.09)',
  },
  ultra_minimal_dark: {
    bgDeep: '#070709',
    bgMid: '#121216',
    ivory: '#F5F2EB',
    accent: '#C8C8D2',
    secondaryGlow: '#1C1C22',
    slate: '#9B9CA6',
    glassBg: 'rgba(255, 255, 255, 0.03)',
    glassBorder: 'rgba(255, 255, 255, 0.09)',
  },
};

export const NICHE_COLOR_THEMES: Partial<Record<ContentNicheId, ColorTheme>> = {
  marketing_sales: {
    bgDeep: '#09090B',
    bgMid: '#141318',
    ivory: '#F5F2EB',
    accent: '#D8B458',
    secondaryGlow: '#3D2E14',
    slate: '#9B9CA6',
    glassBg: 'rgba(255, 255, 255, 0.03)',
    glassBorder: 'rgba(255, 255, 255, 0.09)',
  },
  real_estate: {
    bgDeep: '#080D0B',
    bgMid: '#121C17',
    ivory: '#F4F1EA',
    accent: '#DFB962',
    secondaryGlow: '#1F3026',
    slate: '#9B9CA6',
    glassBg: 'rgba(255, 255, 255, 0.03)',
    glassBorder: 'rgba(255, 255, 255, 0.09)',
  },
  corporate_growth: {
    bgDeep: '#07090E',
    bgMid: '#111622',
    ivory: '#F2F4F8',
    accent: '#93C5FD',
    secondaryGlow: '#1A2639',
    slate: '#9B9CA6',
    glassBg: 'rgba(255, 255, 255, 0.03)',
    glassBorder: 'rgba(255, 255, 255, 0.09)',
  },
  online_teaching: {
    bgDeep: '#080A16',
    bgMid: '#12162E',
    ivory: '#F5F6FA',
    accent: '#5CE1E6',
    secondaryGlow: '#1C2A4A',
    slate: '#9B9CA6',
    glassBg: 'rgba(255, 255, 255, 0.035)',
    glassBorder: 'rgba(255, 255, 255, 0.10)',
  },
  humanitarian: {
    bgDeep: '#0C0A08',
    bgMid: '#1A1510',
    ivory: '#F6EFE6',
    accent: '#E6A960',
    secondaryGlow: '#3A2714',
    slate: '#9B9CA6',
    glassBg: 'rgba(255, 255, 255, 0.03)',
    glassBorder: 'rgba(255, 255, 255, 0.09)',
  },
  politics_policy: {
    bgDeep: '#0A0B0E',
    bgMid: '#15171E',
    ivory: '#F4F1EA',
    accent: '#D95B5B',
    secondaryGlow: '#35191B',
    slate: '#9B9CA6',
    glassBg: 'rgba(255, 255, 255, 0.03)',
    glassBorder: 'rgba(255, 255, 255, 0.09)',
  },
};

export const STUDIO_MODE_THEMES: Record<StudioMode, ColorTheme> = {
  executive_growth: {
    bgDeep: '#08090C',
    bgMid: '#13151B',
    ivory: '#F5F2EB',
    accent: '#D8B458',
    secondaryGlow: '#93C5FD',
    slate: '#9B9CA6',
    glassBg: 'rgba(255, 255, 255, 0.03)',
    glassBorder: 'rgba(255, 255, 255, 0.09)',
  },
  leadership_impact: {
    bgDeep: '#0B0A09',
    bgMid: '#181512',
    ivory: '#F5F0E6',
    accent: '#E09F5A',
    secondaryGlow: '#C95B5B',
    slate: '#9B9CA6',
    glassBg: 'rgba(255, 255, 255, 0.03)',
    glassBorder: 'rgba(255, 255, 255, 0.09)',
  },
};

export function getColorTheme(
  preset?: StylePresetId,
  niche?: ContentNicheId,
  studioMode?: StudioMode
): ColorTheme {
  if (niche && niche !== 'auto' && NICHE_COLOR_THEMES[niche]) {
    return NICHE_COLOR_THEMES[niche]!;
  }
  if (preset && COLOR_THEMES[preset]) {
    return COLOR_THEMES[preset];
  }
  if (studioMode && STUDIO_MODE_THEMES[studioMode]) {
    return STUDIO_MODE_THEMES[studioMode];
  }
  return COLOR_THEMES.luxury_corporate;
}

export function clamp01(v: number): number {
  return Math.max(0, Math.min(1, v));
}

export function easeOutCubic(t: number): number {
  const x = clamp01(t);
  return 1 - Math.pow(1 - x, 3);
}

export function easeOutExpo(t: number): number {
  const x = clamp01(t);
  return x === 1 ? 1 : 1 - Math.pow(2, -10 * x);
}

export function easeOutQuint(t: number): number {
  const x = clamp01(t);
  return 1 - Math.pow(1 - x, 5);
}

export function easeInOutCubic(t: number): number {
  const x = clamp01(t);
  return x < 0.5 ? 4 * x * x * x : 1 - Math.pow(-2 * x + 2, 3) / 2;
}

/**
 * Gentle 4% luxury overshoot — never cartoonish.
 */
export function easeOutBack(t: number): number {
  const x = clamp01(t);
  const c1 = 0.65;
  const c3 = c1 + 1;
  return 1 + c3 * Math.pow(x - 1, 3) + c1 * Math.pow(x - 1, 2);
}

function hexToRgb(hex: string): { r: number; g: number; b: number } {
  const clean = hex.replace('#', '');
  const num = parseInt(clean, 16);
  return {
    r: (num >> 16) & 255,
    g: (num >> 8) & 255,
    b: num & 255,
  };
}

export function rgba(hex: string, alpha: number): string {
  const { r, g, b } = hexToRgb(hex);
  return `rgba(${r}, ${g}, ${b}, ${clamp01(alpha).toFixed(3)})`;
}

function isAsciiTrackable(text: string): boolean {
  return /^[A-Za-z0-9\s\-_.:/]+$/.test(text);
}

function wrapLines(
  ctx: CanvasRenderingContext2D,
  text: string,
  maxWidth: number,
  maxLines = 4
): string[] {
  const words = text.trim().split(/\s+/).filter(Boolean);
  if (words.length === 0) return [];
  const lines: string[] = [];
  let current = '';

  for (const word of words) {
    const test = current ? `${current} ${word}` : word;
    if (ctx.measureText(test).width <= maxWidth) {
      current = test;
    } else {
      if (current) lines.push(current);
      current = word;
      if (lines.length >= maxLines - 1) break;
    }
  }
  if (current && lines.length < maxLines) lines.push(current);
  return lines;
}

/**
 * Layer 1 (Back) + Layer 2 (Mid) with Disney Arcs & Secondary Action (audioEnergy).
 */
function drawLuxuryEnvironment(
  ctx: CanvasRenderingContext2D,
  W: number,
  H: number,
  t: number,
  progress: number,
  theme: ColorTheme,
  audioEnergy: number
): void {
  // Off-black tinted gradient (never pure #000000)
  const cx = W * (0.5 + 0.04 * Math.sin(t * 0.4));
  const cy = H * (0.4 + 0.03 * Math.cos(t * 0.35));
  const bg = ctx.createRadialGradient(cx, cy, 0, cx, cy, Math.max(W, H) * 0.85);
  bg.addColorStop(0, theme.bgMid);
  bg.addColorStop(1, theme.bgDeep);
  ctx.fillStyle = bg;
  ctx.fillRect(0, 0, W, H);

  // Subtle drifting architectural hairline grid
  ctx.save();
  ctx.strokeStyle = 'rgba(255, 255, 255, 0.024)';
  ctx.lineWidth = 1;
  const gridSize = Math.round(W * 0.09);
  const driftX = (t * 5) % gridSize;
  const driftY = (t * 7) % gridSize;

  for (let x = driftX - gridSize; x <= W; x += gridSize) {
    ctx.beginPath();
    ctx.moveTo(x, 0);
    ctx.lineTo(x, H);
    ctx.stroke();
  }
  for (let y = driftY - gridSize; y <= H; y += gridSize) {
    ctx.beginPath();
    ctx.moveTo(0, y);
    ctx.lineTo(W, y);
    ctx.stroke();
  }
  ctx.restore();

  // Secondary Action: ambient glow breathes +6% with voiceover audio RMS energy, traveling along sinusoidal arc
  ctx.save();
  const entryGlow = easeOutExpo(progress / 0.16);
  const glowAlpha = (0.10 + 0.06 * clamp01(audioEnergy)) * (0.4 + 0.6 * entryGlow);
  const orbX = W * 0.5 + Math.sin(t * 0.55) * (W * 0.08);
  const orbY = H * 0.4 + Math.cos(t * 0.45) * (H * 0.035);
  const orbGrad = ctx.createRadialGradient(orbX, orbY, 0, orbX, orbY, W * 0.58);
  orbGrad.addColorStop(0, rgba(theme.accent, glowAlpha));
  orbGrad.addColorStop(0.5, rgba(theme.secondaryGlow, glowAlpha * 0.7));
  orbGrad.addColorStop(1, rgba(theme.bgDeep, 0));
  ctx.fillStyle = orbGrad;
  ctx.fillRect(0, 0, W, H);
  ctx.restore();

  // Arcs (not straight robot lines): ambient micro-particles drifting along sinusoidal arcs
  ctx.save();
  const count = 14;
  for (let i = 0; i < count; i++) {
    const s1 = Math.sin(i * 12.9898) * 43758.5453;
    const s2 = Math.sin(i * 78.233) * 19341.123;
    const fx = s1 - Math.floor(s1);
    const fy = s2 - Math.floor(s2);

    const speed = 0.02 + (i % 3) * 0.009;
    const yBase = (fy - t * speed + 10) % 1;
    const px = ((fx + Math.sin(t * 0.7 + i * 1.3) * 0.028 + 1) % 1) * W;
    const py = ((yBase + Math.cos(t * 0.5 + i * 1.1) * 0.012 + 1) % 1) * H;

    const edgeFade = Math.sin(yBase * Math.PI);
    const alpha = (0.07 + 0.07 * Math.sin(t * 1.1 + i)) * edgeFade;
    const radius = Math.max(1, W * 0.0022 * (0.7 + (i % 3) * 0.35));

    ctx.fillStyle = rgba(theme.accent, alpha);
    ctx.beginPath();
    ctx.arc(px, py, radius, 0, Math.PI * 2);
    ctx.fill();
  }
  ctx.restore();
}

/**
 * Kinetic Tracking Settle for English eyebrows & numerals (+0.28em -> +0.12em).
 * Never adds artificial letter-spacing to Bengali words (preserves যুক্তাক্ষর).
 */
function drawKineticEyebrow(
  ctx: CanvasRenderingContext2D,
  text: string,
  centerX: number,
  centerY: number,
  fontSize: number,
  progress: number,
  slideDist: number,
  theme: ColorTheme,
  align: CanvasTextAlign = 'center'
): void {
  if (!text.trim()) return;
  const p = easeOutExpo(progress / 0.14);
  const dy = (1 - p) * slideDist;

  ctx.save();
  ctx.globalAlpha *= p;
  const upper = isAsciiTrackable(text) ? text.toUpperCase() : text;
  ctx.font = `600 ${fontSize}px "Inter", "Hind Siliguri", sans-serif`;
  ctx.fillStyle = theme.accent;
  ctx.textBaseline = 'middle';

  if (!isAsciiTrackable(upper)) {
    ctx.textAlign = align;
    ctx.fillText(upper, centerX, centerY + dy);
    ctx.restore();
    return;
  }

  // Kinetic tracking compression: +0.28em -> +0.12em
  const trackingEm = 0.28 - 0.16 * p;
  const tracking = fontSize * trackingEm;
  const chars = Array.from(upper);
  const widths = chars.map((c) => ctx.measureText(c).width);
  const totalW = widths.reduce((a, b) => a + b, 0) + tracking * Math.max(0, chars.length - 1);

  let x = align === 'left' ? centerX : centerX - totalW / 2;
  ctx.textAlign = 'center';
  for (let i = 0; i < chars.length; i++) {
    ctx.fillText(chars[i], x + widths[i] / 2, centerY + dy);
    x += widths[i] + tracking;
  }
  ctx.restore();
}

/**
 * Baseline Mask Wipe: rises from translateY(110%) -> 0% behind an invisible baseline
 * clip-rect padded +28% vertically so Bengali matras/vowel signs NEVER clip.
 */
function drawBaselineMaskedLines(
  ctx: CanvasRenderingContext2D,
  lines: string[],
  x: number,
  startY: number,
  lineH: number,
  fontSize: number,
  progress: number,
  theme: ColorTheme,
  startAt = 0.14,
  stagger = 0.08,
  align: CanvasTextAlign = 'center',
  clipLeft = 0,
  clipWidth = 2000,
  highlightLastLine = true
): void {
  ctx.save();
  ctx.font = `700 ${fontSize}px "Hind Siliguri", "Inter", sans-serif`;
  ctx.textAlign = align;
  ctx.textBaseline = 'middle';

  const clipH = lineH * 1.28; // +28% vertical padding for Bengali matras
  const slideTravel = lineH * 1.1; // translateY(110%) -> 0%

  lines.forEach((line, idx) => {
    const lineStart = startAt + idx * stagger;
    const p = easeOutExpo((progress - lineStart) / 0.24);
    const clipTop = startY + idx * lineH - clipH / 2;
    const dy = (1 - p) * slideTravel;

    ctx.save();
    ctx.beginPath();
    ctx.rect(clipLeft, clipTop, clipWidth, clipH);
    ctx.clip();

    ctx.globalAlpha *= clamp01(p * 1.35);
    ctx.fillStyle =
      highlightLastLine && idx === lines.length - 1 && lines.length > 1
        ? theme.accent
        : theme.ivory;
    ctx.fillText(line, x, startY + idx * lineH + dy);
    ctx.restore();
  });

  ctx.restore();
}

function renderKineticTitle(
  ctx: CanvasRenderingContext2D,
  W: number,
  H: number,
  scene: SceneItem,
  progress: number,
  scaleUnit: number,
  theme: ColorTheme
): void {
  const isVert = W < H;
  const opticalCenterY = H * (isVert ? 0.41 : 0.42);
  const badge = scene.mgData?.badge || 'EDITORIAL';
  const headline = scene.mgData?.headline || scene.narrationText || 'Scene Highlight';

  const eyebrowSize = Math.round(22 * scaleUnit);
  const headlineSize = Math.round((isVert ? 74 : 66) * scaleUnit);
  const lineH = headlineSize * 1.38;

  // L-shaped corner registration marks
  const markP = easeOutCubic(progress / 0.24);
  const markLen = Math.round(26 * scaleUnit);
  const padX = W * 0.1;
  const topY = H * 0.21;
  const botY = H * 0.61;
  ctx.save();
  ctx.globalAlpha *= 0.42 * markP;
  ctx.strokeStyle = theme.accent;
  ctx.lineWidth = Math.max(1, scaleUnit * 1.4);
  [
    [padX, topY, 1, 1],
    [W - padX, topY, -1, 1],
    [padX, botY, 1, -1],
    [W - padX, botY, -1, -1],
  ].forEach(([cx, cy, sx, sy]) => {
    ctx.beginPath();
    ctx.moveTo(cx + sx * markLen, cy);
    ctx.lineTo(cx, cy);
    ctx.lineTo(cx, cy + sy * markLen);
    ctx.stroke();
  });
  ctx.restore();

  ctx.save();
  ctx.font = `700 ${headlineSize}px "Hind Siliguri", "Inter", sans-serif`;
  const lines = wrapLines(ctx, headline, W * 0.78, 4);
  ctx.restore();

  const totalTextH = lines.length * lineH;
  const textStartY = opticalCenterY - totalTextH / 2 + lineH / 2;

  drawKineticEyebrow(
    ctx,
    badge,
    W / 2,
    textStartY - lineH * 0.85,
    eyebrowSize,
    progress,
    22 * scaleUnit,
    theme,
    'center'
  );

  drawBaselineMaskedLines(
    ctx,
    lines,
    W / 2,
    textStartY,
    lineH,
    headlineSize,
    progress,
    theme,
    0.14,
    0.08,
    'center',
    0,
    W,
    true
  );

  const ruleP = easeOutExpo((progress - 0.2) / 0.26);
  const ruleW = W * (isVert ? 0.24 : 0.16) * ruleP;
  const ruleY = textStartY + (lines.length - 0.5) * lineH + 26 * scaleUnit;
  ctx.save();
  ctx.fillStyle = theme.accent;
  ctx.fillRect(W / 2 - ruleW / 2, ruleY, ruleW, Math.max(2, 2.5 * scaleUnit));
  ctx.restore();
}

function renderStatCounter(
  ctx: CanvasRenderingContext2D,
  W: number,
  H: number,
  scene: SceneItem,
  progress: number,
  scaleUnit: number,
  theme: ColorTheme
): void {
  const isVert = W < H;
  const opticalCenterY = H * (isVert ? 0.41 : 0.42);
  const badge = scene.mgData?.badge || 'METRIC';
  const statVal = scene.mgData?.highlightValue || '100%';
  const label = scene.mgData?.headline || scene.narrationText || '';

  const eyebrowSize = Math.round(22 * scaleUnit);
  const valSize = Math.round((isVert ? 84 : 74) * scaleUnit);
  const subSize = Math.round(32 * scaleUnit);

  const ringR = Math.round((isVert ? 190 : 145) * scaleUnit);
  const ringCY = opticalCenterY - H * 0.04;

  drawKineticEyebrow(
    ctx,
    badge,
    W / 2,
    ringCY - ringR - 44 * scaleUnit,
    eyebrowSize,
    progress,
    20 * scaleUnit,
    theme,
    'center'
  );

  ctx.save();
  ctx.strokeStyle = 'rgba(255, 255, 255, 0.08)';
  ctx.lineWidth = Math.max(2, 3 * scaleUnit);
  ctx.beginPath();
  ctx.arc(W / 2, ringCY, ringR, 0, Math.PI * 2);
  ctx.stroke();

  const ringP = easeOutExpo((progress - 0.08) / 0.4);
  const startAngle = -Math.PI / 2;
  const endAngle = startAngle + Math.PI * 2 * (0.86 * ringP);

  ctx.strokeStyle = theme.accent;
  ctx.lineCap = 'round';
  ctx.beginPath();
  ctx.arc(W / 2, ringCY, ringR, startAngle, endAngle);
  ctx.stroke();

  if (ringP > 0.02) {
    const tipX = W / 2 + Math.cos(endAngle) * ringR;
    const tipY = ringCY + Math.sin(endAngle) * ringR;
    ctx.fillStyle = theme.accent;
    ctx.shadowColor = theme.accent;
    ctx.shadowBlur = 14 * scaleUnit;
    ctx.beginPath();
    ctx.arc(tipX, tipY, Math.max(3, 5 * scaleUnit), 0, Math.PI * 2);
    ctx.fill();
  }
  ctx.restore();

  const valP = easeOutBack((progress - 0.14) / 0.28);
  ctx.save();
  ctx.globalAlpha *= clamp01(valP * 1.4);
  ctx.font = `700 ${valSize}px "Hind Siliguri", "Inter", sans-serif`;
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.translate(W / 2, ringCY);
  ctx.scale(0.92 + 0.08 * valP, 0.92 + 0.08 * valP);
  ctx.fillStyle = theme.accent;
  ctx.fillText(statVal, 0, 0);
  ctx.restore();

  const ruleP = easeOutExpo((progress - 0.22) / 0.26);
  const ruleY = ringCY + ringR + 42 * scaleUnit;
  const ruleW = W * 0.18 * ruleP;
  ctx.save();
  ctx.fillStyle = rgba(theme.accent, 0.45);
  ctx.fillRect(W / 2 - ruleW / 2, ruleY, ruleW, 1.5);
  ctx.restore();

  const subP = easeOutExpo((progress - 0.26) / 0.24);
  ctx.save();
  ctx.globalAlpha *= subP;
  ctx.font = `400 ${subSize}px "Hind Siliguri", "Inter", sans-serif`;
  ctx.fillStyle = theme.ivory;
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  const lines = wrapLines(ctx, label, W * 0.78, 3);
  const subY = ruleY + 42 * scaleUnit + (1 - subP) * 18 * scaleUnit;
  lines.forEach((l, idx) => {
    ctx.fillText(l, W / 2, subY + idx * subSize * 1.38);
  });
  ctx.restore();
}

function renderCalloutCard(
  ctx: CanvasRenderingContext2D,
  W: number,
  H: number,
  scene: SceneItem,
  progress: number,
  scaleUnit: number,
  theme: ColorTheme
): void {
  const isVert = W < H;
  const opticalCenterY = H * (isVert ? 0.41 : 0.42);
  const cardW = W * (isVert ? 0.84 : 0.62);
  const pad = Math.round(58 * scaleUnit);

  const badge = scene.mgData?.badge || 'KEY INSIGHT';
  const bodyText = scene.mgData?.headline || scene.narrationText || '';

  const badgeSize = Math.round(22 * scaleUnit);
  const bodySize = Math.round((isVert ? 46 : 40) * scaleUnit);
  const bodyLineH = bodySize * 1.38;

  ctx.save();
  ctx.font = `700 ${bodySize}px "Hind Siliguri", "Inter", sans-serif`;
  const lines = wrapLines(ctx, bodyText, cardW - pad * 2, 5);
  ctx.restore();

  const headerGap = Math.round(28 * scaleUnit);
  const ruleGap = Math.round(26 * scaleUnit);
  const contentH = badgeSize + headerGap + ruleGap + lines.length * bodyLineH;
  const cardH = Math.min(H * 0.45, contentH + pad * 2);
  const cardX = (W - cardW) / 2;
  const cardY = opticalCenterY - cardH / 2;

  const cardP = easeOutExpo(progress / 0.26);
  const slideY = (1 - cardP) * 26 * scaleUnit;

  ctx.save();
  ctx.globalAlpha *= clamp01(cardP * 1.3);
  ctx.translate(0, slideY);

  ctx.fillStyle = theme.glassBg;
  ctx.strokeStyle = theme.glassBorder;
  ctx.lineWidth = 1;
  ctx.beginPath();
  ctx.roundRect(cardX, cardY, cardW, cardH, Math.round(18 * scaleUnit));
  ctx.fill();
  ctx.stroke();

  // Overlapping action: accent bar lags 0.06
  const barP = easeOutExpo((progress - 0.06) / 0.26);
  const barH = (cardH - pad * 1.1) * barP;
  ctx.fillStyle = theme.accent;
  ctx.fillRect(cardX, cardY + pad * 0.55, Math.max(2, 3 * scaleUnit), barH);

  // Kinetic eyebrow badge
  drawKineticEyebrow(
    ctx,
    badge,
    cardX + pad,
    cardY + pad + badgeSize * 0.5,
    badgeSize,
    Math.max(0, progress - 0.04),
    12 * scaleUnit,
    theme,
    'left'
  );

  // Hairline rule lags 0.08
  const ruleP = easeOutExpo((progress - 0.08) / 0.22);
  const ruleY = cardY + pad + badgeSize + headerGap * 0.55;
  ctx.fillStyle = rgba(theme.accent, 0.4);
  ctx.fillRect(cardX + pad, ruleY, (cardW - pad * 2) * ruleP, 1);

  // Baseline mask wipe lines lag 0.14
  const textStartY = ruleY + ruleGap + bodyLineH * 0.5;
  drawBaselineMaskedLines(
    ctx,
    lines,
    cardX + pad,
    textStartY,
    bodyLineH,
    bodySize,
    progress,
    theme,
    0.14,
    0.07,
    'left',
    cardX,
    cardW,
    false
  );

  ctx.restore();
}

function renderBulletList(
  ctx: CanvasRenderingContext2D,
  W: number,
  H: number,
  scene: SceneItem,
  progress: number,
  scaleUnit: number,
  theme: ColorTheme
): void {
  const isVert = W < H;
  const title = scene.mgData?.headline || scene.mgData?.badge || 'KEY PRINCIPLES';
  const items =
    scene.mgData?.items && scene.mgData.items.length > 0
      ? scene.mgData.items.slice(0, 3)
      : [scene.narrationText || 'Core Principle'];

  const listW = W * (isVert ? 0.82 : 0.62);
  const startX = (W - listW) / 2;
  const titleSize = Math.round(22 * scaleUnit);
  const itemSize = Math.round((isVert ? 36 : 32) * scaleUnit);
  const rowH = Math.round((isVert ? 128 : 110) * scaleUnit);
  const totalBlockH = titleSize + 36 * scaleUnit + items.length * rowH;
  const topY = H * (isVert ? 0.41 : 0.42) - totalBlockH / 2;

  drawKineticEyebrow(
    ctx,
    title,
    startX,
    topY,
    titleSize,
    progress,
    16 * scaleUnit,
    theme,
    'left'
  );

  const rowsStartY = topY + titleSize + 36 * scaleUnit;
  items.forEach((item, idx) => {
    const delay = 0.14 + idx * 0.09;
    const p = easeOutExpo((progress - delay) / 0.26);
    const slideX = (1 - p) * 38 * scaleUnit;
    const y = rowsStartY + idx * rowH;

    ctx.save();
    ctx.globalAlpha *= clamp01(p * 1.3);

    const numSize = Math.round(26 * scaleUnit);
    ctx.font = `600 ${numSize}px "Inter", sans-serif`;
    ctx.fillStyle = theme.accent;
    ctx.textAlign = 'left';
    ctx.textBaseline = 'middle';
    ctx.fillText(`0${idx + 1}`, startX + slideX, y + rowH * 0.45);

    ctx.font = `600 ${itemSize}px "Hind Siliguri", "Inter", sans-serif`;
    ctx.fillStyle = theme.ivory;
    const textX = startX + slideX + 64 * scaleUnit;
    const lines = wrapLines(ctx, item, listW - 72 * scaleUnit, 2);
    const textBaseY =
      lines.length > 1 ? y + rowH * 0.45 - (itemSize * 1.38) / 2 : y + rowH * 0.45;
    lines.forEach((l, li) => {
      ctx.fillText(l, textX, textBaseY + li * itemSize * 1.38);
    });

    const lineP = easeOutExpo((progress - (delay + 0.06)) / 0.24);
    ctx.fillStyle = theme.glassBorder;
    ctx.fillRect(startX, y + rowH - 8 * scaleUnit, listW * lineP, 1);

    ctx.restore();
  });
}

function renderComparison(
  ctx: CanvasRenderingContext2D,
  W: number,
  H: number,
  scene: SceneItem,
  progress: number,
  scaleUnit: number,
  theme: ColorTheme
): void {
  const isVert = W < H;
  const opticalCenterY = H * (isVert ? 0.41 : 0.42);
  const leftText = scene.mgData?.leftLabel || scene.mgData?.items?.[0] || 'Conventional';
  const rightText = scene.mgData?.rightLabel || scene.mgData?.items?.[1] || 'Elevated Standard';
  const title = scene.mgData?.headline || scene.mgData?.badge || 'PERSPECTIVE';

  const cardW = W * (isVert ? 0.82 : 0.56);
  const pad = Math.round(44 * scaleUnit);
  const cardFont = Math.round((isVert ? 36 : 32) * scaleUnit);
  const tagFont = Math.round(20 * scaleUnit);
  const connectorH = Math.round(48 * scaleUnit);

  ctx.save();
  ctx.font = `600 ${cardFont}px "Hind Siliguri", "Inter", sans-serif`;
  const lines1 = wrapLines(ctx, leftText, cardW - pad * 2, 2);
  const lines2 = wrapLines(ctx, rightText, cardW - pad * 2, 2);
  ctx.restore();

  const h1 = tagFont + 16 * scaleUnit + lines1.length * cardFont * 1.38 + pad * 1.5;
  const h2 = tagFont + 16 * scaleUnit + lines2.length * cardFont * 1.38 + pad * 1.5;
  const totalH = h1 + connectorH + h2;
  const startY = opticalCenterY - totalH / 2 + 16 * scaleUnit;
  const x = (W - cardW) / 2;

  drawKineticEyebrow(
    ctx,
    title,
    W / 2,
    startY - 38 * scaleUnit,
    Math.round(22 * scaleUnit),
    progress,
    18 * scaleUnit,
    theme,
    'center'
  );

  const p1 = easeOutExpo((progress - 0.1) / 0.26);
  const dy1 = (1 - p1) * 24 * scaleUnit;
  ctx.save();
  ctx.globalAlpha *= p1;
  ctx.fillStyle = theme.glassBg;
  ctx.strokeStyle = theme.glassBorder;
  ctx.lineWidth = 1;
  ctx.beginPath();
  ctx.roundRect(x, startY + dy1, cardW, h1, Math.round(16 * scaleUnit));
  ctx.fill();
  ctx.stroke();

  ctx.font = `600 ${tagFont}px "Inter", sans-serif`;
  ctx.fillStyle = theme.slate;
  ctx.textAlign = 'left';
  ctx.textBaseline = 'top';
  ctx.fillText('CONVENTIONAL', x + pad, startY + dy1 + pad * 0.65);

  ctx.font = `600 ${cardFont}px "Hind Siliguri", "Inter", sans-serif`;
  ctx.fillStyle = theme.slate;
  lines1.forEach((l, i) =>
    ctx.fillText(
      l,
      x + pad,
      startY + dy1 + pad * 0.65 + tagFont + 14 * scaleUnit + i * cardFont * 1.38
    )
  );
  ctx.restore();

  const arrowP = easeOutExpo((progress - 0.22) / 0.2);
  const lineTop = startY + h1 + 6 * scaleUnit;
  const lineLen = (connectorH - 12 * scaleUnit) * arrowP;
  ctx.save();
  ctx.globalAlpha *= arrowP;
  ctx.strokeStyle = theme.accent;
  ctx.lineWidth = 1.5;
  ctx.beginPath();
  ctx.moveTo(W / 2, lineTop);
  ctx.lineTo(W / 2, lineTop + lineLen);
  ctx.stroke();
  if (arrowP > 0.6) {
    const tipY = lineTop + lineLen;
    ctx.beginPath();
    ctx.moveTo(W / 2 - 5 * scaleUnit, tipY - 5 * scaleUnit);
    ctx.lineTo(W / 2, tipY);
    ctx.lineTo(W / 2 + 5 * scaleUnit, tipY - 5 * scaleUnit);
    ctx.stroke();
  }
  ctx.restore();

  const y2 = startY + h1 + connectorH;
  const p2 = easeOutExpo((progress - 0.26) / 0.28);
  const dy2 = (1 - p2) * 24 * scaleUnit;
  ctx.save();
  ctx.globalAlpha *= p2;
  ctx.fillStyle = rgba(theme.accent, 0.06);
  ctx.strokeStyle = rgba(theme.accent, 0.45);
  ctx.lineWidth = 1;
  ctx.beginPath();
  ctx.roundRect(x, y2 + dy2, cardW, h2, Math.round(16 * scaleUnit));
  ctx.fill();
  ctx.stroke();

  ctx.font = `600 ${tagFont}px "Inter", sans-serif`;
  ctx.fillStyle = theme.accent;
  ctx.textAlign = 'left';
  ctx.textBaseline = 'top';
  ctx.fillText('ELEVATED', x + pad, y2 + dy2 + pad * 0.65);

  ctx.font = `600 ${cardFont}px "Hind Siliguri", "Inter", sans-serif`;
  ctx.fillStyle = theme.ivory;
  lines2.forEach((l, i) =>
    ctx.fillText(
      l,
      x + pad,
      y2 + dy2 + pad * 0.65 + tagFont + 14 * scaleUnit + i * cardFont * 1.38
    )
  );
  ctx.restore();
}

/**
 * Template 6: Timeline Flow
 * Vertical accent hairline stem drawing top-to-bottom + 2-4 glowing circular nodes
 * popping in sequentially with short labels sliding right beside each node.
 */
function renderTimelineFlow(
  ctx: CanvasRenderingContext2D,
  W: number,
  H: number,
  scene: SceneItem,
  progress: number,
  scaleUnit: number,
  theme: ColorTheme
): void {
  const isVert = W < H;
  const title = scene.mgData?.headline || scene.mgData?.badge || 'PROCESS';
  const items =
    scene.mgData?.items && scene.mgData.items.length > 0
      ? scene.mgData.items.slice(0, 4)
      : ['Step One', 'Step Two', 'Step Three'];

  const blockW = W * (isVert ? 0.78 : 0.56);
  const startX = (W - blockW) / 2;
  const stemX = startX + 24 * scaleUnit;
  const rowH = Math.round((isVert ? 105 : 88) * scaleUnit);
  const totalH = 44 * scaleUnit + items.length * rowH;
  const topY = H * (isVert ? 0.41 : 0.42) - totalH / 2;

  drawKineticEyebrow(
    ctx,
    title,
    startX,
    topY,
    Math.round(22 * scaleUnit),
    progress,
    16 * scaleUnit,
    theme,
    'left'
  );

  const firstNodeY = topY + 58 * scaleUnit;
  const lastNodeY = firstNodeY + (items.length - 1) * rowH;

  // Vertical stem drawing top-to-bottom
  const stemP = easeOutExpo((progress - 0.08) / 0.36);
  ctx.save();
  ctx.strokeStyle = rgba(theme.accent, 0.5);
  ctx.lineWidth = Math.max(1.5, 2 * scaleUnit);
  ctx.beginPath();
  ctx.moveTo(stemX, firstNodeY);
  ctx.lineTo(stemX, firstNodeY + (lastNodeY - firstNodeY) * stemP);
  ctx.stroke();
  ctx.restore();

  const itemFont = Math.round((isVert ? 34 : 30) * scaleUnit);
  items.forEach((item, idx) => {
    const delay = 0.12 + idx * 0.09;
    const nodeP = easeOutBack((progress - delay) / 0.22);
    const textP = easeOutExpo((progress - (delay + 0.04)) / 0.24);
    const ny = firstNodeY + idx * rowH;
    const nodeR = Math.round(9 * scaleUnit);

    ctx.save();
    ctx.globalAlpha *= clamp01(nodeP * 1.4);
    ctx.translate(stemX, ny);
    ctx.scale(nodeP, nodeP);
    ctx.fillStyle = theme.bgDeep;
    ctx.strokeStyle = theme.accent;
    ctx.lineWidth = Math.max(2, 2.5 * scaleUnit);
    ctx.shadowColor = theme.accent;
    ctx.shadowBlur = 10 * scaleUnit;
    ctx.beginPath();
    ctx.arc(0, 0, nodeR, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();
    ctx.restore();

    ctx.save();
    ctx.globalAlpha *= textP;
    ctx.font = `600 ${itemFont}px "Hind Siliguri", "Inter", sans-serif`;
    ctx.fillStyle = theme.ivory;
    ctx.textAlign = 'left';
    ctx.textBaseline = 'middle';
    const slideX = (1 - textP) * 28 * scaleUnit;
    const lines = wrapLines(ctx, item, blockW - 72 * scaleUnit, 2);
    const baseLineY = lines.length > 1 ? ny - (itemFont * 1.38) / 2 : ny;
    lines.forEach((l, li) => {
      ctx.fillText(l, stemX + 34 * scaleUnit + slideX, baseLineY + li * itemFont * 1.38);
    });
    ctx.restore();
  });
}

/**
 * Template 7: Bar Chart
 * 2-4 sleek horizontal pill bars animating left-to-right with staggered offsets
 * + crisp label and numeric/percentage callout.
 */
function renderBarChart(
  ctx: CanvasRenderingContext2D,
  W: number,
  H: number,
  scene: SceneItem,
  progress: number,
  scaleUnit: number,
  theme: ColorTheme
): void {
  const isVert = W < H;
  const title = scene.mgData?.headline || scene.mgData?.badge || 'DATA BREAKDOWN';
  const items =
    scene.mgData?.items && scene.mgData.items.length > 0
      ? scene.mgData.items.slice(0, 4)
      : ['Factor A', 'Factor B', 'Factor C'];
  const defaultVals = [86, 62, 38, 24];
  const values = items.map((_, i) => {
    const raw = scene.mgData?.chartValues?.[i];
    return typeof raw === 'number' && Number.isFinite(raw)
      ? Math.max(5, Math.min(100, raw))
      : defaultVals[i % defaultVals.length];
  });

  const chartW = W * (isVert ? 0.82 : 0.6);
  const startX = (W - chartW) / 2;
  const rowH = Math.round((isVert ? 105 : 88) * scaleUnit);
  const totalH = 44 * scaleUnit + items.length * rowH;
  const topY = H * (isVert ? 0.41 : 0.42) - totalH / 2;

  drawKineticEyebrow(
    ctx,
    title,
    startX,
    topY,
    Math.round(22 * scaleUnit),
    progress,
    16 * scaleUnit,
    theme,
    'left'
  );

  const labelFont = Math.round((isVert ? 30 : 26) * scaleUnit);
  const barH = Math.round(18 * scaleUnit);
  const rowsY = topY + 52 * scaleUnit;

  items.forEach((label, idx) => {
    const delay = 0.14 + idx * 0.09;
    const p = easeOutExpo((progress - delay) / 0.34);
    const y = rowsY + idx * rowH;
    const val = values[idx];

    ctx.save();
    ctx.globalAlpha *= clamp01(p * 1.4);

    ctx.font = `600 ${labelFont}px "Hind Siliguri", "Inter", sans-serif`;
    ctx.fillStyle = theme.ivory;
    ctx.textAlign = 'left';
    ctx.textBaseline = 'middle';
    ctx.fillText(label, startX, y);

    ctx.font = `700 ${labelFont}px "Inter", sans-serif`;
    ctx.fillStyle = theme.accent;
    ctx.textAlign = 'right';
    ctx.fillText(`${Math.round(val * p)}%`, startX + chartW, y);

    const trackY = y + labelFont * 0.85;
    ctx.fillStyle = 'rgba(255, 255, 255, 0.08)';
    ctx.beginPath();
    ctx.roundRect(startX, trackY, chartW, barH, barH / 2);
    ctx.fill();

    const fillW = Math.max(barH, chartW * (val / 100) * p);
    const grad = ctx.createLinearGradient(startX, 0, startX + fillW, 0);
    grad.addColorStop(0, rgba(theme.accent, 0.72));
    grad.addColorStop(1, theme.accent);
    ctx.fillStyle = grad;
    ctx.beginPath();
    ctx.roundRect(startX, trackY, fillW, barH, barH / 2);
    ctx.fill();
    ctx.restore();
  });
}

/**
 * Template 8: Quote Pull
 * Oversized subtle translucent quote glyph + centered editorial quote with
 * baseline mask reveal + animated short accent divider + tracked speaker badge.
 */
function renderQuotePull(
  ctx: CanvasRenderingContext2D,
  W: number,
  H: number,
  scene: SceneItem,
  progress: number,
  scaleUnit: number,
  theme: ColorTheme
): void {
  const isVert = W < H;
  const opticalCenterY = H * (isVert ? 0.41 : 0.42);
  const quote = scene.mgData?.headline || scene.narrationText || '';
  const source = scene.mgData?.badge || 'EDITORIAL NOTE';

  const quoteFont = Math.round((isVert ? 54 : 46) * scaleUnit);
  const lineH = quoteFont * 1.38;

  ctx.save();
  ctx.font = `700 ${quoteFont}px "Hind Siliguri", "Inter", sans-serif`;
  const lines = wrapLines(ctx, quote, W * 0.78, 4);
  ctx.restore();

  const totalH = lines.length * lineH;
  const startY = opticalCenterY - totalH / 2 + lineH / 2;

  // Oversized subtle translucent “ glyph (opacity 0.18)
  const glyphP = easeOutExpo(progress / 0.22);
  ctx.save();
  ctx.globalAlpha *= 0.18 * glyphP;
  ctx.font = `700 ${Math.round(190 * scaleUnit)}px Georgia, serif`;
  ctx.fillStyle = theme.accent;
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillText('“', W / 2, startY - lineH * 0.95);
  ctx.restore();

  drawBaselineMaskedLines(
    ctx,
    lines,
    W / 2,
    startY,
    lineH,
    quoteFont,
    progress,
    theme,
    0.12,
    0.08,
    'center',
    0,
    W,
    false
  );

  // Short accent divider + tracked speaker badge
  const divP = easeOutExpo((progress - 0.24) / 0.24);
  const divY = startY + (lines.length - 0.5) * lineH + 28 * scaleUnit;
  const divW = W * 0.12 * divP;
  ctx.save();
  ctx.fillStyle = theme.accent;
  ctx.fillRect(W / 2 - divW / 2, divY, divW, 2);
  ctx.restore();

  drawKineticEyebrow(
    ctx,
    source,
    W / 2,
    divY + 32 * scaleUnit,
    Math.round(20 * scaleUnit),
    Math.max(0, progress - 0.22),
    12 * scaleUnit,
    theme,
    'center'
  );
}

/**
 * Template 9: Myth vs Fact
 * Top card (✕ MYTH) recedes slightly as bottom glowing accent card (✓ FACT)
 * springs into primary focus.
 */
function renderMythVsFact(
  ctx: CanvasRenderingContext2D,
  W: number,
  H: number,
  scene: SceneItem,
  progress: number,
  scaleUnit: number,
  theme: ColorTheme
): void {
  const isVert = W < H;
  const opticalCenterY = H * (isVert ? 0.41 : 0.42);
  const mythText = scene.mgData?.leftLabel || scene.mgData?.items?.[0] || 'Common Myth';
  const factText =
    scene.mgData?.rightLabel ||
    scene.mgData?.items?.[1] ||
    scene.mgData?.headline ||
    'Verified Fact';

  const cardW = W * (isVert ? 0.82 : 0.56);
  const pad = Math.round(40 * scaleUnit);
  const cardFont = Math.round((isVert ? 36 : 32) * scaleUnit);
  const tagFont = Math.round(20 * scaleUnit);
  const gap = Math.round(26 * scaleUnit);

  ctx.save();
  ctx.font = `600 ${cardFont}px "Hind Siliguri", "Inter", sans-serif`;
  const lines1 = wrapLines(ctx, mythText, cardW - pad * 2, 2);
  const lines2 = wrapLines(ctx, factText, cardW - pad * 2, 2);
  ctx.restore();

  const h1 = tagFont + 16 * scaleUnit + lines1.length * cardFont * 1.38 + pad * 1.4;
  const h2 = tagFont + 16 * scaleUnit + lines2.length * cardFont * 1.38 + pad * 1.4;
  const startY = opticalCenterY - (h1 + gap + h2) / 2;
  const x = (W - cardW) / 2;

  // Myth card enters first, then softly recedes to 0.65 opacity when Fact arrives
  const p1 = easeOutExpo((progress - 0.06) / 0.24);
  const recede = progress > 0.26 ? 1 - 0.35 * easeOutCubic((progress - 0.26) / 0.2) : 1;
  ctx.save();
  ctx.globalAlpha *= p1 * recede;
  ctx.fillStyle = theme.glassBg;
  ctx.strokeStyle = theme.glassBorder;
  ctx.lineWidth = 1;
  ctx.beginPath();
  ctx.roundRect(x, startY + (1 - p1) * 20 * scaleUnit, cardW, h1, Math.round(16 * scaleUnit));
  ctx.fill();
  ctx.stroke();

  ctx.font = `600 ${tagFont}px "Inter", "Hind Siliguri", sans-serif`;
  ctx.fillStyle = theme.slate;
  ctx.textAlign = 'left';
  ctx.textBaseline = 'top';
  ctx.fillText('✕  MYTH', x + pad, startY + (1 - p1) * 20 * scaleUnit + pad * 0.6);

  ctx.font = `600 ${cardFont}px "Hind Siliguri", "Inter", sans-serif`;
  ctx.fillStyle = theme.slate;
  lines1.forEach((l, i) =>
    ctx.fillText(
      l,
      x + pad,
      startY + (1 - p1) * 20 * scaleUnit + pad * 0.6 + tagFont + 14 * scaleUnit + i * cardFont * 1.38
    )
  );
  ctx.restore();

  // Fact card springs into primary focus
  const y2 = startY + h1 + gap;
  const p2 = easeOutBack((progress - 0.22) / 0.28);
  const factScale = 0.94 + 0.06 * p2;
  ctx.save();
  ctx.globalAlpha *= clamp01(p2 * 1.3);
  ctx.translate(W / 2, y2 + h2 / 2);
  ctx.scale(factScale, factScale);
  ctx.translate(-W / 2, -(y2 + h2 / 2));

  ctx.fillStyle = rgba(theme.accent, 0.08);
  ctx.strokeStyle = rgba(theme.accent, 0.55);
  ctx.lineWidth = 1.5;
  ctx.beginPath();
  ctx.roundRect(x, y2, cardW, h2, Math.round(16 * scaleUnit));
  ctx.fill();
  ctx.stroke();

  ctx.font = `700 ${tagFont}px "Inter", "Hind Siliguri", sans-serif`;
  ctx.fillStyle = theme.accent;
  ctx.textAlign = 'left';
  ctx.textBaseline = 'top';
  ctx.fillText('✓  FACT', x + pad, y2 + pad * 0.6);

  ctx.font = `700 ${cardFont}px "Hind Siliguri", "Inter", sans-serif`;
  ctx.fillStyle = theme.ivory;
  lines2.forEach((l, i) =>
    ctx.fillText(l, x + pad, y2 + pad * 0.6 + tagFont + 14 * scaleUnit + i * cardFont * 1.38)
  );
  ctx.restore();
}

/**
 * Template 10: Spotlight Word
 * Concentric whisper-thin rotating/expanding geometric rings behind a monumental
 * 1-3 word key phrase with audio-reactive pulse.
 */
function renderSpotlightWord(
  ctx: CanvasRenderingContext2D,
  W: number,
  H: number,
  scene: SceneItem,
  progress: number,
  t: number,
  scaleUnit: number,
  theme: ColorTheme,
  audioEnergy: number
): void {
  const isVert = W < H;
  const centerY = H * (isVert ? 0.41 : 0.42);
  const phrase =
    scene.mgData?.highlightValue ||
    scene.mgData?.headline ||
    scene.narrationText ||
    'FOCUS';
  const badge = scene.mgData?.badge || 'SPOTLIGHT';

  // Concentric whisper-thin rotating/expanding rings
  const ringExpand = easeOutExpo(progress / 0.35);
  const pulse = 1 + 0.06 * clamp01(audioEnergy);
  const radii = [165, 235, 305].map((r) => r * scaleUnit * ringExpand * pulse);

  ctx.save();
  radii.forEach((r, idx) => {
    ctx.save();
    ctx.translate(W / 2, centerY);
    ctx.rotate(t * (idx % 2 === 0 ? 0.18 : -0.14));
    ctx.strokeStyle = rgba(theme.accent, 0.24 - idx * 0.06);
    ctx.lineWidth = 1;
    ctx.setLineDash(idx === 1 ? [10 * scaleUnit, 14 * scaleUnit] : []);
    ctx.beginPath();
    ctx.arc(0, 0, Math.max(10, r), 0, Math.PI * 2);
    ctx.stroke();
    ctx.restore();
  });
  ctx.restore();

  drawKineticEyebrow(
    ctx,
    badge,
    W / 2,
    centerY - 125 * scaleUnit,
    Math.round(22 * scaleUnit),
    progress,
    16 * scaleUnit,
    theme,
    'center'
  );

  const wordSize = Math.round((isVert ? 86 : 78) * scaleUnit);
  ctx.save();
  ctx.font = `700 ${wordSize}px "Hind Siliguri", "Inter", sans-serif`;
  const lines = wrapLines(ctx, phrase, W * 0.78, 2);
  ctx.restore();

  const lineH = wordSize * 1.38;
  const startY = centerY - ((lines.length - 1) * lineH) / 2;

  drawBaselineMaskedLines(
    ctx,
    lines,
    W / 2,
    startY,
    lineH,
    wordSize,
    progress,
    theme,
    0.1,
    0.08,
    'center',
    0,
    W,
    false
  );
}

/**
 * Template 11: Line Graph
 * Thin horizontal reference grid + smooth cubic-bezier trend curve drawing
 * progressively left-to-right with translucent gradient fill + glowing peak dot.
 */
function renderLineGraph(
  ctx: CanvasRenderingContext2D,
  W: number,
  H: number,
  scene: SceneItem,
  progress: number,
  t: number,
  scaleUnit: number,
  theme: ColorTheme
): void {
  const isVert = W < H;
  const title = scene.mgData?.headline || scene.mgData?.badge || 'TREND';
  const rawVals =
    scene.mgData?.chartValues && scene.mgData.chartValues.length >= 3
      ? scene.mgData.chartValues.slice(0, 6)
      : [22, 34, 28, 56, 74, 92];
  const vals = rawVals.map((v) => Math.max(5, Math.min(100, v)));

  const graphW = W * (isVert ? 0.8 : 0.58);
  const graphH = H * (isVert ? 0.24 : 0.3);
  const leftX = (W - graphW) / 2;
  const topY = H * (isVert ? 0.41 : 0.42) - graphH / 2 + 16 * scaleUnit;

  drawKineticEyebrow(
    ctx,
    title,
    leftX,
    topY - 38 * scaleUnit,
    Math.round(22 * scaleUnit),
    progress,
    14 * scaleUnit,
    theme,
    'left'
  );

  // Reference grid lines
  const gridP = easeOutExpo(progress / 0.2);
  ctx.save();
  ctx.globalAlpha *= gridP;
  ctx.strokeStyle = 'rgba(255, 255, 255, 0.08)';
  ctx.lineWidth = 1;
  for (let i = 0; i <= 3; i++) {
    const gy = topY + (graphH * i) / 3;
    ctx.beginPath();
    ctx.moveTo(leftX, gy);
    ctx.lineTo(leftX + graphW, gy);
    ctx.stroke();
  }
  ctx.restore();

  const points = vals.map((v, idx) => ({
    x: leftX + (graphW * idx) / Math.max(1, vals.length - 1),
    y: topY + graphH * (1 - v / 100),
  }));

  const drawP = easeOutExpo((progress - 0.1) / 0.48);

  // Progressive left-to-right clip reveal for smooth cubic-bezier curve + fill
  ctx.save();
  ctx.beginPath();
  ctx.rect(leftX - 10, topY - 24 * scaleUnit, (graphW + 20) * drawP, graphH + 40 * scaleUnit);
  ctx.clip();

  // Fill path
  ctx.beginPath();
  ctx.moveTo(points[0].x, topY + graphH);
  ctx.lineTo(points[0].x, points[0].y);
  for (let i = 0; i < points.length - 1; i++) {
    const midX = (points[i].x + points[i + 1].x) / 2;
    ctx.bezierCurveTo(midX, points[i].y, midX, points[i + 1].y, points[i + 1].x, points[i + 1].y);
  }
  ctx.lineTo(points[points.length - 1].x, topY + graphH);
  ctx.closePath();

  const fillGrad = ctx.createLinearGradient(0, topY, 0, topY + graphH);
  fillGrad.addColorStop(0, rgba(theme.accent, 0.28));
  fillGrad.addColorStop(1, rgba(theme.accent, 0));
  ctx.fillStyle = fillGrad;
  ctx.fill();

  // Stroke curve
  ctx.beginPath();
  ctx.moveTo(points[0].x, points[0].y);
  for (let i = 0; i < points.length - 1; i++) {
    const midX = (points[i].x + points[i + 1].x) / 2;
    ctx.bezierCurveTo(midX, points[i].y, midX, points[i + 1].y, points[i + 1].x, points[i + 1].y);
  }
  ctx.strokeStyle = theme.accent;
  ctx.lineWidth = Math.max(2.5, 3.5 * scaleUnit);
  ctx.stroke();
  ctx.restore();

  // Glowing pulsing dot at final point
  if (drawP > 0.75) {
    const last = points[points.length - 1];
    const dotP = easeOutBack((drawP - 0.75) / 0.25);
    const pulse = 1 + 0.25 * Math.sin(t * 5);
    ctx.save();
    ctx.globalAlpha *= dotP;
    ctx.fillStyle = rgba(theme.accent, 0.25);
    ctx.beginPath();
    ctx.arc(last.x, last.y, 14 * scaleUnit * pulse, 0, Math.PI * 2);
    ctx.fill();

    ctx.fillStyle = theme.accent;
    ctx.beginPath();
    ctx.arc(last.x, last.y, 6 * scaleUnit, 0, Math.PI * 2);
    ctx.fill();

    if (scene.mgData?.highlightValue) {
      ctx.font = `700 ${Math.round(28 * scaleUnit)}px "Inter", sans-serif`;
      ctx.fillStyle = theme.ivory;
      ctx.textAlign = 'right';
      ctx.textBaseline = 'bottom';
      ctx.fillText(scene.mgData.highlightValue, last.x, last.y - 16 * scaleUnit);
    }
    ctx.restore();
  }
}

/**
 * Template 12: Donut Breakdown
 * Thin-stroke animated circular donut chart sweeping clockwise with center total
 * and staggered legend rows below.
 */
function renderDonutBreakdown(
  ctx: CanvasRenderingContext2D,
  W: number,
  H: number,
  scene: SceneItem,
  progress: number,
  scaleUnit: number,
  theme: ColorTheme
): void {
  const isVert = W < H;
  const centerY = H * (isVert ? 0.34 : 0.38);
  const items =
    scene.mgData?.items && scene.mgData.items.length >= 2
      ? scene.mgData.items.slice(0, 4)
      : ['Primary', 'Secondary', 'Other'];
  const rawVals =
    scene.mgData?.chartValues && scene.mgData.chartValues.length >= items.length
      ? scene.mgData.chartValues.slice(0, items.length)
      : items.map((_, i) => [55, 30, 15, 10][i] ?? 20);
  const total = Math.max(1, rawVals.reduce((a, b) => a + Math.max(1, b), 0));

  const ringR = Math.round((isVert ? 130 : 105) * scaleUnit);
  const strokeW = Math.round(18 * scaleUnit);
  const sweepP = easeOutExpo((progress - 0.06) / 0.44);

  const sliceColors = [
    theme.accent,
    rgba(theme.accent, 0.55),
    rgba(theme.ivory, 0.45),
    rgba(theme.slate, 0.4),
  ];

  let curAngle = -Math.PI / 2;
  items.forEach((_, idx) => {
    const frac = Math.max(1, rawVals[idx]) / total;
    const sliceSpan = Math.PI * 2 * frac * sweepP;
    if (sliceSpan > 0.01) {
      ctx.save();
      ctx.strokeStyle = sliceColors[idx % sliceColors.length];
      ctx.lineWidth = strokeW;
      ctx.beginPath();
      ctx.arc(W / 2, centerY, ringR, curAngle, curAngle + sliceSpan - 0.03);
      ctx.stroke();
      ctx.restore();
    }
    curAngle += Math.PI * 2 * frac * sweepP;
  });

  // Center label
  const centerVal = scene.mgData?.highlightValue || '100%';
  const centerFont = Math.round(44 * scaleUnit);
  ctx.save();
  ctx.globalAlpha *= easeOutExpo((progress - 0.14) / 0.24);
  ctx.font = `700 ${centerFont}px "Inter", "Hind Siliguri", sans-serif`;
  ctx.fillStyle = theme.ivory;
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillText(centerVal, W / 2, centerY);
  ctx.restore();

  // Staggered pill legend rows below
  const legendFont = Math.round(28 * scaleUnit);
  const legendW = W * (isVert ? 0.78 : 0.52);
  const startX = (W - legendW) / 2;
  const legendStartY = centerY + ringR + 54 * scaleUnit;

  items.forEach((label, idx) => {
    const lp = easeOutExpo((progress - (0.2 + idx * 0.07)) / 0.24);
    const y = legendStartY + idx * (legendFont * 1.65);
    const pct = Math.round((Math.max(1, rawVals[idx]) / total) * 100);

    ctx.save();
    ctx.globalAlpha *= lp;
    ctx.fillStyle = sliceColors[idx % sliceColors.length];
    ctx.beginPath();
    ctx.arc(startX + 10 * scaleUnit, y, 6 * scaleUnit, 0, Math.PI * 2);
    ctx.fill();

    ctx.font = `600 ${legendFont}px "Hind Siliguri", "Inter", sans-serif`;
    ctx.fillStyle = theme.ivory;
    ctx.textAlign = 'left';
    ctx.textBaseline = 'middle';
    ctx.fillText(label, startX + 28 * scaleUnit, y);

    ctx.font = `600 ${legendFont}px "Inter", sans-serif`;
    ctx.fillStyle = theme.accent;
    ctx.textAlign = 'right';
    ctx.fillText(`${pct}%`, startX + legendW, y);
    ctx.restore();
  });
}

/**
 * Template 13: Checklist Reveal
 * 2-4 frosted rows where each row's checkmark draws stroke-by-stroke before
 * the label eases in beside it.
 */
function renderChecklistReveal(
  ctx: CanvasRenderingContext2D,
  W: number,
  H: number,
  scene: SceneItem,
  progress: number,
  scaleUnit: number,
  theme: ColorTheme
): void {
  const isVert = W < H;
  const title = scene.mgData?.headline || scene.mgData?.badge || 'CHECKLIST';
  const items =
    scene.mgData?.items && scene.mgData.items.length > 0
      ? scene.mgData.items.slice(0, 4)
      : [scene.narrationText || 'Action Step'];

  const listW = W * (isVert ? 0.82 : 0.6);
  const startX = (W - listW) / 2;
  const rowH = Math.round((isVert ? 104 : 88) * scaleUnit);
  const totalH = 44 * scaleUnit + items.length * rowH;
  const topY = H * (isVert ? 0.41 : 0.42) - totalH / 2;

  drawKineticEyebrow(
    ctx,
    title,
    startX,
    topY,
    Math.round(22 * scaleUnit),
    progress,
    14 * scaleUnit,
    theme,
    'left'
  );

  const itemFont = Math.round((isVert ? 34 : 30) * scaleUnit);
  const rowsY = topY + 46 * scaleUnit;

  items.forEach((item, idx) => {
    const delay = 0.1 + idx * 0.1;
    const rowP = easeOutExpo((progress - delay) / 0.24);
    const checkP = easeOutExpo((progress - (delay + 0.04)) / 0.2);
    const y = rowsY + idx * (rowH + 10 * scaleUnit);

    ctx.save();
    ctx.globalAlpha *= rowP;
    ctx.fillStyle = theme.glassBg;
    ctx.strokeStyle = theme.glassBorder;
    ctx.lineWidth = 1;
    ctx.beginPath();
    ctx.roundRect(startX, y, listW, rowH - 8 * scaleUnit, 14 * scaleUnit);
    ctx.fill();
    ctx.stroke();

    // Stroke-by-stroke checkmark
    const cx = startX + 34 * scaleUnit;
    const cy = y + (rowH - 8 * scaleUnit) / 2;
    const s = 10 * scaleUnit;
    ctx.strokeStyle = theme.accent;
    ctx.lineWidth = Math.max(2, 2.8 * scaleUnit);
    ctx.lineCap = 'round';
    ctx.lineJoin = 'round';
    ctx.beginPath();
    ctx.moveTo(cx - s, cy);
    if (checkP <= 0.45) {
      const p1 = checkP / 0.45;
      ctx.lineTo(cx - s + s * 0.7 * p1, cy + s * 0.7 * p1);
    } else {
      const p2 = (checkP - 0.45) / 0.55;
      ctx.lineTo(cx - s * 0.3, cy + s * 0.7);
      ctx.lineTo(cx - s * 0.3 + s * 1.45 * p2, cy + s * 0.7 - s * 1.55 * p2);
    }
    ctx.stroke();

    ctx.font = `600 ${itemFont}px "Hind Siliguri", "Inter", sans-serif`;
    ctx.fillStyle = theme.ivory;
    ctx.textAlign = 'left';
    ctx.textBaseline = 'middle';
    const textX = startX + 66 * scaleUnit + (1 - rowP) * 20 * scaleUnit;
    const lines = wrapLines(ctx, item, listW - 86 * scaleUnit, 2);
    const baseLineY = lines.length > 1 ? cy - (itemFont * 1.38) / 2 : cy;
    lines.forEach((l, li) => ctx.fillText(l, textX, baseLineY + li * itemFont * 1.38));
    ctx.restore();
  });
}

/**
 * Template 14: Headline Highlight
 * Bold Bangla/English sentence centered on obsidian negative space while a sleek
 * translucent accent highlighter bar sweeps left-to-right behind the key phrase.
 */
function renderHeadlineHighlight(
  ctx: CanvasRenderingContext2D,
  W: number,
  H: number,
  scene: SceneItem,
  progress: number,
  scaleUnit: number,
  theme: ColorTheme
): void {
  const isVert = W < H;
  const opticalCenterY = H * (isVert ? 0.41 : 0.42);
  const badge = scene.mgData?.badge || 'EDITORIAL';
  const headline = scene.mgData?.headline || scene.narrationText || '';
  const fontSize = Math.round((isVert ? 58 : 50) * scaleUnit);
  const lineH = fontSize * 1.42;

  ctx.save();
  ctx.font = `700 ${fontSize}px "Hind Siliguri", "Inter", sans-serif`;
  const lines = wrapLines(ctx, headline, W * 0.8, 4);
  const targetLineIdx = lines.length - 1;
  const targetLineW = lines[targetLineIdx] ? ctx.measureText(lines[targetLineIdx]).width : 0;
  ctx.restore();

  const startY = opticalCenterY - ((lines.length - 1) * lineH) / 2;

  drawKineticEyebrow(
    ctx,
    badge,
    W / 2,
    startY - lineH * 0.9,
    Math.round(22 * scaleUnit),
    progress,
    18 * scaleUnit,
    theme,
    'center'
  );

  // Sweeping highlighter bar behind the key line
  if (lines.length > 0 && targetLineW > 0) {
    const sweepP = easeOutExpo((progress - 0.24) / 0.34);
    const barW = (targetLineW + 28 * scaleUnit) * sweepP;
    const barH = fontSize * 1.2;
    const barX = W / 2 - (targetLineW + 28 * scaleUnit) / 2;
    const barY = startY + targetLineIdx * lineH - barH / 2;
    ctx.save();
    ctx.fillStyle = rgba(theme.accent, 0.24);
    ctx.beginPath();
    ctx.roundRect(barX, barY, barW, barH, 8 * scaleUnit);
    ctx.fill();
    ctx.restore();
  }

  drawBaselineMaskedLines(
    ctx,
    lines,
    W / 2,
    startY,
    lineH,
    fontSize,
    progress,
    theme,
    0.1,
    0.08,
    'center',
    0,
    W,
    false
  );
}

/**
 * Template 15: Dual Metric
 * Two balanced frosted-glass KPI cards side-by-side with a thin vertical accent
 * divider, animating values popping in with tracked micro-labels underneath.
 */
function renderDualMetric(
  ctx: CanvasRenderingContext2D,
  W: number,
  H: number,
  scene: SceneItem,
  progress: number,
  scaleUnit: number,
  theme: ColorTheme
): void {
  const isVert = W < H;
  const opticalCenterY = H * (isVert ? 0.41 : 0.42);
  const badge = scene.mgData?.badge || 'COMPARISON';
  const leftVal = scene.mgData?.items?.[0] || scene.mgData?.highlightValue || '70';
  const rightVal = scene.mgData?.items?.[1] || '140+';
  const leftLabel = scene.mgData?.leftLabel || 'NORMAL';
  const rightLabel = scene.mgData?.rightLabel || 'ELEVATED';

  const containerW = W * (isVert ? 0.86 : 0.64);
  const cardW = (containerW - 36 * scaleUnit) / 2;
  const cardH = Math.round((isVert ? 240 : 210) * scaleUnit);
  const leftX = (W - containerW) / 2;
  const rightX = leftX + cardW + 36 * scaleUnit;
  const cardY = opticalCenterY - cardH / 2;

  drawKineticEyebrow(
    ctx,
    badge,
    W / 2,
    cardY - 40 * scaleUnit,
    Math.round(22 * scaleUnit),
    progress,
    16 * scaleUnit,
    theme,
    'center'
  );

  const valFont = Math.round((isVert ? 64 : 56) * scaleUnit);
  const lblFont = Math.round(20 * scaleUnit);

  [
    { x: leftX, val: leftVal, lbl: leftLabel, delay: 0.08, highlight: false },
    { x: rightX, val: rightVal, lbl: rightLabel, delay: 0.18, highlight: true },
  ].forEach((c) => {
    const p = easeOutBack((progress - c.delay) / 0.28);
    ctx.save();
    ctx.globalAlpha *= clamp01(p * 1.4);
    ctx.fillStyle = c.highlight ? rgba(theme.accent, 0.07) : theme.glassBg;
    ctx.strokeStyle = c.highlight ? rgba(theme.accent, 0.5) : theme.glassBorder;
    ctx.lineWidth = 1;
    ctx.beginPath();
    ctx.roundRect(c.x, cardY, cardW, cardH, 16 * scaleUnit);
    ctx.fill();
    ctx.stroke();

    ctx.font = `700 ${valFont}px "Inter", "Hind Siliguri", sans-serif`;
    ctx.fillStyle = c.highlight ? theme.accent : theme.ivory;
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText(c.val, c.x + cardW / 2, cardY + cardH * 0.42);

    ctx.font = `600 ${lblFont}px "Inter", "Hind Siliguri", sans-serif`;
    ctx.fillStyle = theme.slate;
    ctx.fillText(c.lbl.toUpperCase(), c.x + cardW / 2, cardY + cardH * 0.74);
    ctx.restore();
  });

  // Thin vertical divider
  const divP = easeOutExpo((progress - 0.14) / 0.24);
  ctx.save();
  ctx.fillStyle = rgba(theme.accent, 0.4);
  ctx.fillRect(W / 2 - 0.5, cardY + cardH * 0.2, 1, cardH * 0.6 * divP);
  ctx.restore();
}

/**
 * Template 16: Warning Alert
 * Refined luxury dark alert card with breathing warm-amber/crimson hairline border,
 * minimal vector triangle icon, uppercase badge, and bold message.
 */
function renderWarningAlert(
  ctx: CanvasRenderingContext2D,
  W: number,
  H: number,
  scene: SceneItem,
  progress: number,
  t: number,
  scaleUnit: number,
  theme: ColorTheme
): void {
  const isVert = W < H;
  const opticalCenterY = H * (isVert ? 0.41 : 0.42);
  const cardW = W * (isVert ? 0.84 : 0.62);
  const pad = Math.round(56 * scaleUnit);
  const badge = (scene.mgData?.badge || 'WARNING').toUpperCase();
  const msg = scene.mgData?.headline || scene.narrationText || '';

  const bodySize = Math.round((isVert ? 44 : 38) * scaleUnit);
  const lineH = bodySize * 1.38;
  ctx.save();
  ctx.font = `700 ${bodySize}px "Hind Siliguri", "Inter", sans-serif`;
  const lines = wrapLines(ctx, msg, cardW - pad * 2, 4);
  ctx.restore();

  const cardH = Math.min(H * 0.44, pad * 2 + 54 * scaleUnit + lines.length * lineH);
  const cardX = (W - cardW) / 2;
  const cardY = opticalCenterY - cardH / 2;

  const p = easeOutExpo(progress / 0.26);
  const breath = 0.42 + 0.24 * Math.sin(t * 3.2);
  const alertColor = '#F59E0B';

  ctx.save();
  ctx.globalAlpha *= p;
  ctx.fillStyle = 'rgba(245, 158, 11, 0.045)';
  ctx.strokeStyle = rgba(alertColor, breath);
  ctx.lineWidth = 1.5;
  ctx.beginPath();
  ctx.roundRect(cardX, cardY, cardW, cardH, 18 * scaleUnit);
  ctx.fill();
  ctx.stroke();

  // Minimal triangle icon
  const ix = cardX + pad + 12 * scaleUnit;
  const iy = cardY + pad + 12 * scaleUnit;
  const r = 11 * scaleUnit;
  ctx.strokeStyle = alertColor;
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.moveTo(ix, iy - r);
  ctx.lineTo(ix + r, iy + r * 0.85);
  ctx.lineTo(ix - r, iy + r * 0.85);
  ctx.closePath();
  ctx.stroke();

  ctx.font = `700 ${Math.round(22 * scaleUnit)}px "Inter", "Hind Siliguri", sans-serif`;
  ctx.fillStyle = alertColor;
  ctx.textAlign = 'left';
  ctx.textBaseline = 'middle';
  ctx.fillText(badge, ix + 24 * scaleUnit, iy);

  drawBaselineMaskedLines(
    ctx,
    lines,
    cardX + pad,
    cardY + pad + 56 * scaleUnit + lineH * 0.4,
    lineH,
    bodySize,
    progress,
    theme,
    0.14,
    0.07,
    'left',
    cardX,
    cardW,
    false
  );
  ctx.restore();
}

/**
 * Template 17: Pyramid Hierarchy
 * 3 minimal geometric tapered tiers stacking upward with translucent glass fills,
 * sharp hairline borders, and crisp labels.
 */
function renderPyramidHierarchy(
  ctx: CanvasRenderingContext2D,
  W: number,
  H: number,
  scene: SceneItem,
  progress: number,
  scaleUnit: number,
  theme: ColorTheme
): void {
  const isVert = W < H;
  const opticalCenterY = H * (isVert ? 0.41 : 0.42);
  const title = scene.mgData?.headline || scene.mgData?.badge || 'HIERARCHY';
  const items =
    scene.mgData?.items && scene.mgData.items.length >= 3
      ? scene.mgData.items.slice(0, 3)
      : ['Peak Goal', 'Core Strategy', 'Foundation'];

  const baseW = W * (isVert ? 0.78 : 0.52);
  const tierH = Math.round((isVert ? 92 : 78) * scaleUnit);
  const gap = Math.round(14 * scaleUnit);
  const totalH = tierH * 3 + gap * 2;
  const startY = opticalCenterY - totalH / 2 + 16 * scaleUnit;

  drawKineticEyebrow(
    ctx,
    title,
    W / 2,
    startY - 38 * scaleUnit,
    Math.round(22 * scaleUnit),
    progress,
    14 * scaleUnit,
    theme,
    'center'
  );

  const labelFont = Math.round((isVert ? 30 : 26) * scaleUnit);
  // Stack upward: index 2 (bottom) -> 1 (mid) -> 0 (peak)
  const order = [2, 1, 0];
  order.forEach((tierIdx, step) => {
    const delay = 0.08 + step * 0.1;
    const p = easeOutExpo((progress - delay) / 0.28);
    const y = startY + tierIdx * (tierH + gap) + (1 - p) * 24 * scaleUnit;
    const topW = baseW * (0.42 + tierIdx * 0.22);
    const botW = baseW * (0.58 + tierIdx * 0.21);
    const isPeak = tierIdx === 0;

    ctx.save();
    ctx.globalAlpha *= p;
    ctx.fillStyle = isPeak ? rgba(theme.accent, 0.12) : theme.glassBg;
    ctx.strokeStyle = isPeak ? rgba(theme.accent, 0.6) : theme.glassBorder;
    ctx.lineWidth = 1;
    ctx.beginPath();
    ctx.moveTo(W / 2 - topW / 2, y);
    ctx.lineTo(W / 2 + topW / 2, y);
    ctx.lineTo(W / 2 + botW / 2, y + tierH);
    ctx.lineTo(W / 2 - botW / 2, y + tierH);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();

    ctx.font = `600 ${labelFont}px "Hind Siliguri", "Inter", sans-serif`;
    ctx.fillStyle = isPeak ? theme.accent : theme.ivory;
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText(items[tierIdx] || '', W / 2, y + tierH / 2);
    ctx.restore();
  });
}

/**
 * Template 18: Chapter Stamp
 * Monumental oversized low-opacity numeral (~260px, 0.08 opacity) drifting slowly
 * behind a razor-sharp horizontal gold rule and bold centered chapter title.
 */
function renderChapterStamp(
  ctx: CanvasRenderingContext2D,
  W: number,
  H: number,
  scene: SceneItem,
  progress: number,
  t: number,
  scaleUnit: number,
  theme: ColorTheme
): void {
  const isVert = W < H;
  const opticalCenterY = H * (isVert ? 0.41 : 0.42);
  const stamp = scene.mgData?.highlightValue || `0${(scene.sceneId % 9) + 1}`;
  const title = scene.mgData?.headline || scene.narrationText || 'Chapter';
  const badge = scene.mgData?.badge || 'CHAPTER';

  // Monumental oversized low-opacity numeral drifting slowly behind
  const driftX = Math.sin(t * 0.5) * 14 * scaleUnit;
  const numP = easeOutExpo(progress / 0.3);
  ctx.save();
  ctx.globalAlpha *= 0.08 * numP;
  ctx.font = `800 ${Math.round(280 * scaleUnit)}px "Inter", sans-serif`;
  ctx.fillStyle = theme.accent;
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillText(stamp, W / 2 + driftX, opticalCenterY - 10 * scaleUnit);
  ctx.restore();

  drawKineticEyebrow(
    ctx,
    badge,
    W / 2,
    opticalCenterY - 90 * scaleUnit,
    Math.round(22 * scaleUnit),
    progress,
    16 * scaleUnit,
    theme,
    'center'
  );

  // Razor-sharp horizontal gold rule
  const ruleP = easeOutExpo((progress - 0.1) / 0.28);
  const ruleW = W * (isVert ? 0.36 : 0.24) * ruleP;
  ctx.save();
  ctx.fillStyle = theme.accent;
  ctx.fillRect(W / 2 - ruleW / 2, opticalCenterY - 46 * scaleUnit, ruleW, 1.5);
  ctx.restore();

  const titleSize = Math.round((isVert ? 64 : 56) * scaleUnit);
  const lineH = titleSize * 1.38;
  ctx.save();
  ctx.font = `700 ${titleSize}px "Hind Siliguri", "Inter", sans-serif`;
  const lines = wrapLines(ctx, title, W * 0.8, 3);
  ctx.restore();

  drawBaselineMaskedLines(
    ctx,
    lines,
    W / 2,
    opticalCenterY + 24 * scaleUnit,
    lineH,
    titleSize,
    progress,
    theme,
    0.16,
    0.08,
    'center',
    0,
    W,
    false
  );
}

/**
 * Template 19: Sales Funnel
 * 3-4 tapered horizontal trapezoid tiers narrowing downward (Reach -> Leads -> Sales),
 * staggered fill reveal with percentage/label beside each tier.
 */
function renderSalesFunnel(
  ctx: CanvasRenderingContext2D,
  W: number,
  H: number,
  scene: SceneItem,
  progress: number,
  scaleUnit: number,
  theme: ColorTheme
): void {
  const isVert = W < H;
  const title = scene.mgData?.headline || scene.mgData?.badge || 'CONVERSION FUNNEL';
  const items =
    scene.mgData?.items && scene.mgData.items.length >= 2
      ? scene.mgData.items.slice(0, 4)
      : ['Awareness', 'Interest', 'Conversion'];
  const vals = items.map((_, i) => {
    const raw = scene.mgData?.chartValues?.[i];
    return typeof raw === 'number' && Number.isFinite(raw) ? raw : [100, 42, 18, 8][i] ?? 10;
  });

  const maxW = W * (isVert ? 0.78 : 0.5);
  const tierH = Math.round((isVert ? 82 : 70) * scaleUnit);
  const gap = Math.round(12 * scaleUnit);
  const totalH = items.length * tierH + (items.length - 1) * gap;
  const startY = H * (isVert ? 0.41 : 0.42) - totalH / 2 + 16 * scaleUnit;

  drawKineticEyebrow(
    ctx,
    title,
    W / 2,
    startY - 38 * scaleUnit,
    Math.round(22 * scaleUnit),
    progress,
    14 * scaleUnit,
    theme,
    'center'
  );

  const labelFont = Math.round((isVert ? 28 : 24) * scaleUnit);
  items.forEach((label, idx) => {
    const p = easeOutExpo((progress - (0.08 + idx * 0.09)) / 0.28);
    const y = startY + idx * (tierH + gap) + (1 - p) * 18 * scaleUnit;
    const topFrac = 1 - idx * 0.18;
    const botFrac = 1 - (idx + 1) * 0.18;
    const topW = maxW * topFrac;
    const botW = maxW * Math.max(0.28, botFrac);
    const isFinal = idx === items.length - 1;

    ctx.save();
    ctx.globalAlpha *= p;
    ctx.fillStyle = isFinal ? rgba(theme.accent, 0.16) : theme.glassBg;
    ctx.strokeStyle = isFinal ? rgba(theme.accent, 0.65) : theme.glassBorder;
    ctx.lineWidth = 1;
    ctx.beginPath();
    ctx.moveTo(W / 2 - topW / 2, y);
    ctx.lineTo(W / 2 + topW / 2, y);
    ctx.lineTo(W / 2 + botW / 2, y + tierH);
    ctx.lineTo(W / 2 - botW / 2, y + tierH);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();

    ctx.font = `600 ${labelFont}px "Hind Siliguri", "Inter", sans-serif`;
    ctx.fillStyle = isFinal ? theme.accent : theme.ivory;
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText(`${label}  ·  ${vals[idx]}%`, W / 2, y + tierH / 2);
    ctx.restore();
  });
}

/**
 * Template 20: Location Pin Card (Real Estate & Land Marketing)
 * Minimal map-grid backdrop with pulsing radar ring + gold location pin icon,
 * property/region headline, and 2-3 key spec pills.
 */
function renderLocationPinCard(
  ctx: CanvasRenderingContext2D,
  W: number,
  H: number,
  scene: SceneItem,
  progress: number,
  t: number,
  scaleUnit: number,
  theme: ColorTheme
): void {
  const isVert = W < H;
  const centerY = H * (isVert ? 0.38 : 0.4);
  const badge = scene.mgData?.badge || 'PRIME LOCATION';
  const title = scene.mgData?.headline || scene.narrationText || 'Featured Property';
  const specs =
    scene.mgData?.items && scene.mgData.items.length > 0
      ? scene.mgData.items.slice(0, 3)
      : ['Prime Plot', 'High ROI'];

  // Pulsing concentric radar rings around pin
  const pinY = centerY - 96 * scaleUnit;
  const radarPulse = (t * 0.7) % 1;
  ctx.save();
  ctx.strokeStyle = rgba(theme.accent, 0.35 * (1 - radarPulse));
  ctx.lineWidth = 1.5;
  ctx.beginPath();
  ctx.arc(W / 2, pinY, (24 + radarPulse * 56) * scaleUnit, 0, Math.PI * 2);
  ctx.stroke();

  // Sleek vector location pin
  const pinP = easeOutBack((progress - 0.04) / 0.24);
  ctx.translate(W / 2, pinY);
  ctx.scale(pinP, pinP);
  ctx.fillStyle = rgba(theme.accent, 0.18);
  ctx.strokeStyle = theme.accent;
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.arc(0, -8 * scaleUnit, 18 * scaleUnit, Math.PI, 0);
  ctx.lineTo(0, 22 * scaleUnit);
  ctx.closePath();
  ctx.fill();
  ctx.stroke();

  ctx.fillStyle = theme.accent;
  ctx.beginPath();
  ctx.arc(0, -8 * scaleUnit, 6 * scaleUnit, 0, Math.PI * 2);
  ctx.fill();
  ctx.restore();

  drawKineticEyebrow(
    ctx,
    badge,
    W / 2,
    pinY + 52 * scaleUnit,
    Math.round(20 * scaleUnit),
    progress,
    12 * scaleUnit,
    theme,
    'center'
  );

  const titleFont = Math.round((isVert ? 54 : 46) * scaleUnit);
  const lineH = titleFont * 1.38;
  ctx.save();
  ctx.font = `700 ${titleFont}px "Hind Siliguri", "Inter", sans-serif`;
  const lines = wrapLines(ctx, title, W * 0.8, 2);
  ctx.restore();

  drawBaselineMaskedLines(
    ctx,
    lines,
    W / 2,
    pinY + 108 * scaleUnit,
    lineH,
    titleFont,
    progress,
    theme,
    0.14,
    0.08,
    'center',
    0,
    W,
    false
  );

  // Spec pills row
  const pillY = pinY + 108 * scaleUnit + lines.length * lineH + 22 * scaleUnit;
  const pillFont = Math.round(24 * scaleUnit);
  ctx.save();
  ctx.font = `600 ${pillFont}px "Hind Siliguri", "Inter", sans-serif`;
  const pillWidths = specs.map((s) => ctx.measureText(s).width + 36 * scaleUnit);
  const gap = 14 * scaleUnit;
  const totalW = pillWidths.reduce((a, b) => a + b, 0) + gap * Math.max(0, specs.length - 1);
  let px = (W - totalW) / 2;

  specs.forEach((s, idx) => {
    const sp = easeOutExpo((progress - (0.24 + idx * 0.07)) / 0.24);
    const pw = pillWidths[idx];
    const ph = 46 * scaleUnit;
    ctx.save();
    ctx.globalAlpha *= sp;
    ctx.fillStyle = theme.glassBg;
    ctx.strokeStyle = rgba(theme.accent, 0.4);
    ctx.lineWidth = 1;
    ctx.beginPath();
    ctx.roundRect(px, pillY + (1 - sp) * 14 * scaleUnit, pw, ph, ph / 2);
    ctx.fill();
    ctx.stroke();

    ctx.fillStyle = theme.ivory;
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText(s, px + pw / 2, pillY + (1 - sp) * 14 * scaleUnit + ph / 2);
    ctx.restore();
    px += pw + gap;
  });
  ctx.restore();
}

/**
 * Template 21: SWOT Matrix
 * Ultra-clean 2x2 glass grid separated by thin 1px crosshair hairlines drawing
 * from center outward, revealing 4 concise strategic points.
 */
function renderSwotMatrix(
  ctx: CanvasRenderingContext2D,
  W: number,
  H: number,
  scene: SceneItem,
  progress: number,
  scaleUnit: number,
  theme: ColorTheme
): void {
  const isVert = W < H;
  const opticalCenterY = H * (isVert ? 0.41 : 0.42);
  const title = scene.mgData?.headline || scene.mgData?.badge || 'STRATEGIC MATRIX';
  const items =
    scene.mgData?.items && scene.mgData.items.length >= 4
      ? scene.mgData.items.slice(0, 4)
      : [
          scene.mgData?.items?.[0] || 'Strength',
          scene.mgData?.items?.[1] || 'Weakness',
          scene.mgData?.items?.[2] || 'Opportunity',
          scene.mgData?.items?.[3] || 'Threat',
        ];
  const tags = ['S', 'W', 'O', 'T'];

  const gridW = W * (isVert ? 0.84 : 0.62);
  const gridH = H * (isVert ? 0.34 : 0.42);
  const leftX = (W - gridW) / 2;
  const topY = opticalCenterY - gridH / 2 + 16 * scaleUnit;
  const cellW = gridW / 2;
  const cellH = gridH / 2;

  drawKineticEyebrow(
    ctx,
    title,
    W / 2,
    topY - 36 * scaleUnit,
    Math.round(22 * scaleUnit),
    progress,
    14 * scaleUnit,
    theme,
    'center'
  );

  // Crosshair hairlines drawing from center outward
  const crossP = easeOutExpo((progress - 0.06) / 0.26);
  ctx.save();
  ctx.strokeStyle = rgba(theme.accent, 0.45);
  ctx.lineWidth = 1;
  ctx.beginPath();
  ctx.moveTo(W / 2 - (gridW / 2) * crossP, topY + cellH);
  ctx.lineTo(W / 2 + (gridW / 2) * crossP, topY + cellH);
  ctx.moveTo(W / 2, topY + cellH - (gridH / 2) * crossP);
  ctx.lineTo(W / 2, topY + cellH + (gridH / 2) * crossP);
  ctx.stroke();
  ctx.restore();

  const itemFont = Math.round((isVert ? 30 : 26) * scaleUnit);
  const tagFont = Math.round(20 * scaleUnit);

  items.forEach((text, idx) => {
    const col = idx % 2;
    const row = Math.floor(idx / 2);
    const cx = leftX + col * cellW;
    const cy = topY + row * cellH;
    const p = easeOutExpo((progress - (0.12 + idx * 0.07)) / 0.24);

    ctx.save();
    ctx.globalAlpha *= p;
    ctx.fillStyle = theme.glassBg;
    ctx.fillRect(cx + 6 * scaleUnit, cy + 6 * scaleUnit, cellW - 12 * scaleUnit, cellH - 12 * scaleUnit);

    ctx.font = `700 ${tagFont}px "Inter", sans-serif`;
    ctx.fillStyle = theme.accent;
    ctx.textAlign = 'left';
    ctx.textBaseline = 'top';
    ctx.fillText(tags[idx], cx + 22 * scaleUnit, cy + 18 * scaleUnit);

    ctx.font = `600 ${itemFont}px "Hind Siliguri", "Inter", sans-serif`;
    ctx.fillStyle = theme.ivory;
    const lines = wrapLines(ctx, text, cellW - 44 * scaleUnit, 2);
    lines.forEach((l, li) =>
      ctx.fillText(l, cx + 22 * scaleUnit, cy + 48 * scaleUnit + li * itemFont * 1.35)
    );
    ctx.restore();
  });
}

/**
 * Template 22: Lesson Framework (Online Teaching & Courses)
 * Luxury educator card with MODULE badge, bold concept title, animated divider,
 * and highlighted KEY TAKEAWAY footer strip.
 */
function renderLessonFramework(
  ctx: CanvasRenderingContext2D,
  W: number,
  H: number,
  scene: SceneItem,
  progress: number,
  scaleUnit: number,
  theme: ColorTheme
): void {
  const isVert = W < H;
  const opticalCenterY = H * (isVert ? 0.41 : 0.42);
  const badge = scene.mgData?.badge || 'MODULE 01';
  const concept = scene.mgData?.headline || scene.narrationText || 'Core Concept';
  const takeaway = scene.mgData?.items?.[0] || scene.mgData?.rightLabel || 'Key Takeaway';

  const cardW = W * (isVert ? 0.84 : 0.62);
  const pad = Math.round(52 * scaleUnit);
  const titleFont = Math.round((isVert ? 48 : 42) * scaleUnit);
  const takeawayFont = Math.round((isVert ? 30 : 26) * scaleUnit);

  ctx.save();
  ctx.font = `700 ${titleFont}px "Hind Siliguri", "Inter", sans-serif`;
  const lines = wrapLines(ctx, concept, cardW - pad * 2, 3);
  ctx.restore();

  const footerH = Math.round(86 * scaleUnit);
  const cardH = Math.min(
    H * 0.46,
    pad * 1.6 + 44 * scaleUnit + lines.length * titleFont * 1.38 + footerH
  );
  const cardX = (W - cardW) / 2;
  const cardY = opticalCenterY - cardH / 2;

  const cardP = easeOutExpo(progress / 0.26);
  ctx.save();
  ctx.globalAlpha *= cardP;
  ctx.fillStyle = theme.glassBg;
  ctx.strokeStyle = theme.glassBorder;
  ctx.lineWidth = 1;
  ctx.beginPath();
  ctx.roundRect(cardX, cardY, cardW, cardH, 18 * scaleUnit);
  ctx.fill();
  ctx.stroke();

  drawKineticEyebrow(
    ctx,
    badge,
    cardX + pad,
    cardY + pad * 0.8,
    Math.round(20 * scaleUnit),
    progress,
    12 * scaleUnit,
    theme,
    'left'
  );

  drawBaselineMaskedLines(
    ctx,
    lines,
    cardX + pad,
    cardY + pad * 0.8 + 48 * scaleUnit + titleFont * 0.5,
    titleFont * 1.38,
    titleFont,
    progress,
    theme,
    0.12,
    0.07,
    'left',
    cardX,
    cardW,
    false
  );

  // Highlighted takeaway footer strip
  const footP = easeOutExpo((progress - 0.24) / 0.26);
  const footY = cardY + cardH - footerH;
  ctx.save();
  ctx.globalAlpha *= footP;
  ctx.fillStyle = rgba(theme.accent, 0.1);
  ctx.beginPath();
  ctx.roundRect(cardX, footY, cardW, footerH, [0, 0, 18 * scaleUnit, 18 * scaleUnit]);
  ctx.fill();

  ctx.fillStyle = theme.accent;
  ctx.fillRect(cardX, footY, cardW * footP, 1.5);

  ctx.font = `600 ${takeawayFont}px "Hind Siliguri", "Inter", sans-serif`;
  ctx.fillStyle = theme.ivory;
  ctx.textAlign = 'left';
  ctx.textBaseline = 'middle';
  ctx.fillText(`→  ${takeaway}`, cardX + pad, footY + footerH / 2);
  ctx.restore();
  ctx.restore();
}

/**
 * Template 23: Impact Counter (Humanitarian Leadership)
 * Warm luminous breathing halo behind a monumental centered impact metric,
 * thin expanding arc, and dignified mission caption below.
 */
function renderImpactCounter(
  ctx: CanvasRenderingContext2D,
  W: number,
  H: number,
  scene: SceneItem,
  progress: number,
  t: number,
  scaleUnit: number,
  theme: ColorTheme
): void {
  const isVert = W < H;
  const centerY = H * (isVert ? 0.39 : 0.41);
  const val = scene.mgData?.highlightValue || '10,000+';
  const badge = scene.mgData?.badge || 'HUMAN IMPACT';
  const caption = scene.mgData?.headline || scene.narrationText || '';

  // Warm luminous breathing radial halo
  const breath = 0.9 + 0.1 * Math.sin(t * 1.4);
  const haloGrad = ctx.createRadialGradient(W / 2, centerY, 0, W / 2, centerY, 240 * scaleUnit * breath);
  haloGrad.addColorStop(0, rgba(theme.accent, 0.2));
  haloGrad.addColorStop(1, rgba(theme.bgDeep, 0));
  ctx.save();
  ctx.fillStyle = haloGrad;
  ctx.beginPath();
  ctx.arc(W / 2, centerY, 240 * scaleUnit * breath, 0, Math.PI * 2);
  ctx.fill();
  ctx.restore();

  drawKineticEyebrow(
    ctx,
    badge,
    W / 2,
    centerY - 120 * scaleUnit,
    Math.round(22 * scaleUnit),
    progress,
    14 * scaleUnit,
    theme,
    'center'
  );

  // Monumental metric
  const valP = easeOutBack((progress - 0.1) / 0.3);
  const valFont = Math.round((isVert ? 94 : 82) * scaleUnit);
  ctx.save();
  ctx.globalAlpha *= clamp01(valP * 1.3);
  ctx.font = `800 ${valFont}px "Hind Siliguri", "Inter", sans-serif`;
  ctx.fillStyle = theme.accent;
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.translate(W / 2, centerY - 18 * scaleUnit);
  ctx.scale(0.9 + 0.1 * valP, 0.9 + 0.1 * valP);
  ctx.fillText(val, 0, 0);
  ctx.restore();

  // Thin expanding arc under metric
  const arcP = easeOutExpo((progress - 0.18) / 0.3);
  ctx.save();
  ctx.strokeStyle = rgba(theme.accent, 0.55);
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.arc(
    W / 2,
    centerY - 18 * scaleUnit,
    140 * scaleUnit,
    Math.PI * 0.25,
    Math.PI * 0.25 + Math.PI * 0.5 * arcP
  );
  ctx.stroke();
  ctx.restore();

  const capFont = Math.round(32 * scaleUnit);
  ctx.save();
  ctx.font = `400 ${capFont}px "Hind Siliguri", "Inter", sans-serif`;
  const lines = wrapLines(ctx, caption, W * 0.78, 3);
  ctx.restore();

  drawBaselineMaskedLines(
    ctx,
    lines,
    W / 2,
    centerY + 135 * scaleUnit,
    capFont * 1.38,
    capFont,
    progress,
    theme,
    0.22,
    0.07,
    'center',
    0,
    W,
    false
  );
}

/**
 * Template 24: Editorial Breaking (Politics & Public Policy)
 * Refined news/commentary frame — crisp horizontal accent rule, tracked uppercase
 * category tag, bold neutral headline, and subtle source/context footer line.
 */
function renderEditorialBreaking(
  ctx: CanvasRenderingContext2D,
  W: number,
  H: number,
  scene: SceneItem,
  progress: number,
  scaleUnit: number,
  theme: ColorTheme
): void {
  const isVert = W < H;
  const opticalCenterY = H * (isVert ? 0.41 : 0.42);
  const tag = (scene.mgData?.badge || 'ANALYSIS').toUpperCase();
  const headline = scene.mgData?.headline || scene.narrationText || '';
  const source = scene.mgData?.items?.[0] || scene.mgData?.rightLabel || 'Policy Brief';

  const blockW = W * (isVert ? 0.84 : 0.64);
  const leftX = (W - blockW) / 2;
  const headFont = Math.round((isVert ? 56 : 48) * scaleUnit);
  const lineH = headFont * 1.38;

  ctx.save();
  ctx.font = `700 ${headFont}px "Hind Siliguri", "Inter", sans-serif`;
  const lines = wrapLines(ctx, headline, blockW, 4);
  ctx.restore();

  const totalH = 44 * scaleUnit + lines.length * lineH + 56 * scaleUnit;
  const topY = opticalCenterY - totalH / 2;

  // Crisp top horizontal accent rule
  const ruleP = easeOutExpo(progress / 0.24);
  ctx.save();
  ctx.fillStyle = theme.accent;
  ctx.fillRect(leftX, topY, blockW * ruleP, 3);
  ctx.restore();

  drawKineticEyebrow(
    ctx,
    tag,
    leftX,
    topY + 26 * scaleUnit,
    Math.round(20 * scaleUnit),
    progress,
    10 * scaleUnit,
    theme,
    'left'
  );

  drawBaselineMaskedLines(
    ctx,
    lines,
    leftX,
    topY + 64 * scaleUnit + lineH * 0.45,
    lineH,
    headFont,
    progress,
    theme,
    0.12,
    0.07,
    'left',
    leftX,
    blockW,
    false
  );

  // Subtle source/context footer line
  const footY = topY + 64 * scaleUnit + lines.length * lineH + 22 * scaleUnit;
  const footP = easeOutExpo((progress - 0.26) / 0.24);
  ctx.save();
  ctx.globalAlpha *= footP;
  ctx.fillStyle = theme.glassBorder;
  ctx.fillRect(leftX, footY, blockW * footP, 1);

  ctx.font = `600 ${Math.round(24 * scaleUnit)}px "Hind Siliguri", "Inter", sans-serif`;
  ctx.fillStyle = theme.slate;
  ctx.textAlign = 'left';
  ctx.textBaseline = 'top';
  ctx.fillText(source, leftX, footY + 14 * scaleUnit);
  ctx.restore();
}

export function renderMotionGraphicScene(
  ctx: CanvasRenderingContext2D,
  canvasW: number,
  canvasH: number,
  scene: SceneItem,
  progress: number,
  t: number,
  alpha = 1,
  stylePreset?: StylePresetId,
  audioEnergy = 0.2,
  contentNiche?: ContentNicheId,
  studioMode?: StudioMode
): void {
  const scaleUnit = Math.min(canvasW, canvasH) / 1080;
  const theme = getColorTheme(stylePreset, contentNiche, studioMode);

  // Leadership & Public Impact uses measured, dignified editorial pacing; Executive & Growth is crisp & sharp
  const pacedProgress =
    studioMode === 'leadership_impact'
      ? clamp01(easeInOutCubic(Math.min(1, progress * 1.05)) * 0.3 + progress * 0.7)
      : progress;

  ctx.save();
  ctx.globalAlpha = alpha;
  drawLuxuryEnvironment(ctx, canvasW, canvasH, t, pacedProgress, theme, audioEnergy);

  // Staging & Rest Beats: subtle ±3px micro-drift during reading (0.38 -> 0.82)
  const floatY = Math.sin(t * (studioMode === 'leadership_impact' ? 0.85 : 1.1)) * 3 * scaleUnit;
  const creepScale = 1 + 0.03 * easeInOutCubic(pacedProgress);

  // Disney Anticipation (0.78 -> 0.84): tiny 4px dip + 0.985 scale inhale before exit
  // Graceful Exit (0.84 -> 1.00): lift -18px, scale 0.985, fade out
  let exitOffsetY = 0;
  let exitScale = 1;
  let exitAlpha = 1;
  if (pacedProgress > 0.78 && pacedProgress <= 0.84) {
    const antP = easeInOutCubic((pacedProgress - 0.78) / 0.06);
    exitOffsetY = 4 * scaleUnit * Math.sin(antP * Math.PI);
    exitScale = 1 - 0.015 * Math.sin(antP * Math.PI);
  } else if (pacedProgress > 0.84) {
    const exitP = easeInOutCubic((pacedProgress - 0.84) / 0.16);
    exitOffsetY = -18 * scaleUnit * exitP;
    exitScale = 1 - 0.015 * exitP;
    exitAlpha = 1 - exitP;
  }

  ctx.save();
  ctx.globalAlpha *= exitAlpha;
  ctx.translate(canvasW / 2, canvasH * 0.41 + floatY + exitOffsetY);
  ctx.scale(creepScale * exitScale, creepScale * exitScale);
  ctx.translate(-canvasW / 2, -(canvasH * 0.41));

  // For editorial_breaking & warning_alert in leadership_impact mode, apply refined crimson accent sparingly
  const activeTheme =
    studioMode === 'leadership_impact' &&
    (scene.mgTemplate === 'editorial_breaking' || scene.mgTemplate === 'warning_alert')
      ? { ...theme, accent: '#C95B5B' }
      : theme;

  const template: MgTemplate = scene.mgTemplate || 'kinetic_title';
  switch (template) {
    case 'stat_counter':
      renderStatCounter(ctx, canvasW, canvasH, scene, pacedProgress, scaleUnit, activeTheme);
      break;
    case 'callout_card':
      renderCalloutCard(ctx, canvasW, canvasH, scene, pacedProgress, scaleUnit, activeTheme);
      break;
    case 'bullet_list':
      renderBulletList(ctx, canvasW, canvasH, scene, pacedProgress, scaleUnit, activeTheme);
      break;
    case 'comparison':
      renderComparison(ctx, canvasW, canvasH, scene, pacedProgress, scaleUnit, activeTheme);
      break;
    case 'timeline_flow':
      renderTimelineFlow(ctx, canvasW, canvasH, scene, pacedProgress, scaleUnit, activeTheme);
      break;
    case 'bar_chart':
      renderBarChart(ctx, canvasW, canvasH, scene, pacedProgress, scaleUnit, activeTheme);
      break;
    case 'quote_pull':
      renderQuotePull(ctx, canvasW, canvasH, scene, pacedProgress, scaleUnit, activeTheme);
      break;
    case 'myth_vs_fact':
      renderMythVsFact(ctx, canvasW, canvasH, scene, pacedProgress, scaleUnit, activeTheme);
      break;
    case 'spotlight_word':
      renderSpotlightWord(
        ctx,
        canvasW,
        canvasH,
        scene,
        pacedProgress,
        t,
        scaleUnit,
        activeTheme,
        audioEnergy
      );
      break;
    case 'line_graph':
      renderLineGraph(ctx, canvasW, canvasH, scene, pacedProgress, t, scaleUnit, activeTheme);
      break;
    case 'donut_breakdown':
      renderDonutBreakdown(ctx, canvasW, canvasH, scene, pacedProgress, scaleUnit, activeTheme);
      break;
    case 'checklist_reveal':
      renderChecklistReveal(ctx, canvasW, canvasH, scene, pacedProgress, scaleUnit, activeTheme);
      break;
    case 'headline_highlight':
      renderHeadlineHighlight(ctx, canvasW, canvasH, scene, pacedProgress, scaleUnit, activeTheme);
      break;
    case 'dual_metric':
      renderDualMetric(ctx, canvasW, canvasH, scene, pacedProgress, scaleUnit, activeTheme);
      break;
    case 'warning_alert':
      renderWarningAlert(ctx, canvasW, canvasH, scene, pacedProgress, t, scaleUnit, activeTheme);
      break;
    case 'pyramid_hierarchy':
      renderPyramidHierarchy(ctx, canvasW, canvasH, scene, pacedProgress, scaleUnit, activeTheme);
      break;
    case 'chapter_stamp':
      renderChapterStamp(ctx, canvasW, canvasH, scene, pacedProgress, t, scaleUnit, activeTheme);
      break;
    case 'sales_funnel':
      renderSalesFunnel(ctx, canvasW, canvasH, scene, pacedProgress, scaleUnit, activeTheme);
      break;
    case 'location_pin_card':
      renderLocationPinCard(ctx, canvasW, canvasH, scene, pacedProgress, t, scaleUnit, activeTheme);
      break;
    case 'swot_matrix':
      renderSwotMatrix(ctx, canvasW, canvasH, scene, pacedProgress, scaleUnit, activeTheme);
      break;
    case 'lesson_framework':
      renderLessonFramework(ctx, canvasW, canvasH, scene, pacedProgress, scaleUnit, activeTheme);
      break;
    case 'impact_counter':
      renderImpactCounter(ctx, canvasW, canvasH, scene, pacedProgress, t, scaleUnit, activeTheme);
      break;
    case 'editorial_breaking':
      renderEditorialBreaking(ctx, canvasW, canvasH, scene, pacedProgress, scaleUnit, activeTheme);
      break;
    case 'kinetic_title':
    default:
      renderKineticTitle(ctx, canvasW, canvasH, scene, pacedProgress, scaleUnit, activeTheme);
      break;
  }

  ctx.restore();
  ctx.restore();
}
