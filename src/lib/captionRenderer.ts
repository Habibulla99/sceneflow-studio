import type { CameraMotion, CaptionStyle, SceneItem, WhisperSegment } from '../types';

export function easeInOutSine(t: number): number {
  const clamped = Math.max(0, Math.min(1, t));
  return -(Math.cos(Math.PI * clamped) - 1) / 2;
}

export function drawCoverWithKenBurns(
  ctx: CanvasRenderingContext2D,
  img: HTMLImageElement,
  canvasW: number,
  canvasH: number,
  progress: number, // 0..1
  motion: CameraMotion,
  alpha = 1
): void {
  if (!img.naturalWidth || !img.naturalHeight) return;

  ctx.save();
  ctx.globalAlpha = alpha;

  const eased = easeInOutSine(progress);
  const imgAspect = img.naturalWidth / img.naturalHeight;
  const canvasAspect = canvasW / canvasH;

  // object-fit: cover math
  let baseW: number;
  let baseH: number;
  if (imgAspect > canvasAspect) {
    baseH = canvasH;
    baseW = canvasH * imgAspect;
  } else {
    baseW = canvasW;
    baseH = canvasW / imgAspect;
  }

  let scale = 1.0;
  let offsetX = 0;
  const maxPan = 0.05; // 10% total travel (-5% to +5%)

  switch (motion) {
    case 'zoom_in':
      scale = 1.0 + 0.11 * eased;
      break;
    case 'zoom_out':
      scale = 1.11 - 0.11 * eased;
      break;
    case 'pan_left':
      scale = 1.1;
      offsetX = canvasW * maxPan * (1 - 2 * eased);
      break;
    case 'pan_right':
      scale = 1.1;
      offsetX = canvasW * maxPan * (-1 + 2 * eased);
      break;
  }

  const drawW = baseW * scale;
  const drawH = baseH * scale;
  const x = (canvasW - drawW) / 2 + offsetX;
  const y = (canvasH - drawH) / 2;

  ctx.drawImage(img, x, y, drawW, drawH);
  ctx.restore();
}

function splitIntoWordChunks(text: string, wordsPerChunk = 4): string[][] {
  const words = text.trim().split(/\s+/).filter(Boolean);
  if (words.length === 0) return [];
  const chunks: string[][] = [];
  for (let i = 0; i < words.length; i += wordsPerChunk) {
    chunks.push(words.slice(i, i + wordsPerChunk));
  }
  return chunks;
}

export function drawReelsCaption(
  ctx: CanvasRenderingContext2D,
  text: string,
  t: number,
  segStart: number,
  segEnd: number,
  canvasW: number,
  canvasH: number,
  style: CaptionStyle
): void {
  if (style === 'off' || !text.trim()) return;

  const chunks = splitIntoWordChunks(text, 4);
  if (chunks.length === 0) return;

  const totalDur = Math.max(0.4, segEnd - segStart);
  const segProgress = Math.max(0, Math.min(0.9999, (t - segStart) / totalDur));

  const chunkIdx = Math.min(chunks.length - 1, Math.floor(segProgress * chunks.length));
  const activeChunk = chunks[chunkIdx];

  const chunkLocalProgress = segProgress * chunks.length - chunkIdx;
  const activeWordIdx = Math.min(
    activeChunk.length - 1,
    Math.floor(chunkLocalProgress * activeChunk.length)
  );
  const wordLocalProgress = chunkLocalProgress * activeChunk.length - activeWordIdx;

  // Subtle bounce on the active spoken word
  const bounce = 1 + 0.12 * Math.sin(Math.min(1, wordLocalProgress) * Math.PI);

  ctx.save();
  const isVertical = canvasW < canvasH;
  const baseFontSize =
    style === 'bold_pop'
      ? Math.round(canvasW * (isVertical ? 0.052 : 0.032))
      : Math.round(canvasW * (isVertical ? 0.044 : 0.027));

  const fontSpec = `800 ${baseFontSize}px "Hind Siliguri", "Inter", sans-serif`;
  ctx.font = fontSpec;
  ctx.textBaseline = 'middle';
  ctx.textAlign = 'left';

  const spaceW = ctx.measureText(' ').width * 1.15;
  const wordWidths = activeChunk.map((w) => ctx.measureText(w).width);
  const totalWidth =
    wordWidths.reduce((sum, w) => sum + w, 0) + spaceW * Math.max(0, activeChunk.length - 1);

  const maxAllowedW = canvasW * 0.88;
  const fitScale = totalWidth > maxAllowedW ? maxAllowedW / totalWidth : 1;
  const effectiveFontSize = Math.round(baseFontSize * fitScale);

  ctx.font = `800 ${effectiveFontSize}px "Hind Siliguri", "Inter", sans-serif`;
  const scaledSpaceW = ctx.measureText(' ').width * 1.15;
  const scaledWidths = activeChunk.map((w) => ctx.measureText(w).width);
  const scaledTotalW =
    scaledWidths.reduce((sum, w) => sum + w, 0) +
    scaledSpaceW * Math.max(0, activeChunk.length - 1);

  const anchorY = isVertical ? canvasH * 0.78 : canvasH * 0.83;
  const startX = (canvasW - scaledTotalW) / 2;

  if (style === 'highlight_pill' || style === 'clean_minimal') {
    const padX = effectiveFontSize * 0.55;
    const padY = effectiveFontSize * 0.38;
    const boxW = scaledTotalW + padX * 2;
    const boxH = effectiveFontSize * 1.35 + padY * 2;
    const boxX = (canvasW - boxW) / 2;
    const boxY = anchorY - boxH / 2;

    ctx.fillStyle =
      style === 'highlight_pill' ? 'rgba(9, 9, 11, 0.78)' : 'rgba(9, 9, 11, 0.62)';
    ctx.beginPath();
    ctx.roundRect(boxX, boxY, boxW, boxH, effectiveFontSize * 0.36);
    ctx.fill();

    if (style === 'highlight_pill') {
      ctx.strokeStyle = 'rgba(255, 255, 255, 0.16)';
      ctx.lineWidth = Math.max(1.5, effectiveFontSize * 0.04);
      ctx.stroke();
    }
  }

  let cursorX = startX;
  for (let i = 0; i < activeChunk.length; i++) {
    const word = activeChunk[i];
    const wWidth = scaledWidths[i];
    const isActive = i === activeWordIdx;

    ctx.save();
    const wordCenterX = cursorX + wWidth / 2;
    ctx.translate(wordCenterX, anchorY);
    if (isActive && style !== 'clean_minimal') {
      ctx.scale(bounce, bounce);
    }

    if (style === 'highlight_pill' && isActive) {
      const pillPadX = effectiveFontSize * 0.22;
      const pillPadY = effectiveFontSize * 0.18;
      ctx.fillStyle = '#7c3aed';
      ctx.beginPath();
      ctx.roundRect(
        -wWidth / 2 - pillPadX,
        -effectiveFontSize * 0.62 - pillPadY * 0.3,
        wWidth + pillPadX * 2,
        effectiveFontSize * 1.24 + pillPadY * 0.6,
        effectiveFontSize * 0.22
      );
      ctx.fill();
    }

    if (style === 'bold_pop') {
      ctx.lineJoin = 'round';
      ctx.miterLimit = 2;
      ctx.strokeStyle = 'rgba(0, 0, 0, 0.92)';
      ctx.lineWidth = Math.max(4, effectiveFontSize * 0.18);
      ctx.shadowColor = 'rgba(0, 0, 0, 0.85)';
      ctx.shadowBlur = effectiveFontSize * 0.25;
      ctx.shadowOffsetY = effectiveFontSize * 0.08;
      ctx.strokeText(word, -wWidth / 2, 0);
      ctx.fillStyle = isActive ? '#fde047' : '#ffffff';
      ctx.fillText(word, -wWidth / 2, 0);
    } else if (style === 'highlight_pill') {
      ctx.fillStyle = isActive ? '#ffffff' : '#e4e4e7';
      ctx.fillText(word, -wWidth / 2, 0);
    } else {
      // clean_minimal
      ctx.fillStyle = isActive ? '#22d3ee' : '#f4f4f5';
      ctx.fillText(word, -wWidth / 2, 0);
    }

    ctx.restore();
    cursorX += wWidth + scaledSpaceW;
  }

  ctx.restore();
}

