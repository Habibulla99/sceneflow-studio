import type { MgTemplate, SceneItem } from '../types';

function clamp01(v: number): number {
  return Math.max(0, Math.min(1, v));
}

function easeOutBack(t: number): number {
  const x = clamp01(t);
  const c1 = 1.70158;
  const c3 = c1 + 1;
  return 1 + c3 * Math.pow(x - 1, 3) + c1 * Math.pow(x - 1, 2);
}

function easeOutCubic(t: number): number {
  const x = clamp01(t);
  return 1 - Math.pow(1 - x, 3);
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

function drawEditorialBackground(
  ctx: CanvasRenderingContext2D,
  canvasW: number,
  canvasH: number,
  t: number
): void {
  // Deep dark editorial gradient
  const bg = ctx.createLinearGradient(0, 0, canvasW, canvasH);
  bg.addColorStop(0, '#09090b');
  bg.addColorStop(0.5, '#11111b');
  bg.addColorStop(1, '#09090b');
  ctx.fillStyle = bg;
  ctx.fillRect(0, 0, canvasW, canvasH);

  // Subtle animated grid
  ctx.save();
  ctx.strokeStyle = 'rgba(255, 255, 255, 0.035)';
  ctx.lineWidth = 1;
  const gridSize = Math.round(canvasW * 0.075);
  const driftY = (t * 14) % gridSize;

  for (let x = 0; x <= canvasW; x += gridSize) {
    ctx.beginPath();
    ctx.moveTo(x, 0);
    ctx.lineTo(x, canvasH);
    ctx.stroke();
  }
  for (let y = driftY - gridSize; y <= canvasH; y += gridSize) {
    ctx.beginPath();
    ctx.moveTo(0, y);
    ctx.lineTo(canvasW, y);
    ctx.stroke();
  }
  ctx.restore();

  // Soft glowing accent orbs
  ctx.save();
  const orb1X = canvasW * (0.28 + 0.06 * Math.sin(t * 0.7));
  const orb1Y = canvasH * (0.32 + 0.04 * Math.cos(t * 0.5));
  const grad1 = ctx.createRadialGradient(orb1X, orb1Y, 0, orb1X, orb1Y, canvasW * 0.55);
  grad1.addColorStop(0, 'rgba(139, 92, 246, 0.22)');
  grad1.addColorStop(1, 'rgba(139, 92, 246, 0)');
  ctx.fillStyle = grad1;
  ctx.fillRect(0, 0, canvasW, canvasH);

  const orb2X = canvasW * (0.72 + 0.05 * Math.cos(t * 0.6));
  const orb2Y = canvasH * (0.55 + 0.04 * Math.sin(t * 0.8));
  const grad2 = ctx.createRadialGradient(orb2X, orb2Y, 0, orb2X, orb2Y, canvasW * 0.45);
  grad2.addColorStop(0, 'rgba(34, 211, 238, 0.14)');
  grad2.addColorStop(1, 'rgba(34, 211, 238, 0)');
  ctx.fillStyle = grad2;
  ctx.fillRect(0, 0, canvasW, canvasH);
  ctx.restore();
}

function drawBadgePill(
  ctx: CanvasRenderingContext2D,
  text: string,
  centerX: number,
  centerY: number,
  fontSize: number,
  alpha: number
): void {
  if (!text.trim()) return;
  ctx.save();
  ctx.globalAlpha *= alpha;
  ctx.font = `700 ${fontSize}px "Hind Siliguri", "Inter", sans-serif`;
  const w = ctx.measureText(text).width + fontSize * 1.6;
  const h = fontSize * 1.9;

  ctx.fillStyle = 'rgba(139, 92, 246, 0.22)';
  ctx.strokeStyle = 'rgba(167, 139, 250, 0.55)';
  ctx.lineWidth = Math.max(1.5, fontSize * 0.07);
  ctx.beginPath();
  ctx.roundRect(centerX - w / 2, centerY - h / 2, w, h, h / 2);
  ctx.fill();
  ctx.stroke();

  ctx.fillStyle = '#ddd6fe';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillText(text, centerX, centerY);
  ctx.restore();
}

function renderKineticTitle(
  ctx: CanvasRenderingContext2D,
  W: number,
  H: number,
  scene: SceneItem,
  progress: number
): void {
  const isVert = W < H;
  const safeCenterY = isVert ? H * 0.41 : H * 0.43;
  const badge = scene.mgData?.badge || 'KEY INSIGHT';
  const headline = scene.mgData?.headline || scene.narrationText || 'Scene Highlight';

  const badgeP = easeOutCubic(progress / 0.22);
  drawBadgePill(
    ctx,
    badge,
    W / 2,
    safeCenterY - H * 0.14,
    Math.round(W * (isVert ? 0.028 : 0.017)),
    badgeP
  );

  const fontSize = Math.round(W * (isVert ? 0.068 : 0.044));
  ctx.save();
  ctx.font = `800 ${fontSize}px "Hind Siliguri", "Inter", sans-serif`;
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';

  const lines = wrapLines(ctx, headline, W * 0.84, 4);
  const lineH = fontSize * 1.3;
  const startY = safeCenterY - ((lines.length - 1) * lineH) / 2;

  lines.forEach((line, idx) => {
    const lineStart = 0.08 + idx * 0.11;
    const p = easeOutBack((progress - lineStart) / 0.28);
    const scale = 0.86 + 0.14 * p;
    const slideY = (1 - p) * (fontSize * 0.45);

    ctx.save();
    ctx.globalAlpha *= clamp01((progress - lineStart) / 0.18);
    ctx.translate(W / 2, startY + idx * lineH + slideY);
    ctx.scale(scale, scale);
    ctx.fillStyle = idx === lines.length - 1 ? '#fde047' : '#ffffff';
    ctx.fillText(line, 0, 0);
    ctx.restore();
  });

  // Animated cyan/violet accent underline
  const underlineP = easeOutCubic((progress - 0.28) / 0.35);
  const barW = W * (isVert ? 0.42 : 0.26) * underlineP;
  const barY = startY + (lines.length - 0.3) * lineH + fontSize * 0.35;
  const grad = ctx.createLinearGradient(W / 2 - barW / 2, 0, W / 2 + barW / 2, 0);
  grad.addColorStop(0, '#8b5cf6');
  grad.addColorStop(1, '#22d3ee');
  ctx.fillStyle = grad;
  ctx.beginPath();
  ctx.roundRect(W / 2 - barW / 2, barY, barW, Math.max(4, fontSize * 0.1), 4);
  ctx.fill();
  ctx.restore();
}

function renderStatCounter(
  ctx: CanvasRenderingContext2D,
  W: number,
  H: number,
  scene: SceneItem,
  progress: number
): void {
  const isVert = W < H;
  const centerY = isVert ? H * 0.4 : H * 0.42;
  const badge = scene.mgData?.badge || 'STATISTIC';
  const statVal = scene.mgData?.highlightValue || '100%';
  const label = scene.mgData?.headline || scene.narrationText || '';

  drawBadgePill(
    ctx,
    badge,
    W / 2,
    centerY - H * 0.17,
    Math.round(W * (isVert ? 0.026 : 0.016)),
    easeOutCubic(progress / 0.2)
  );

  // Glowing ring
  const ringR = W * (isVert ? 0.22 : 0.12);
  const ringP = easeOutCubic((progress - 0.05) / 0.45);
  ctx.save();
  ctx.strokeStyle = 'rgba(255, 255, 255, 0.1)';
  ctx.lineWidth = Math.max(6, W * 0.012);
  ctx.beginPath();
  ctx.arc(W / 2, centerY - H * 0.02, ringR, 0, Math.PI * 2);
  ctx.stroke();

  const arcGrad = ctx.createLinearGradient(W / 2 - ringR, 0, W / 2 + ringR, 0);
  arcGrad.addColorStop(0, '#22d3ee');
  arcGrad.addColorStop(1, '#8b5cf6');
  ctx.strokeStyle = arcGrad;
  ctx.lineCap = 'round';
  ctx.beginPath();
  ctx.arc(
    W / 2,
    centerY - H * 0.02,
    ringR,
    -Math.PI / 2,
    -Math.PI / 2 + Math.PI * 2 * (0.82 * ringP)
  );
  ctx.stroke();

  // Stat value pop
  const pop = easeOutBack((progress - 0.08) / 0.32);
  const valSize = Math.round(W * (isVert ? 0.095 : 0.055));
  ctx.font = `800 ${valSize}px "Hind Siliguri", "Inter", sans-serif`;
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.save();
  ctx.translate(W / 2, centerY - H * 0.02);
  ctx.scale(0.7 + 0.3 * pop, 0.7 + 0.3 * pop);
  ctx.fillStyle = '#22d3ee';
  ctx.fillText(statVal, 0, 0);
  ctx.restore();

  // Label below ring
  const labelSize = Math.round(W * (isVert ? 0.044 : 0.028));
  ctx.font = `700 ${labelSize}px "Hind Siliguri", "Inter", sans-serif`;
  const lines = wrapLines(ctx, label, W * 0.82, 3);
  const labelStartY = centerY + ringR + H * 0.055;
  ctx.globalAlpha *= easeOutCubic((progress - 0.18) / 0.25);
  ctx.fillStyle = '#f4f4f5';
  lines.forEach((line, i) => {
    ctx.fillText(line, W / 2, labelStartY + i * labelSize * 1.32);
  });
  ctx.restore();
}

function renderCalloutCard(
  ctx: CanvasRenderingContext2D,
  W: number,
  H: number,
  scene: SceneItem,
  progress: number
): void {
  const isVert = W < H;
  const cardW = W * (isVert ? 0.86 : 0.68);
  const cardH = H * (isVert ? 0.34 : 0.42);
  const cardX = (W - cardW) / 2;
  const cardY = (isVert ? H * 0.41 : H * 0.43) - cardH / 2;

  const p = easeOutBack(progress / 0.32);
  ctx.save();
  ctx.globalAlpha *= clamp01(progress / 0.2);
  ctx.translate(W / 2, cardY + cardH / 2);
  ctx.scale(0.92 + 0.08 * p, 0.92 + 0.08 * p);
  ctx.translate(-W / 2, -(cardY + cardH / 2));

  // Frosted dark glass card
  ctx.fillStyle = 'rgba(24, 24, 27, 0.82)';
  ctx.strokeStyle = 'rgba(255, 255, 255, 0.14)';
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.roundRect(cardX, cardY, cardW, cardH, 24);
  ctx.fill();
  ctx.stroke();

  // Glowing left accent bar
  ctx.fillStyle = '#8b5cf6';
  ctx.beginPath();
  ctx.roundRect(cardX, cardY + 20, 8, cardH - 40, 4);
  ctx.fill();

  const badge = scene.mgData?.badge || 'PRO TIP';
  const badgeFont = Math.round(W * (isVert ? 0.026 : 0.016));
  ctx.font = `700 ${badgeFont}px "Hind Siliguri", "Inter", sans-serif`;
  ctx.fillStyle = '#22d3ee';
  ctx.textAlign = 'left';
  ctx.textBaseline = 'top';
  ctx.fillText(badge.toUpperCase(), cardX + 36, cardY + 28);

  const bodyFont = Math.round(W * (isVert ? 0.048 : 0.03));
  ctx.font = `700 ${bodyFont}px "Hind Siliguri", "Inter", sans-serif`;
  ctx.fillStyle = '#ffffff';
  const text = scene.mgData?.headline || scene.narrationText || '';
  const lines = wrapLines(ctx, text, cardW - 72, 4);
  const textStartY = cardY + 28 + badgeFont * 1.9;
  lines.forEach((line, idx) => {
    ctx.fillText(line, cardX + 36, textStartY + idx * bodyFont * 1.35);
  });
  ctx.restore();
}

function renderBulletList(
  ctx: CanvasRenderingContext2D,
  W: number,
  H: number,
  scene: SceneItem,
  progress: number
): void {
  const isVert = W < H;
  const title = scene.mgData?.headline || scene.mgData?.badge || 'KEY POINTS';
  const items =
    scene.mgData?.items && scene.mgData.items.length > 0
      ? scene.mgData.items.slice(0, 3)
      : [scene.narrationText || 'Point 1'];

  const titleFont = Math.round(W * (isVert ? 0.048 : 0.03));
  const itemFont = Math.round(W * (isVert ? 0.04 : 0.025));
  const listW = W * (isVert ? 0.86 : 0.68);
  const startX = (W - listW) / 2;
  const topY = isVert ? H * 0.22 : H * 0.2;

  ctx.save();
  ctx.font = `800 ${titleFont}px "Hind Siliguri", "Inter", sans-serif`;
  ctx.fillStyle = '#fde047';
  ctx.textAlign = 'left';
  ctx.textBaseline = 'middle';
  ctx.globalAlpha *= easeOutCubic(progress / 0.2);
  ctx.fillText(title, startX, topY);
  ctx.restore();

  const rowH = H * (isVert ? 0.095 : 0.125);
  items.forEach((item, idx) => {
    const delay = 0.12 + idx * 0.18;
    const p = easeOutCubic((progress - delay) / 0.25);
    const slideX = (1 - p) * (W * 0.08);
    const y = topY + H * 0.08 + idx * (rowH + H * 0.02);

    ctx.save();
    ctx.globalAlpha *= clamp01((progress - delay) / 0.18);
    ctx.fillStyle = 'rgba(24, 24, 27, 0.82)';
    ctx.strokeStyle = 'rgba(139, 92, 246, 0.4)';
    ctx.lineWidth = 1.5;
    ctx.beginPath();
    ctx.roundRect(startX + slideX, y, listW, rowH, 16);
    ctx.fill();
    ctx.stroke();

    // Number circle
    const r = itemFont * 0.72;
    const cx = startX + slideX + 24 + r;
    const cy = y + rowH / 2;
    ctx.fillStyle = '#7c3aed';
    ctx.beginPath();
    ctx.arc(cx, cy, r, 0, Math.PI * 2);
    ctx.fill();

    ctx.font = `800 ${Math.round(itemFont * 0.85)}px "Inter", sans-serif`;
    ctx.fillStyle = '#ffffff';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText(String(idx + 1), cx, cy);

    ctx.font = `700 ${itemFont}px "Hind Siliguri", "Inter", sans-serif`;
    ctx.textAlign = 'left';
    const lines = wrapLines(ctx, item, listW - 88, 2);
    const textY = lines.length > 1 ? cy - itemFont * 0.55 : cy;
    lines.forEach((l, li) => {
      ctx.fillText(l, cx + r + 18, textY + li * itemFont * 1.25);
    });
    ctx.restore();
  });
}

function renderComparison(
  ctx: CanvasRenderingContext2D,
  W: number,
  H: number,
  scene: SceneItem,
  progress: number
): void {
  const isVert = W < H;
  const leftText = scene.mgData?.leftLabel || scene.mgData?.items?.[0] || 'Before / Problem';
  const rightText = scene.mgData?.rightLabel || scene.mgData?.items?.[1] || 'After / Solution';
  const title = scene.mgData?.headline || scene.mgData?.badge || 'COMPARISON';

  const titleFont = Math.round(W * (isVert ? 0.045 : 0.028));
  ctx.save();
  ctx.font = `800 ${titleFont}px "Hind Siliguri", "Inter", sans-serif`;
  ctx.fillStyle = '#ffffff';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.globalAlpha *= easeOutCubic(progress / 0.2);
  ctx.fillText(title, W / 2, isVert ? H * 0.2 : H * 0.19);
  ctx.restore();

  const cardFont = Math.round(W * (isVert ? 0.042 : 0.026));
  const p1 = easeOutBack((progress - 0.08) / 0.28);
  const p2 = easeOutBack((progress - 0.26) / 0.28);

  if (isVert) {
    // Stacked top-bottom cards for 9:16
    const cardW = W * 0.84;
    const cardH = H * 0.16;
    const x = (W - cardW) / 2;
    const y1 = H * 0.26;
    const y2 = H * 0.45;

    [
      { y: y1, text: leftText, p: p1, color: '#ef4444', bg: 'rgba(127, 29, 29, 0.32)', tag: '✕' },
      { y: y2, text: rightText, p: p2, color: '#10b981', bg: 'rgba(6, 78, 59, 0.35)', tag: '✓' },
    ].forEach((c) => {
      ctx.save();
      ctx.globalAlpha *= clamp01(c.p);
      ctx.fillStyle = c.bg;
      ctx.strokeStyle = c.color;
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.roundRect(x, c.y + (1 - c.p) * 30, cardW, cardH, 20);
      ctx.fill();
      ctx.stroke();

      ctx.font = `700 ${cardFont}px "Hind Siliguri", "Inter", sans-serif`;
      ctx.fillStyle = '#ffffff';
      ctx.textAlign = 'left';
      ctx.textBaseline = 'middle';
      const lines = wrapLines(ctx, `${c.tag}  ${c.text}`, cardW - 48, 3);
      const midY = c.y + (1 - c.p) * 30 + cardH / 2 - ((lines.length - 1) * cardFont * 1.25) / 2;
      lines.forEach((l, li) => ctx.fillText(l, x + 24, midY + li * cardFont * 1.25));
      ctx.restore();
    });
  } else {
    // Side-by-side cards for 16:9
    const cardW = W * 0.38;
    const cardH = H * 0.36;
    const y = H * 0.27;
    const x1 = W * 0.1;
    const x2 = W * 0.52;

    [
      { x: x1, text: leftText, p: p1, color: '#ef4444', bg: 'rgba(127, 29, 29, 0.32)', tag: '✕' },
      { x: x2, text: rightText, p: p2, color: '#10b981', bg: 'rgba(6, 78, 59, 0.35)', tag: '✓' },
    ].forEach((c) => {
      ctx.save();
      ctx.globalAlpha *= clamp01(c.p);
      ctx.fillStyle = c.bg;
      ctx.strokeStyle = c.color;
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.roundRect(c.x, y + (1 - c.p) * 30, cardW, cardH, 20);
      ctx.fill();
      ctx.stroke();

      ctx.font = `700 ${cardFont}px "Hind Siliguri", "Inter", sans-serif`;
      ctx.fillStyle = '#ffffff';
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      const lines = wrapLines(ctx, `${c.tag} ${c.text}`, cardW - 44, 4);
      const midY = y + (1 - c.p) * 30 + cardH / 2 - ((lines.length - 1) * cardFont * 1.3) / 2;
      lines.forEach((l, li) => ctx.fillText(l, c.x + cardW / 2, midY + li * cardFont * 1.3));
      ctx.restore();
    });
  }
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
  ctx.save();
  ctx.globalAlpha = alpha;
  drawEditorialBackground(ctx, canvasW, canvasH, t);

  const template: MgTemplate = scene.mgTemplate || 'kinetic_title';
  switch (template) {
    case 'stat_counter':
      renderStatCounter(ctx, canvasW, canvasH, scene, progress);
      break;
    case 'callout_card':
      renderCalloutCard(ctx, canvasW, canvasH, scene, progress);
      break;
    case 'bullet_list':
      renderBulletList(ctx, canvasW, canvasH, scene, progress);
      break;
    case 'comparison':
      renderComparison(ctx, canvasW, canvasH, scene, progress);
      break;
    case 'kinetic_title':
    default:
      renderKineticTitle(ctx, canvasW, canvasH, scene, progress);
      break;
  }
  ctx.restore();
}
