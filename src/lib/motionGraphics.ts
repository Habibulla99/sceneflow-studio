import type { MgTemplate, SceneItem } from '../types';

const LUXURY = {
  bgDeep: '#08080A',
  bgMid: '#101014',
  ivory: '#F4F1EA',
  gold: '#D4AF37',
  goldLight: '#E5C76B',
  slate: '#9A9AA4',
  glassBg: 'rgba(255, 255, 255, 0.03)',
  glassBorder: 'rgba(255, 255, 255, 0.09)',
  hairline: 'rgba(212, 175, 55, 0.42)',
};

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
 * Layer 1 (Back) + Layer 2 (Mid):
 * Drifting architectural dot/hairline grid, breathing champagne spotlight,
 * and subtle ambient micro-particles.
 */
function drawLuxuryEnvironment(
  ctx: CanvasRenderingContext2D,
  W: number,
  H: number,
  t: number,
  progress: number
): void {
  // 60% Obsidian negative space with deep radial depth
  const cx = W * (0.5 + 0.04 * Math.sin(t * 0.4));
  const cy = H * (0.4 + 0.03 * Math.cos(t * 0.35));
  const bg = ctx.createRadialGradient(cx, cy, 0, cx, cy, Math.max(W, H) * 0.85);
  bg.addColorStop(0, LUXURY.bgMid);
  bg.addColorStop(1, LUXURY.bgDeep);
  ctx.fillStyle = bg;
  ctx.fillRect(0, 0, W, H);

  // Layer 1: Slow drifting architectural hairline grid
  ctx.save();
  ctx.strokeStyle = 'rgba(255, 255, 255, 0.025)';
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

  // Layer 1b: Breathing radial champagne spotlight expanding on entry (0.00 -> 0.14)
  ctx.save();
  const entryGlow = easeOutExpo(progress / 0.16);
  const breath = 0.92 + 0.08 * Math.sin(t * 1.2);
  const orbX = W * (0.5 + 0.08 * Math.sin(t * 0.35));
  const orbY = H * (0.4 + 0.03 * Math.cos(t * 0.45));
  const orbGrad = ctx.createRadialGradient(
    orbX,
    orbY,
    0,
    orbX,
    orbY,
    W * 0.55 * breath * (0.4 + 0.6 * entryGlow)
  );
  orbGrad.addColorStop(0, 'rgba(212, 175, 55, 0.085)');
  orbGrad.addColorStop(0.55, 'rgba(229, 199, 107, 0.025)');
  orbGrad.addColorStop(1, 'rgba(8, 8, 10, 0)');
  ctx.fillStyle = orbGrad;
  ctx.fillRect(0, 0, W, H);
  ctx.restore();

  // Layer 2: Subtle ambient micro-particles drifting upward with soft depth fade
  ctx.save();
  const count = 14;
  for (let i = 0; i < count; i++) {
    const s1 = Math.sin(i * 12.9898) * 43758.5453;
    const s2 = Math.sin(i * 78.233) * 19341.123;
    const fx = s1 - Math.floor(s1);
    const fy = s2 - Math.floor(s2);

    const speed = 0.022 + (i % 3) * 0.01;
    const yNorm = (fy - t * speed + 10) % 1;
    const xNorm = (fx + Math.sin(t * 0.5 + i) * 0.015 + 1) % 1;

    // Soft depth fade near top/bottom edges
    const edgeFade = Math.sin(yNorm * Math.PI);
    const alpha = (0.08 + 0.08 * Math.sin(t * 1.1 + i)) * edgeFade;
    const radius = Math.max(1, W * 0.0022 * (0.7 + (i % 3) * 0.35));

    ctx.fillStyle = `rgba(229, 199, 107, ${alpha.toFixed(3)})`;
    ctx.beginPath();
    ctx.arc(xNorm * W, yNorm * H, radius, 0, Math.PI * 2);
    ctx.fill();
  }
  ctx.restore();
}

