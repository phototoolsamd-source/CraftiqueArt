import {
  FRAME_COLOR_OPTIONS,
  FrameColorId,
  FrameDesignTextValues,
  FrameLayoutDefinition,
  FramePhotoSlot,
  SlotPhotoTransform,
  THEME_BG_IMAGES,
  getDefaultTextValues,
  getSamplePhotoUrlsForLayout
} from '../data/frameLayouts';
import { getSamplePhotosForV2, isV2Layout } from '../data/frameLayoutsV2';
import { renderV2FrameToCanvas } from './frameRendererV2';

export interface RenderFrameOptions {
  canvas: HTMLCanvasElement;
  layout: FrameLayoutDefinition;
  images: Record<string, HTMLImageElement | undefined>;
  transforms: Record<string, SlotPhotoTransform | undefined>;
  textValues: FrameDesignTextValues;
  frameColor: FrameColorId;
  /** Real background artwork image (loaded from THEME_BG_IMAGES) */
  bgImage?: HTMLImageElement | null;
  /** If true, renders realistic mitered physical frame molding around artwork */
  showOuterFrame?: boolean;
  /** If true, highlights active slot with dashed outline for editing */
  activeSlotId?: string | null;
  /** If true, renders subtle slot numbers / camera prompts on empty slots */
  showPlaceholders?: boolean;
  /** Logical canvas width in px (height derived from orientation/aspect) */
  widthPx?: number;
  heightPx?: number;
  /** Optional watermark string (used for downloadable low-res sample preview) */
  watermarkText?: string;
}

const FONT_SCRIPT = '"Great Vibes", "Apple Chancery", Georgia, serif';
const FONT_SERIF = '"Playfair Display", Georgia, serif';
const FONT_QUOTE = '"Cormorant Garamond", Georgia, serif';
const FONT_SANS = '"Montserrat", Inter, system-ui, sans-serif';

const MONTH_NAMES = [
  'JANUARY', 'FEBRUARY', 'MARCH', 'APRIL', 'MAY', 'JUNE',
  'JULY', 'AUGUST', 'SEPTEMBER', 'OCTOBER', 'NOVEMBER', 'DECEMBER'
];
const SHORT_MONTHS = ['JAN', 'FEB', 'MAR', 'APR', 'MAY', 'JUN', 'JUL', 'AUG', 'SEP', 'OCT', 'NOV', 'DEC'];
const DAY_LETTERS = ['S', 'M', 'T', 'W', 'T', 'F', 'S'];

// Shared in-memory image cache for backgrounds & sample photos
const imageCache = new Map<string, Promise<HTMLImageElement | null>>();

export function loadCachedImage(url: string): Promise<HTMLImageElement | null> {
  if (!url) return Promise.resolve(null);
  const existing = imageCache.get(url);
  if (existing) return existing;

  const promise = new Promise<HTMLImageElement | null>((resolve) => {
    const img = new Image();
    img.crossOrigin = 'anonymous';
    img.onload = () => resolve(img);
    img.onerror = () => resolve(null);
    img.src = url;
  });
  imageCache.set(url, promise);
  return promise;
}

let fontsReadyPromise: Promise<void> | null = null;
export function waitForFrameFonts(): Promise<void> {
  if (typeof document === 'undefined' || !('fonts' in document)) return Promise.resolve();
  if (fontsReadyPromise) return fontsReadyPromise;
  fontsReadyPromise = Promise.allSettled([
    document.fonts.load('400 48px "Great Vibes"'),
    document.fonts.load('400 48px "Allura"'),
    document.fonts.load('400 48px "Sacramento"'),
    document.fonts.load('600 28px "Fredoka"'),
    document.fonts.load('700 32px "Playfair Display"'),
    document.fonts.load('italic 600 24px "Cormorant Garamond"'),
    document.fonts.load('600 16px "Montserrat"')
  ]).then(() => undefined);
  return fontsReadyPromise;
}

function parseDateSafe(dateStr?: string): { year: number; month: number; day: number } {
  if (dateStr && /^\d{4}-\d{2}-\d{2}$/.test(dateStr)) {
    const [y, m, d] = dateStr.split('-').map(Number);
    return { year: y, month: m - 1, day: d };
  }
  const now = new Date();
  return { year: now.getFullYear(), month: now.getMonth(), day: now.getDate() };
}

function formatReadableDate(dateStr?: string): string {
  const { year, month, day } = parseDateSafe(dateStr);
  return `${String(day).padStart(2, '0')} ${SHORT_MONTHS[month]} ${year}`;
}

export function traceSlotShape(
  ctx: CanvasRenderingContext2D,
  slot: FramePhotoSlot,
  w: number,
  h: number
): void {
  const minSide = Math.min(w, h);
  ctx.beginPath();

  if (slot.shape === 'circle') {
    ctx.ellipse(0, 0, w / 2, h / 2, 0, 0, Math.PI * 2);
  } else if (slot.shape === 'hexagon') {
    const rx = w / 2;
    const ry = h / 2;
    for (let i = 0; i < 6; i++) {
      const angle = (Math.PI / 3) * i - Math.PI / 2;
      const px = rx * Math.cos(angle);
      const py = ry * Math.sin(angle);
      if (i === 0) ctx.moveTo(px, py);
      else ctx.lineTo(px, py);
    }
    ctx.closePath();
  } else if (slot.shape === 'scallop') {
    const lobes = 12;
    const rx = w * 0.445;
    const ry = h * 0.445;
    const amp = minSide * 0.052;
    const steps = 160;
    for (let i = 0; i <= steps; i++) {
      const t = (i / steps) * Math.PI * 2;
      const bump = Math.abs(Math.sin((lobes * t) / 2)) * amp;
      const px = (rx + bump) * Math.cos(t);
      const py = (ry + bump) * Math.sin(t);
      if (i === 0) ctx.moveTo(px, py);
      else ctx.lineTo(px, py);
    }
    ctx.closePath();
  } else if (slot.shape === 'rounded' || slot.shape === 'polaroid') {
    const r = slot.shape === 'polaroid'
      ? Math.min(minSide * 0.015, 6)
      : Math.min((slot.cornerRadius ?? 0.04) * minSide, minSide * 0.3);
    const hw = w / 2;
    const hh = h / 2;
    ctx.moveTo(-hw + r, -hh);
    ctx.lineTo(hw - r, -hh);
    ctx.quadraticCurveTo(hw, -hh, hw, -hh + r);
    ctx.lineTo(hw, hh - r);
    ctx.quadraticCurveTo(hw, hh, hw - r, hh);
    ctx.lineTo(-hw + r, hh);
    ctx.quadraticCurveTo(-hw, hh, -hw, hh - r);
    ctx.lineTo(-hw, -hh + r);
    ctx.quadraticCurveTo(-hw, -hh, -hw + r, -hh);
    ctx.closePath();
  } else {
    ctx.rect(-w / 2, -h / 2, w, h);
  }
}

