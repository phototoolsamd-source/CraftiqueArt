import {
  FRAME_COLOR_OPTIONS,
  FrameColorId,
  FrameDesignTextValues,
  FrameLayoutDefinition,
  FramePhotoSlot,
  SlotPhotoTransform
} from '../data/frameLayouts';

export interface RenderFrameOptions {
  canvas: HTMLCanvasElement;
  layout: FrameLayoutDefinition;
  images: Record<string, HTMLImageElement | undefined>;
  transforms: Record<string, SlotPhotoTransform | undefined>;
  textValues: FrameDesignTextValues;
  frameColor: FrameColorId;
  /** If true, renders outer physical wooden/matte frame border around artwork */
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

const MONTH_NAMES = [
  'JANUARY', 'FEBRUARY', 'MARCH', 'APRIL', 'MAY', 'JUNE',
  'JULY', 'AUGUST', 'SEPTEMBER', 'OCTOBER', 'NOVEMBER', 'DECEMBER'
];
const SHORT_MONTHS = ['JAN', 'FEB', 'MAR', 'APR', 'MAY', 'JUN', 'JUL', 'AUG', 'SEP', 'OCT', 'NOV', 'DEC'];
const DAY_LETTERS = ['S', 'M', 'T', 'W', 'T', 'F', 'S'];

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
    // Cloud / soft scalloped oval silhouette
    const lobes = 12;
    const rx = w * 0.44;
    const ry = h * 0.44;
    const amp = minSide * 0.055;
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
      ? Math.min(minSide * 0.02, 10)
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
    // Append remaining words if we exited early due to maxLines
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

function drawFloralCorner(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  size: number,
  colorA: string,
  colorB: string,
  flipX = 1,
  flipY = 1
): void {
  ctx.save();
  ctx.translate(x, y);
  ctx.scale(flipX, flipY);
  // Subtle leaf sprigs
  ctx.fillStyle = colorB;
  ctx.globalAlpha = 0.4;
  for (let i = 0; i < 3; i++) {
    ctx.save();
    ctx.rotate((i * 0.38) + 0.1);
    ctx.beginPath();
    ctx.ellipse(size * 0.48, size * 0.12, size * 0.28, size * 0.10, 0.2, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();
  }
  // Soft petals
  ctx.globalAlpha = 0.72;
  ctx.fillStyle = colorA;
  const petals = 5;
  for (let i = 0; i < petals; i++) {
    const a = (i / petals) * Math.PI * 2;
    ctx.beginPath();
    ctx.ellipse(
      size * 0.24 + Math.cos(a) * size * 0.16,
      size * 0.24 + Math.sin(a) * size * 0.16,
      size * 0.14,
      size * 0.09,
      a,
      0,
      Math.PI * 2
    );
    ctx.fill();
  }
  ctx.fillStyle = '#fde68a';
  ctx.beginPath();
  ctx.arc(size * 0.24, size * 0.24, size * 0.06, 0, Math.PI * 2);
  ctx.fill();
  ctx.restore();
}

function drawThemeBackground(
  ctx: CanvasRenderingContext2D,
  layout: FrameLayoutDefinition,
  W: number,
  H: number
): void {
  const minSide = Math.min(W, H);
  ctx.save();

  switch (layout.theme) {
    case 'sparkle_dark': {
      const grad = ctx.createLinearGradient(0, 0, W, H);
      grad.addColorStop(0, '#0f0e13');
      grad.addColorStop(0.5, '#1b1712');
      grad.addColorStop(1, '#09090b');
      ctx.fillStyle = grad;
      ctx.fillRect(0, 0, W, H);

      // Deterministic gold sparkles
      for (let i = 0; i < 65; i++) {
        const sx = ((i * 197) % 100) / 100 * W;
        const sy = ((i * 313 + 17) % 100) / 100 * H;
        const sr = ((i * 7) % 4 + 1) * (minSide * 0.0022);
        const alpha = 0.2 + ((i * 13) % 60) / 100;
        ctx.fillStyle = i % 3 === 0 ? `rgba(253,224,71,${alpha})` : `rgba(245,158,11,${alpha * 0.7})`;
        ctx.beginPath();
        ctx.arc(sx, sy, sr, 0, Math.PI * 2);
        ctx.fill();
      }
      // Subtle radial glow behind hero
      const glow = ctx.createRadialGradient(W * 0.35, H * 0.45, 0, W * 0.35, H * 0.45, W * 0.55);
      glow.addColorStop(0, 'rgba(245,158,11,0.18)');
      glow.addColorStop(1, 'rgba(0,0,0,0)');
      ctx.fillStyle = glow;
      ctx.fillRect(0, 0, W, H);
      break;
    }

    case 'ivory_floral': {
      const grad = ctx.createLinearGradient(0, 0, 0, H);
      grad.addColorStop(0, '#fffdf9');
      grad.addColorStop(1, '#f7efe3');
      ctx.fillStyle = grad;
      ctx.fillRect(0, 0, W, H);
      drawFloralCorner(ctx, 0, 0, minSide * 0.22, '#f9a8d4', '#86efac', 1, 1);
      drawFloralCorner(ctx, W, 0, minSide * 0.22, '#fcd34d', '#86efac', -1, 1);
      drawFloralCorner(ctx, 0, H, minSide * 0.20, '#fda4af', '#6ee7b7', 1, -1);
      drawFloralCorner(ctx, W, H, minSide * 0.20, '#fcd34d', '#6ee7b7', -1, -1);
      break;
    }

    case 'cream_pastel_hex': {
      const grad = ctx.createLinearGradient(0, 0, W, H);
      grad.addColorStop(0, '#fdf8f0');
      grad.addColorStop(0.5, '#f9efe2');
      grad.addColorStop(1, '#f4e6d8');
      ctx.fillStyle = grad;
      ctx.fillRect(0, 0, W, H);
      // Thin gold inner border
      ctx.strokeStyle = 'rgba(180,83,9,0.28)';
      ctx.lineWidth = Math.max(1.5, minSide * 0.004);
      ctx.strokeRect(W * 0.035, H * 0.03, W * 0.93, H * 0.94);
      drawFloralCorner(ctx, W * 0.02, H * 0.02, minSide * 0.18, '#fbbf24', '#84cc16', 1, 1);
      drawFloralCorner(ctx, W * 0.98, H * 0.98, minSide * 0.18, '#f59e0b', '#84cc16', -1, -1);
      break;
    }

    case 'minimal_white':
    case 'gallery_border':
    case 'family_white': {
      ctx.fillStyle = '#fdfcfb';
      ctx.fillRect(0, 0, W, H);
      if (layout.theme === 'family_white') {
        ctx.strokeStyle = 'rgba(124,45,18,0.16)';
        ctx.lineWidth = Math.max(1, minSide * 0.003);
        ctx.strokeRect(W * 0.022, H * 0.025, W * 0.956, H * 0.95);
      }
      break;
    }

    case 'warm_bokeh': {
      const grad = ctx.createLinearGradient(0, 0, W, H);
      grad.addColorStop(0, '#2c1d11');
      grad.addColorStop(1, '#110b07');
      ctx.fillStyle = grad;
      ctx.fillRect(0, 0, W, H);
      break;
    }

    case 'monochrome_grid': {
      ctx.fillStyle = '#09090b';
      ctx.fillRect(0, 0, W, H);
      break;
    }

    case 'starry_night': {
      const grad = ctx.createLinearGradient(0, 0, W, H);
      grad.addColorStop(0, '#090e1d');
      grad.addColorStop(0.5, '#131d36');
      grad.addColorStop(1, '#090b12');
      ctx.fillStyle = grad;
      ctx.fillRect(0, 0, W, H);
      for (let i = 0; i < 80; i++) {
        const sx = ((i * 151 + 29) % 100) / 100 * W;
        const sy = ((i * 257 + 13) % 100) / 100 * H;
        const sr = ((i * 5) % 3 + 1) * (minSide * 0.0018);
        ctx.fillStyle = `rgba(255,251,235,${0.2 + ((i * 17) % 60) / 100})`;
        ctx.beginPath();
        ctx.arc(sx, sy, sr, 0, Math.PI * 2);
        ctx.fill();
      }
      break;
    }

    case 'floral_calendar': {
      const grad = ctx.createLinearGradient(0, 0, W, H);
      grad.addColorStop(0, '#fff9f2');
      grad.addColorStop(1, '#f8ece3');
      ctx.fillStyle = grad;
      ctx.fillRect(0, 0, W, H);
      ctx.strokeStyle = 'rgba(159,18,57,0.22)';
      ctx.lineWidth = Math.max(1.5, minSide * 0.004);
      ctx.strokeRect(W * 0.035, H * 0.025, W * 0.93, H * 0.95);
      drawFloralCorner(ctx, 0, 0, minSide * 0.16, '#fb7185', '#4ade80', 1, 1);
      drawFloralCorner(ctx, W, 0, minSide * 0.16, '#fb7185', '#4ade80', -1, 1);
      drawFloralCorner(ctx, 0, H, minSide * 0.16, '#fda4af', '#4ade80', 1, -1);
      drawFloralCorner(ctx, W, H, minSide * 0.16, '#fda4af', '#4ade80', -1, -1);
      break;
    }

    case 'charcoal_gold': {
      const grad = ctx.createLinearGradient(0, 0, W, H);
      grad.addColorStop(0, '#18181b');
      grad.addColorStop(0.6, '#1c1917');
      grad.addColorStop(1, '#0c0a09');
      ctx.fillStyle = grad;
      ctx.fillRect(0, 0, W, H);
      // Gold hairline frame
      ctx.strokeStyle = 'rgba(234,179,8,0.42)';
      ctx.lineWidth = Math.max(1.5, minSide * 0.0038);
      ctx.strokeRect(W * 0.03, H * 0.025, W * 0.94, H * 0.95);
      break;
    }

    case 'blossom_pink': {
      const grad = ctx.createLinearGradient(0, 0, W, H);
      grad.addColorStop(0, '#fff1f5');
      grad.addColorStop(0.5, '#fce7f3');
      grad.addColorStop(1, '#fbcfe8');
      ctx.fillStyle = grad;
      ctx.fillRect(0, 0, W, H);
      // Soft bokeh bubbles
      for (let i = 0; i < 24; i++) {
        const bx = ((i * 179) % 100) / 100 * W;
        const by = ((i * 223 + 31) % 100) / 100 * H;
        const br = (minSide * 0.025) + ((i * 11) % 4) * (minSide * 0.015);
        ctx.fillStyle = `rgba(255,255,255,${0.25 + ((i * 9) % 30) / 100})`;
        ctx.beginPath();
        ctx.arc(bx, by, br, 0, Math.PI * 2);
        ctx.fill();
      }
      drawFloralCorner(ctx, 0, 0, minSide * 0.19, '#f472b6', '#86efac', 1, 1);
      drawFloralCorner(ctx, 0, H, minSide * 0.18, '#fb7185', '#86efac', 1, -1);
      break;
    }

    case 'baby_blue': {
      const grad = ctx.createLinearGradient(0, 0, 0, H);
      grad.addColorStop(0, '#e0f2fe');
      grad.addColorStop(0.5, '#f0f9ff');
      grad.addColorStop(1, '#bae6fd');
      ctx.fillStyle = grad;
      ctx.fillRect(0, 0, W, H);
      // Subtle stars
      for (let i = 0; i < 26; i++) {
        const sx = ((i * 163 + 19) % 100) / 100 * W;
        const sy = ((i * 241 + 11) % 100) / 100 * H;
        ctx.fillStyle = 'rgba(255,255,255,0.85)';
        ctx.beginPath();
        ctx.arc(sx, sy, minSide * (0.005 + (i % 3) * 0.003), 0, Math.PI * 2);
        ctx.fill();
      }
      ctx.strokeStyle = 'rgba(3,105,161,0.22)';
      ctx.lineWidth = Math.max(1.5, minSide * 0.004);
      ctx.strokeRect(W * 0.035, H * 0.025, W * 0.93, H * 0.95);
      break;
    }

    case 'baby_pink': {
      const grad = ctx.createLinearGradient(0, 0, 0, H);
      grad.addColorStop(0, '#fff1f2');
      grad.addColorStop(0.5, '#fce7f3');
      grad.addColorStop(1, '#ffe4e6');
      ctx.fillStyle = grad;
      ctx.fillRect(0, 0, W, H);
      drawFloralCorner(ctx, 0, 0, minSide * 0.22, '#f9a8d4', '#86efac', 1, 1);
      drawFloralCorner(ctx, W, 0, minSide * 0.22, '#fda4af', '#86efac', -1, 1);
      drawFloralCorner(ctx, 0, H, minSide * 0.20, '#f472b6', '#86efac', 1, -1);
      drawFloralCorner(ctx, W, H, minSide * 0.20, '#fb7185', '#86efac', -1, -1);
      ctx.strokeStyle = 'rgba(190,24,93,0.20)';
      ctx.lineWidth = Math.max(1.5, minSide * 0.004);
      ctx.strokeRect(W * 0.035, H * 0.025, W * 0.93, H * 0.95);
      break;
    }

    case 'sweet_heart': {
      ctx.fillStyle = '#fff5f7';
      ctx.fillRect(0, 0, W, H);
      ctx.strokeStyle = '#fda4af';
      ctx.lineWidth = Math.max(2, minSide * 0.006);
      ctx.strokeRect(W * 0.04, H * 0.035, W * 0.92, H * 0.93);
      break;
    }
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

  // Drop shadow behind slot card
  if (slot.shadow) {
    ctx.save();
    ctx.shadowColor = 'rgba(0,0,0,0.34)';
    ctx.shadowBlur = minSide * 0.026;
    ctx.shadowOffsetX = 0;
    ctx.shadowOffsetY = minSide * 0.01;
    ctx.fillStyle = slot.borderColor || '#ffffff';
    traceSlotShape(ctx, slot, sw, sh);
    ctx.fill();
    ctx.restore();
  }

  // Polaroid outer white frame with thick bottom lip
  const isPolaroid = slot.shape === 'polaroid';
  const padSide = isPolaroid ? Math.min(sw, sh) * 0.055 : (slot.borderWidth || 0) * minSide;
  const padBottom = isPolaroid ? sh * 0.16 : padSide;

  if (padSide > 0 || isPolaroid) {
    ctx.fillStyle = slot.borderColor || '#ffffff';
    traceSlotShape(ctx, slot, sw, sh);
    ctx.fill();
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

    // Cover scaling * zoom
    const coverScale = Math.max(iw / natW, ih / natH);
    const drawScale = coverScale * Math.max(1, tr.zoom || 1);
    const dw = image.naturalWidth * drawScale;
    const dh = image.naturalHeight * drawScale;

    // Pan offsets relative to slot size
    const ox = (tr.panX || 0) * iw * 0.5;
    const oy = (tr.panY || 0) * ih * 0.5;

    if (slot.grayscale) {
      ctx.filter = 'grayscale(100%) contrast(1.06)';
    }

    ctx.translate(ox, oy);
    ctx.rotate(photoRotRad);
    ctx.drawImage(image, -dw / 2, -dh / 2, dw, dh);
    ctx.filter = 'none';
  } else {
    // Elegant placeholder fill
    const isDarkTheme = ['sparkle_dark', 'warm_bokeh', 'monochrome_grid', 'starry_night', 'charcoal_gold'].includes(theme);
    ctx.fillStyle = isDarkTheme ? '#262320' : '#efe9df';
    ctx.fillRect(-iw / 2, -ih / 2, iw, ih);

    // Soft cross diagonal lines
    ctx.strokeStyle = isDarkTheme ? 'rgba(255,255,255,0.08)' : 'rgba(120,113,108,0.18)';
    ctx.lineWidth = Math.max(1, minSide * 0.002);
    ctx.beginPath();
    ctx.moveTo(-iw / 2, -ih / 2);
    ctx.lineTo(iw / 2, ih / 2);
    ctx.moveTo(iw / 2, -ih / 2);
    ctx.lineTo(-iw / 2, ih / 2);
    ctx.stroke();

    if (showPlaceholders) {
      const fSize = Math.max(10, Math.min(iw, ih) * 0.14);
      ctx.fillStyle = isDarkTheme ? '#fde68a' : '#92400e';
      ctx.font = `700 ${fSize}px Inter, system-ui, sans-serif`;
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.fillText(`+${slotIdx + 1}`, 0, -fSize * 0.42);
      ctx.fillStyle = isDarkTheme ? 'rgba(255,255,255,0.65)' : 'rgba(68,64,60,0.72)';
      ctx.font = `600 ${Math.max(8, fSize * 0.48)}px Inter, system-ui, sans-serif`;
      drawWrappedText(ctx, slot.label, 0, fSize * 0.55, iw * 0.85, fSize * 0.58, 2);
    }
  }

  ctx.restore();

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
  // Card background
  ctx.fillStyle = isDark
    ? 'rgba(255,255,255,0.08)'
    : isPink
    ? 'rgba(255,255,255,0.78)'
    : 'rgba(255,255,255,0.92)';
  ctx.strokeStyle = isDark
    ? 'rgba(253,224,71,0.35)'
    : isPink
    ? 'rgba(190,24,93,0.28)'
    : 'rgba(159,18,57,0.28)';
  ctx.lineWidth = Math.max(1, Math.min(bw, bh) * 0.01);
  ctx.beginPath();
  ctx.roundRect(bx, by, bw, bh, Math.min(bw, bh) * 0.08);
  ctx.fill();
  ctx.stroke();

  if (showBigDateCard) {
    // Centerpiece Date + mini calendar combo (PF-09)
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillStyle = '#9f1239';
    ctx.font = `800 ${bh * 0.28}px Georgia, serif`;
    ctx.fillText(String(day).padStart(2, '0'), bx + bw * 0.5, by + bh * 0.26);
    ctx.fillStyle = '#1f2937';
    ctx.font = `700 ${bh * 0.11}px Inter, system-ui, sans-serif`;
    ctx.fillText(`${SHORT_MONTHS[month]} ${year}`, bx + bw * 0.5, by + bh * 0.45);
    drawHeart(ctx, bx + bw * 0.5, by + bh * 0.59, bh * 0.06, '#e11d48');

    // Mini grid below
    const gx = bx + bw * 0.08;
    const gy = by + bh * 0.67;
    const gw = bw * 0.84;
    const gh = bh * 0.28;
    const firstDow = new Date(year, month, 1).getDay();
    const totalDays = new Date(year, month + 1, 0).getDate();
    ctx.font = `600 ${Math.max(6, gh * 0.18)}px Inter, system-ui, sans-serif`;
    const cellW = gw / 7;
    const cellH = gh / 6;
    for (let d = 1; d <= totalDays; d++) {
      const idx = firstDow + d - 1;
      const col = idx % 7;
      const row = Math.floor(idx / 7);
      const px = gx + col * cellW + cellW / 2;
      const py = gy + row * cellH + cellH / 2;
      if (d === day) {
        drawHeart(ctx, px, py + 1, Math.min(cellW, cellH) * 0.55, '#e11d48');
        ctx.fillStyle = '#ffffff';
      } else {
        ctx.fillStyle = '#475569';
      }
      ctx.fillText(String(d), px, py);
    }
    ctx.restore();
    return;
  }

  // Standard full monthly calendar block
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillStyle = isDark ? '#fde68a' : isPink ? '#be185d' : '#9f1239';
  ctx.font = `700 ${bh * 0.115}px Georgia, serif`;
  ctx.fillText(`${MONTH_NAMES[month]} ${year}`, bx + bw / 2, by + bh * 0.14);

  const cellW = (bw * 0.88) / 7;
  const startX = bx + bw * 0.06;
  const dowY = by + bh * 0.28;

  ctx.fillStyle = isDark ? 'rgba(255,255,255,0.55)' : 'rgba(71,85,105,0.75)';
  ctx.font = `700 ${bh * 0.075}px Inter, system-ui, sans-serif`;
  DAY_LETTERS.forEach((dl, i) => {
    ctx.fillText(dl, startX + i * cellW + cellW / 2, dowY);
  });

  const firstDow = new Date(year, month, 1).getDay();
  const totalDays = new Date(year, month + 1, 0).getDate();
  const rows = Math.ceil((firstDow + totalDays) / 7);
  const gridTop = by + bh * 0.38;
  const cellH = (bh * 0.54) / Math.max(5, rows);

  ctx.font = `600 ${Math.max(7, bh * 0.076)}px Inter, system-ui, sans-serif`;
  for (let d = 1; d <= totalDays; d++) {
    const idx = firstDow + d - 1;
    const col = idx % 7;
    const row = Math.floor(idx / 7);
    const px = startX + col * cellW + cellW / 2;
    const py = gridTop + row * cellH + cellH / 2;
    if (d === day) {
      drawHeart(ctx, px, py + 1.5, Math.min(cellW, cellH) * 0.56, isDark ? '#f43f5e' : '#e11d48');
      ctx.fillStyle = '#ffffff';
      ctx.font = `800 ${Math.max(7, bh * 0.075)}px Inter, system-ui, sans-serif`;
      ctx.fillText(String(d), px, py);
      ctx.font = `600 ${Math.max(7, bh * 0.076)}px Inter, system-ui, sans-serif`;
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
    ctx.font = `700 ${minSide * 0.036}px Inter, system-ui, sans-serif`;
    ctx.fillText(isBlue ? 'WELCOME LITTLE PRINCE' : 'WELCOME LITTLE PRINCESS', W * 0.5, H * 0.068);

    ctx.fillStyle = dark;
    ctx.font = `italic 700 ${minSide * 0.068}px Georgia, serif`;
    ctx.fillText(b.babyName || 'Baby Name', W * 0.5, H * 0.115);

    // Birth details badge grid between baby photo and parents photo
    const panelY = H * 0.505;
    const panelH = H * 0.145;
    ctx.fillStyle = 'rgba(255,255,255,0.84)';
    ctx.strokeStyle = isBlue ? 'rgba(3,105,161,0.22)' : 'rgba(190,24,93,0.22)';
    ctx.lineWidth = Math.max(1.2, minSide * 0.003);
    ctx.beginPath();
    ctx.roundRect(W * 0.08, panelY, W * 0.84, panelH, minSide * 0.025);
    ctx.fill();
    ctx.stroke();

    const rows = [
      [`DATE: ${formatReadableDate(b.birthDate)}`, `TIME: ${b.birthTime || '-'}`],
      [`WEIGHT: ${b.weightKg || '-'}`, `BLOOD: ${b.bloodGroup || '-'}`],
      [`HOSPITAL: ${b.hospitalName || '-'}`, `PARENTS: ${b.parentsName || '-'}`]
    ];
    ctx.font = `700 ${minSide * 0.0235}px Inter, system-ui, sans-serif`;
    rows.forEach((row, rIdx) => {
      const ry = panelY + panelH * (0.24 + rIdx * 0.27);
      ctx.fillStyle = dark;
      ctx.fillText(row[0], W * 0.29, ry);
      ctx.fillText(row[1], W * 0.71, ry);
    });

    if (textValues.quote) {
      ctx.fillStyle = primary;
      ctx.font = `italic 600 ${minSide * 0.028}px Georgia, serif`;
      drawWrappedText(ctx, `“${textValues.quote}”`, W * 0.5, H * 0.94, W * 0.84, minSide * 0.036, 2);
    }
    ctx.restore();
    return;
  }

  // Theme-specific typography layouts
  if (layout.theme === 'sparkle_dark') {
    // Hanging golden banner header
    ctx.fillStyle = '#78350f';
    ctx.strokeStyle = '#f5c451';
    ctx.lineWidth = Math.max(1.5, minSide * 0.004);
    ctx.beginPath();
    ctx.roundRect(W * 0.08, H * 0.055, W * 0.47, H * 0.145, minSide * 0.022);
    ctx.fill();
    ctx.stroke();

    ctx.fillStyle = '#fef3c7';
    ctx.font = `700 ${minSide * 0.045}px Georgia, serif`;
    ctx.fillText(textValues.event || 'Happy Birthday', W * 0.315, H * 0.105);
    ctx.fillStyle = '#fcd34d';
    ctx.font = `italic 700 ${minSide * 0.062}px Georgia, serif`;
    ctx.fillText(textValues.name || 'My Love', W * 0.315, H * 0.16);
    drawHeart(ctx, W * 0.315, H * 0.225, minSide * 0.022, '#f43f5e');

    if (textValues.quote) {
      ctx.fillStyle = '#fef3c7';
      ctx.font = `italic 500 ${minSide * 0.031}px Georgia, serif`;
      drawWrappedText(ctx, `“${textValues.quote}”`, W * 0.5, H * 0.885, W * 0.84, minSide * 0.042, 3);
    }
    if (textValues.date) {
      ctx.fillStyle = '#fbbf24';
      ctx.font = `600 ${minSide * 0.024}px Inter, system-ui, sans-serif`;
      ctx.fillText(formatReadableDate(textValues.date), W * 0.5, H * 0.955);
    }
  } else if (layout.theme === 'ivory_floral') {
    ctx.fillStyle = '#78350f';
    ctx.font = `700 ${minSide * 0.052}px Georgia, serif`;
    ctx.fillText(textValues.event || 'Happy Birthday', W * 0.5, H * 0.068);
    ctx.fillStyle = '#b45309';
    ctx.font = `italic 700 ${minSide * 0.068}px Georgia, serif`;
    ctx.fillText(textValues.name || 'Dear', W * 0.5, H * 0.845);
    if (textValues.quote) {
      ctx.fillStyle = '#57534e';
      ctx.font = `italic 500 ${minSide * 0.028}px Georgia, serif`;
      drawWrappedText(ctx, `“${textValues.quote}”`, W * 0.5, H * 0.91, W * 0.82, minSide * 0.036, 2);
    }
    if (textValues.date) {
      ctx.fillStyle = '#a16207';
      ctx.font = `600 ${minSide * 0.024}px Inter, system-ui, sans-serif`;
      ctx.fillText(formatReadableDate(textValues.date), W * 0.5, H * 0.958);
    }
  } else if (layout.theme === 'cream_pastel_hex') {
    ctx.fillStyle = '#78350f';
    ctx.font = `italic 700 ${minSide * 0.058}px Georgia, serif`;
    ctx.fillText(textValues.event || 'Happy Anniversary', W * 0.5, H * 0.075);
    ctx.fillStyle = '#92400e';
    ctx.font = `700 ${minSide * 0.04}px Inter, system-ui, sans-serif`;
    ctx.fillText(textValues.name || 'Together Forever', W * 0.5, H * 0.125);
    drawHeart(ctx, W * 0.5, H * 0.818, minSide * 0.022, '#e11d48');
    if (textValues.quote) {
      ctx.fillStyle = '#57534e';
      ctx.font = `italic 600 ${minSide * 0.03}px Georgia, serif`;
      drawWrappedText(ctx, `“${textValues.quote}”`, W * 0.5, H * 0.885, W * 0.80, minSide * 0.04, 2);
    }
    if (textValues.date) {
      ctx.fillStyle = '#b45309';
      ctx.font = `700 ${minSide * 0.025}px Inter, system-ui, sans-serif`;
      ctx.fillText(formatReadableDate(textValues.date), W * 0.5, H * 0.945);
    }
  } else if (layout.theme === 'minimal_white' || layout.theme === 'gallery_border') {
    ctx.fillStyle = '#1c1917';
    ctx.font = `italic 700 ${minSide * 0.056}px Georgia, serif`;
    const line1 = [textValues.event, textValues.name].filter(Boolean).join(' ');
    ctx.fillText(line1 || 'Happy Birthday', W * 0.5, H * 0.875);
    drawHeart(ctx, W * 0.5, H * 0.918, minSide * 0.015, '#e11d48');
    if (textValues.quote) {
      ctx.fillStyle = '#57534e';
      ctx.font = `italic 500 ${minSide * 0.028}px Georgia, serif`;
      drawWrappedText(ctx, `“${textValues.quote}”`, W * 0.5, H * 0.955, W * 0.82, minSide * 0.034, 2);
    }
  } else if (layout.theme === 'warm_bokeh') {
    // Rich warm gradient overlay over bottom of full-bleed photo
    const grad = ctx.createLinearGradient(0, H * 0.58, 0, H);
    grad.addColorStop(0, 'rgba(0,0,0,0)');
    grad.addColorStop(0.6, 'rgba(20,12,6,0.68)');
    grad.addColorStop(1, 'rgba(10,6,3,0.92)');
    ctx.fillStyle = grad;
    ctx.fillRect(0, H * 0.58, W, H * 0.42);

    ctx.fillStyle = '#fde68a';
    ctx.font = `600 ${minSide * 0.028}px Inter, system-ui, sans-serif`;
    ctx.fillText((textValues.quote || textValues.event || 'TOGETHER FOREVER').toUpperCase(), W * 0.5, H * 0.805);

    ctx.fillStyle = '#ffffff';
    ctx.font = `italic 700 ${minSide * 0.072}px Georgia, serif`;
    ctx.fillText(textValues.name || 'Couple Names', W * 0.5, H * 0.875);

    if (textValues.date) {
      ctx.fillStyle = '#fbbf24';
      ctx.font = `600 ${minSide * 0.03}px Inter, system-ui, sans-serif`;
      ctx.fillText(formatReadableDate(textValues.date), W * 0.5, H * 0.935);
    }
  } else if (layout.theme === 'monochrome_grid') {
    const grad = ctx.createLinearGradient(0, H * 0.80, 0, H);
    grad.addColorStop(0, 'rgba(9,9,11,0)');
    grad.addColorStop(0.45, 'rgba(9,9,11,0.88)');
    grad.addColorStop(1, 'rgba(9,9,11,0.98)');
    ctx.fillStyle = grad;
    ctx.fillRect(0, H * 0.80, W, H * 0.20);

    ctx.fillStyle = '#fde68a';
    ctx.font = `italic 700 ${minSide * 0.048}px Georgia, serif`;
    ctx.fillText(`${textValues.event || ''} ${textValues.name || ''}`.trim() || 'Memories', W * 0.5, H * 0.905);
    if (textValues.quote) {
      ctx.fillStyle = '#e7e5e4';
      ctx.font = `italic 500 ${minSide * 0.026}px Georgia, serif`;
      drawWrappedText(ctx, `“${textValues.quote}”`, W * 0.5, H * 0.955, W * 0.88, minSide * 0.033, 2);
    }
  } else if (layout.theme === 'starry_night') {
    if (tc.calendarArea) {
      drawCalendarBlock(ctx, tc.calendarArea, textValues.date, W, H);
    }
    ctx.fillStyle = '#fde68a';
    ctx.font = `italic 700 ${minSide * 0.05}px Georgia, serif`;
    ctx.fillText(textValues.event || 'Happy Anniversary', W * 0.72, H * 0.74);
    ctx.fillStyle = '#ffffff';
    ctx.font = `700 ${minSide * 0.038}px Inter, system-ui, sans-serif`;
    drawWrappedText(ctx, textValues.name || 'Couple', W * 0.72, H * 0.81, W * 0.44, minSide * 0.045, 2);
    if (textValues.quote) {
      ctx.fillStyle = '#cbd5e1';
      ctx.font = `italic 500 ${minSide * 0.026}px Georgia, serif`;
      drawWrappedText(ctx, `“${textValues.quote}”`, W * 0.72, H * 0.895, W * 0.44, minSide * 0.034, 3);
    }
  } else if (layout.theme === 'floral_calendar') {
    ctx.fillStyle = '#9f1239';
    ctx.font = `italic 700 ${minSide * 0.058}px Georgia, serif`;
    ctx.fillText(textValues.event || 'Happy Anniversary', W * 0.5, H * 0.075);
    ctx.fillStyle = '#1f2937';
    ctx.font = `700 ${minSide * 0.038}px Inter, system-ui, sans-serif`;
    ctx.fillText(textValues.name || 'Couple Names', W * 0.5, H * 0.128);
    if (tc.calendarArea) {
      drawCalendarBlock(ctx, tc.calendarArea, textValues.date, W, H, true);
    }
    if (textValues.quote) {
      ctx.fillStyle = '#9f1239';
      ctx.font = `700 ${minSide * 0.036}px Georgia, serif`;
      drawWrappedText(ctx, textValues.quote, W * 0.5, H * 0.905, W * 0.84, minSide * 0.044, 2);
    }
  } else if (layout.theme === 'charcoal_gold') {
    if (tc.calendarArea) {
      drawCalendarBlock(ctx, tc.calendarArea, textValues.date, W, H);
    }
    ctx.fillStyle = '#eab308';
    ctx.font = `italic 700 ${minSide * 0.054}px Georgia, serif`;
    ctx.fillText(textValues.event || 'Happy Anniversary', W * 0.70, H * 0.70);
    ctx.fillStyle = '#fafaf9';
    ctx.font = `700 ${minSide * 0.042}px Georgia, serif`;
    drawWrappedText(ctx, textValues.name || 'Couple Names', W * 0.70, H * 0.765, W * 0.44, minSide * 0.048, 2);
    if (textValues.quote) {
      ctx.fillStyle = '#d6d3d1';
      ctx.font = `italic 500 ${minSide * 0.026}px Georgia, serif`;
      drawWrappedText(ctx, `“${textValues.quote}”`, W * 0.70, H * 0.865, W * 0.44, minSide * 0.035, 3);
    }
  } else if (layout.theme === 'blossom_pink') {
    if (tc.calendarArea) {
      drawCalendarBlock(ctx, tc.calendarArea, textValues.date, W, H);
    }
    ctx.fillStyle = '#be185d';
    ctx.font = `italic 700 ${minSide * 0.046}px Georgia, serif`;
    ctx.fillText(`${textValues.event || 'Happy Birthday'}`, W * 0.34, H * 0.665);
    ctx.fillStyle = '#831843';
    ctx.font = `700 ${minSide * 0.036}px Inter, system-ui, sans-serif`;
    ctx.fillText(textValues.name || 'Dear', W * 0.34, H * 0.70);
    if (textValues.quote) {
      ctx.fillStyle = '#9d174d';
      ctx.font = `italic 500 ${minSide * 0.025}px Georgia, serif`;
      drawWrappedText(ctx, `“${textValues.quote}”`, W * 0.52, H * 0.86, W * 0.24, minSide * 0.032, 3);
    }
  } else if (layout.theme === 'family_white') {
    ctx.fillStyle = '#7c2d12';
    ctx.font = `italic 700 ${minSide * 0.068}px Georgia, serif`;
    ctx.fillText(textValues.name || 'Family', W * 0.5, H * 0.90);
    if (textValues.quote) {
      ctx.fillStyle = '#57534e';
      ctx.font = `italic 500 ${minSide * 0.027}px Georgia, serif`;
      drawWrappedText(ctx, `“${textValues.quote}”`, W * 0.5, H * 0.96, W * 0.80, minSide * 0.033, 2);
    }
  } else if (layout.theme === 'sweet_heart') {
    drawHeart(ctx, W * 0.91, H * 0.08, minSide * 0.038, '#e11d48');
    drawHeart(ctx, W * 0.09, H * 0.81, minSide * 0.036, '#fb7185');
    ctx.fillStyle = '#be123c';
    ctx.font = `italic 700 ${minSide * 0.056}px Georgia, serif`;
    ctx.fillText(textValues.name || 'Forever Yours', W * 0.5, H * 0.885);
    if (textValues.quote) {
      ctx.fillStyle = '#881337';
      ctx.font = `italic 500 ${minSide * 0.029}px Georgia, serif`;
      drawWrappedText(ctx, `“${textValues.quote}”`, W * 0.5, H * 0.94, W * 0.82, minSide * 0.035, 2);
    }
  }

  ctx.restore();
}

export function renderFrameToCanvas(opts: RenderFrameOptions): void {
  const {
    canvas,
    layout,
    images,
    transforms,
    textValues,
    frameColor,
    showOuterFrame = true,
    activeSlotId = null,
    showPlaceholders = true,
    watermarkText
  } = opts;

  const isLandscape = layout.orientation === 'landscape';
  const targetW = opts.widthPx || (isLandscape ? 1050 : 800);
  const targetH = opts.heightPx || (isLandscape ? 750 : 1000);

  const frameBorder = showOuterFrame ? Math.round(Math.min(targetW, targetH) * 0.045) : 0;
  const totalW = targetW + frameBorder * 2;
  const totalH = targetH + frameBorder * 2;

  if (canvas.width !== totalW) canvas.width = totalW;
  if (canvas.height !== totalH) canvas.height = totalH;

  const ctx = canvas.getContext('2d');
  if (!ctx) return;

  ctx.clearRect(0, 0, totalW, totalH);

  // Outer physical frame border preview
  if (showOuterFrame) {
    const fc = FRAME_COLOR_OPTIONS.find(f => f.id === frameColor) || FRAME_COLOR_OPTIONS[0];
    ctx.save();
    ctx.fillStyle = fc.outerColor;
    ctx.fillRect(0, 0, totalW, totalH);
    // Subtle inner bevel lip
    ctx.strokeStyle = fc.innerAccent;
    ctx.lineWidth = Math.max(2, frameBorder * 0.14);
    ctx.strokeRect(frameBorder - 1, frameBorder - 1, targetW + 2, targetH + 2);
    ctx.restore();
  }

  // Draw inner print artwork
  ctx.save();
  ctx.translate(frameBorder, frameBorder);
  ctx.beginPath();
  ctx.rect(0, 0, targetW, targetH);
  ctx.clip();

  drawThemeBackground(ctx, layout, targetW, targetH);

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

  // Subtle watermark if requested for downloadable sample preview
  if (watermarkText) {
    ctx.save();
    ctx.translate(targetW / 2, targetH / 2);
    ctx.rotate(-Math.PI / 6);
    ctx.fillStyle = 'rgba(255,255,255,0.28)';
    ctx.strokeStyle = 'rgba(0,0,0,0.16)';
    ctx.lineWidth = 2;
    const wmSize = Math.round(Math.min(targetW, targetH) * 0.055);
    ctx.font = `800 ${wmSize}px Inter, system-ui, sans-serif`;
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

/** Renders a small crisp static thumbnail dataURL for the Frame Gallery card */
export function renderLayoutThumbnail(layout: FrameLayoutDefinition): string {
  const canvas = document.createElement('canvas');
  const isLandscape = layout.orientation === 'landscape';
  renderFrameToCanvas({
    canvas,
    layout,
    images: {},
    transforms: {},
    textValues: {
      event: layout.textConfig.defaultEvent || 'Happy Birthday',
      name: layout.textConfig.defaultName || 'Your Name',
      date: layout.textConfig.defaultDate || '2026-08-15',
      quote: layout.textConfig.defaultQuote || '',
      baby: {
        babyName: 'Baby Name',
        parentsName: 'Parents',
        birthDate: '2026-10-15',
        birthTime: '08:42 AM',
        weightKg: '3.2 kg',
        hospitalName: 'Hospital',
        bloodGroup: 'O+',
        doctorName: 'Dr. Name'
      }
    },
    frameColor: layout.defaultFrameColor,
    showOuterFrame: true,
    showPlaceholders: true,
    widthPx: isLandscape ? 520 : 380,
    heightPx: isLandscape ? 370 : 475
  });
  return canvas.toDataURL('image/jpeg', 0.86);
}