export interface CompositionFrameOptions {
  ctx: CanvasRenderingContext2D;
  canvasW: number;
  canvasH: number;
  t: number;
  scenes: SceneItem[];
  images: HTMLImageElement[];
  transcriptSegments: WhisperSegment[];
  captionStyle: CaptionStyle;
  crossfadeSec?: number;
}

export function renderCompositionFrame(opts: CompositionFrameOptions): void {
  const {
    ctx,
    canvasW,
    canvasH,
    t,
    scenes,
    images,
    transcriptSegments,
    captionStyle,
    crossfadeSec = 0.35,
  } = opts;

  ctx.fillStyle = '#09090b';
  ctx.fillRect(0, 0, canvasW, canvasH);

  if (scenes.length === 0 || images.length === 0) return;

  let sceneIdx = scenes.findIndex((s) => t >= s.startSec && t < s.endSec);
  if (sceneIdx === -1) {
    sceneIdx = t < scenes[0].startSec ? 0 : scenes.length - 1;
  }

  const scene = scenes[sceneIdx];
  const sceneDur = Math.max(0.5, scene.endSec - scene.startSec);
  const sceneProgress = Math.min(1, Math.max(0, (t - scene.startSec) / sceneDur));

  if (images[sceneIdx]) {
    drawCoverWithKenBurns(
      ctx,
      images[sceneIdx],
      canvasW,
      canvasH,
      sceneProgress,
      scene.cameraMotion,
      1
    );
  }

  // Smooth 0.35s crossfade into next scene
  if (sceneIdx + 1 < scenes.length && images[sceneIdx + 1]) {
    const timeToEnd = scene.endSec - t;
    if (timeToEnd >= 0 && timeToEnd <= crossfadeSec) {
      const fadeAlpha = easeInOutSine(1 - timeToEnd / crossfadeSec);
      drawCoverWithKenBurns(
        ctx,
        images[sceneIdx + 1],
        canvasW,
        canvasH,
        0,
        scenes[sceneIdx + 1].cameraMotion,
        fadeAlpha
      );
    }
  }

  if (captionStyle !== 'off') {
    const activeSeg = transcriptSegments.find((seg) => t >= seg.start && t <= seg.end);
    const captionText = activeSeg?.text || scene.narrationText;
    const segStart = activeSeg ? activeSeg.start : scene.startSec;
    const segEnd = activeSeg ? activeSeg.end : scene.endSec;

    if (captionText) {
      drawReelsCaption(ctx, captionText, t, segStart, segEnd, canvasW, canvasH, captionStyle);
    }
  }
}