function drawWrappedText(
  ctx: CanvasRenderingContext2D,
  text: string,
  cx: number,
  cy: number,
  maxWidth: number,
  lineHeight: number,
  maxLines = 3
): number {
  const words = String(text || '').trim().split(/\s+/).filter(Boolean);
  if (words.length === 0) return 0;

  const lines: string[] = [];
  let line = words[0];
  for (let i = 1; i < words.length; i++) {
    const candidate = `${line} ${words[i]}`;
    if (ctx.measureText(candidate).width <= maxWidth) {
      line = candidate;
    } else {
      lines.push(line);
      line = words[i];
      if (lines.length === maxLines - 1) break;
    }
  }
  if (lines.length < maxLines) {
    const usedWords = lines.join(' ').split(/\s+/).filter(Boolean).length;
    if (lines.length === maxLines - 1 && usedWords < words.length) {
      let lastLine = words.slice(usedWords).join(' ');
      while (ctx.measureText(lastLine).width > maxWidth && lastLine.length > 4) {
        lastLine = lastLine.slice(0, -2) + '…';
      }
      lines.push(lastLine);
    } else {
      lines.push(line);
    }
  }

  const totalH = (lines.length - 1) * lineHeight;
  lines.forEach((ln, idx) => {
    ctx.fillText(ln, cx, cy - totalH / 2 + idx * lineHeight);
  });
  return lines.length;
}

function drawHeart(ctx: CanvasRenderingContext2D, x: number, y: number, size: number, color: string): void {
  ctx.save();
  ctx.translate(x, y);
  ctx.fillStyle = color;
  ctx.beginPath();
  ctx.moveTo(0, size * 0.35);
  ctx.bezierCurveTo(-size, -size * 0.3, -size * 0.55, -size, 0, -size * 0.35);
  ctx.bezierCurveTo(size * 0.55, -size, size, -size * 0.3, 0, size * 0.35);
  ctx.closePath();
  ctx.fill();
  ctx.restore();
}

function drawGoldDivider(ctx: CanvasRenderingContext2D, cx: number, y: number, halfWidth: number, color: string): void {
  ctx.save();
  const grad = ctx.createLinearGradient(cx - halfWidth, y, cx + halfWidth, y);
  grad.addColorStop(0, 'rgba(255,255,255,0)');
  grad.addColorStop(0.5, color);
  grad.addColorStop(1, 'rgba(255,255,255,0)');
  ctx.strokeStyle = grad;
  ctx.lineWidth = Math.max(1.2, halfWidth * 0.015);
  ctx.beginPath();
  ctx.moveTo(cx - halfWidth, y);
  ctx.lineTo(cx + halfWidth, y);
  ctx.stroke();

  // Tiny center diamond
  ctx.fillStyle = color;
  const d = Math.max(2.5, halfWidth * 0.042);
  ctx.beginPath();
  ctx.moveTo(cx, y - d);
  ctx.lineTo(cx + d * 1.2, y);
  ctx.lineTo(cx, y + d);
  ctx.lineTo(cx - d * 1.2, y);
  ctx.closePath();
  ctx.fill();
  ctx.restore();
}

function drawCoverImage(ctx: CanvasRenderingContext2D, img: HTMLImageElement, x: number, y: number, w: number, h: number): void {
  const scale = Math.max(w / img.naturalWidth, h / img.naturalHeight);
  const dw = img.naturalWidth * scale;
  const dh = img.naturalHeight * scale;
  ctx.drawImage(img, x + (w - dw) / 2, y + (h - dh) / 2, dw, dh);
}

function drawThemeBackground(
  ctx: CanvasRenderingContext2D,
  layout: FrameLayoutDefinition,
  W: number,
  H: number,
  bgImage?: HTMLImageElement | null
): void {
  const minSide = Math.min(W, H);
  ctx.save();

  // Use real studio-grade artwork texture whenever available
  if (bgImage && bgImage.complete && bgImage.naturalWidth > 0) {
    drawCoverImage(ctx, bgImage, 0, 0, W, H);
  } else {
    // Clean fallback tones while image loads
    const fallbacks: Record<string, [string, string]> = {
      sparkle_dark: ['#12100e', '#1c1814'],
      ivory_floral: ['#fffdf8', '#f6efe4'],
      cream_pastel_hex: ['#fdf8f0', '#f4e6d8'],
      minimal_white: ['#fdfcf9', '#f7f4ee'],
      gallery_border: ['#fdfcf9', '#f6f2eb'],
      warm_bokeh: ['#2a1b10', '#0f0a06'],
      monochrome_grid: ['#09090b', '#09090b'],
      starry_night: ['#0b1224', '#16203a'],
      floral_calendar: ['#fff8f2', '#f7ece4'],
      charcoal_gold: ['#17171a', '#0c0a09'],
      blossom_pink: ['#fff1f5', '#fbcfe8'],
      family_white: ['#fcfbf8', '#f5f1ea'],
      baby_blue: ['#e0f2fe', '#c8e9fc'],
      baby_pink: ['#fff1f2', '#fde2eb'],
      sweet_heart: ['#fff5f7', '#fceef1']
    };
    const [c1, c2] = fallbacks[layout.theme] || ['#fdfcf9', '#f3ede3'];
    const grad = ctx.createLinearGradient(0, 0, 0, H);
    grad.addColorStop(0, c1);
    grad.addColorStop(1, c2);
    ctx.fillStyle = grad;
    ctx.fillRect(0, 0, W, H);
  }

  // Subtle designer hairline borders matching each theme
  if (layout.theme === 'cream_pastel_hex') {
    ctx.strokeStyle = 'rgba(180,130,52,0.34)';
    ctx.lineWidth = Math.max(1.2, minSide * 0.0028);
    ctx.strokeRect(W * 0.036, H * 0.03, W * 0.928, H * 0.94);
  } else if (layout.theme === 'charcoal_gold') {
    ctx.strokeStyle = 'rgba(219,181,88,0.42)';
    ctx.lineWidth = Math.max(1.2, minSide * 0.0028);
    ctx.strokeRect(W * 0.03, H * 0.025, W * 0.94, H * 0.95);
  } else if (layout.theme === 'floral_calendar') {
    ctx.strokeStyle = 'rgba(159,18,57,0.22)';
    ctx.lineWidth = Math.max(1.2, minSide * 0.0028);
    ctx.strokeRect(W * 0.036, H * 0.028, W * 0.928, H * 0.944);
  } else if (layout.theme === 'sweet_heart') {
    ctx.strokeStyle = 'rgba(225,29,72,0.22)';
    ctx.lineWidth = Math.max(1.2, minSide * 0.003);
    ctx.strokeRect(W * 0.045, H * 0.036, W * 0.91, H * 0.928);
  } else if (layout.theme === 'minimal_white' || layout.theme === 'gallery_border') {
    // Subtle museum mat inner bevel line
    ctx.strokeStyle = 'rgba(168,162,158,0.28)';
    ctx.lineWidth = Math.max(1, minSide * 0.002);
    ctx.strokeRect(W * 0.04, H * 0.032, W * 0.92, H * 0.936);
  } else if (layout.theme === 'family_white') {
    ctx.strokeStyle = 'rgba(107,114,92,0.25)';
    ctx.lineWidth = Math.max(1, minSide * 0.0022);
    ctx.strokeRect(W * 0.024, H * 0.028, W * 0.952, H * 0.944);
  }

  ctx.restore();
}