function drawTrackedEyebrow(
  ctx: CanvasRenderingContext2D,
  text: string,
  centerX: number,
  centerY: number,
  fontSize: number,
  progress: number,
  slideDist: number
): void {
  if (!text.trim()) return;
  const p = easeOutExpo(progress / 0.14);
  const dy = (1 - p) * slideDist;

  ctx.save();
  ctx.globalAlpha *= p;
  const upper = text.toUpperCase();
  ctx.font = `600 ${fontSize}px "Inter", "Hind Siliguri", sans-serif`;
  ctx.fillStyle = LUXURY.gold;
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';

  const chars = Array.from(upper);
  const tracking = fontSize * 0.16;
  const widths = chars.map((c) => ctx.measureText(c).width);
  const totalW = widths.reduce((a, b) => a + b, 0) + tracking * Math.max(0, chars.length - 1);

  let x = centerX - totalW / 2;
  for (let i = 0; i < chars.length; i++) {
    ctx.fillText(chars[i], x + widths[i] / 2, centerY + dy);
    x += widths[i] + tracking;
  }
  ctx.restore();
}

/**
 * Draws a line-by-line mask-clipped headline with +25% vertical clip padding
 * so Bengali matras/vowel signs never clip.
 */
function drawMaskedHeadlineLines(
  ctx: CanvasRenderingContext2D,
  lines: string[],
  centerX: number,
  startY: number,
  lineH: number,
  fontSize: number,
  progress: number,
  startAt = 0.14,
  stagger = 0.08,
  highlightLastLine = true
): void {
  ctx.save();
  ctx.font = `700 ${fontSize}px "Hind Siliguri", "Inter", sans-serif`;
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';

  const slideTravel = fontSize * 0.62;
  const clipH = lineH * 1.25; // +25% vertical breathing room for Bengali matras

  lines.forEach((line, idx) => {
    const lineStart = startAt + idx * stagger;
    const p = easeOutExpo((progress - lineStart) / 0.24);
    const clipTop = startY + idx * lineH - clipH / 2;
    const dy = (1 - p) * slideTravel;

    ctx.save();
    ctx.beginPath();
    ctx.rect(0, clipTop, centerX * 2, clipH);
    ctx.clip();

    ctx.globalAlpha *= clamp01(p * 1.4);
    ctx.fillStyle =
      highlightLastLine && idx === lines.length - 1 && lines.length > 1
        ? LUXURY.goldLight
        : LUXURY.ivory;
    ctx.fillText(line, centerX, startY + idx * lineH + dy);
    ctx.restore();
  });

  ctx.restore();
}

/**
 * Template 1: Kinetic Title
 * Monumental editorial typography directly on obsidian space, animated gold underline,
 * and subtle L-shaped corner registration marks.
 */
