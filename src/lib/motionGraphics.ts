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
  white: string;
  gray: string;
  grayDim: string;
  blue: string;
  blueLight: string;
  green: string;
  greenLight: string;
  glassBg: string;
  glassBorder: string;
}

// Strict 4-Color Studio Palette: Dark Slate/Gray, White, Gray, Green, Blue (Zero Gold/Amber/Red/Orange)
const STUDIO_PALETTE: ColorTheme = {
  bgDeep: '#090C10',
  bgMid: '#111827',
  white: '#F8FAFC',
  gray: '#94A3B8',
  grayDim: '#64748B',
  blue: '#3B82F6',
  blueLight: '#38BDF8',
  green: '#10B981',
  greenLight: '#22C55E',
  glassBg: 'rgba(255, 255, 255, 0.035)',
  glassBorder: 'rgba(255, 255, 255, 0.09)',
};

export const COLOR_THEMES: Record<StylePresetId, ColorTheme> = {
  luxury_corporate: STUDIO_PALETTE,
  real_estate_editorial: STUDIO_PALETTE,
  modern_educator: STUDIO_PALETTE,
  humanitarian_doc: STUDIO_PALETTE,
  policy_analysis: STUDIO_PALETTE,
  ultra_minimal_dark: STUDIO_PALETTE,
};