function drawSlotPhoto(
  ctx: CanvasRenderingContext2D,
  slot: FramePhotoSlot,
  slotIdx: number,
  image: HTMLImageElement | undefined,
  transform: SlotPhotoTransform | undefined,
  W: number,
  H: number,
  isActive: boolean,
  showPlaceholders: boolean,
  theme: string
): void {
  const minSide = Math.min(W, H);
  const sw = slot.w * W;
  const sh = slot.h * H;
  const cx = (slot.x + slot.w / 2) * W;
  const cy = (slot.y + slot.h / 2) * H;
  const rotRad = ((slot.rotation || 0) * Math.PI) / 180;

  ctx.save();
  ctx.translate(cx, cy);
  ctx.rotate(rotRad);

  // Soft layered studio drop shadow
  if (slot.shadow) {
    ctx.save();
    ctx.shadowColor = 'rgba(0,0,0,0.32)';
    ctx.shadowBlur = minSide * 0.028;
    ctx.shadowOffsetX = 0;
    ctx.shadowOffsetY = minSide * 0.011;
    ctx.fillStyle = slot.borderColor || '#ffffff';
    traceSlotShape(ctx, slot, sw, sh);
    ctx.fill();
    ctx.restore();
  }

  // Polaroid outer warm paper frame
  const isPolaroid = slot.shape === 'polaroid';
  const padSide = isPolaroid ? Math.min(sw, sh) * 0.048 : (slot.borderWidth || 0) * minSide;
  const padBottom = isPolaroid ? sh * 0.145 : padSide;

  if (padSide > 0 || isPolaroid) {
    ctx.fillStyle = slot.borderColor || '#ffffff';
    traceSlotShape(ctx, slot, sw, sh);
    ctx.fill();
    // Hairline subtle edge on white frames so they stand out cleanly on cream backgrounds
    if ((slot.borderColor || '#ffffff').toLowerCase().startsWith('#f') || (slot.borderColor || '#ffffff').toLowerCase().startsWith('#w')) {
      ctx.strokeStyle = 'rgba(120,113,108,0.16)';
      ctx.lineWidth = Math.max(0.8, minSide * 0.0014);
      traceSlotShape(ctx, slot, sw, sh);
      ctx.stroke();
    }
  }

  const iw = Math.max(4, sw - padSide * 2);
  const ih = Math.max(4, sh - padSide - padBottom);
  const innerOffsetY = isPolaroid ? (padSide - padBottom) / 2 : 0;

  // Clip inner photo area
  ctx.save();
  ctx.translate(0, innerOffsetY);
  traceSlotShape(ctx, slot, iw, ih);
  ctx.clip();

  if (image && image.complete && image.naturalWidth > 0) {
    const tr = transform || { panX: 0, panY: 0, zoom: 1, rotation: 0 };
    const photoRotRad = ((tr.rotation || 0) * Math.PI) / 180;
    const swapped = Math.abs(tr.rotation || 0) % 180 === 90;
    const natW = swapped ? image.naturalHeight : image.naturalWidth;
    const natH = swapped ? image.naturalWidth : image.naturalHeight;

    const coverScale = Math.max(iw / natW, ih / natH);
    const drawScale = coverScale * Math.max(1, tr.zoom || 1);
    const dw = image.naturalWidth * drawScale;
    const dh = image.naturalHeight * drawScale;

    const ox = (tr.panX || 0) * iw * 0.5;
    const oy = (tr.panY || 0) * ih * 0.5;

    if (slot.grayscale) {
      ctx.filter = 'grayscale(100%) contrast(1.08) brightness(0.92)';
    }

    ctx.translate(ox, oy);
    ctx.rotate(photoRotRad);
    ctx.drawImage(image, -dw / 2, -dh / 2, dw, dh);
    ctx.filter = 'none';
  } else {
    const isDarkTheme = ['sparkle_dark', 'warm_bokeh', 'monochrome_grid', 'starry_night', 'charcoal_gold'].includes(theme);
    ctx.fillStyle = isDarkTheme ? 'rgba(38,34,30,0.92)' : 'rgba(241,235,226,0.92)';
    ctx.fillRect(-iw / 2, -ih / 2, iw, ih);

    // Subtle dashed inner upload guide
    if (showPlaceholders) {
      ctx.strokeStyle = isDarkTheme ? 'rgba(245,196,81,0.32)' : 'rgba(180,83,9,0.24)';
      ctx.lineWidth = Math.max(1, minSide * 0.0022);
      ctx.setLineDash([minSide * 0.012, minSide * 0.008]);
      ctx.strokeRect(-iw / 2 + 6, -ih / 2 + 6, Math.max(0, iw - 12), Math.max(0, ih - 12));
      ctx.setLineDash([]);

      const fSize = Math.max(10, Math.min(iw, ih) * 0.14);
      ctx.fillStyle = isDarkTheme ? '#fde68a' : '#92400e';
      ctx.font = `700 ${fSize}px ${FONT_SANS}`;
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.fillText(`+${slotIdx + 1}`, 0, -fSize * 0.36);
      ctx.fillStyle = isDarkTheme ? 'rgba(255,255,255,0.68)' : 'rgba(68,64,60,0.72)';
      ctx.font = `600 ${Math.max(8, fSize * 0.44)}px ${FONT_SANS}`;
      drawWrappedText(ctx, slot.label, 0, fSize * 0.55, iw * 0.84, fSize * 0.55, 2);
    }
  }

  ctx.restore();

  // Translucent washi tape accent on hero polaroids
  if (slot.tape) {
    ctx.save();
    ctx.translate(0, -sh / 2);
    ctx.rotate(-0.04);
    const tw = Math.min(sw * 0.38, minSide * 0.16);
    const th = Math.max(8, minSide * 0.032);
    ctx.fillStyle = 'rgba(251, 232, 185, 0.72)';
    ctx.strokeStyle = 'rgba(217, 179, 98, 0.45)';
    ctx.lineWidth = 0.8;
    ctx.fillRect(-tw / 2, -th / 2, tw, th);
    ctx.strokeRect(-tw / 2, -th / 2, tw, th);
    ctx.restore();
  }

  // Active editing highlight border
  if (isActive) {
    ctx.save();
    ctx.strokeStyle = '#f59e0b';
    ctx.lineWidth = Math.max(2.5, minSide * 0.007);
    ctx.setLineDash([minSide * 0.015, minSide * 0.008]);
    traceSlotShape(ctx, slot, sw, sh);
    ctx.stroke();
    ctx.restore();
  }

  ctx.restore();
}