function renderKineticTitle(
  ctx: CanvasRenderingContext2D,
  W: number,
  H: number,
  scene: SceneItem,
  progress: number,
  scaleUnit: number
): void {
  const isVert = W < H;
  const opticalCenterY = H * (isVert ? 0.41 : 0.42);
  const badge = scene.mgData?.badge || 'EDITORIAL';
  const headline = scene.mgData?.headline || scene.narrationText || 'Scene Highlight';

  const eyebrowSize = Math.round(22 * scaleUnit);
  const headlineSize = Math.round((isVert ? 74 : 66) * scaleUnit);
  const lineH = headlineSize * 1.38; // Bengali typography hygiene

  // L-shaped corner registration marks
  const markP = easeOutCubic(progress / 0.24);
  const markLen = Math.round(28 * scaleUnit);
  const padX = W * 0.1;
  const topY = H * 0.21;
  const botY = H * 0.61;
  ctx.save();
  ctx.globalAlpha *= 0.45 * markP;
  ctx.strokeStyle = LUXURY.gold;
  ctx.lineWidth = Math.max(1, scaleUnit * 1.5);
  const corners = [
    [padX, topY, 1, 1],
    [W - padX, topY, -1, 1],
    [padX, botY, 1, -1],
    [W - padX, botY, -1, -1],
  ];
  corners.forEach(([cx, cy, sx, sy]) => {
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

  // 0.00 -> 0.14: Eyebrow badge
  drawTrackedEyebrow(
    ctx,
    badge,
    W / 2,
    textStartY - lineH * 0.85,
    eyebrowSize,
    progress,
    24 * scaleUnit
  );

  // 0.14 -> 0.36: Masked line-by-line reveal
  drawMaskedHeadlineLines(
    ctx,
    lines,
    W / 2,
    textStartY,
    lineH,
    headlineSize,
    progress,
    0.14,
    0.08,
    true
  );

  // 0.08 -> 0.28: Animated gold underline expanding from center
  const ruleP = easeOutExpo((progress - 0.18) / 0.28);
  const ruleW = W * (isVert ? 0.24 : 0.16) * ruleP;
  const ruleY = textStartY + (lines.length - 0.5) * lineH + 26 * scaleUnit;
  ctx.save();
  ctx.fillStyle = LUXURY.gold;
  ctx.fillRect(W / 2 - ruleW / 2, ruleY, ruleW, Math.max(2, 2.5 * scaleUnit));
  ctx.restore();
}

/**
 * Template 2: Stat Counter
 * Thin smooth arc ring sweeping from 0 with glowing tip dot + centered value +
 * sleek horizontal hairline + crisp subtitle below.
 */
function renderStatCounter(
  ctx: CanvasRenderingContext2D,
  W: number,
  H: number,
  scene: SceneItem,
  progress: number,
  scaleUnit: number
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

  drawTrackedEyebrow(
    ctx,
    badge,
    W / 2,
    ringCY - ringR - 44 * scaleUnit,
    eyebrowSize,
    progress,
    20 * scaleUnit
  );

  // Background track ring
  ctx.save();
  ctx.strokeStyle = 'rgba(255, 255, 255, 0.08)';
  ctx.lineWidth = Math.max(2, 3 * scaleUnit);
  ctx.beginPath();
  ctx.arc(W / 2, ringCY, ringR, 0, Math.PI * 2);
  ctx.stroke();

  // Animated sweeping champagne-gold arc + glowing tip dot
  const ringP = easeOutExpo((progress - 0.08) / 0.42);
  const startAngle = -Math.PI / 2;
  const endAngle = startAngle + Math.PI * 2 * (0.86 * ringP);

  ctx.strokeStyle = LUXURY.gold;
  ctx.lineCap = 'round';
  ctx.beginPath();
  ctx.arc(W / 2, ringCY, ringR, startAngle, endAngle);
  ctx.stroke();

  if (ringP > 0.02) {
    const tipX = W / 2 + Math.cos(endAngle) * ringR;
    const tipY = ringCY + Math.sin(endAngle) * ringR;
    ctx.fillStyle = LUXURY.goldLight;
    ctx.shadowColor = LUXURY.gold;
    ctx.shadowBlur = 14 * scaleUnit;
    ctx.beginPath();
    ctx.arc(tipX, tipY, Math.max(3, 5 * scaleUnit), 0, Math.PI * 2);
    ctx.fill();
  }
  ctx.restore();

  // Centered value with subtle easeOutBack
  const valP = easeOutBack((progress - 0.14) / 0.28);
  ctx.save();
  ctx.globalAlpha *= clamp01(valP * 1.4);
  ctx.font = `700 ${valSize}px "Hind Siliguri", "Inter", sans-serif`;
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.translate(W / 2, ringCY);
  ctx.scale(0.92 + 0.08 * valP, 0.92 + 0.08 * valP);
  ctx.fillStyle = LUXURY.goldLight;
  ctx.fillText(statVal, 0, 0);
  ctx.restore();

  // Sleek horizontal hairline + crisp subtitle below
  const ruleP = easeOutExpo((progress - 0.22) / 0.26);
  const ruleY = ringCY + ringR + 42 * scaleUnit;
  const ruleW = W * 0.18 * ruleP;
  ctx.save();
  ctx.fillStyle = LUXURY.hairline;
  ctx.fillRect(W / 2 - ruleW / 2, ruleY, ruleW, 1.5);
  ctx.restore();

  const subP = easeOutExpo((progress - 0.26) / 0.26);
  ctx.save();
  ctx.globalAlpha *= subP;
  ctx.font = `400 ${subSize}px "Hind Siliguri", "Inter", sans-serif`;
  ctx.fillStyle = LUXURY.ivory;
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  const lines = wrapLines(ctx, label, W * 0.78, 3);
  const subY = ruleY + 42 * scaleUnit + (1 - subP) * 18 * scaleUnit;
  lines.forEach((l, idx) => {
    ctx.fillText(l, W / 2, subY + idx * subSize * 1.38);
  });
  ctx.restore();
}

/**
 * Template 3: Callout Card
 * Auto-sized height tightly wrapping its measured headline + padding (>= 56px @ 1080p),
 * never a half-empty dark box, centered at optical center.
 */
function renderCalloutCard(
  ctx: CanvasRenderingContext2D,
  W: number,
  H: number,
  scene: SceneItem,
  progress: number,
  scaleUnit: number
): void {
  const isVert = W < H;
  const opticalCenterY = H * (isVert ? 0.41 : 0.42);
  const cardW = W * (isVert ? 0.84 : 0.62);
  const pad = Math.round(58 * scaleUnit); // >= 56px internal padding at 1080p

  const badge = (scene.mgData?.badge || 'KEY INSIGHT').toUpperCase();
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

  const cardP = easeOutExpo(progress / 0.28);
  const slideY = (1 - cardP) * 28 * scaleUnit;

  ctx.save();
  ctx.globalAlpha *= clamp01(cardP * 1.3);
  ctx.translate(0, slideY);

  // Frosted glass surface + 1px hairline border
  ctx.fillStyle = LUXURY.glassBg;
  ctx.strokeStyle = LUXURY.glassBorder;
  ctx.lineWidth = 1;
  ctx.beginPath();
  ctx.roundRect(cardX, cardY, cardW, cardH, Math.round(18 * scaleUnit));
  ctx.fill();
  ctx.stroke();

  // Thin champagne left-accent bar
  const barP = easeOutExpo((progress - 0.08) / 0.26);
  const barH = (cardH - pad * 1.1) * barP;
  ctx.fillStyle = LUXURY.gold;
  ctx.fillRect(cardX, cardY + pad * 0.55, Math.max(2, 3 * scaleUnit), barH);

  // Eyebrow badge
  const badgeP = easeOutExpo((progress - 0.06) / 0.2);
  ctx.save();
  ctx.globalAlpha *= badgeP;
  ctx.font = `600 ${badgeSize}px "Inter", "Hind Siliguri", sans-serif`;
  ctx.fillStyle = LUXURY.gold;
  ctx.textAlign = 'left';
  ctx.textBaseline = 'top';
  ctx.fillText(badge, cardX + pad, cardY + pad);
  ctx.restore();

  // Animated gold hairline rule drawing left-to-right (0.08 -> 0.24)
  const ruleP = easeOutExpo((progress - 0.08) / 0.22);
  const ruleY = cardY + pad + badgeSize + headerGap * 0.55;
  ctx.fillStyle = LUXURY.hairline;
  ctx.fillRect(cardX + pad, ruleY, (cardW - pad * 2) * ruleP, 1);

  // Masked body lines (0.14 -> 0.42)
  const textStartY = ruleY + ruleGap + bodyLineH * 0.5;
  const clipH = bodyLineH * 1.25;
  ctx.font = `700 ${bodySize}px "Hind Siliguri", "Inter", sans-serif`;
  ctx.textAlign = 'left';
  ctx.textBaseline = 'middle';

  lines.forEach((line, idx) => {
    const lp = easeOutExpo((progress - (0.14 + idx * 0.07)) / 0.24);
    const clipTop = textStartY + idx * bodyLineH - clipH / 2;
    const dy = (1 - lp) * (bodyLineH * 0.7);

    ctx.save();
    ctx.beginPath();
    ctx.rect(cardX, clipTop, cardW, clipH);
    ctx.clip();
    ctx.globalAlpha *= clamp01(lp * 1.4);
    ctx.fillStyle = LUXURY.ivory;
    ctx.fillText(line, cardX + pad, textStartY + idx * bodyLineH + dy);
    ctx.restore();
  });

  ctx.restore();
}

/**
 * Template 4: Bullet List
 * Sleek staggered numbered rows (01, 02, 03 in thin gold) with individual hairline
 * dividers drawing beneath each item.
 */
function renderBulletList(
  ctx: CanvasRenderingContext2D,
  W: number,
  H: number,
  scene: SceneItem,
  progress: number,
  scaleUnit: number
): void {
  const isVert = W < H;
  const title = scene.mgData?.headline || scene.mgData?.badge || 'KEY PRINCIPLES';
  const items =
    scene.mgData?.items && scene.mgData.items.length > 0
      ? scene.mgData.items.slice(0, 3)
      : [scene.narrationText || 'Core Principle'];

  const listW = W * (isVert ? 0.82 : 0.62);
  const startX = (W - listW) / 2;
  const titleSize = Math.round(24 * scaleUnit);
  const itemSize = Math.round((isVert ? 36 : 32) * scaleUnit);
  const rowH = Math.round((isVert ? 128 : 110) * scaleUnit);
  const totalBlockH = titleSize + 36 * scaleUnit + items.length * rowH;
  const topY = H * (isVert ? 0.41 : 0.42) - totalBlockH / 2;

  // Eyebrow title
  const titleP = easeOutExpo(progress / 0.18);
  ctx.save();
  ctx.globalAlpha *= titleP;
  ctx.font = `600 ${titleSize}px "Hind Siliguri", "Inter", sans-serif`;
  ctx.fillStyle = LUXURY.gold;
  ctx.textAlign = 'left';
  ctx.textBaseline = 'middle';
  ctx.fillText(title.toUpperCase(), startX, topY + (1 - titleP) * 16 * scaleUnit);
  ctx.restore();

  const rowsStartY = topY + titleSize + 36 * scaleUnit;
  items.forEach((item, idx) => {
    const delay = 0.14 + idx * 0.09;
    const p = easeOutExpo((progress - delay) / 0.26);
    const slideX = (1 - p) * 42 * scaleUnit;
    const y = rowsStartY + idx * rowH;

    ctx.save();
    ctx.globalAlpha *= clamp01(p * 1.3);

    // 01, 02, 03 in thin gold
    const numSize = Math.round(28 * scaleUnit);
    ctx.font = `600 ${numSize}px "Inter", sans-serif`;
    ctx.fillStyle = LUXURY.gold;
    ctx.textAlign = 'left';
    ctx.textBaseline = 'middle';
    ctx.fillText(`0${idx + 1}`, startX + slideX, y + rowH * 0.45);

    // Item text
    ctx.font = `600 ${itemSize}px "Hind Siliguri", "Inter", sans-serif`;
    ctx.fillStyle = LUXURY.ivory;
    const textX = startX + slideX + 64 * scaleUnit;
    const lines = wrapLines(ctx, item, listW - 72 * scaleUnit, 2);
    const textBaseY =
      lines.length > 1 ? y + rowH * 0.45 - (itemSize * 1.38) / 2 : y + rowH * 0.45;
    lines.forEach((l, li) => {
      ctx.fillText(l, textX, textBaseY + li * itemSize * 1.38);
    });

    // Individual hairline divider drawing beneath each item
    const lineP = easeOutExpo((progress - (delay + 0.06)) / 0.24);
    ctx.fillStyle = LUXURY.glassBorder;
    ctx.fillRect(startX, y + rowH - 8 * scaleUnit, listW * lineP, 1);

    ctx.restore();
  });
}

/**
 * Template 5: Comparison
 * Balanced dual-tier stacked cards (top: muted problem, bottom: gold-accented solution)
 * connected by a minimal animated downward arrow line.
 */
function renderComparison(
  ctx: CanvasRenderingContext2D,
  W: number,
  H: number,
  scene: SceneItem,
  progress: number,
  scaleUnit: number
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

  drawTrackedEyebrow(
    ctx,
    title,
    W / 2,
    startY - 38 * scaleUnit,
    Math.round(22 * scaleUnit),
    progress,
    18 * scaleUnit
  );

  // Card 1 (Muted Problem)
  const p1 = easeOutExpo((progress - 0.1) / 0.26);
  const dy1 = (1 - p1) * 24 * scaleUnit;
  ctx.save();
  ctx.globalAlpha *= p1;
  ctx.fillStyle = LUXURY.glassBg;
  ctx.strokeStyle = LUXURY.glassBorder;
  ctx.lineWidth = 1;
  ctx.beginPath();
  ctx.roundRect(x, startY + dy1, cardW, h1, Math.round(16 * scaleUnit));
  ctx.fill();
  ctx.stroke();

  ctx.font = `600 ${tagFont}px "Inter", sans-serif`;
  ctx.fillStyle = LUXURY.slate;
  ctx.textAlign = 'left';
  ctx.textBaseline = 'top';
  ctx.fillText('CONVENTIONAL', x + pad, startY + dy1 + pad * 0.65);

  ctx.font = `600 ${cardFont}px "Hind Siliguri", "Inter", sans-serif`;
  ctx.fillStyle = LUXURY.slate;
  lines1.forEach((l, i) =>
    ctx.fillText(
      l,
      x + pad,
      startY + dy1 + pad * 0.65 + tagFont + 14 * scaleUnit + i * cardFont * 1.38
    )
  );
  ctx.restore();

  // Minimal animated downward arrow line
  const arrowP = easeOutExpo((progress - 0.22) / 0.2);
  const lineTop = startY + h1 + 6 * scaleUnit;
  const lineLen = (connectorH - 12 * scaleUnit) * arrowP;
  ctx.save();
  ctx.globalAlpha *= arrowP;
  ctx.strokeStyle = LUXURY.gold;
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

  // Card 2 (Gold-accented Solution)
  const y2 = startY + h1 + connectorH;
  const p2 = easeOutExpo((progress - 0.26) / 0.28);
  const dy2 = (1 - p2) * 24 * scaleUnit;
  ctx.save();
  ctx.globalAlpha *= p2;
  ctx.fillStyle = 'rgba(212, 175, 55, 0.05)';
  ctx.strokeStyle = 'rgba(212, 175, 55, 0.45)';
  ctx.lineWidth = 1;
  ctx.beginPath();
  ctx.roundRect(x, y2 + dy2, cardW, h2, Math.round(16 * scaleUnit));
  ctx.fill();
  ctx.stroke();

  ctx.font = `600 ${tagFont}px "Inter", sans-serif`;
  ctx.fillStyle = LUXURY.gold;
  ctx.textAlign = 'left';
  ctx.textBaseline = 'top';
  ctx.fillText('ELEVATED', x + pad, y2 + dy2 + pad * 0.65);

  ctx.font = `600 ${cardFont}px "Hind Siliguri", "Inter", sans-serif`;
  ctx.fillStyle = LUXURY.ivory;
  lines2.forEach((l, i) =>
    ctx.fillText(
      l,
      x + pad,
      y2 + dy2 + pad * 0.65 + tagFont + 14 * scaleUnit + i * cardFont * 1.38
    )
  );
  ctx.restore();
}

export function renderMotionGraphicScene(
  ctx: CanvasRenderingContext2D,
  canvasW: number,
  canvasH: number,
  scene: SceneItem,
  progress: number,
  t: number,
  alpha = 1
): void {
  const scaleUnit = Math.min(canvasW, canvasH) / 1080;

  ctx.save();
  ctx.globalAlpha = alpha;
  drawLuxuryEnvironment(ctx, canvasW, canvasH, t, progress);

  // Layer 3 (Front): Continuous micro-float drift (±4px @ 1080p) + subtle scale creep (1.00 -> 1.035)
  const floatY = Math.sin(t * 1.15) * 4 * scaleUnit;
  const creepScale = 1 + 0.035 * easeInOutCubic(progress);

  // Exit choreography (0.84 -> 1.00): lift -18px, scale 0.985, fade smoothly
  let exitOffsetY = 0;
  let exitScale = 1;
  let exitAlpha = 1;
  if (progress > 0.84) {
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
      renderStatCounter(ctx, canvasW, canvasH, scene, progress, scaleUnit);
      break;
    case 'callout_card':
      renderCalloutCard(ctx, canvasW, canvasH, scene, progress, scaleUnit);
      break;
    case 'bullet_list':
      renderBulletList(ctx, canvasW, canvasH, scene, progress, scaleUnit);
      break;
    case 'comparison':
      renderComparison(ctx, canvasW, canvasH, scene, progress, scaleUnit);
      break;
    case 'kinetic_title':
    default:
      renderKineticTitle(ctx, canvasW, canvasH, scene, progress, scaleUnit);
      break;
  }

  ctx.restore();
  ctx.restore();
}