export function getColorTheme(
  _preset?: StylePresetId,
  _niche?: ContentNicheId,
  _studioMode?: StudioMode
): ColorTheme {
  return STUDIO_PALETTE;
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

export function easeInOutCubic(t: number): number {
  const x = clamp01(t);
  return x < 0.5 ? 4 * x * x * x : 1 - Math.pow(-2 * x + 2, 3) / 2;
}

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

/**
 * Ensures motion graphic labels are ALWAYS short, crisp English (1-3 words max).
 * Rejects non-ASCII/Bengali strings so long Bengali sentences never appear inside graphics.
 */
function toShortEnglishTag(raw: string | undefined, fallback: string, maxWords = 3): string {
  if (!raw) return fallback;
  const cleaned = raw.replace(/[^\x20-\x7E]/g, '').trim();
  if (!cleaned) return fallback;
  const words = cleaned.split(/\s+/).filter(Boolean).slice(0, maxWords);
  return words.length > 0 ? words.join(' ').toUpperCase() : fallback;
}

/**
 * Dynamically shrinks font size with ctx.measureText() so text NEVER overflows or clips.
 */
function drawAutoFitText(
  ctx: CanvasRenderingContext2D,
  text: string,
  x: number,
  y: number,
  maxWidth: number,
  baseFontSize: number,
  weight: string,
  color: string,
  align: CanvasTextAlign = 'center'
): void {
  if (!text.trim()) return;
  let size = baseFontSize;
  ctx.save();
  ctx.font = `${weight} ${size}px "Inter", sans-serif`;
  while (size > 14 && ctx.measureText(text).width > maxWidth) {
    size -= 2;
    ctx.font = `${weight} ${size}px "Inter", sans-serif`;
  }
  ctx.fillStyle = color;
  ctx.textAlign = align;
  ctx.textBaseline = 'middle';
  ctx.fillText(text, x, y);
  ctx.restore();
}

function drawKineticBadge(
  ctx: CanvasRenderingContext2D,
  text: string,
  x: number,
  y: number,
  fontSize: number,
  progress: number,
  color: string,
  align: CanvasTextAlign = 'center'
): void {
  const clean = toShortEnglishTag(text, 'FOCUS', 3);
  const p = easeOutExpo(progress / 0.16);
  ctx.save();
  ctx.globalAlpha *= p;
  ctx.font = `600 ${fontSize}px "Inter", sans-serif`;
  ctx.fillStyle = color;
  ctx.textBaseline = 'middle';

  const tracking = fontSize * (0.26 - 0.14 * p);
  const chars = Array.from(clean);
  const widths = chars.map((c) => ctx.measureText(c).width);
  const totalW = widths.reduce((a, b) => a + b, 0) + tracking * Math.max(0, chars.length - 1);

  let cx = align === 'left' ? x : x - totalW / 2;
  ctx.textAlign = 'center';
  for (let i = 0; i < chars.length; i++) {
    ctx.fillText(chars[i], cx + widths[i] / 2, y + (1 - p) * 10);
    cx += widths[i] + tracking;
  }
  ctx.restore();
}

/* -------------------------------------------------------------------------- */
/*  Animated Minimalist Canvas Vector Icons (Rounded 2.5-4px strokes)         */
/* -------------------------------------------------------------------------- */

function drawShieldIcon(
  ctx: CanvasRenderingContext2D,
  cx: number,
  cy: number,
  r: number,
  p: number,
  color: string
): void {
  ctx.save();
  ctx.globalAlpha *= clamp01(p * 1.4);
  ctx.strokeStyle = color;
  ctx.fillStyle = rgba(color, 0.12);
  ctx.lineWidth = Math.max(2.5, r * 0.08);
  ctx.lineCap = 'round';
  ctx.lineJoin = 'round';
  const s = 0.85 + 0.15 * easeOutBack(p);
  ctx.translate(cx, cy);
  ctx.scale(s, s);
  ctx.beginPath();
  ctx.moveTo(0, -r);
  ctx.lineTo(r * 0.82, -r * 0.58);
  ctx.quadraticCurveTo(r * 0.82, r * 0.45, 0, r);
  ctx.quadraticCurveTo(-r * 0.82, r * 0.45, -r * 0.82, -r * 0.58);
  ctx.closePath();
  ctx.fill();
  ctx.stroke();

  // Inner check
  if (p > 0.3) {
    const cp = easeOutExpo((p - 0.3) / 0.5);
    ctx.beginPath();
    ctx.moveTo(-r * 0.28, 0);
    ctx.lineTo(-r * 0.06, r * 0.24 * cp);
    if (cp > 0.4) {
      ctx.lineTo(r * 0.32 * cp, -r * 0.22 * cp);
    }
    ctx.stroke();
  }
  ctx.restore();
}

function drawPulseIcon(
  ctx: CanvasRenderingContext2D,
  cx: number,
  cy: number,
  r: number,
  p: number,
  color: string
): void {
  ctx.save();
  ctx.strokeStyle = color;
  ctx.lineWidth = Math.max(2.5, r * 0.09);
  ctx.lineCap = 'round';
  ctx.lineJoin = 'round';

  const w = r * 2;
  ctx.beginPath();
  ctx.rect(cx - r * 1.1, cy - r * 1.1, w * 1.1 * easeOutExpo(p), r * 2.2);
  ctx.clip();

  ctx.beginPath();
  ctx.moveTo(cx - r, cy);
  ctx.lineTo(cx - r * 0.45, cy);
  ctx.lineTo(cx - r * 0.2, cy - r * 0.65);
  ctx.lineTo(cx + r * 0.1, cy + r * 0.72);
  ctx.lineTo(cx + r * 0.38, cy - r * 0.35);
  ctx.lineTo(cx + r * 0.58, cy);
  ctx.lineTo(cx + r, cy);
  ctx.stroke();
  ctx.restore();
}

function drawAlertTriangleIcon(
  ctx: CanvasRenderingContext2D,
  cx: number,
  cy: number,
  r: number,
  p: number,
  color: string
): void {
  ctx.save();
  ctx.globalAlpha *= clamp01(p * 1.4);
  ctx.strokeStyle = color;
  ctx.fillStyle = rgba(color, 0.12);
  ctx.lineWidth = Math.max(2.5, r * 0.085);
  ctx.lineCap = 'round';
  ctx.lineJoin = 'round';
  const s = 0.85 + 0.15 * easeOutBack(p);
  ctx.translate(cx, cy);
  ctx.scale(s, s);

  ctx.beginPath();
  ctx.moveTo(0, -r * 0.9);
  ctx.lineTo(r * 0.95, r * 0.8);
  ctx.lineTo(-r * 0.95, r * 0.8);
  ctx.closePath();
  ctx.fill();
  ctx.stroke();

  // Exclamation mark
  ctx.beginPath();
  ctx.moveTo(0, -r * 0.32);
  ctx.lineTo(0, r * 0.22);
  ctx.stroke();
  ctx.fillStyle = color;
  ctx.beginPath();
  ctx.arc(0, r * 0.48, Math.max(2, r * 0.07), 0, Math.PI * 2);
  ctx.fill();
  ctx.restore();
}

function drawTargetIcon(
  ctx: CanvasRenderingContext2D,
  cx: number,
  cy: number,
  r: number,
  p: number,
  blue: string,
  green: string
): void {
  ctx.save();
  ctx.globalAlpha *= clamp01(p * 1.4);
  ctx.lineWidth = Math.max(2, r * 0.07);
  [
    { rad: r, color: rgba(blue, 0.5) },
    { rad: r * 0.62, color: blue },
    { rad: r * 0.26, color: green },
  ].forEach((ring, idx) => {
    const rp = easeOutBack((p - idx * 0.12) / 0.6);
    ctx.strokeStyle = ring.color;
    ctx.beginPath();
    ctx.arc(cx, cy, Math.max(2, ring.rad * rp), 0, Math.PI * 2);
    ctx.stroke();
  });
  ctx.fillStyle = green;
  ctx.beginPath();
  ctx.arc(cx, cy, Math.max(3, r * 0.1 * p), 0, Math.PI * 2);
  ctx.fill();
  ctx.restore();
}

/* -------------------------------------------------------------------------- */
/*  Dark Slate Studio Environment (Layer 1 + Layer 2)                         */
/* -------------------------------------------------------------------------- */

function drawStudioEnvironment(
  ctx: CanvasRenderingContext2D,
  W: number,
  H: number,
  t: number,
  progress: number,
  audioEnergy: number
): void {
  const cx = W * (0.5 + 0.04 * Math.sin(t * 0.4));
  const cy = H * (0.4 + 0.03 * Math.cos(t * 0.35));
  const bg = ctx.createRadialGradient(cx, cy, 0, cx, cy, Math.max(W, H) * 0.85);
  bg.addColorStop(0, STUDIO_PALETTE.bgMid);
  bg.addColorStop(1, STUDIO_PALETTE.bgDeep);
  ctx.fillStyle = bg;
  ctx.fillRect(0, 0, W, H);

  // Subtle drifting architectural gray hairline grid
  ctx.save();
  ctx.strokeStyle = 'rgba(255, 255, 255, 0.032)';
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

  // Audio-reactive blue/green ambient spotlight
  ctx.save();
  const entryGlow = easeOutExpo(progress / 0.18);
  const glowAlpha = (0.11 + 0.07 * clamp01(audioEnergy)) * (0.4 + 0.6 * entryGlow);
  const orbX = W * 0.5 + Math.sin(t * 0.55) * (W * 0.08);
  const orbY = H * 0.4 + Math.cos(t * 0.45) * (H * 0.035);
  const orbGrad = ctx.createRadialGradient(orbX, orbY, 0, orbX, orbY, W * 0.56);
  orbGrad.addColorStop(0, rgba(STUDIO_PALETTE.blue, glowAlpha));
  orbGrad.addColorStop(0.55, rgba(STUDIO_PALETTE.green, glowAlpha * 0.45));
  orbGrad.addColorStop(1, rgba(STUDIO_PALETTE.bgDeep, 0));
  ctx.fillStyle = orbGrad;
  ctx.fillRect(0, 0, W, H);
  ctx.restore();

  // Subtle ambient micro-particles moving along sinusoidal arcs
  ctx.save();
  for (let i = 0; i < 14; i++) {
    const s1 = Math.sin(i * 12.9898) * 43758.5453;
    const s2 = Math.sin(i * 78.233) * 19341.123;
    const fx = s1 - Math.floor(s1);
    const fy = s2 - Math.floor(s2);

    const speed = 0.02 + (i % 3) * 0.009;
    const yBase = (fy - t * speed + 10) % 1;
    const px = ((fx + Math.sin(t * 0.7 + i * 1.3) * 0.028 + 1) % 1) * W;
    const py = ((yBase + Math.cos(t * 0.5 + i * 1.1) * 0.012 + 1) % 1) * H;
    const edgeFade = Math.sin(yBase * Math.PI);
    const alpha = (0.08 + 0.08 * Math.sin(t * 1.1 + i)) * edgeFade;
    const color = i % 2 === 0 ? STUDIO_PALETTE.blueLight : STUDIO_PALETTE.green;

    ctx.fillStyle = rgba(color, alpha);
    ctx.beginPath();
    ctx.arc(px, py, Math.max(1.2, W * 0.0024), 0, Math.PI * 2);
    ctx.fill();
  }
  ctx.restore();
}

/* -------------------------------------------------------------------------- */
/*  Icon/Visual-First Motion Graphic Templates (1-3 Word English Tags Only)   */
/* -------------------------------------------------------------------------- */

function renderGeometricEmblem(
  ctx: CanvasRenderingContext2D,
  W: number,
  H: number,
  scene: SceneItem,
  progress: number,
  t: number,
  scaleUnit: number,
  audioEnergy: number
): void {
  const cy = H * 0.39;
  const label = toShortEnglishTag(
    scene.mgData?.highlightValue || scene.mgData?.headline,
    'FOCUS',
    2
  );
  const badge = toShortEnglishTag(scene.mgData?.badge, 'KEY POINT', 2);

  const expand = easeOutExpo(progress / 0.35);
  const pulse = 1 + 0.07 * clamp01(audioEnergy);
  const radii = [150, 215, 280].map((r) => r * scaleUnit * expand * pulse);

  ctx.save();
  radii.forEach((r, idx) => {
    ctx.save();
    ctx.translate(W / 2, cy);
    ctx.rotate(t * (idx % 2 === 0 ? 0.22 : -0.16));
    ctx.strokeStyle = rgba(
      idx === 1 ? STUDIO_PALETTE.green : STUDIO_PALETTE.blueLight,
      0.34 - idx * 0.08
    );
    ctx.lineWidth = Math.max(1.5, 2.2 * scaleUnit);
    ctx.setLineDash(idx === 1 ? [14 * scaleUnit, 14 * scaleUnit] : []);
    ctx.beginPath();
    ctx.arc(0, 0, Math.max(10, r), 0, Math.PI * 2);
    ctx.stroke();
    ctx.restore();
  });
  ctx.restore();

  drawKineticBadge(
    ctx,
    badge,
    W / 2,
    cy - 86 * scaleUnit,
    Math.round(22 * scaleUnit),
    progress,
    STUDIO_PALETTE.blueLight
  );

  const p = easeOutBack((progress - 0.1) / 0.3);
  ctx.save();
  ctx.globalAlpha *= clamp01(p * 1.3);
  drawAutoFitText(
    ctx,
    label,
    W / 2,
    cy + 6 * scaleUnit,
    W * 0.7,
    Math.round(74 * scaleUnit),
    '800',
    STUDIO_PALETTE.white
  );
  ctx.restore();

  const barW = 140 * scaleUnit * easeOutExpo((progress - 0.2) / 0.3);
  ctx.fillStyle = STUDIO_PALETTE.green;
  ctx.fillRect(W / 2 - barW / 2, cy + 68 * scaleUnit, barW, 3 * scaleUnit);
}

function renderGaugeArc(
  ctx: CanvasRenderingContext2D,
  W: number,
  H: number,
  scene: SceneItem,
  progress: number,
  scaleUnit: number
): void {
  const cy = H * 0.38;
  const val = toShortEnglishTag(scene.mgData?.highlightValue, '85%', 2);
  const label = toShortEnglishTag(scene.mgData?.headline || scene.mgData?.badge, 'GROWTH', 3);

  const ringR = Math.round(180 * scaleUnit);
  ctx.save();
  ctx.strokeStyle = 'rgba(255, 255, 255, 0.08)';
  ctx.lineWidth = Math.max(6, 12 * scaleUnit);
  ctx.beginPath();
  ctx.arc(W / 2, cy, ringR, 0, Math.PI * 2);
  ctx.stroke();

  const sweepP = easeOutExpo((progress - 0.06) / 0.44);
  const grad = ctx.createLinearGradient(W / 2 - ringR, 0, W / 2 + ringR, 0);
  grad.addColorStop(0, STUDIO_PALETTE.blue);
  grad.addColorStop(1, STUDIO_PALETTE.green);
  ctx.strokeStyle = grad;
  ctx.lineCap = 'round';
  ctx.beginPath();
  ctx.arc(W / 2, cy, ringR, -Math.PI / 2, -Math.PI / 2 + Math.PI * 2 * (0.84 * sweepP));
  ctx.stroke();
  ctx.restore();

  const vp = easeOutBack((progress - 0.12) / 0.28);
  ctx.save();
  ctx.globalAlpha *= clamp01(vp * 1.4);
  drawAutoFitText(
    ctx,
    val,
    W / 2,
    cy,
    ringR * 1.55,
    Math.round(78 * scaleUnit),
    '800',
    STUDIO_PALETTE.white
  );
  ctx.restore();

  drawKineticBadge(
    ctx,
    label,
    W / 2,
    cy + ringR + 54 * scaleUnit,
    Math.round(28 * scaleUnit),
    Math.max(0, progress - 0.16),
    STUDIO_PALETTE.greenLight
  );
}

function renderVectorIconCard(
  ctx: CanvasRenderingContext2D,
  W: number,
  H: number,
  scene: SceneItem,
  progress: number,
  scaleUnit: number,
  iconType: 'shield' | 'pulse' | 'alert' | 'target'
): void {
  const cy = H * 0.4;
  const cardW = Math.min(W * 0.72, 640 * scaleUnit);
  const cardH = Math.round(380 * scaleUnit);
  const cardX = (W - cardW) / 2;
  const cardY = cy - cardH / 2;

  const cardP = easeOutExpo(progress / 0.26);
  ctx.save();
  ctx.globalAlpha *= cardP;
  ctx.fillStyle = STUDIO_PALETTE.glassBg;
  ctx.strokeStyle =
    iconType === 'alert'
      ? rgba(STUDIO_PALETTE.blueLight, 0.45)
      : STUDIO_PALETTE.glassBorder;
  ctx.lineWidth = 1.5;
  ctx.beginPath();
  ctx.roundRect(cardX, cardY, cardW, cardH, 24 * scaleUnit);
  ctx.fill();
  ctx.stroke();

  const iconP = (progress - 0.08) / 0.38;
  const iconR = Math.round(76 * scaleUnit);
  const iconCY = cardY + cardH * 0.4;

  if (iconType === 'shield') {
    drawShieldIcon(ctx, W / 2, iconCY, iconR, iconP, STUDIO_PALETTE.green);
  } else if (iconType === 'pulse') {
    drawPulseIcon(ctx, W / 2, iconCY, iconR, iconP, STUDIO_PALETTE.blueLight);
  } else if (iconType === 'alert') {
    drawAlertTriangleIcon(ctx, W / 2, iconCY, iconR, iconP, STUDIO_PALETTE.blueLight);
  } else {
    drawTargetIcon(ctx, W / 2, iconCY, iconR, iconP, STUDIO_PALETTE.blue, STUDIO_PALETTE.green);
  }

  const tag = toShortEnglishTag(
    scene.mgData?.badge || scene.mgData?.headline,
    iconType === 'alert' ? 'HIGH RISK' : 'KEY INSIGHT',
    3
  );
  drawAutoFitText(
    ctx,
    tag,
    W / 2,
    cardY + cardH * 0.78,
    cardW - 64 * scaleUnit,
    Math.round(38 * scaleUnit),
    '700',
    STUDIO_PALETTE.white
  );
  ctx.restore();
}

function renderBarChart(
  ctx: CanvasRenderingContext2D,
  W: number,
  H: number,
  scene: SceneItem,
  progress: number,
  scaleUnit: number
): void {
  const title = toShortEnglishTag(scene.mgData?.headline || scene.mgData?.badge, 'METRICS', 2);
  const rawItems = scene.mgData?.items?.slice(0, 4) || ['PHASE A', 'PHASE B', 'PHASE C'];
  const items = rawItems.map((it, i) => toShortEnglishTag(it, `ITEM 0${i + 1}`, 2));
  const vals = items.map((_, i) => {
    const v = scene.mgData?.chartValues?.[i];
    return typeof v === 'number' && Number.isFinite(v) ? Math.max(8, Math.min(100, v)) : [86, 60, 38, 22][i] ?? 40;
  });

  const chartW = W * 0.76;
  const startX = (W - chartW) / 2;
  const rowH = Math.round(96 * scaleUnit);
  const topY = H * 0.4 - (items.length * rowH) / 2;

  drawKineticBadge(ctx, title, startX, topY - 24 * scaleUnit, Math.round(22 * scaleUnit), progress, STUDIO_PALETTE.blueLight, 'left');

  const barH = Math.round(20 * scaleUnit);
  const labelFont = Math.round(26 * scaleUnit);

  items.forEach((label, idx) => {
    const p = easeOutExpo((progress - (0.1 + idx * 0.09)) / 0.34);
    const y = topY + 32 * scaleUnit + idx * rowH;

    ctx.save();
    ctx.globalAlpha *= clamp01(p * 1.3);
    drawAutoFitText(ctx, label, startX, y, chartW * 0.68, labelFont, '600', STUDIO_PALETTE.white, 'left');
    drawAutoFitText(
      ctx,
      `${Math.round(vals[idx] * p)}%`,
      startX + chartW,
      y,
      chartW * 0.25,
      labelFont,
      '700',
      STUDIO_PALETTE.greenLight,
      'right'
    );

    const trackY = y + labelFont * 0.9;
    ctx.fillStyle = 'rgba(255, 255, 255, 0.08)';
    ctx.beginPath();
    ctx.roundRect(startX, trackY, chartW, barH, barH / 2);
    ctx.fill();

    const fillW = Math.max(barH, chartW * (vals[idx] / 100) * p);
    const grad = ctx.createLinearGradient(startX, 0, startX + fillW, 0);
    grad.addColorStop(0, STUDIO_PALETTE.blue);
    grad.addColorStop(1, STUDIO_PALETTE.green);
    ctx.fillStyle = grad;
    ctx.beginPath();
    ctx.roundRect(startX, trackY, fillW, barH, barH / 2);
    ctx.fill();
    ctx.restore();
  });
}

function renderLineGraph(
  ctx: CanvasRenderingContext2D,
  W: number,
  H: number,
  scene: SceneItem,
  progress: number,
  t: number,
  scaleUnit: number
): void {
  const title = toShortEnglishTag(scene.mgData?.headline || scene.mgData?.badge, 'GROWTH', 2);
  const rawVals =
    scene.mgData?.chartValues && scene.mgData.chartValues.length >= 3
      ? scene.mgData.chartValues.slice(0, 6)
      : [20, 34, 28, 58, 76, 94];
  const vals = rawVals.map((v) => Math.max(5, Math.min(100, v)));

  const graphW = W * 0.78;
  const graphH = H * 0.24;
  const leftX = (W - graphW) / 2;
  const topY = H * 0.41 - graphH / 2 + 14 * scaleUnit;

  drawKineticBadge(ctx, title, leftX, topY - 34 * scaleUnit, Math.round(22 * scaleUnit), progress, STUDIO_PALETTE.blueLight, 'left');

  ctx.save();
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
  ctx.save();
  ctx.beginPath();
  ctx.rect(leftX - 10, topY - 24 * scaleUnit, (graphW + 20) * drawP, graphH + 40 * scaleUnit);
  ctx.clip();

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
  fillGrad.addColorStop(0, rgba(STUDIO_PALETTE.green, 0.3));
  fillGrad.addColorStop(1, rgba(STUDIO_PALETTE.blue, 0));
  ctx.fillStyle = fillGrad;
  ctx.fill();

  ctx.beginPath();
  ctx.moveTo(points[0].x, points[0].y);
  for (let i = 0; i < points.length - 1; i++) {
    const midX = (points[i].x + points[i + 1].x) / 2;
    ctx.bezierCurveTo(midX, points[i].y, midX, points[i + 1].y, points[i + 1].x, points[i + 1].y);
  }
  ctx.strokeStyle = STUDIO_PALETTE.greenLight;
  ctx.lineWidth = Math.max(3, 4 * scaleUnit);
  ctx.stroke();
  ctx.restore();

  if (drawP > 0.72) {
    const last = points[points.length - 1];
    const pulse = 1 + 0.25 * Math.sin(t * 5);
    ctx.save();
    ctx.fillStyle = rgba(STUDIO_PALETTE.green, 0.28);
    ctx.beginPath();
    ctx.arc(last.x, last.y, 15 * scaleUnit * pulse, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = STUDIO_PALETTE.white;
    ctx.beginPath();
    ctx.arc(last.x, last.y, 6 * scaleUnit, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();
  }
}

function renderDonutBreakdown(
  ctx: CanvasRenderingContext2D,
  W: number,
  H: number,
  scene: SceneItem,
  progress: number,
  scaleUnit: number
): void {
  const cy = H * 0.35;
  const rawItems = scene.mgData?.items?.slice(0, 3) || ['CORE', 'GROWTH', 'RESERVE'];
  const items = rawItems.map((it, i) => toShortEnglishTag(it, `PART ${i + 1}`, 2));
  const rawVals =
    scene.mgData?.chartValues && scene.mgData.chartValues.length >= items.length
      ? scene.mgData.chartValues.slice(0, items.length)
      : [55, 30, 15];
  const total = Math.max(1, rawVals.reduce((a, b) => a + Math.max(1, b), 0));

  const ringR = Math.round(135 * scaleUnit);
  const strokeW = Math.round(20 * scaleUnit);
  const sweepP = easeOutExpo((progress - 0.06) / 0.44);
  const colors = [STUDIO_PALETTE.blue, STUDIO_PALETTE.green, STUDIO_PALETTE.gray];

  let angle = -Math.PI / 2;
  items.forEach((_, idx) => {
    const frac = Math.max(1, rawVals[idx]) / total;
    const span = Math.PI * 2 * frac * sweepP;
    if (span > 0.01) {
      ctx.save();
      ctx.strokeStyle = colors[idx % colors.length];
      ctx.lineWidth = strokeW;
      ctx.beginPath();
      ctx.arc(W / 2, cy, ringR, angle, angle + span - 0.04);
      ctx.stroke();
      ctx.restore();
    }
    angle += Math.PI * 2 * frac * sweepP;
  });

  const centerVal = toShortEnglishTag(scene.mgData?.highlightValue, '100%', 2);
  drawAutoFitText(ctx, centerVal, W / 2, cy, ringR * 1.4, Math.round(44 * scaleUnit), '800', STUDIO_PALETTE.white);

  const legendW = W * 0.72;
  const startX = (W - legendW) / 2;
  const legendY = cy + ringR + 54 * scaleUnit;
  const font = Math.round(26 * scaleUnit);

  items.forEach((label, idx) => {
    const lp = easeOutExpo((progress - (0.2 + idx * 0.07)) / 0.24);
    const y = legendY + idx * (font * 1.75);
    const pct = Math.round((Math.max(1, rawVals[idx]) / total) * 100);
    ctx.save();
    ctx.globalAlpha *= lp;
    ctx.fillStyle = colors[idx % colors.length];
    ctx.beginPath();
    ctx.arc(startX + 10 * scaleUnit, y, 6 * scaleUnit, 0, Math.PI * 2);
    ctx.fill();
    drawAutoFitText(ctx, label, startX + 28 * scaleUnit, y, legendW * 0.65, font, '600', STUDIO_PALETTE.white, 'left');
    drawAutoFitText(ctx, `${pct}%`, startX + legendW, y, legendW * 0.25, font, '700', STUDIO_PALETTE.blueLight, 'right');
    ctx.restore();
  });
}

function renderStepsOrChecklist(
  ctx: CanvasRenderingContext2D,
  W: number,
  H: number,
  scene: SceneItem,
  progress: number,
  scaleUnit: number,
  isChecklist: boolean
): void {
  const title = toShortEnglishTag(scene.mgData?.headline || scene.mgData?.badge, 'STRATEGY', 2);
  const rawItems = scene.mgData?.items?.slice(0, 3) || ['PLAN', 'BUILD', 'SCALE'];
  const items = rawItems.map((it, i) => toShortEnglishTag(it, `STEP 0${i + 1}`, 3));

  const listW = W * 0.78;
  const startX = (W - listW) / 2;
  const rowH = Math.round(98 * scaleUnit);
  const topY = H * 0.41 - (items.length * rowH) / 2;

  drawKineticBadge(ctx, title, startX, topY - 26 * scaleUnit, Math.round(22 * scaleUnit), progress, STUDIO_PALETTE.blueLight, 'left');

  items.forEach((label, idx) => {
    const delay = 0.1 + idx * 0.1;
    const p = easeOutExpo((progress - delay) / 0.26);
    const y = topY + 28 * scaleUnit + idx * (rowH + 10 * scaleUnit);

    ctx.save();
    ctx.globalAlpha *= p;
    ctx.fillStyle = STUDIO_PALETTE.glassBg;
    ctx.strokeStyle = STUDIO_PALETTE.glassBorder;
    ctx.lineWidth = 1;
    ctx.beginPath();
    ctx.roundRect(startX, y, listW, rowH - 8 * scaleUnit, 14 * scaleUnit);
    ctx.fill();
    ctx.stroke();

    const cx = startX + 36 * scaleUnit;
    const cy = y + (rowH - 8 * scaleUnit) / 2;
    if (isChecklist) {
      const s = 10 * scaleUnit;
      ctx.strokeStyle = STUDIO_PALETTE.greenLight;
      ctx.lineWidth = Math.max(2.5, 3 * scaleUnit);
      ctx.lineCap = 'round';
      ctx.beginPath();
      ctx.moveTo(cx - s, cy);
      ctx.lineTo(cx - s * 0.3, cy + s * 0.7);
      ctx.lineTo(cx + s * 1.1, cy - s * 0.8);
      ctx.stroke();
    } else {
      drawAutoFitText(ctx, `0${idx + 1}`, cx, cy, 48 * scaleUnit, Math.round(26 * scaleUnit), '700', STUDIO_PALETTE.blueLight);
    }

    drawAutoFitText(
      ctx,
      label,
      startX + 74 * scaleUnit + (1 - p) * 20 * scaleUnit,
      cy,
      listW - 96 * scaleUnit,
      Math.round(32 * scaleUnit),
      '700',
      STUDIO_PALETTE.white,
      'left'
    );
    ctx.restore();
  });
}

function renderSplitComparison(
  ctx: CanvasRenderingContext2D,
  W: number,
  H: number,
  scene: SceneItem,
  progress: number,
  scaleUnit: number,
  isMythFact: boolean
): void {
  const cy = H * 0.41;
  const leftTag = toShortEnglishTag(
    scene.mgData?.leftLabel || scene.mgData?.items?.[0],
    isMythFact ? 'MYTH' : 'OLD WAY',
    2
  );
  const rightTag = toShortEnglishTag(
    scene.mgData?.rightLabel || scene.mgData?.items?.[1],
    isMythFact ? 'FACT' : 'NEW WAY',
    2
  );

  const cardW = W * 0.76;
  const cardH = Math.round(145 * scaleUnit);
  const x = (W - cardW) / 2;
  const y1 = cy - cardH - 14 * scaleUnit;
  const y2 = cy + 14 * scaleUnit;

  // Top card (Gray Cross)
  const p1 = easeOutExpo((progress - 0.06) / 0.26);
  ctx.save();
  ctx.globalAlpha *= p1 * 0.82;
  ctx.fillStyle = STUDIO_PALETTE.glassBg;
  ctx.strokeStyle = STUDIO_PALETTE.glassBorder;
  ctx.lineWidth = 1;
  ctx.beginPath();
  ctx.roundRect(x, y1, cardW, cardH, 16 * scaleUnit);
  ctx.fill();
  ctx.stroke();

  const icX = x + 48 * scaleUnit;
  const icY1 = y1 + cardH / 2;
  const s = 13 * scaleUnit;
  ctx.strokeStyle = STUDIO_PALETTE.gray;
  ctx.lineWidth = Math.max(2.5, 3 * scaleUnit);
  ctx.lineCap = 'round';
  ctx.beginPath();
  ctx.moveTo(icX - s, icY1 - s);
  ctx.lineTo(icX + s, icY1 + s);
  ctx.moveTo(icX + s, icY1 - s);
  ctx.lineTo(icX - s, icY1 + s);
  ctx.stroke();

  drawAutoFitText(ctx, leftTag, x + 92 * scaleUnit, icY1, cardW - 120 * scaleUnit, Math.round(36 * scaleUnit), '700', STUDIO_PALETTE.gray, 'left');
  ctx.restore();

  // Bottom card (Green Check)
  const p2 = easeOutBack((progress - 0.2) / 0.28);
  ctx.save();
  ctx.globalAlpha *= clamp01(p2 * 1.3);
  ctx.fillStyle = rgba(STUDIO_PALETTE.green, 0.09);
  ctx.strokeStyle = rgba(STUDIO_PALETTE.green, 0.55);
  ctx.lineWidth = 1.5;
  ctx.beginPath();
  ctx.roundRect(x, y2, cardW, cardH, 16 * scaleUnit);
  ctx.fill();
  ctx.stroke();

  const icY2 = y2 + cardH / 2;
  ctx.strokeStyle = STUDIO_PALETTE.greenLight;
  ctx.lineWidth = Math.max(2.5, 3.2 * scaleUnit);
  ctx.lineCap = 'round';
  ctx.beginPath();
  ctx.moveTo(icX - s, icY2);
  ctx.lineTo(icX - s * 0.25, icY2 + s * 0.75);
  ctx.lineTo(icX + s * 1.1, icY2 - s * 0.75);
  ctx.stroke();

  drawAutoFitText(ctx, rightTag, x + 92 * scaleUnit, icY2, cardW - 120 * scaleUnit, Math.round(38 * scaleUnit), '700', STUDIO_PALETTE.white, 'left');
  ctx.restore();
}

function renderDualMetric(
  ctx: CanvasRenderingContext2D,
  W: number,
  H: number,
  scene: SceneItem,
  progress: number,
  scaleUnit: number
): void {
  const cy = H * 0.41;
  const v1 = toShortEnglishTag(scene.mgData?.items?.[0] || scene.mgData?.highlightValue, '70%', 2);
  const v2 = toShortEnglishTag(scene.mgData?.items?.[1], '2.4X', 2);
  const l1 = toShortEnglishTag(scene.mgData?.leftLabel, 'BEFORE', 2);
  const l2 = toShortEnglishTag(scene.mgData?.rightLabel, 'AFTER', 2);

  const totalW = W * 0.82;
  const cardW = (totalW - 28 * scaleUnit) / 2;
  const cardH = Math.round(220 * scaleUnit);
  const x1 = (W - totalW) / 2;
  const x2 = x1 + cardW + 28 * scaleUnit;
  const y = cy - cardH / 2;

  [
    { x: x1, val: v1, lbl: l1, delay: 0.08, accent: STUDIO_PALETTE.blueLight },
    { x: x2, val: v2, lbl: l2, delay: 0.18, accent: STUDIO_PALETTE.greenLight },
  ].forEach((c) => {
    const p = easeOutBack((progress - c.delay) / 0.28);
    ctx.save();
    ctx.globalAlpha *= clamp01(p * 1.3);
    ctx.fillStyle = STUDIO_PALETTE.glassBg;
    ctx.strokeStyle = rgba(c.accent, 0.42);
    ctx.lineWidth = 1.5;
    ctx.beginPath();
    ctx.roundRect(c.x, y, cardW, cardH, 16 * scaleUnit);
    ctx.fill();
    ctx.stroke();

    drawAutoFitText(ctx, c.val, c.x + cardW / 2, y + cardH * 0.42, cardW - 36 * scaleUnit, Math.round(60 * scaleUnit), '800', c.accent);
    drawAutoFitText(ctx, c.lbl, c.x + cardW / 2, y + cardH * 0.74, cardW - 36 * scaleUnit, Math.round(22 * scaleUnit), '600', STUDIO_PALETTE.gray);
    ctx.restore();
  });
}

function renderFunnelOrPyramid(
  ctx: CanvasRenderingContext2D,
  W: number,
  H: number,
  scene: SceneItem,
  progress: number,
  scaleUnit: number,
  isPyramid: boolean
): void {
  const title = toShortEnglishTag(scene.mgData?.headline || scene.mgData?.badge, 'FRAMEWORK', 2);
  const rawItems = scene.mgData?.items?.slice(0, 3) || (isPyramid ? ['PEAK', 'CORE', 'BASE'] : ['REACH', 'LEADS', 'SALES']);
  const items = rawItems.map((it, i) => toShortEnglishTag(it, `TIER 0${i + 1}`, 2));

  const maxW = W * 0.72;
  const tierH = Math.round(86 * scaleUnit);
  const gap = Math.round(14 * scaleUnit);
  const startY = H * 0.41 - (items.length * tierH + (items.length - 1) * gap) / 2;

  drawKineticBadge(ctx, title, W / 2, startY - 34 * scaleUnit, Math.round(22 * scaleUnit), progress, STUDIO_PALETTE.blueLight);

  items.forEach((label, idx) => {
    const p = easeOutExpo((progress - (0.08 + idx * 0.1)) / 0.28);
    const y = startY + idx * (tierH + gap) + (1 - p) * 18 * scaleUnit;
    const topFrac = isPyramid ? 0.4 + idx * 0.2 : 1 - idx * 0.18;
    const botFrac = isPyramid ? 0.56 + idx * 0.2 : 0.84 - idx * 0.18;
    const topW = maxW * topFrac;
    const botW = maxW * botFrac;
    const isHighlight = isPyramid ? idx === 0 : idx === items.length - 1;

    ctx.save();
    ctx.globalAlpha *= p;
    ctx.fillStyle = isHighlight ? rgba(STUDIO_PALETTE.green, 0.14) : STUDIO_PALETTE.glassBg;
    ctx.strokeStyle = isHighlight ? rgba(STUDIO_PALETTE.green, 0.6) : STUDIO_PALETTE.glassBorder;
    ctx.lineWidth = 1.5;
    ctx.beginPath();
    ctx.moveTo(W / 2 - topW / 2, y);
    ctx.lineTo(W / 2 + topW / 2, y);
    ctx.lineTo(W / 2 + botW / 2, y + tierH);
    ctx.lineTo(W / 2 - botW / 2, y + tierH);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();

    drawAutoFitText(
      ctx,
      label,
      W / 2,
      y + tierH / 2,
      Math.min(topW, botW) - 24 * scaleUnit,
      Math.round(28 * scaleUnit),
      '700',
      isHighlight ? STUDIO_PALETTE.greenLight : STUDIO_PALETTE.white
    );
    ctx.restore();
  });
}

function renderLocationPinCard(
  ctx: CanvasRenderingContext2D,
  W: number,
  H: number,
  scene: SceneItem,
  progress: number,
  t: number,
  scaleUnit: number
): void {
  const cy = H * 0.37;
  const title = toShortEnglishTag(scene.mgData?.headline || scene.mgData?.badge, 'PRIME ZONE', 2);
  const specs = (scene.mgData?.items?.slice(0, 3) || ['AREA', 'ROI', 'PRIME']).map((s, i) =>
    toShortEnglishTag(s, `SPEC ${i + 1}`, 2)
  );

  const radar = (t * 0.7) % 1;
  ctx.save();
  ctx.strokeStyle = rgba(STUDIO_PALETTE.blueLight, 0.4 * (1 - radar));
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.arc(W / 2, cy, (26 + radar * 68) * scaleUnit, 0, Math.PI * 2);
  ctx.stroke();

  const pp = easeOutBack((progress - 0.05) / 0.25);
  ctx.translate(W / 2, cy);
  ctx.scale(pp, pp);
  ctx.fillStyle = rgba(STUDIO_PALETTE.green, 0.2);
  ctx.strokeStyle = STUDIO_PALETTE.greenLight;
  ctx.lineWidth = 2.5;
  ctx.beginPath();
  ctx.arc(0, -10 * scaleUnit, 22 * scaleUnit, Math.PI, 0);
  ctx.lineTo(0, 26 * scaleUnit);
  ctx.closePath();
  ctx.fill();
  ctx.stroke();
  ctx.fillStyle = STUDIO_PALETTE.white;
  ctx.beginPath();
  ctx.arc(0, -10 * scaleUnit, 7 * scaleUnit, 0, Math.PI * 2);
  ctx.fill();
  ctx.restore();

  drawAutoFitText(ctx, title, W / 2, cy + 78 * scaleUnit, W * 0.76, Math.round(48 * scaleUnit), '800', STUDIO_PALETTE.white);

  const pillW = Math.round(145 * scaleUnit);
  const gap = Math.round(16 * scaleUnit);
  const startX = W / 2 - (specs.length * pillW + (specs.length - 1) * gap) / 2;
  const pillY = cy + 138 * scaleUnit;

  specs.forEach((sp, i) => {
    const p = easeOutExpo((progress - (0.2 + i * 0.07)) / 0.25);
    const px = startX + i * (pillW + gap);
    ctx.save();
    ctx.globalAlpha *= p;
    ctx.fillStyle = STUDIO_PALETTE.glassBg;
    ctx.strokeStyle = rgba(STUDIO_PALETTE.blueLight, 0.45);
    ctx.lineWidth = 1;
    ctx.beginPath();
    ctx.roundRect(px, pillY, pillW, 44 * scaleUnit, 22 * scaleUnit);
    ctx.fill();
    ctx.stroke();
    drawAutoFitText(ctx, sp, px + pillW / 2, pillY + 22 * scaleUnit, pillW - 18 * scaleUnit, Math.round(22 * scaleUnit), '600', STUDIO_PALETTE.white);
    ctx.restore();
  });
}

function renderSwotMatrix(
  ctx: CanvasRenderingContext2D,
  W: number,
  H: number,
  scene: SceneItem,
  progress: number,
  scaleUnit: number
): void {
  const cy = H * 0.41;
  const raw = scene.mgData?.items?.slice(0, 4) || ['STRENGTH', 'RISK', 'GROWTH', 'SCALE'];
  const items = raw.map((it, i) => toShortEnglishTag(it, `Q${i + 1}`, 2));
  const tags = ['S', 'W', 'O', 'T'];

  const gridW = W * 0.78;
  const gridH = Math.round(320 * scaleUnit);
  const leftX = (W - gridW) / 2;
  const topY = cy - gridH / 2;
  const cw = gridW / 2;
  const ch = gridH / 2;

  const cp = easeOutExpo((progress - 0.05) / 0.26);
  ctx.save();
  ctx.strokeStyle = rgba(STUDIO_PALETTE.blueLight, 0.45);
  ctx.lineWidth = 1.5;
  ctx.beginPath();
  ctx.moveTo(W / 2 - (gridW / 2) * cp, topY + ch);
  ctx.lineTo(W / 2 + (gridW / 2) * cp, topY + ch);
  ctx.moveTo(W / 2, topY + ch - (gridH / 2) * cp);
  ctx.lineTo(W / 2, topY + ch + (gridH / 2) * cp);
  ctx.stroke();
  ctx.restore();

  items.forEach((label, idx) => {
    const col = idx % 2;
    const row = Math.floor(idx / 2);
    const x = leftX + col * cw;
    const y = topY + row * ch;
    const p = easeOutExpo((progress - (0.1 + idx * 0.07)) / 0.24);
    ctx.save();
    ctx.globalAlpha *= p;
    ctx.fillStyle = STUDIO_PALETTE.glassBg;
    ctx.fillRect(x + 8 * scaleUnit, y + 8 * scaleUnit, cw - 16 * scaleUnit, ch - 16 * scaleUnit);
    drawAutoFitText(ctx, tags[idx], x + cw / 2, y + ch * 0.34, cw - 20 * scaleUnit, Math.round(24 * scaleUnit), '700', STUDIO_PALETTE.blueLight);
    drawAutoFitText(ctx, label, x + cw / 2, y + ch * 0.68, cw - 28 * scaleUnit, Math.round(28 * scaleUnit), '700', STUDIO_PALETTE.white);
    ctx.restore();
  });
}

function renderChapterStamp(
  ctx: CanvasRenderingContext2D,
  W: number,
  H: number,
  scene: SceneItem,
  progress: number,
  t: number,
  scaleUnit: number
): void {
  const cy = H * 0.41;
  const num = toShortEnglishTag(scene.mgData?.highlightValue, `0${(scene.sceneId % 9) + 1}`, 1);
  const title = toShortEnglishTag(scene.mgData?.headline || scene.mgData?.badge, 'CHAPTER', 3);

  ctx.save();
  ctx.globalAlpha *= 0.1 * easeOutExpo(progress / 0.3);
  drawAutoFitText(
    ctx,
    num,
    W / 2 + Math.sin(t * 0.5) * 12 * scaleUnit,
    cy - 10 * scaleUnit,
    W * 0.8,
    Math.round(260 * scaleUnit),
    '800',
    STUDIO_PALETTE.blueLight
  );
  ctx.restore();

  const ruleW = W * 0.28 * easeOutExpo((progress - 0.1) / 0.28);
  ctx.fillStyle = STUDIO_PALETTE.green;
  ctx.fillRect(W / 2 - ruleW / 2, cy - 36 * scaleUnit, ruleW, 2.5);

  ctx.save();
  ctx.globalAlpha *= easeOutExpo((progress - 0.14) / 0.26);
  drawAutoFitText(ctx, title, W / 2, cy + 26 * scaleUnit, W * 0.78, Math.round(58 * scaleUnit), '800', STUDIO_PALETTE.white);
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
  _stylePreset?: StylePresetId,
  audioEnergy = 0.2,
  _contentNiche?: ContentNicheId,
  studioMode?: StudioMode
): void {
  const scaleUnit = Math.min(canvasW, canvasH) / 1080;
  const pacedProgress =
    studioMode === 'leadership_impact'
      ? clamp01(easeInOutCubic(Math.min(1, progress * 1.05)) * 0.3 + progress * 0.7)
      : progress;

  ctx.save();
  ctx.globalAlpha = alpha;
  drawStudioEnvironment(ctx, canvasW, canvasH, t, pacedProgress, audioEnergy);

  const floatY = Math.sin(t * 1.05) * 3.5 * scaleUnit;
  const creepScale = 1 + 0.03 * easeInOutCubic(pacedProgress);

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

  const template: MgTemplate = scene.mgTemplate || 'kinetic_title';
  switch (template) {
    case 'kinetic_title':
    case 'spotlight_word':
    case 'headline_highlight':
      renderGeometricEmblem(ctx, canvasW, canvasH, scene, pacedProgress, t, scaleUnit, audioEnergy);
      break;
    case 'stat_counter':
    case 'impact_counter':
      renderGaugeArc(ctx, canvasW, canvasH, scene, pacedProgress, scaleUnit);
      break;
    case 'callout_card':
    case 'lesson_framework':
      renderVectorIconCard(ctx, canvasW, canvasH, scene, pacedProgress, scaleUnit, 'shield');
      break;
    case 'warning_alert':
      renderVectorIconCard(ctx, canvasW, canvasH, scene, pacedProgress, scaleUnit, 'alert');
      break;
    case 'editorial_breaking':
      renderVectorIconCard(ctx, canvasW, canvasH, scene, pacedProgress, scaleUnit, 'pulse');
      break;
    case 'bar_chart':
      renderBarChart(ctx, canvasW, canvasH, scene, pacedProgress, scaleUnit);
      break;
    case 'line_graph':
      renderLineGraph(ctx, canvasW, canvasH, scene, pacedProgress, t, scaleUnit);
      break;
    case 'donut_breakdown':
      renderDonutBreakdown(ctx, canvasW, canvasH, scene, pacedProgress, scaleUnit);
      break;
    case 'bullet_list':
    case 'timeline_flow':
      renderStepsOrChecklist(ctx, canvasW, canvasH, scene, pacedProgress, scaleUnit, false);
      break;
    case 'checklist_reveal':
      renderStepsOrChecklist(ctx, canvasW, canvasH, scene, pacedProgress, scaleUnit, true);
      break;
    case 'comparison':
      renderSplitComparison(ctx, canvasW, canvasH, scene, pacedProgress, scaleUnit, false);
      break;
    case 'myth_vs_fact':
      renderSplitComparison(ctx, canvasW, canvasH, scene, pacedProgress, scaleUnit, true);
      break;
    case 'dual_metric':
      renderDualMetric(ctx, canvasW, canvasH, scene, pacedProgress, scaleUnit);
      break;
    case 'sales_funnel':
      renderFunnelOrPyramid(ctx, canvasW, canvasH, scene, pacedProgress, scaleUnit, false);
      break;
    case 'pyramid_hierarchy':
      renderFunnelOrPyramid(ctx, canvasW, canvasH, scene, pacedProgress, scaleUnit, true);
      break;
    case 'location_pin_card':
      renderLocationPinCard(ctx, canvasW, canvasH, scene, pacedProgress, t, scaleUnit);
      break;
    case 'swot_matrix':
      renderSwotMatrix(ctx, canvasW, canvasH, scene, pacedProgress, scaleUnit);
      break;
    case 'quote_pull':
    case 'chapter_stamp':
    default:
      renderChapterStamp(ctx, canvasW, canvasH, scene, pacedProgress, t, scaleUnit);
      break;
  }

  ctx.restore();
  ctx.restore();
}