function drawCalendarBlock(
  ctx: CanvasRenderingContext2D,
  area: { x: number; y: number; w: number; h: number; theme: 'dark' | 'light' | 'pink' },
  dateStr: string,
  W: number,
  H: number,
  showBigDateCard = false
): void {
  const { year, month, day } = parseDateSafe(dateStr);
  const bx = area.x * W;
  const by = area.y * H;
  const bw = area.w * W;
  const bh = area.h * H;

  const isDark = area.theme === 'dark';
  const isPink = area.theme === 'pink';

  ctx.save();
  ctx.shadowColor = 'rgba(0,0,0,0.12)';
  ctx.shadowBlur = Math.min(bw, bh) * 0.08;
  ctx.fillStyle = isDark
    ? 'rgba(18,18,22,0.72)'
    : isPink
    ? 'rgba(255,255,255,0.88)'
    : 'rgba(255,252,248,0.96)';
  ctx.strokeStyle = isDark
    ? 'rgba(235,200,104,0.45)'
    : isPink
    ? 'rgba(190,24,93,0.28)'
    : 'rgba(159,18,57,0.32)';
  ctx.lineWidth = Math.max(1.2, Math.min(bw, bh) * 0.01);
  ctx.beginPath();
  ctx.roundRect(bx, by, bw, bh, Math.min(bw, bh) * 0.06);
  ctx.fill();
  ctx.shadowBlur = 0;
  ctx.stroke();

  if (showBigDateCard) {
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillStyle = '#9f1239';
    ctx.font = `700 ${bh * 0.30}px ${FONT_SERIF}`;
    ctx.fillText(String(day).padStart(2, '0'), bx + bw * 0.5, by + bh * 0.25);
    ctx.fillStyle = '#1f2937';
    ctx.font = `700 ${bh * 0.105}px ${FONT_SANS}`;
    ctx.fillText(`${MONTH_NAMES[month]} ${year}`, bx + bw * 0.5, by + bh * 0.44);
    drawHeart(ctx, bx + bw * 0.5, by + bh * 0.57, bh * 0.055, '#e11d48');

    const gx = bx + bw * 0.08;
    const gy = by + bh * 0.65;
    const gw = bw * 0.84;
    const gh = bh * 0.29;
    const firstDow = new Date(year, month, 1).getDay();
    const totalDays = new Date(year, month + 1, 0).getDate();
    ctx.font = `600 ${Math.max(6, gh * 0.18)}px ${FONT_SANS}`;
    const cellW = gw / 7;
    const cellH = gh / 6;
    for (let d = 1; d <= totalDays; d++) {
      const idx = firstDow + d - 1;
      const col = idx % 7;
      const row = Math.floor(idx / 7);
      const px = gx + col * cellW + cellW / 2;
      const py = gy + row * cellH + cellH / 2;
      if (d === day) {
        drawHeart(ctx, px, py + 1, Math.min(cellW, cellH) * 0.56, '#e11d48');
        ctx.fillStyle = '#ffffff';
      } else {
        ctx.fillStyle = '#475569';
      }
      ctx.fillText(String(d), px, py);
    }
    ctx.restore();
    return;
  }

  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillStyle = isDark ? '#f3d280' : isPink ? '#be185d' : '#9f1239';
  ctx.font = `700 ${bh * 0.12}px ${FONT_SERIF}`;
  ctx.fillText(`${MONTH_NAMES[month]} ${year}`, bx + bw / 2, by + bh * 0.145);

  const cellW = (bw * 0.88) / 7;
  const startX = bx + bw * 0.06;
  const dowY = by + bh * 0.285;

  ctx.fillStyle = isDark ? 'rgba(255,255,255,0.58)' : 'rgba(71,85,105,0.72)';
  ctx.font = `700 ${bh * 0.072}px ${FONT_SANS}`;
  DAY_LETTERS.forEach((dl, i) => {
    ctx.fillText(dl, startX + i * cellW + cellW / 2, dowY);
  });

  const firstDow = new Date(year, month, 1).getDay();
  const totalDays = new Date(year, month + 1, 0).getDate();
  const rows = Math.ceil((firstDow + totalDays) / 7);
  const gridTop = by + bh * 0.39;
  const cellH = (bh * 0.53) / Math.max(5, rows);

  ctx.font = `600 ${Math.max(7, bh * 0.076)}px ${FONT_SANS}`;
  for (let d = 1; d <= totalDays; d++) {
    const idx = firstDow + d - 1;
    const col = idx % 7;
    const row = Math.floor(idx / 7);
    const px = startX + col * cellW + cellW / 2;
    const py = gridTop + row * cellH + cellH / 2;
    if (d === day) {
      drawHeart(ctx, px, py + 1.5, Math.min(cellW, cellH) * 0.58, isDark ? '#e11d48' : '#e11d48');
      ctx.fillStyle = '#ffffff';
      ctx.font = `700 ${Math.max(7, bh * 0.074)}px ${FONT_SANS}`;
      ctx.fillText(String(d), px, py);
      ctx.font = `600 ${Math.max(7, bh * 0.076)}px ${FONT_SANS}`;
    } else {
      ctx.fillStyle = isDark ? 'rgba(255,255,255,0.88)' : '#334155';
      ctx.fillText(String(d), px, py);
    }
  }
  ctx.restore();
}

