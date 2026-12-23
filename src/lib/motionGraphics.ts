import type { MgTemplate, SceneItem } from '../types';

const LUXURY = {
  bgDeep: '#09090B',
  bgMid: '#111114',
  ivory: '#F5F2EB',
  gold: '#D4AF37',
  goldLight: '#E2C275',
  slate: '#8E8E98',
  glassBg: 'rgba(255, 255, 255, 0.035)',
  glassBorder: 'rgba(255, 255, 255, 0.10)',
  hairline: 'rgba(212, 175, 55, 0.35)',
};

function clamp01(v: number): number {
  return Math.max(0, Math.min(1, v));
}

function easeOutCubic(t: number): number {
  const x = clamp01(t);
  return 1 - Math.pow(1 - x, 3);
}

function easeOutQuint(t: number): number {
  const x = clamp01(t);
  return 1 - Math.pow(1 - x, 5);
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

function drawLuxuryBackground(
  ctx: CanvasRenderingContext2D,
  W: number,
  H: number,
  t: number
): void {
  // Deep Obsidian -> Midnight Charcoal subtle radial gradient
  const cx = W * (0.5 + 0.06 * Math.sin(t * 0.45));
  const cy = H * (0.38 + 0.04 * Math.cos(t * 0.35));
  const bg = ctx.createRadialGradient(cx, cy, 0, cx, cy, Math.max(W, H) * 0.85);
  bg.addColorStop(0, LUXURY.bgMid);
  bg.addColorStop(1, LUXURY.bgDeep);
  ctx.fillStyle = bg;
  ctx.fillRect(0, 0, W, H);

  // Subtle slowly drifting architectural hairline grid
  ctx.save();
  ctx.strokeStyle = 'rgba(255, 255, 255, 0.028)';
  ctx.lineWidth = 1;
  const gridSize = Math.round(W * 0.09);
  const driftX = (t * 6) % gridSize;
  const driftY = (t * 9) % gridSize;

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

  // Breathing soft champagne & platinum ambient glow orb
  ctx.save();
  const breath = 0.85 + 0.15 * Math.sin(t * 1.1);
  const orbX = W * (0.5 + 0.12 * Math.sin(t * 0.4));
  const orbY = H * (0.36 + 0.05 * Math.cos(t * 0.5));
  const orbGrad = ctx.createRadialGradient(orbX, orbY, 0, orbX, orbY, W * 0.52 * breath);
  orbGrad.addColorStop(0, 'rgba(212, 175, 55, 0.10)');
  orbGrad.addColorStop(0.55, 'rgba(226, 194, 117, 0.035)');
  orbGrad.addColorStop(1, 'rgba(9, 9, 11, 0)');
  ctx.fillStyle = orbGrad;
  ctx.fillRect(0, 0, W, H);
  ctx.restore();
}

function drawTrackedBadge(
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
  const upper = text.toUpperCase();
  ctx.font = `600 ${fontSize}px "Inter", "Hind Siliguri", sans-serif`;
  ctx.fillStyle = LUXURY.gold;
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';

  // Subtle letter-spacing simulation for ultra-modern editorial feel
  const chars = Array.from(upper);
  const tracking = fontSize * 0.12;
  const widths = chars.map((c) => ctx.measureText(c).width);
  const totalW = widths.reduce((a, b) => a + b, 0) + tracking * Math.max(0, chars.length - 1);

  let x = centerX - totalW / 2;
  for (let i = 0; i < chars.length; i++) {
    ctx.fillText(chars[i], x + widths[i] / 2, centerY);
    x += widths[i] + tracking;
  }
  ctx.restore();
}

function renderKineticTitle(
  ctx: CanvasRenderingContext2D,
  W: number,
  H: number,
  scene: SceneItem,
  progress: number,
  t: number
): void {
  const isVert = W < H;
  // Continuous gentle floating parallax drift
  const floatY = Math.sin(t * 1.1) * (H * 0.004);
  const safeCenterY = (isVert ? H * 0.4 : H * 0.42) + floatY;

  const badge = scene.mgData?.badge || 'INSIGHT';
  const headline = scene.mgData?.headline || scene.narrationText || 'Scene Highlight';

  const badgeAlpha = easeOutCubic(progress / 0.25);
  drawTrackedBadge(
    ctx,
    badge,
    W / 2,
    safeCenterY - H * 0.13,
    Math.round(W * (isVert ? 0.024 : 0.014)),
    badgeAlpha
  );

  const fontSize = Math.round(W * (isVert ? 0.064 : 0.04));
  ctx.save();
  ctx.font = `700 ${fontSize}px "Hind Siliguri", "Inter", sans-serif`;
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';

  const lines = wrapLines(ctx, headline, W * 0.82, 4);
  const lineH = fontSize * 1.34;
  const startY = safeCenterY - ((lines.length - 1) * lineH) / 2;

  // Staggered mask-clip line reveals
  lines.forEach((line, idx) => {
    const lineStart = 0.08 + idx * 0.11;
    const p = easeOutQuint((progress - lineStart) / 0.34);
    const clipY = startY + idx * lineH - lineH * 0.55;
    const slideOffset = (1 - p) * (lineH * 0.85);

    ctx.save();
    ctx.beginPath();
    ctx.rect(0, clipY, W, lineH * 1.1);
    ctx.clip();

    ctx.globalAlpha *= clamp01(p * 1.3);
    ctx.fillStyle = idx === lines.length - 1 ? LUXURY.goldLight : LUXURY.ivory;
    ctx.fillText(line, W / 2, startY + idx * lineH + slideOffset);
    ctx.restore();
  });

  // Animated champagne-gold hairline expanding from center
  const lineP = easeOutCubic((progress - 0.24) / 0.38);
  const lineW = W * (isVert ? 0.32 : 0.2) * lineP;
  const lineY = startY + (lines.length - 0.3) * lineH + fontSize * 0.38;
  ctx.fillStyle = LUXURY.gold;
  ctx.fillRect(W / 2 - lineW / 2, lineY, lineW, 2);
  ctx.restore();
}

function renderStatCounter(
  ctx: CanvasRenderingContext2D,
  W: number,
  H: number,
  scene: SceneItem,
  progress: number,
  t: number
): void {
  const isVert = W < H;
  const floatY = Math.sin(t * 1.0) * (H * 0.004);
  const centerY = (isVert ? H * 0.39 : H * 0.41) + floatY;
  const badge = scene.mgData?.badge || 'METRIC';
  const statVal = scene.mgData?.highlightValue || '100%';
  const label = scene.mgData?.headline || scene.narrationText || '';

  drawTrackedBadge(
    ctx,
    badge,
    W / 2,
    centerY - H * 0.17,
    Math.round(W * (isVert ? 0.023 : 0.014)),
    easeOutCubic(progress / 0.22)
  );

  // Minimal thin-stroke animated progress ring (#D4AF37)
  const ringR = W * (isVert ? 0.2 : 0.11);
  const ringP = easeOutQuint((progress - 0.05) / 0.52);
  const ringCY = centerY - H * 0.02;

  ctx.save();
  ctx.strokeStyle = 'rgba(255, 255, 255, 0.08)';
  ctx.lineWidth = Math.max(2.5, W * 0.0045);
  ctx.beginPath();
  ctx.arc(W / 2, ringCY, ringR, 0, Math.PI * 2);
  ctx.stroke();

  ctx.strokeStyle = LUXURY.gold;
  ctx.lineCap = 'round';
  ctx.beginPath();
  ctx.arc(W / 2, ringCY, ringR, -Math.PI / 2, -Math.PI / 2 + Math.PI * 2 * (0.85 * ringP));
  ctx.stroke();

  // Subtle breathing scale on metric value
  const pop = easeOutQuint((progress - 0.08) / 0.35);
  const valSize = Math.round(W * (isVert ? 0.088 : 0.05));
  ctx.font = `700 ${valSize}px "Hind Siliguri", "Inter", sans-serif`;
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.save();
  ctx.globalAlpha *= clamp01(pop * 1.4);
  ctx.translate(W / 2, ringCY);
  ctx.scale(0.88 + 0.12 * pop, 0.88 + 0.12 * pop);
  ctx.fillStyle = LUXURY.goldLight;
  ctx.fillText(statVal, 0, 0);
  ctx.restore();

  // Sleek label underneath
  const labelSize = Math.round(W * (isVert ? 0.04 : 0.024));
  ctx.font = `600 ${labelSize}px "Hind Siliguri", "Inter", sans-serif`;
  const lines = wrapLines(ctx, label, W * 0.8, 3);
  const labelStartY = ringCY + ringR + H * 0.055;
  ctx.globalAlpha *= easeOutCubic((progress - 0.18) / 0.28);
  ctx.fillStyle = LUXURY.ivory;
  lines.forEach((line, i) => {
    ctx.fillText(line, W / 2, labelStartY + i * labelSize * 1.35);
  });
  ctx.restore();
}

function renderCalloutCard(
  ctx: CanvasRenderingContext2D,
  W: number,
  H: number,
  scene: SceneItem,
  progress: number,
  t: number
): void {
  const isVert = W < H;
  const floatY = Math.sin(t * 0.95) * (H * 0.004);
  const cardW = W * (isVert ? 0.84 : 0.64);
  const cardH = H * (isVert ? 0.31 : 0.38);
  const cardX = (W - cardW) / 2;
  const cardY = (isVert ? H * 0.4 : H * 0.42) - cardH / 2 + floatY;

  const p = easeOutQuint(progress / 0.38);
  const slideY = (1 - p) * (H * 0.025);

  ctx.save();
  ctx.globalAlpha *= clamp01(p * 1.2);
  ctx.translate(0, slideY);

  // Frosted glass surface + 1px hairline border
  ctx.fillStyle = LUXURY.glassBg;
  ctx.strokeStyle = LUXURY.glassBorder;
  ctx.lineWidth = 1;
  ctx.beginPath();
  ctx.roundRect(cardX, cardY, cardW, cardH, 18);
  ctx.fill();
  ctx.stroke();

  // Thin glowing champagne-gold left accent bar
  const accentH = (cardH - 44) * easeOutCubic((progress - 0.1) / 0.35);
  ctx.fillStyle = LUXURY.gold;
  ctx.fillRect(cardX, cardY + 22, 3, accentH);

  const badge = (scene.mgData?.badge || 'KEY TAKEAWAY').toUpperCase();
  const badgeFont = Math.round(W * (isVert ? 0.023 : 0.014));
  ctx.font = `600 ${badgeFont}px "Inter", "Hind Siliguri", sans-serif`;
  ctx.fillStyle = LUXURY.gold;
  ctx.textAlign = 'left';
  ctx.textBaseline = 'top';
  ctx.fillText(badge, cardX + 32, cardY + 28);

  // Animated gold hairline under badge
  const divW = (cardW - 64) * easeOutCubic((progress - 0.15) / 0.4);
  ctx.fillStyle = LUXURY.hairline;
  ctx.fillRect(cardX + 32, cardY + 28 + badgeFont * 1.6, divW, 1);

  const bodyFont = Math.round(W * (isVert ? 0.044 : 0.027));
  ctx.font = `600 ${bodyFont}px "Hind Siliguri", "Inter", sans-serif`;
  ctx.fillStyle = LUXURY.ivory;
  const text = scene.mgData?.headline || scene.narrationText || '';
  const lines = wrapLines(ctx, text, cardW - 64, 4);
  const textStartY = cardY + 28 + badgeFont * 2.3;
  lines.forEach((line, idx) => {
    ctx.fillText(line, cardX + 32, textStartY + idx * bodyFont * 1.38);
  });
  ctx.restore();
}

function renderBulletList(
  ctx: CanvasRenderingContext2D,
  W: number,
  H: number,
  scene: SceneItem,
  progress: number,
  t: number
): void {
  const isVert = W < H;
  const floatY = Math.sin(t * 0.9) * (H * 0.003);
  const title = scene.mgData?.headline || scene.mgData?.badge || 'KEY POINTS';
  const items =
    scene.mgData?.items && scene.mgData.items.length > 0
      ? scene.mgData.items.slice(0, 3)
      : [scene.narrationText || 'Point 01'];

  const listW = W * (isVert ? 0.84 : 0.64);
  const startX = (W - listW) / 2;
  const topY = (isVert ? H * 0.21 : H * 0.19) + floatY;

  const titleFont = Math.round(W * (isVert ? 0.042 : 0.026));
  const itemFont = Math.round(W * (isVert ? 0.036 : 0.022));

  ctx.save();
  ctx.font = `700 ${titleFont}px "Hind Siliguri", "Inter", sans-serif`;
  ctx.fillStyle = LUXURY.goldLight;
  ctx.textAlign = 'left';
  ctx.textBaseline = 'middle';
  ctx.globalAlpha *= easeOutCubic(progress / 0.22);
  ctx.fillText(title, startX, topY);
  ctx.restore();

  const rowH = H * (isVert ? 0.095 : 0.125);
  items.forEach((item, idx) => {
    const delay = 0.1 + idx * 0.16;
    const p = easeOutQuint((progress - delay) / 0.3);
    const slideX = (1 - p) * (W * 0.05);
    const y = topY + H * 0.065 + idx * (rowH + H * 0.014);

    ctx.save();
    ctx.globalAlpha *= clamp01(p * 1.3);

    // Subtle frosted row
    ctx.fillStyle = LUXURY.glassBg;
    ctx.strokeStyle = LUXURY.glassBorder;
    ctx.lineWidth = 1;
    ctx.beginPath();
    ctx.roundRect(startX + slideX, y, listW, rowH, 14);
    ctx.fill();
    ctx.stroke();

    // 01, 02, 03 in thin champagne gold
    const numFont = Math.round(itemFont * 0.9);
    ctx.font = `600 ${numFont}px "Inter", sans-serif`;
    ctx.fillStyle = LUXURY.gold;
    ctx.textAlign = 'left';
    ctx.textBaseline = 'middle';
    ctx.fillText(`0${idx + 1}`, startX + slideX + 22, y + rowH / 2);

    // Thin vertical hairline separator
    ctx.fillStyle = LUXURY.hairline;
    ctx.fillRect(startX + slideX + 22 + numFont * 2.1, y + rowH * 0.25, 1, rowH * 0.5);

    ctx.font = `600 ${itemFont}px "Hind Siliguri", "Inter", sans-serif`;
    ctx.fillStyle = LUXURY.ivory;
    const textX = startX + slideX + 22 + numFont * 2.8;
    const lines = wrapLines(ctx, item, listW - (textX - (startX + slideX)) - 20, 2);
    const textY = lines.length > 1 ? y + rowH / 2 - itemFont * 0.55 : y + rowH / 2;
    lines.forEach((l, li) => {
      ctx.fillText(l, textX, textY + li * itemFont * 1.28);
    });
    ctx.restore();
  });
}

function renderComparison(
  ctx: CanvasRenderingContext2D,
  W: number,
  H: number,
  scene: SceneItem,
  progress: number,
  t: number
): void {
  const isVert = W < H;
  const floatY = Math.sin(t * 0.95) * (H * 0.003);
  const leftText = scene.mgData?.leftLabel || scene.mgData?.items?.[0] || 'Conventional';
  const rightText = scene.mgData?.rightLabel || scene.mgData?.items?.[1] || 'Modern Approach';
  const title = scene.mgData?.headline || scene.mgData?.badge || 'PERSPECTIVE';

  drawTrackedBadge(
    ctx,
    title,
    W / 2,
    (isVert ? H * 0.19 : H * 0.18) + floatY,
    Math.round(W * (isVert ? 0.024 : 0.015)),
    easeOutCubic(progress / 0.22)
  );

  const cardFont = Math.round(W * (isVert ? 0.038 : 0.024));
  const p1 = easeOutQuint((progress - 0.08) / 0.32);
  const p2 = easeOutQuint((progress - 0.24) / 0.32);

  if (isVert) {
    const cardW = W * 0.84;
    const cardH = H * 0.155;
    const x = (W - cardW) / 2;
    const y1 = H * 0.25 + floatY;
    const y2 = H * 0.435 + floatY;

    [
      {
        y: y1,
        text: leftText,
        p: p1,
        border: LUXURY.glassBorder,
        textColor: LUXURY.slate,
        tag: 'BEFORE',
        tagColor: LUXURY.slate,
      },
      {
        y: y2,
        text: rightText,
        p: p2,
        border: 'rgba(212, 175, 55, 0.55)',
        textColor: LUXURY.ivory,
        tag: 'ELEVATED',
        tagColor: LUXURY.gold,
      },
    ].forEach((c) => {
      ctx.save();
      ctx.globalAlpha *= clamp01(c.p * 1.2);
      const dy = (1 - c.p) * 22;
      ctx.fillStyle = LUXURY.glassBg;
      ctx.strokeStyle = c.border;
      ctx.lineWidth = 1;
      ctx.beginPath();
      ctx.roundRect(x, c.y + dy, cardW, cardH, 16);
      ctx.fill();
      ctx.stroke();

      ctx.font = `600 ${Math.round(cardFont * 0.55)}px "Inter", sans-serif`;
      ctx.fillStyle = c.tagColor;
      ctx.textAlign = 'left';
      ctx.textBaseline = 'top';
      ctx.fillText(c.tag, x + 26, c.y + dy + 18);

      ctx.font = `600 ${cardFont}px "Hind Siliguri", "Inter", sans-serif`;
      ctx.fillStyle = c.textColor;
      const lines = wrapLines(ctx, c.text, cardW - 52, 3);
      lines.forEach((l, li) =>
        ctx.fillText(l, x + 26, c.y + dy + 22 + cardFont * 0.9 + li * cardFont * 1.3)
      );
      ctx.restore();
    });
  } else {
    const cardW = W * 0.37;
    const cardH = H * 0.34;
    const y = H * 0.26 + floatY;
    const x1 = W * 0.11;
    const x2 = W * 0.52;

    [
      {
        x: x1,
        text: leftText,
        p: p1,
        border: LUXURY.glassBorder,
        textColor: LUXURY.slate,
        tag: 'BEFORE',
        tagColor: LUXURY.slate,
      },
      {
        x: x2,
        text: rightText,
        p: p2,
        border: 'rgba(212, 175, 55, 0.55)',
        textColor: LUXURY.ivory,
        tag: 'ELEVATED',
        tagColor: LUXURY.gold,
      },
    ].forEach((c) => {
      ctx.save();
      ctx.globalAlpha *= clamp01(c.p * 1.2);
      const dy = (1 - c.p) * 22;
      ctx.fillStyle = LUXURY.glassBg;
      ctx.strokeStyle = c.border;
      ctx.lineWidth = 1;
      ctx.beginPath();
      ctx.roundRect(c.x, y + dy, cardW, cardH, 16);
      ctx.fill();
      ctx.stroke();

      ctx.font = `600 ${Math.round(cardFont * 0.58)}px "Inter", sans-serif`;
      ctx.fillStyle = c.tagColor;
      ctx.textAlign = 'left';
      ctx.textBaseline = 'top';
      ctx.fillText(c.tag, c.x + 26, y + dy + 22);

      ctx.font = `600 ${cardFont}px "Hind Siliguri", "Inter", sans-serif`;
      ctx.fillStyle = c.textColor;
      const lines = wrapLines(ctx, c.text, cardW - 52, 4);
      lines.forEach((l, li) =>
        ctx.fillText(l, c.x + 26, y + dy + 26 + cardFont * 1.0 + li * cardFont * 1.32)
      );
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
  drawLuxuryBackground(ctx, canvasW, canvasH, t);

  const template: MgTemplate = scene.mgTemplate || 'kinetic_title';
  switch (template) {
    case 'stat_counter':
      renderStatCounter(ctx, canvasW, canvasH, scene, progress, t);
      break;
    case 'callout_card':
      renderCalloutCard(ctx, canvasW, canvasH, scene, progress, t);
      break;
    case 'bullet_list':
      renderBulletList(ctx, canvasW, canvasH, scene, progress, t);
      break;
    case 'comparison':
      renderComparison(ctx, canvasW, canvasH, scene, progress, t);
      break;
    case 'kinetic_title':
    default:
      renderKineticTitle(ctx, canvasW, canvasH, scene, progress, t);
      break;
  }
  ctx.restore();
}
