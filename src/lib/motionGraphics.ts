import type { MgTemplate, SceneItem, StylePresetId } from '../types';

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
  cinematic: {
    bgDeep: '#08080A',
    bgMid: '#141318',
    ivory: '#F5F2EB',
    accent: '#D8B458',
    secondaryGlow: '#3D2E14',
    slate: '#9B9CA6',
    glassBg: 'rgba(255, 255, 255, 0.03)',
    glassBorder: 'rgba(255, 255, 255, 0.09)',
  },
  dark_minimalist: {
    bgDeep: '#07080B',
    bgMid: '#11141C',
    ivory: '#F2F4F8',
    accent: '#93C5FD',
    secondaryGlow: '#1A2639',
    slate: '#9B9CA6',
    glassBg: 'rgba(255, 255, 255, 0.03)',
    glassBorder: 'rgba(255, 255, 255, 0.09)',
  },
  documentary: {
    bgDeep: '#0B0A09',
    bgMid: '#191613',
    ivory: '#F6EFE6',
    accent: '#E08E45',
    secondaryGlow: '#382312',
    slate: '#9B9CA6',
    glassBg: 'rgba(255, 255, 255, 0.03)',
    glassBorder: 'rgba(255, 255, 255, 0.09)',
  },
  '3d_pixar': {
    bgDeep: '#080914',
    bgMid: '#14172E',
    ivory: '#F5F6FA',
    accent: '#5CE1E6',
    secondaryGlow: '#241C4A',
    slate: '#9B9CA6',
    glassBg: 'rgba(255, 255, 255, 0.035)',
    glassBorder: 'rgba(255, 255, 255, 0.10)',
  },
  anime: {
    bgDeep: '#080914',
    bgMid: '#14172E',
    ivory: '#F5F6FA',
    accent: '#5CE1E6',
    secondaryGlow: '#241C4A',
    slate: '#9B9CA6',
    glassBg: 'rgba(255, 255, 255, 0.035)',
    glassBorder: 'rgba(255, 255, 255, 0.10)',
  },
  realistic: {
    bgDeep: '#080B0A',
    bgMid: '#121A17',
    ivory: '#F0F4F2',
    accent: '#6EE7B7',
    secondaryGlow: '#132B23',
    slate: '#9B9CA6',
    glassBg: 'rgba(255, 255, 255, 0.03)',
    glassBorder: 'rgba(255, 255, 255, 0.09)',
  },
};

export function getColorTheme(preset?: StylePresetId): ColorTheme {
  return (preset && COLOR_THEMES[preset]) || COLOR_THEMES.cinematic;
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

export function renderMotionGraphicScene(
  ctx: CanvasRenderingContext2D,
  canvasW: number,
  canvasH: number,
  scene: SceneItem,
  progress: number,
  t: number,
  alpha = 1,
  stylePreset?: StylePresetId,
  audioEnergy = 0.2
): void {
  const scaleUnit = Math.min(canvasW, canvasH) / 1080;
  const theme = getColorTheme(stylePreset);

  ctx.save();
  ctx.globalAlpha = alpha;
  drawLuxuryEnvironment(ctx, canvasW, canvasH, t, progress, theme, audioEnergy);

  // Staging & Rest Beats: subtle ±3px micro-drift during reading (0.38 -> 0.82)
  const floatY = Math.sin(t * 1.1) * 3 * scaleUnit;
  const creepScale = 1 + 0.03 * easeInOutCubic(progress);

  // Disney Anticipation (0.78 -> 0.84): tiny 4px dip + 0.985 scale inhale before exit
  // Graceful Exit (0.84 -> 1.00): lift -18px, scale 0.985, fade out
  let exitOffsetY = 0;
  let exitScale = 1;
  let exitAlpha = 1;
  if (progress > 0.78 && progress <= 0.84) {
    const antP = easeInOutCubic((progress - 0.78) / 0.06);
    exitOffsetY = 4 * scaleUnit * Math.sin(antP * Math.PI);
    exitScale = 1 - 0.015 * Math.sin(antP * Math.PI);
  } else if (progress > 0.84) {
    const exitP = easeInOutCubic((progress - 0.84) / 0.16);
    exitOffsetY = -18 * scaleUnit * exitP;
    exitScale = 1 - 0.015 * exitP;
    exitAlpha = 1 - exitP;
  }

  ctx.save();
  ctx.globalAlpha *= exitAlpha;
  ctx.translate(canvasW / 2, canvasH * 0.41 + floatY + exitOffsetY);
  ctx.scale(creepScale * exitScale, creepScale * exitScale);
  ctx.translate(-canvasW / 2, -(canvasH * 0.41));

  const template: MgTemplate = scene.mgTemplate || 'kinetic_title';
  switch (template) {
    case 'stat_counter':
      renderStatCounter(ctx, canvasW, canvasH, scene, progress, scaleUnit, theme);
      break;
    case 'callout_card':
      renderCalloutCard(ctx, canvasW, canvasH, scene, progress, scaleUnit, theme);
      break;
    case 'bullet_list':
      renderBulletList(ctx, canvasW, canvasH, scene, progress, scaleUnit, theme);
      break;
    case 'comparison':
      renderComparison(ctx, canvasW, canvasH, scene, progress, scaleUnit, theme);
      break;
    case 'timeline_flow':
      renderTimelineFlow(ctx, canvasW, canvasH, scene, progress, scaleUnit, theme);
      break;
    case 'bar_chart':
      renderBarChart(ctx, canvasW, canvasH, scene, progress, scaleUnit, theme);
      break;
    case 'quote_pull':
      renderQuotePull(ctx, canvasW, canvasH, scene, progress, scaleUnit, theme);
      break;
    case 'myth_vs_fact':
      renderMythVsFact(ctx, canvasW, canvasH, scene, progress, scaleUnit, theme);
      break;
    case 'spotlight_word':
      renderSpotlightWord(ctx, canvasW, canvasH, scene, progress, t, scaleUnit, theme, audioEnergy);
      break;
    case 'kinetic_title':
    default:
      renderKineticTitle(ctx, canvasW, canvasH, scene, progress, scaleUnit, theme);
      break;
  }

  ctx.restore();
  ctx.restore();
}