function drawTextAndDecorations(
  ctx: CanvasRenderingContext2D,
  layout: FrameLayoutDefinition,
  textValues: FrameDesignTextValues,
  W: number,
  H: number
): void {
  const minSide = Math.min(W, H);
  ctx.save();
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';

  const tc = layout.textConfig;

  // Baby milestone templates (PF-13 & PF-14)
  if (tc.isBabyTemplate) {
    const b = textValues.baby;
    const isBlue = layout.theme === 'baby_blue';
    const primary = isBlue ? '#0369a1' : '#be185d';
    const dark = isBlue ? '#0c4a6e' : '#831843';

    ctx.fillStyle = primary;
    ctx.font = `700 ${minSide * 0.029}px ${FONT_SANS}`;
    ctx.fillText(isBlue ? '•  WELCOME LITTLE PRINCE  •' : '•  WELCOME LITTLE PRINCESS  •', W * 0.5, H * 0.068);

    ctx.fillStyle = dark;
    ctx.font = `400 ${minSide * 0.105}px ${FONT_SCRIPT}`;
    ctx.fillText(b.babyName || 'Baby Name', W * 0.5, H * 0.118);

    // 6 clean individual milestone pill badges between baby & parents photos
    const stats = [
      { label: 'DATE', val: formatReadableDate(b.birthDate) },
      { label: 'TIME', val: b.birthTime || '-' },
      { label: 'WEIGHT', val: b.weightKg || '-' },
      { label: 'BLOOD', val: b.bloodGroup || '-' },
      { label: 'HOSPITAL', val: b.hospitalName || '-' },
      { label: 'PARENTS', val: b.parentsName || '-' }
    ];

    const startY = H * 0.518;
    const cols = 3;
    const gapX = W * 0.022;
    const gapY = H * 0.014;
    const cardW = (W * 0.84 - gapX * 2) / cols;
    const cardH = H * 0.062;
    const leftX = W * 0.08;

    stats.forEach((st, idx) => {
      const col = idx % cols;
      const row = Math.floor(idx / cols);
      const px = leftX + col * (cardW + gapX);
      const py = startY + row * (cardH + gapY);

      ctx.save();
      ctx.shadowColor = 'rgba(0,0,0,0.06)';
      ctx.shadowBlur = 8;
      ctx.fillStyle = 'rgba(255,255,255,0.92)';
      ctx.strokeStyle = isBlue ? 'rgba(3,105,161,0.22)' : 'rgba(190,24,93,0.22)';
      ctx.lineWidth = Math.max(1, minSide * 0.0022);
      ctx.beginPath();
      ctx.roundRect(px, py, cardW, cardH, cardH * 0.28);
      ctx.fill();
      ctx.shadowBlur = 0;
      ctx.stroke();

      ctx.fillStyle = primary;
      ctx.font = `700 ${minSide * 0.018}px ${FONT_SANS}`;
      ctx.fillText(st.label, px + cardW / 2, py + cardH * 0.31);
      ctx.fillStyle = dark;
      ctx.font = `700 ${minSide * 0.0235}px ${FONT_SANS}`;
      const displayVal = st.val.length > 14 ? st.val.slice(0, 13) + '…' : st.val;
      ctx.fillText(displayVal, px + cardW / 2, py + cardH * 0.68);
      ctx.restore();
    });

    if (textValues.quote) {
      ctx.fillStyle = dark;
      ctx.font = `italic 600 ${minSide * 0.032}px ${FONT_QUOTE}`;
      drawWrappedText(ctx, `“${textValues.quote}”`, W * 0.5, H * 0.935, W * 0.80, minSide * 0.038, 2);
    }
    ctx.restore();
    return;
  }

  // Theme-specific luxury typography compositions
  if (layout.theme === 'sparkle_dark') {
    const goldGrad = ctx.createLinearGradient(W * 0.1, H * 0.06, W * 0.55, H * 0.22);
    goldGrad.addColorStop(0, '#f7e199');
    goldGrad.addColorStop(0.5, '#d4a34c');
    goldGrad.addColorStop(1, '#fae8aa');

    ctx.fillStyle = goldGrad;
    ctx.font = `400 ${minSide * 0.095}px ${FONT_SCRIPT}`;
    ctx.fillText(textValues.event || 'Happy Birthday', W * 0.32, H * 0.115);

    drawGoldDivider(ctx, W * 0.32, H * 0.165, W * 0.17, '#e7c671');

    ctx.fillStyle = '#fff9eb';
    ctx.font = `700 ${minSide * 0.056}px ${FONT_SERIF}`;
    ctx.fillText(textValues.name || 'My Love', W * 0.32, H * 0.215);

    drawGoldDivider(ctx, W * 0.5, H * 0.835, W * 0.28, '#e7c671');

    if (textValues.quote) {
      ctx.fillStyle = '#fef3c7';
      ctx.font = `italic 500 ${minSide * 0.035}px ${FONT_QUOTE}`;
      drawWrappedText(ctx, `“${textValues.quote}”`, W * 0.55, H * 0.892, W * 0.66, minSide * 0.042, 2);
    }
    if (textValues.date) {
      ctx.fillStyle = '#e7c671';
      ctx.font = `600 ${minSide * 0.025}px ${FONT_SANS}`;
      ctx.fillText(formatReadableDate(textValues.date), W * 0.55, H * 0.952);
    }
  } else if (layout.theme === 'ivory_floral') {
    ctx.fillStyle = '#78350f';
    ctx.font = `400 ${minSide * 0.105}px ${FONT_SCRIPT}`;
    ctx.fillText(textValues.event || 'Happy Birthday', W * 0.5, H * 0.075);

    ctx.fillStyle = '#92400e';
    ctx.font = `700 ${minSide * 0.052}px ${FONT_SERIF}`;
    ctx.fillText(textValues.name || 'Dear', W * 0.5, H * 0.835);

    drawGoldDivider(ctx, W * 0.5, H * 0.872, W * 0.20, '#c89b54');

    if (textValues.quote) {
      ctx.save();
      ctx.fillStyle = 'rgba(255,253,248,0.82)';
      ctx.beginPath();
      ctx.roundRect(W * 0.14, H * 0.892, W * 0.72, H * 0.052, 12);
      ctx.fill();
      ctx.restore();
      ctx.fillStyle = '#57534e';
      ctx.font = `italic 600 ${minSide * 0.033}px ${FONT_QUOTE}`;
      drawWrappedText(ctx, `“${textValues.quote}”`, W * 0.5, H * 0.918, W * 0.68, minSide * 0.038, 2);
    }
    if (textValues.date) {
      ctx.fillStyle = '#a16207';
      ctx.font = `600 ${minSide * 0.024}px ${FONT_SANS}`;
      ctx.fillText(formatReadableDate(textValues.date), W * 0.5, H * 0.96);
    }
  } else if (layout.theme === 'cream_pastel_hex') {
    ctx.fillStyle = '#78350f';
    ctx.font = `400 ${minSide * 0.10}px ${FONT_SCRIPT}`;
    ctx.fillText(textValues.event || 'Happy Anniversary', W * 0.5, H * 0.078);

    ctx.fillStyle = '#44403c';
    ctx.font = `600 ${minSide * 0.033}px ${FONT_SANS}`;
    ctx.fillText((textValues.name || 'Together Forever').toUpperCase(), W * 0.5, H * 0.128);

    drawHeart(ctx, W * 0.5, H * 0.84, minSide * 0.018, '#e11d48');

    if (textValues.quote) {
      ctx.fillStyle = '#57534e';
      ctx.font = `italic 600 ${minSide * 0.035}px ${FONT_QUOTE}`;
      drawWrappedText(ctx, `“${textValues.quote}”`, W * 0.5, H * 0.892, W * 0.76, minSide * 0.041, 2);
    }
    if (textValues.date) {
      ctx.fillStyle = '#a16207';
      ctx.font = `700 ${minSide * 0.025}px ${FONT_SANS}`;
      ctx.fillText(formatReadableDate(textValues.date), W * 0.5, H * 0.946);
    }
  } else if (layout.theme === 'minimal_white' || layout.theme === 'gallery_border') {
    ctx.fillStyle = '#1c1917';
    ctx.font = `400 ${minSide * 0.092}px ${FONT_SCRIPT}`;
    const line1 = [textValues.event, textValues.name].filter(Boolean).join(' ');
    ctx.fillText(line1 || 'Happy Birthday', W * 0.5, H * 0.862);
    drawGoldDivider(ctx, W * 0.5, H * 0.905, W * 0.18, '#b45309');
    if (textValues.quote) {
      ctx.fillStyle = '#57534e';
      ctx.font = `italic 600 ${minSide * 0.034}px ${FONT_QUOTE}`;
      drawWrappedText(ctx, `“${textValues.quote}”`, W * 0.5, H * 0.945, W * 0.82, minSide * 0.039, 2);
    }
  } else if (layout.theme === 'warm_bokeh') {
    // Rich cinematic sunset gradient over bottom of full-bleed photo
    const grad = ctx.createLinearGradient(0, H * 0.56, 0, H);
    grad.addColorStop(0, 'rgba(0,0,0,0)');
    grad.addColorStop(0.55, 'rgba(20,12,6,0.58)');
    grad.addColorStop(1, 'rgba(12,7,3,0.88)');
    ctx.fillStyle = grad;
    ctx.fillRect(0, H * 0.56, W, H * 0.44);

    drawGoldDivider(ctx, W * 0.5, H * 0.77, W * 0.22, '#f5d073');

    ctx.fillStyle = '#fde68a';
    ctx.font = `600 ${minSide * 0.026}px ${FONT_SANS}`;
    ctx.fillText((textValues.quote || textValues.event || 'TOGETHER FOREVER').toUpperCase(), W * 0.5, H * 0.808);

    ctx.fillStyle = '#ffffff';
    ctx.font = `400 ${minSide * 0.115}px ${FONT_SCRIPT}`;
    ctx.fillText(textValues.name || 'Couple Names', W * 0.5, H * 0.878);

    if (textValues.date) {
      ctx.fillStyle = '#f5d073';
      ctx.font = `600 ${minSide * 0.028}px ${FONT_SANS}`;
      ctx.fillText(formatReadableDate(textValues.date), W * 0.5, H * 0.942);
    }
  } else if (layout.theme === 'monochrome_grid') {
    const grad = ctx.createLinearGradient(0, H * 0.82, 0, H);
    grad.addColorStop(0, 'rgba(9,9,11,0)');
    grad.addColorStop(0.35, 'rgba(9,9,11,0.9)');
    grad.addColorStop(1, 'rgba(9,9,11,0.99)');
    ctx.fillStyle = grad;
    ctx.fillRect(0, H * 0.82, W, H * 0.18);

    ctx.fillStyle = '#f3d280';
    const bwHeading = `${textValues.event || ''} ${textValues.name || ''}`.trim() || 'Memories';
    let bwFontPx = minSide * 0.072;
    ctx.font = `400 ${bwFontPx}px ${FONT_SCRIPT}`;
    while (ctx.measureText(bwHeading).width > W * 0.86 && bwFontPx > minSide * 0.042) {
      bwFontPx -= 1.5;
      ctx.font = `400 ${bwFontPx}px ${FONT_SCRIPT}`;
    }
    ctx.fillText(bwHeading, W * 0.5, H * 0.895);
    if (textValues.quote) {
      ctx.fillStyle = '#e7e5e4';
      ctx.font = `italic 500 ${minSide * 0.031}px ${FONT_QUOTE}`;
      drawWrappedText(ctx, `“${textValues.quote}”`, W * 0.5, H * 0.952, W * 0.86, minSide * 0.036, 2);
    }
  } else if (layout.theme === 'starry_night') {
    if (tc.calendarArea) {
      drawCalendarBlock(ctx, tc.calendarArea, textValues.date, W, H);
    }
    ctx.fillStyle = '#f3d280';
    ctx.font = `400 ${minSide * 0.082}px ${FONT_SCRIPT}`;
    ctx.fillText(textValues.event || 'Happy Anniversary', W * 0.72, H * 0.735);
    ctx.fillStyle = '#ffffff';
    ctx.font = `700 ${minSide * 0.038}px ${FONT_SERIF}`;
    drawWrappedText(ctx, textValues.name || 'Couple', W * 0.72, H * 0.805, W * 0.44, minSide * 0.044, 2);
    drawGoldDivider(ctx, W * 0.72, H * 0.848, W * 0.14, '#f3d280');
    if (textValues.quote) {
      ctx.fillStyle = '#e2e8f0';
      ctx.font = `italic 500 ${minSide * 0.03}px ${FONT_QUOTE}`;
      drawWrappedText(ctx, `“${textValues.quote}”`, W * 0.72, H * 0.90, W * 0.43, minSide * 0.036, 2);
    }
  } else if (layout.theme === 'floral_calendar') {
    ctx.fillStyle = '#881337';
    ctx.font = `400 ${minSide * 0.095}px ${FONT_SCRIPT}`;
    ctx.fillText(textValues.event || 'Happy Anniversary', W * 0.5, H * 0.078);
    ctx.fillStyle = '#1f2937';
    ctx.font = `600 ${minSide * 0.033}px ${FONT_SANS}`;
    ctx.fillText((textValues.name || 'Couple Names').toUpperCase(), W * 0.5, H * 0.128);
    if (tc.calendarArea) {
      drawCalendarBlock(ctx, tc.calendarArea, textValues.date, W, H, true);
    }
    drawGoldDivider(ctx, W * 0.5, H * 0.865, W * 0.22, '#be123c');
    if (textValues.quote) {
      ctx.fillStyle = '#881337';
      ctx.font = `700 ${minSide * 0.033}px ${FONT_SERIF}`;
      drawWrappedText(ctx, textValues.quote, W * 0.5, H * 0.915, W * 0.82, minSide * 0.042, 2);
    }
  } else if (layout.theme === 'charcoal_gold') {
    if (tc.calendarArea) {
      drawCalendarBlock(ctx, tc.calendarArea, textValues.date, W, H);
    }
    ctx.fillStyle = '#f3d280';
    ctx.font = `400 ${minSide * 0.088}px ${FONT_SCRIPT}`;
    ctx.fillText(textValues.event || 'Happy Anniversary', W * 0.70, H * 0.695);
    ctx.fillStyle = '#fafaf9';
    ctx.font = `700 ${minSide * 0.044}px ${FONT_SERIF}`;
    drawWrappedText(ctx, textValues.name || 'Couple Names', W * 0.70, H * 0.768, W * 0.44, minSide * 0.048, 2);
    drawGoldDivider(ctx, W * 0.70, H * 0.818, W * 0.16, '#e7c671');
    if (textValues.quote) {
      ctx.fillStyle = '#e7e5e4';
      ctx.font = `italic 500 ${minSide * 0.031}px ${FONT_QUOTE}`;
      drawWrappedText(ctx, `“${textValues.quote}”`, W * 0.70, H * 0.878, W * 0.44, minSide * 0.038, 3);
    }
  } else if (layout.theme === 'blossom_pink') {
    if (tc.calendarArea) {
      drawCalendarBlock(ctx, tc.calendarArea, textValues.date, W, H);
    }
    ctx.fillStyle = '#be185d';
    ctx.font = `400 ${minSide * 0.082}px ${FONT_SCRIPT}`;
    ctx.fillText(textValues.event || 'Happy Birthday', W * 0.33, H * 0.635);
    ctx.fillStyle = '#831843';
    ctx.font = `700 ${minSide * 0.038}px ${FONT_SERIF}`;
    ctx.fillText(textValues.name || 'Dear', W * 0.33, H * 0.684);
    if (textValues.quote) {
      ctx.save();
      ctx.fillStyle = 'rgba(255,255,255,0.82)';
      ctx.beginPath();
      ctx.roundRect(W * 0.065, H * 0.935, W * 0.52, H * 0.04, 10);
      ctx.fill();
      ctx.restore();
      ctx.fillStyle = '#831843';
      ctx.font = `italic 600 ${minSide * 0.0235}px ${FONT_QUOTE}`;
      drawWrappedText(ctx, `“${textValues.quote}”`, W * 0.325, H * 0.955, W * 0.48, minSide * 0.028, 1);
    }
  } else if (layout.theme === 'family_white') {
    ctx.fillStyle = '#5c3820';
    ctx.font = `400 ${minSide * 0.082}px ${FONT_SCRIPT}`;
    ctx.fillText(textValues.name || 'The Family', W * 0.5, H * 0.915);
    if (textValues.quote) {
      ctx.fillStyle = '#57534e';
      ctx.font = `italic 600 ${minSide * 0.031}px ${FONT_QUOTE}`;
      drawWrappedText(ctx, `“${textValues.quote}”`, W * 0.5, H * 0.962, W * 0.78, minSide * 0.034, 1);
    }
  } else if (layout.theme === 'sweet_heart') {
    drawHeart(ctx, W * 0.905, H * 0.072, minSide * 0.026, '#e11d48');
    drawHeart(ctx, W * 0.095, H * 0.805, minSide * 0.022, '#fb7185');
    ctx.fillStyle = '#be123c';
    ctx.font = `400 ${minSide * 0.096}px ${FONT_SCRIPT}`;
    ctx.fillText(textValues.name || 'Forever Yours', W * 0.5, H * 0.865);
    drawGoldDivider(ctx, W * 0.5, H * 0.905, W * 0.18, '#fb7185');
    if (textValues.quote) {
      ctx.fillStyle = '#881337';
      ctx.font = `italic 600 ${minSide * 0.035}px ${FONT_QUOTE}`;
      drawWrappedText(ctx, `“${textValues.quote}”`, W * 0.5, H * 0.945, W * 0.80, minSide * 0.039, 2);
    }
  }

  ctx.restore();
}

/** Realistic 4-edge mitered physical frame molding with bevel highlights & glass sheen */
function drawRealisticOuterFrame(
  ctx: CanvasRenderingContext2D,
  frameColor: FrameColorId,
  totalW: number,
  totalH: number,
  border: number
): void {
  const fc = FRAME_COLOR_OPTIONS.find(f => f.id === frameColor) || FRAME_COLOR_OPTIONS[0];
  ctx.save();

  // Top bevel
  const topGrad = ctx.createLinearGradient(0, 0, 0, border);
  topGrad.addColorStop(0, fc.highlightColor);
  topGrad.addColorStop(0.55, fc.outerColor);
  topGrad.addColorStop(1, fc.shadowColor);
  ctx.fillStyle = topGrad;
  ctx.beginPath();
  ctx.moveTo(0, 0);
  ctx.lineTo(totalW, 0);
  ctx.lineTo(totalW - border, border);
  ctx.lineTo(border, border);
  ctx.closePath();
  ctx.fill();

  // Bottom bevel
  const botGrad = ctx.createLinearGradient(0, totalH, 0, totalH - border);
  botGrad.addColorStop(0, fc.shadowColor);
  botGrad.addColorStop(0.5, fc.outerColor);
  botGrad.addColorStop(1, fc.highlightColor);
  ctx.fillStyle = botGrad;
  ctx.beginPath();
  ctx.moveTo(0, totalH);
  ctx.lineTo(totalW, totalH);
  ctx.lineTo(totalW - border, totalH - border);
  ctx.lineTo(border, totalH - border);
  ctx.closePath();
  ctx.fill();

  // Left bevel
  const leftGrad = ctx.createLinearGradient(0, 0, border, 0);
  leftGrad.addColorStop(0, fc.highlightColor);
  leftGrad.addColorStop(0.55, fc.outerColor);
  leftGrad.addColorStop(1, fc.shadowColor);
  ctx.fillStyle = leftGrad;
  ctx.beginPath();
  ctx.moveTo(0, 0);
  ctx.lineTo(border, border);
  ctx.lineTo(border, totalH - border);
  ctx.lineTo(0, totalH);
  ctx.closePath();
  ctx.fill();

  // Right bevel
  const rightGrad = ctx.createLinearGradient(totalW, 0, totalW - border, 0);
  rightGrad.addColorStop(0, fc.shadowColor);
  rightGrad.addColorStop(0.5, fc.outerColor);
  rightGrad.addColorStop(1, fc.highlightColor);
  ctx.fillStyle = rightGrad;
  ctx.beginPath();
  ctx.moveTo(totalW, 0);
  ctx.lineTo(totalW, totalH);
  ctx.lineTo(totalW - border, totalH - border);
  ctx.lineTo(totalW - border, border);
  ctx.closePath();
  ctx.fill();

  // Inner rabbet lip shadow
  ctx.strokeStyle = fc.innerAccent;
  ctx.lineWidth = Math.max(1.5, border * 0.08);
  ctx.strokeRect(border - 0.5, border - 0.5, totalW - border * 2 + 1, totalH - border * 2 + 1);

  ctx.restore();
}

export function renderFrameToCanvas(opts: RenderFrameOptions): void {
  if (isV2Layout(opts.layout)) {
    renderV2FrameToCanvas(opts);
    return;
  }

  const {
    canvas,
    layout,
    images,
    transforms,
    textValues,
    frameColor,
    bgImage = null,
    showOuterFrame = true,
    activeSlotId = null,
    showPlaceholders = true,
    watermarkText
  } = opts;

  const isLandscape = layout.orientation === 'landscape';
  const targetW = opts.widthPx || (isLandscape ? 1050 : 800);
  const targetH = opts.heightPx || (isLandscape ? 750 : 1000);

  const frameBorder = showOuterFrame ? Math.round(Math.min(targetW, targetH) * 0.05) : 0;
  const totalW = targetW + frameBorder * 2;
  const totalH = targetH + frameBorder * 2;

  if (canvas.width !== totalW) canvas.width = totalW;
  if (canvas.height !== totalH) canvas.height = totalH;

  const ctx = canvas.getContext('2d');
  if (!ctx) return;

  ctx.clearRect(0, 0, totalW, totalH);

  // Realistic outer physical frame molding
  if (showOuterFrame) {
    drawRealisticOuterFrame(ctx, frameColor, totalW, totalH, frameBorder);
  }

  // Draw inner print artwork
  ctx.save();
  ctx.translate(frameBorder, frameBorder);
  ctx.beginPath();
  ctx.rect(0, 0, targetW, targetH);
  ctx.clip();

  drawThemeBackground(ctx, layout, targetW, targetH, bgImage);

  // Sort slots by zIndex so foreground hero slots sit cleanly above background grids
  const orderedSlots = layout.slots
    .map((slot, idx) => ({ slot, idx }))
    .sort((a, b) => (a.slot.zIndex || 1) - (b.slot.zIndex || 1));

  orderedSlots.forEach(({ slot, idx }) => {
    drawSlotPhoto(
      ctx,
      slot,
      idx,
      images[slot.id],
      transforms[slot.id],
      targetW,
      targetH,
      slot.id === activeSlotId,
      showPlaceholders,
      layout.theme
    );
  });

  drawTextAndDecorations(ctx, layout, textValues, targetW, targetH);

  // Subtle acrylic glass reflection sheen when showing outer frame
  if (showOuterFrame && !watermarkText) {
    ctx.save();
    const sheen = ctx.createLinearGradient(0, 0, targetW * 0.72, targetH * 0.65);
    sheen.addColorStop(0, 'rgba(255,255,255,0.12)');
    sheen.addColorStop(0.32, 'rgba(255,255,255,0.03)');
    sheen.addColorStop(0.55, 'rgba(255,255,255,0)');
    ctx.fillStyle = sheen;
    ctx.fillRect(0, 0, targetW, targetH);

    // Subtle inner shadow cast by frame onto print
    const shadowW = Math.max(6, frameBorder * 0.35);
    const sTop = ctx.createLinearGradient(0, 0, 0, shadowW);
    sTop.addColorStop(0, 'rgba(0,0,0,0.22)');
    sTop.addColorStop(1, 'rgba(0,0,0,0)');
    ctx.fillStyle = sTop;
    ctx.fillRect(0, 0, targetW, shadowW);

    const sLeft = ctx.createLinearGradient(0, 0, shadowW, 0);
    sLeft.addColorStop(0, 'rgba(0,0,0,0.18)');
    sLeft.addColorStop(1, 'rgba(0,0,0,0)');
    ctx.fillStyle = sLeft;
    ctx.fillRect(0, 0, shadowW, targetH);
    ctx.restore();
  }

  // Optional watermark for downloadable sample preview
  if (watermarkText) {
    ctx.save();
    ctx.translate(targetW / 2, targetH / 2);
    ctx.rotate(-Math.PI / 6);
    ctx.fillStyle = 'rgba(255,255,255,0.3)';
    ctx.strokeStyle = 'rgba(0,0,0,0.18)';
    ctx.lineWidth = 2;
    const wmSize = Math.round(Math.min(targetW, targetH) * 0.055);
    ctx.font = `700 ${wmSize}px ${FONT_SANS}`;
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.strokeText(watermarkText, 0, 0);
    ctx.fillText(watermarkText, 0, 0);
    ctx.restore();
  }

  ctx.restore();
}

/** Hit-test which slot lies under a normalized pointer coordinate inside the inner artwork */
export function hitTestFrameSlot(
  layout: FrameLayoutDefinition,
  normX: number,
  normY: number
): FramePhotoSlot | null {
  const orderedDesc = [...layout.slots].sort((a, b) => (b.zIndex || 1) - (a.zIndex || 1));
  for (const slot of orderedDesc) {
    if (normX >= slot.x && normX <= slot.x + slot.w && normY >= slot.y && normY <= slot.y + slot.h) {
      return slot;
    }
  }
  return null;
}

/**
 * Renders a finished luxury sample showcase thumbnail with REAL background artwork,
 * REAL editorial sample photographs, and loaded Google calligraphy fonts!
 */
export async function renderLayoutSampleThumbnail(layout: FrameLayoutDefinition): Promise<string> {
  await waitForFrameFonts();

  const bgUrl = THEME_BG_IMAGES[layout.theme] || '';
  const sampleUrls = isV2Layout(layout)
    ? getSamplePhotosForV2(layout)
    : getSamplePhotoUrlsForLayout(layout);
  const slotIds = Object.keys(sampleUrls);

  const [bgImage, ...loadedSlots] = await Promise.all([
    bgUrl ? loadCachedImage(bgUrl) : Promise.resolve(null),
    ...slotIds.map(id => loadCachedImage(sampleUrls[id]))
  ]);

  const images: Record<string, HTMLImageElement | undefined> = {};
  slotIds.forEach((id, i) => {
    if (loadedSlots[i]) images[id] = loadedSlots[i]!;
  });

  const canvas = document.createElement('canvas');
  const isLandscape = layout.orientation === 'landscape';
  renderFrameToCanvas({
    canvas,
    layout,
    images,
    transforms: {},
    textValues: getDefaultTextValues(layout),
    frameColor: layout.defaultFrameColor,
    bgImage,
    showOuterFrame: true,
    showPlaceholders: false,
    widthPx: isLandscape ? 600 : 440,
    heightPx: isLandscape ? 440 : 550
  });
  return canvas.toDataURL('image/jpeg', 0.88);
}
