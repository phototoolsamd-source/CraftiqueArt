import {
  FRAME_COLOR_OPTIONS,
  FrameColorId,
  FrameDesignTextValues,
  FrameLayoutDefinition,
  FramePhotoSlot,
  SlotPhotoTransform
} from '../data/frameLayouts';
import { traceSlotShape } from './frameCanvasRenderer';

const FONT_SIG = '"Sacramento", "Great Vibes", Georgia, serif';
const FONT_SCRIPT = '"Allura", "Great Vibes", Georgia, serif';
const FONT_VIBE = '"Great Vibes", Georgia, serif';
const FONT_SERIF = '"Playfair Display", Georgia, serif';
const FONT_SANS = '"Montserrat", Inter, system-ui, sans-serif';
const FONT_KIDS = '"Fredoka", "Montserrat", sans-serif';

const MONTHS = [
  'JANUARY', 'FEBRUARY', 'MARCH', 'APRIL', 'MAY', 'JUNE',
  'JULY', 'AUGUST', 'SEPTEMBER', 'OCTOBER', 'NOVEMBER', 'DECEMBER'
];
const SHORT_MONTHS = ['JAN', 'FEB', 'MAR', 'APR', 'MAY', 'JUN', 'JUL', 'AUG', 'SEP', 'OCT', 'NOV', 'DEC'];
const DAYS = ['SU', 'MO', 'TU', 'WE', 'TH', 'FR', 'SA'];
const DAYS_COMPACT = ['S', 'M', 'T', 'W', 'T', 'F', 'S'];

function parseDate(d?: string) {
  if (d && /^\d{4}-\d{2}-\d{2}$/.test(d)) {
    const [y, m, day] = d.split('-').map(Number);
    return { year: y, month: m - 1, day };
  }
  const n = new Date();
  return { year: n.getFullYear(), month: n.getMonth(), day: n.getDate() };
}

function fmtDateDots(d?: string) {
  const { year, month, day } = parseDate(d);
  return `${String(day).padStart(2, '0')} . ${String(month + 1).padStart(2, '0')} . ${String(year).slice(-2)}`;
}

function fmtReadableDate(d?: string) {
  const { year, month, day } = parseDate(d);
  return `${String(day).padStart(2, '0')} ${SHORT_MONTHS[month]} ${year}`;
}

function drawCover(
  ctx: CanvasRenderingContext2D,
  img: HTMLImageElement,
  x: number,
  y: number,
  w: number,
  h: number,
  tr?: SlotPhotoTransform
) {
  const t = tr || { panX: 0, panY: 0, zoom: 1, rotation: 0 };
  const rotRad = ((t.rotation || 0) * Math.PI) / 180;
  const swapped = Math.abs(t.rotation || 0) % 180 === 90;
  const natW = swapped ? img.naturalHeight : img.naturalWidth;
  const natH = swapped ? img.naturalWidth : img.naturalHeight;
  const scale = Math.max(w / natW, h / natH) * Math.max(1, t.zoom || 1);
  const dw = img.naturalWidth * scale;
  const dh = img.naturalHeight * scale;
  const ox = (t.panX || 0) * w * 0.5;
  const oy = (t.panY || 0) * h * 0.5;

  ctx.save();
  ctx.beginPath();
  ctx.rect(x, y, w, h);
  ctx.clip();
  ctx.translate(x + w / 2 + ox, y + h / 2 + oy);
  ctx.rotate(rotRad);
  ctx.drawImage(img, -dw / 2, -dh / 2, dw, dh);
  ctx.restore();
}

function wrapText(
  ctx: CanvasRenderingContext2D,
  text: string,
  cx: number,
  cy: number,
  maxW: number,
  lh: number,
  maxLines = 4
) {
  const words = String(text || '').trim().split(/\s+/).filter(Boolean);
  if (!words.length) return;
  const lines: string[] = [];
  let line = words[0];
  for (let i = 1; i < words.length; i++) {
    const test = `${line} ${words[i]}`;
    if (ctx.measureText(test).width <= maxW) {
      line = test;
    } else {
      lines.push(line);
      line = words[i];
      if (lines.length === maxLines - 1) {
        const rest = words.slice(i).join(' ');
        let last = rest;
        while (ctx.measureText(last).width > maxW && last.length > 4) last = last.slice(0, -2) + '…';
        lines.push(last);
        line = '';
        break;
      }
    }
  }
  if (line) lines.push(line);
  const totalH = (lines.length - 1) * lh;
  lines.forEach((ln, idx) => ctx.fillText(ln, cx, cy - totalH / 2 + idx * lh));
}

function drawHeart(ctx: CanvasRenderingContext2D, x: number, y: number, s: number, color: string) {
  ctx.save();
  ctx.translate(x, y);
  ctx.fillStyle = color;
  ctx.beginPath();
  ctx.moveTo(0, s * 0.35);
  ctx.bezierCurveTo(-s, -s * 0.3, -s * 0.55, -s, 0, -s * 0.35);
  ctx.bezierCurveTo(s * 0.55, -s, s, -s * 0.3, 0, s * 0.35);
  ctx.closePath();
  ctx.fill();
  ctx.restore();
}

/** Realistic 3D folded paper-cut heart with left/right lighting facets & soft cast shadow */
function drawPaperHeart3D(ctx: CanvasRenderingContext2D, x: number, y: number, s: number, base: string, light: string, rot = 0) {
  ctx.save();
  ctx.translate(x, y);
  ctx.rotate(rot);
  ctx.shadowColor = 'rgba(0,0,0,0.28)';
  ctx.shadowBlur = s * 0.45;
  ctx.shadowOffsetX = s * 0.12;
  ctx.shadowOffsetY = s * 0.16;

  // Left half
  ctx.fillStyle = light;
  ctx.beginPath();
  ctx.moveTo(0, s * 0.42);
  ctx.bezierCurveTo(-s * 1.1, -s * 0.28, -s * 0.62, -s * 1.05, 0, -s * 0.36);
  ctx.closePath();
  ctx.fill();

  // Right half
  ctx.shadowColor = 'transparent';
  ctx.fillStyle = base;
  ctx.beginPath();
  ctx.moveTo(0, s * 0.42);
  ctx.bezierCurveTo(s * 1.1, -s * 0.28, s * 0.62, -s * 1.05, 0, -s * 0.36);
  ctx.closePath();
  ctx.fill();
  ctx.restore();
}

function drawRealisticMiterFrame(
  ctx: CanvasRenderingContext2D,
  frameColor: FrameColorId,
  totalW: number,
  totalH: number,
  border: number
) {
  const fc = FRAME_COLOR_OPTIONS.find(f => f.id === frameColor) || FRAME_COLOR_OPTIONS[0];
  ctx.save();
  const make = (x1: number, y1: number, x2: number, y2: number, pts: [number, number][], rev = false) => {
    const g = ctx.createLinearGradient(x1, y1, x2, y2);
    g.addColorStop(0, rev ? fc.shadowColor : fc.highlightColor);
    g.addColorStop(0.55, fc.outerColor);
    g.addColorStop(1, rev ? fc.highlightColor : fc.shadowColor);
    ctx.fillStyle = g;
    ctx.beginPath();
    pts.forEach(([px, py], i) => (i === 0 ? ctx.moveTo(px, py) : ctx.lineTo(px, py)));
    ctx.closePath();
    ctx.fill();
  };
  make(0, 0, 0, border, [[0, 0], [totalW, 0], [totalW - border, border], [border, border]]);
  make(0, totalH, 0, totalH - border, [[0, totalH], [totalW, totalH], [totalW - border, totalH - border], [border, totalH - border]], true);
  make(0, 0, border, 0, [[0, 0], [border, border], [border, totalH - border], [0, totalH]]);
  make(totalW, 0, totalW - border, 0, [[totalW, 0], [totalW, totalH], [totalW - border, totalH - border], [totalW - border, border]], true);
  ctx.strokeStyle = fc.innerAccent;
  ctx.lineWidth = Math.max(1.5, border * 0.08);
  ctx.strokeRect(border - 0.5, border - 0.5, totalW - border * 2 + 1, totalH - border * 2 + 1);
  ctx.restore();
}

function drawSlotCard(
  ctx: CanvasRenderingContext2D,
  slot: FramePhotoSlot,
  idx: number,
  img: HTMLImageElement | undefined,
  tr: SlotPhotoTransform | undefined,
  W: number,
  H: number,
  isActive: boolean,
  showPlaceholders: boolean,
  darkPlaceholder = false,
  insetWhiteLine = false
) {
  const minSide = Math.min(W, H);
  const sw = slot.w * W;
  const sh = slot.h * H;
  const cx = (slot.x + slot.w / 2) * W;
  const cy = (slot.y + slot.h / 2) * H;
  const rot = ((slot.rotation || 0) * Math.PI) / 180;

  ctx.save();
  ctx.translate(cx, cy);
  ctx.rotate(rot);

  if (slot.shadow) {
    ctx.save();
    ctx.shadowColor = 'rgba(0,0,0,0.34)';
    ctx.shadowBlur = minSide * 0.025;
    ctx.shadowOffsetY = minSide * 0.01;
    ctx.fillStyle = slot.borderColor || '#fff';
    traceSlotShape(ctx, slot, sw, sh);
    ctx.fill();
    ctx.restore();
  }

  const isPolaroid = slot.shape === 'polaroid';
  const padSide = isPolaroid ? Math.min(sw, sh) * 0.048 : (slot.borderWidth || 0) * minSide;
  const padBot = isPolaroid ? sh * 0.14 : padSide;

  if (padSide > 0 || isPolaroid) {
    ctx.fillStyle = slot.borderColor || '#ffffff';
    traceSlotShape(ctx, slot, sw, sh);
    ctx.fill();
  }

  const iw = Math.max(4, sw - padSide * 2);
  const ih = Math.max(4, sh - padSide - padBot);
  const oy = isPolaroid ? (padSide - padBot) / 2 : 0;

  ctx.save();
  ctx.translate(0, oy);
  traceSlotShape(ctx, slot, iw, ih);
  ctx.clip();

  if (img && img.complete && img.naturalWidth > 0) {
    if (slot.grayscale) ctx.filter = 'grayscale(100%) contrast(1.08)';
    drawCover(ctx, img, -iw / 2, -ih / 2, iw, ih, tr);
    ctx.filter = 'none';
    if (insetWhiteLine) {
      ctx.strokeStyle = 'rgba(255,255,255,0.85)';
      ctx.lineWidth = Math.max(1.2, minSide * 0.0028);
      const inset = minSide * 0.016;
      ctx.strokeRect(-iw / 2 + inset, -ih / 2 + inset, iw - inset * 2, ih - inset * 2);
    }
  } else {
    ctx.fillStyle = darkPlaceholder ? '#252427' : '#ece6dc';
    ctx.fillRect(-iw / 2, -ih / 2, iw, ih);
    if (showPlaceholders) {
      const fs = Math.max(9, Math.min(iw, ih) * 0.15);
      ctx.fillStyle = darkPlaceholder ? '#fde68a' : '#92400e';
      ctx.font = `700 ${fs}px ${FONT_SANS}`;
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.fillText(`+${idx + 1}`, 0, 0);
    }
  }
  ctx.restore();

  if (isActive) {
    ctx.strokeStyle = '#f59e0b';
    ctx.lineWidth = Math.max(2.5, minSide * 0.007);
    ctx.setLineDash([minSide * 0.014, minSide * 0.008]);
    traceSlotShape(ctx, slot, sw, sh);
    ctx.stroke();
  }
  ctx.restore();
}

/** Draws a bold modern calendar (transparent/gold/white/pink) with red heart date highlight */
function drawModernCalendar(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  w: number,
  h: number,
  dateStr: string,
  style: 'white_dark' | 'gold_dark' | 'pink_overlay' | 'cream_big_date'
) {
  const { year, month, day } = parseDate(dateStr);
  ctx.save();
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';

  if (style === 'cream_big_date') {
    ctx.fillStyle = '#fef6e0';
    ctx.strokeStyle = 'rgba(180,130,52,0.45)';
    ctx.lineWidth = 1.5;
    ctx.beginPath();
    ctx.roundRect(x, y, w, h, Math.min(w, h) * 0.12);
    ctx.fill();
    ctx.stroke();

    ctx.fillStyle = '#1f2937';
    ctx.font = `700 ${h * 0.18}px ${FONT_SANS}`;
    ctx.fillText(String(day).padStart(2, '0'), x + w / 2, y + h * 0.17);
    ctx.font = `700 ${h * 0.14}px ${FONT_SANS}`;
    ctx.fillText(MONTHS[month].slice(0, 3), x + w / 2, y + h * 0.34);

    const cellW = (w * 0.88) / 7;
    const startX = x + w * 0.06;
    ctx.font = `700 ${h * 0.056}px ${FONT_SANS}`;
    ctx.fillStyle = '#475569';
    DAYS_COMPACT.forEach((d, i) => ctx.fillText(d, startX + i * cellW + cellW / 2, y + h * 0.47));

    const firstDow = new Date(year, month, 1).getDay();
    const totalDays = new Date(year, month + 1, 0).getDate();
    const rows = Math.ceil((firstDow + totalDays) / 7);
    const cellH = (h * 0.43) / Math.max(5, rows);
    ctx.font = `600 ${Math.max(6, h * 0.062)}px ${FONT_SANS}`;
    for (let d = 1; d <= totalDays; d++) {
      const idx = firstDow + d - 1;
      const px = startX + (idx % 7) * cellW + cellW / 2;
      const py = y + h * 0.55 + Math.floor(idx / 7) * cellH + cellH / 2;
      if (d === day) {
        ctx.fillStyle = '#fda4af';
        ctx.beginPath();
        ctx.arc(px, py, Math.min(cellW, cellH) * 0.48, 0, Math.PI * 2);
        ctx.fill();
        ctx.fillStyle = '#881337';
      } else {
        ctx.fillStyle = '#1f2937';
      }
      ctx.fillText(String(d), px, py);
    }
    ctx.restore();
    return;
  }

  const headColor = style === 'gold_dark' ? '#f5c451' : '#ffffff';
  const bodyColor = style === 'gold_dark' ? '#f8fafc' : '#ffffff';
  const accent = style === 'pink_overlay' ? '#ec4899' : '#e11d48';

  if (style === 'pink_overlay') {
    ctx.fillStyle = 'rgba(0,0,0,0.42)';
    ctx.beginPath();
    ctx.roundRect(x - 6, y - 6, w + 12, h + 12, 12);
    ctx.fill();
  }

  // Month title
  ctx.fillStyle = headColor;
  ctx.textAlign = 'left';
  ctx.font = `700 ${h * 0.145}px ${FONT_SERIF}`;
  ctx.fillText(MONTHS[month], x + w * 0.03, y + h * 0.10);
  if (style !== 'gold_dark') {
    ctx.textAlign = 'right';
    ctx.font = `600 ${h * 0.115}px ${FONT_SANS}`;
    ctx.fillText(String(year), x + w * 0.97, y + h * 0.10);
  }

  // Thin rule line under month
  ctx.strokeStyle = style === 'gold_dark' ? 'rgba(245,196,81,0.7)' : 'rgba(255,255,255,0.6)';
  ctx.lineWidth = 1.5;
  ctx.beginPath();
  ctx.moveTo(x + w * 0.02, y + h * 0.185);
  ctx.lineTo(x + w * 0.98, y + h * 0.185);
  ctx.stroke();

  ctx.textAlign = 'center';
  const cellW = (w * 0.94) / 7;
  const startX = x + w * 0.03;
  ctx.fillStyle = style === 'gold_dark' ? '#fde68a' : 'rgba(255,255,255,0.92)';
  ctx.font = `700 ${Math.max(6.5, h * 0.054)}px ${FONT_SANS}`;
  DAYS.forEach((d, i) => ctx.fillText(d, startX + i * cellW + cellW / 2, y + h * 0.27));

  const firstDow = new Date(year, month, 1).getDay();
  const totalDays = new Date(year, month + 1, 0).getDate();
  const rows = Math.ceil((firstDow + totalDays) / 7);
  const cellH = (h * 0.62) / Math.max(5, rows);
  ctx.font = `600 ${Math.max(7, h * 0.075)}px ${FONT_SANS}`;
  for (let d = 1; d <= totalDays; d++) {
    const idx = firstDow + d - 1;
    const px = startX + (idx % 7) * cellW + cellW / 2;
    const py = y + h * 0.36 + Math.floor(idx / 7) * cellH + cellH / 2;
    if (d === day) {
      if (style === 'pink_overlay') {
        ctx.fillStyle = accent;
        ctx.beginPath();
        ctx.arc(px, py, Math.min(cellW, cellH) * 0.46, 0, Math.PI * 2);
        ctx.fill();
      } else {
        drawHeart(ctx, px, py + 1.5, Math.min(cellW, cellH) * 0.56, accent);
      }
      ctx.fillStyle = '#ffffff';
    } else {
      ctx.fillStyle = bodyColor;
    }
    ctx.fillText(String(d), px, py);
  }
  ctx.restore();
}

// =========================================================
// REAL ILLUSTRATED VECTOR ICONS FOR BABY MILESTONE FRAMES
// =========================================================
function drawIconCalendar(ctx: CanvasRenderingContext2D, cx: number, cy: number, s: number, dayNum: number, accent: string) {
  ctx.save();
  ctx.translate(cx, cy);
  ctx.fillStyle = '#ffffff';
  ctx.strokeStyle = '#1f2937';
  ctx.lineWidth = Math.max(1.5, s * 0.04);
  ctx.beginPath();
  ctx.roundRect(-s * 0.45, -s * 0.42, s * 0.9, s * 0.86, s * 0.1);
  ctx.fill();
  ctx.stroke();

  ctx.fillStyle = accent;
  ctx.beginPath();
  ctx.roundRect(-s * 0.45, -s * 0.42, s * 0.9, s * 0.24, [s * 0.1, s * 0.1, 0, 0]);
  ctx.fill();
  ctx.stroke();

  ctx.fillStyle = '#111827';
  ctx.font = `700 ${s * 0.42}px ${FONT_KIDS}`;
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillText(String(dayNum), 0, s * 0.12);
  ctx.restore();
}

function drawIconClock(ctx: CanvasRenderingContext2D, cx: number, cy: number, s: number, color: string) {
  ctx.save();
  ctx.translate(cx, cy);
  // Bells
  ctx.fillStyle = color;
  ctx.beginPath();
  ctx.arc(-s * 0.34, -s * 0.34, s * 0.14, 0, Math.PI * 2);
  ctx.arc(s * 0.34, -s * 0.34, s * 0.14, 0, Math.PI * 2);
  ctx.fill();
  // Body
  ctx.fillStyle = color;
  ctx.strokeStyle = '#1f2937';
  ctx.lineWidth = Math.max(1.5, s * 0.04);
  ctx.beginPath();
  ctx.arc(0, 0, s * 0.42, 0, Math.PI * 2);
  ctx.fill();
  ctx.stroke();
  ctx.fillStyle = '#ffffff';
  ctx.beginPath();
  ctx.arc(0, 0, s * 0.31, 0, Math.PI * 2);
  ctx.fill();
  // Hands
  ctx.strokeStyle = '#1f2937';
  ctx.lineCap = 'round';
  ctx.beginPath();
  ctx.moveTo(0, 0);
  ctx.lineTo(0, -s * 0.2);
  ctx.moveTo(0, 0);
  ctx.lineTo(s * 0.16, s * 0.06);
  ctx.stroke();
  ctx.restore();
}

function drawIconScale(ctx: CanvasRenderingContext2D, cx: number, cy: number, s: number, bodyColor: string) {
  ctx.save();
  ctx.translate(cx, cy);
  ctx.fillStyle = '#f59e0b';
  ctx.fillRect(-s * 0.36, -s * 0.34, s * 0.72, s * 0.1);
  ctx.fillRect(-s * 0.06, -s * 0.26, s * 0.12, s * 0.12);
  ctx.fillStyle = bodyColor;
  ctx.strokeStyle = '#1f2937';
  ctx.lineWidth = Math.max(1.3, s * 0.035);
  ctx.beginPath();
  ctx.moveTo(-s * 0.42, s * 0.38);
  ctx.lineTo(-s * 0.30, -s * 0.14);
  ctx.lineTo(s * 0.30, -s * 0.14);
  ctx.lineTo(s * 0.42, s * 0.38);
  ctx.closePath();
  ctx.fill();
  ctx.stroke();
  ctx.fillStyle = '#ffffff';
  ctx.beginPath();
  ctx.arc(0, s * 0.14, s * 0.20, 0, Math.PI * 2);
  ctx.fill();
  ctx.strokeStyle = '#ef4444';
  ctx.beginPath();
  ctx.moveTo(0, s * 0.14);
  ctx.lineTo(s * 0.10, s * 0.02);
  ctx.stroke();
  ctx.restore();
}

function drawIconBloodDrop(ctx: CanvasRenderingContext2D, cx: number, cy: number, s: number, bloodGroup: string) {
  ctx.save();
  ctx.translate(cx, cy);
  ctx.fillStyle = '#dc2626';
  ctx.beginPath();
  ctx.moveTo(0, -s * 0.48);
  ctx.bezierCurveTo(s * 0.44, s * 0.02, s * 0.42, s * 0.45, 0, s * 0.45);
  ctx.bezierCurveTo(-s * 0.42, s * 0.45, -s * 0.44, s * 0.02, 0, -s * 0.48);
  ctx.closePath();
  ctx.fill();
  ctx.fillStyle = '#ffffff';
  ctx.font = `700 ${s * 0.30}px ${FONT_KIDS}`;
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillText(bloodGroup || 'O+', 0, s * 0.14);
  ctx.restore();
}

function drawIconHospital(ctx: CanvasRenderingContext2D, cx: number, cy: number, s: number, accent: string) {
  ctx.save();
  ctx.translate(cx, cy);
  ctx.fillStyle = '#f1f5f9';
  ctx.strokeStyle = accent;
  ctx.lineWidth = Math.max(1.5, s * 0.04);
  ctx.fillRect(-s * 0.42, -s * 0.16, s * 0.84, s * 0.56);
  ctx.strokeRect(-s * 0.42, -s * 0.16, s * 0.84, s * 0.56);
  ctx.fillStyle = '#ffffff';
  ctx.fillRect(-s * 0.22, -s * 0.40, s * 0.44, s * 0.80);
  ctx.strokeRect(-s * 0.22, -s * 0.40, s * 0.44, s * 0.80);
  // Red cross
  ctx.fillStyle = '#ef4444';
  ctx.fillRect(-s * 0.045, -s * 0.30, s * 0.09, s * 0.22);
  ctx.fillRect(-s * 0.11, -s * 0.235, s * 0.22, s * 0.09);
  // Door
  ctx.fillStyle = accent;
  ctx.fillRect(-s * 0.09, s * 0.18, s * 0.18, s * 0.22);
  ctx.restore();
}

function drawWoodenHangingSign(ctx: CanvasRenderingContext2D, cx: number, y: number, w: number, h: number, line1: string, line2: string) {
  ctx.save();
  // Rope strings
  ctx.strokeStyle = '#d4a373';
  ctx.lineWidth = Math.max(2, w * 0.012);
  ctx.beginPath();
  ctx.moveTo(cx, y - h * 0.55);
  ctx.lineTo(cx - w * 0.34, y + h * 0.05);
  ctx.moveTo(cx, y - h * 0.55);
  ctx.lineTo(cx + w * 0.34, y + h * 0.05);
  ctx.stroke();

  // Plank shadow
  ctx.shadowColor = 'rgba(0,0,0,0.6)';
  ctx.shadowBlur = 18;
  ctx.shadowOffsetY = 8;

  // Two rustic wood planks
  for (let p = 0; p < 2; p++) {
    const py = y + p * (h * 0.52);
    const ph = h * 0.47;
    const wg = ctx.createLinearGradient(cx - w / 2, py, cx - w / 2, py + ph);
    wg.addColorStop(0, '#9c6644');
    wg.addColorStop(0.5, '#7f4f24');
    wg.addColorStop(1, '#582f0e');
    ctx.fillStyle = wg;
    ctx.beginPath();
    ctx.roundRect(cx - w / 2, py, w, ph, 6);
    ctx.fill();
    // Subtle wood grain line
    ctx.shadowColor = 'transparent';
    ctx.strokeStyle = 'rgba(0,0,0,0.18)';
    ctx.lineWidth = 1;
    ctx.beginPath();
    ctx.moveTo(cx - w * 0.45, py + ph * 0.3);
    ctx.lineTo(cx + w * 0.45, py + ph * 0.32);
    ctx.moveTo(cx - w * 0.45, py + ph * 0.72);
    ctx.lineTo(cx + w * 0.45, py + ph * 0.7);
    ctx.stroke();
  }

  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillStyle = '#fff9eb';
  ctx.font = `700 ${h * 0.25}px ${FONT_SERIF}`;
  ctx.fillText(line1 || 'HAPPY BIRTHDAY', cx, y + h * 0.24);
  ctx.fillStyle = '#fef3c7';
  ctx.font = `700 ${h * 0.23}px ${FONT_SERIF}`;
  ctx.fillText(`♡  ${line2 || 'MY LOVE'}  ♡`, cx, y + h * 0.76);
  ctx.restore();
}

function drawButterfly(ctx: CanvasRenderingContext2D, cx: number, cy: number, s: number, rot = -0.3) {
  ctx.save();
  ctx.translate(cx, cy);
  ctx.rotate(rot);
  ctx.shadowColor = 'rgba(0,0,0,0.32)';
  ctx.shadowBlur = 10;
  const g1 = ctx.createRadialGradient(0, -s * 0.1, 2, 0, 0, s * 0.85);
  g1.addColorStop(0, '#60a5fa');
  g1.addColorStop(0.55, '#a855f7');
  g1.addColorStop(1, '#f472b6');
  ctx.fillStyle = g1;
  // Upper sculpted wings
  ctx.beginPath();
  ctx.moveTo(0, -s * 0.05);
  ctx.bezierCurveTo(-s * 0.35, -s * 0.65, -s * 0.92, -s * 0.35, -s * 0.56, s * 0.06);
  ctx.closePath();
  ctx.fill();
  ctx.beginPath();
  ctx.moveTo(0, -s * 0.05);
  ctx.bezierCurveTo(s * 0.35, -s * 0.65, s * 0.92, -s * 0.35, s * 0.56, s * 0.06);
  ctx.closePath();
  ctx.fill();
  // Lower teardrop wings
  ctx.beginPath();
  ctx.moveTo(0, s * 0.04);
  ctx.bezierCurveTo(-s * 0.48, s * 0.08, -s * 0.5, s * 0.55, -s * 0.1, s * 0.36);
  ctx.closePath();
  ctx.fill();
  ctx.beginPath();
  ctx.moveTo(0, s * 0.04);
  ctx.bezierCurveTo(s * 0.48, s * 0.08, s * 0.5, s * 0.55, s * 0.1, s * 0.36);
  ctx.closePath();
  ctx.fill();
  // Body & delicate antennae
  ctx.shadowColor = 'transparent';
  ctx.fillStyle = '#1e1b4b';
  ctx.beginPath();
  ctx.ellipse(0, s * 0.02, s * 0.06, s * 0.30, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.strokeStyle = '#c4b5fd';
  ctx.lineWidth = Math.max(1, s * 0.025);
  ctx.beginPath();
  ctx.moveTo(-s * 0.02, -s * 0.24);
  ctx.quadraticCurveTo(-s * 0.14, -s * 0.42, -s * 0.22, -s * 0.38);
  ctx.moveTo(s * 0.02, -s * 0.24);
  ctx.quadraticCurveTo(s * 0.14, -s * 0.42, s * 0.22, -s * 0.38);
  ctx.stroke();
  ctx.restore();
}

export function renderV2FrameToCanvas(opts: {
  canvas: HTMLCanvasElement;
  layout: FrameLayoutDefinition;
  images: Record<string, HTMLImageElement | undefined>;
  transforms: Record<string, SlotPhotoTransform | undefined>;
  textValues: FrameDesignTextValues;
  frameColor: FrameColorId;
  bgImage?: HTMLImageElement | null;
  showOuterFrame?: boolean;
  activeSlotId?: string | null;
  showPlaceholders?: boolean;
  widthPx?: number;
  heightPx?: number;
  watermarkText?: string;
}): void {
  const {
    canvas, layout, images, transforms, textValues, frameColor,
    bgImage = null, showOuterFrame = true, activeSlotId = null,
    showPlaceholders = true, watermarkText
  } = opts;

  const isLand = layout.orientation === 'landscape';
  const W = opts.widthPx || (isLand ? 1050 : 800);
  const H = opts.heightPx || (isLand ? 750 : 1000);
  const minSide = Math.min(W, H);
  const border = showOuterFrame ? Math.round(minSide * 0.05) : 0;
  const totalW = W + border * 2;
  const totalH = H + border * 2;

  if (canvas.width !== totalW) canvas.width = totalW;
  if (canvas.height !== totalH) canvas.height = totalH;
  const ctx = canvas.getContext('2d');
  if (!ctx) return;

  ctx.clearRect(0, 0, totalW, totalH);
  if (showOuterFrame) drawRealisticMiterFrame(ctx, frameColor, totalW, totalH, border);

  ctx.save();
  ctx.translate(border, border);
  ctx.beginPath();
  ctx.rect(0, 0, W, H);
  ctx.clip();

  const theme = String(layout.theme);
  const sortedSlots = layout.slots.map((slot, idx) => ({ slot, idx })).sort((a, b) => (a.slot.zIndex || 1) - (b.slot.zIndex || 1));

  // ---------- 16. WOODEN SIGN BIRTHDAY ----------
  if (theme === 'sig_wood_sign_bday') {
    const bg = ctx.createRadialGradient(W * 0.35, H * 0.5, 20, W * 0.5, H * 0.5, H * 0.8);
    bg.addColorStop(0, '#1e1b18');
    bg.addColorStop(1, '#050507');
    ctx.fillStyle = bg;
    ctx.fillRect(0, 0, W, H);
    // Gold sparkles (avoid quote text zone!) & red rose petals
    for (let i = 0; i < 16; i++) {
      const sx = ((i * 173 + 23) % 92 + 4) / 100 * W;
      const sy = ((i * 251 + 17) % 90 + 5) / 100 * H;
      if (sx > W * 0.08 && sx < W * 0.54 && sy > H * 0.32 && sy < H * 0.60) continue;
      ctx.fillStyle = 'rgba(253,224,71,0.85)';
      ctx.font = `${minSide * (0.024 + (i % 3) * 0.009)}px serif`;
      ctx.fillText('✦', sx, sy);
    }
    for (let i = 0; i < 9; i++) {
      ctx.save();
      ctx.translate(((i * 97 + 62) % 92) / 100 * W, ((i * 193 + 30) % 92) / 100 * H);
      ctx.rotate(i * 0.7);
      ctx.fillStyle = 'rgba(225,29,72,0.75)';
      ctx.beginPath();
      ctx.ellipse(0, 0, minSide * 0.024, minSide * 0.015, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();
    }
    drawWoodenHangingSign(ctx, W * 0.48, H * 0.115, W * 0.54, H * 0.125, textValues.event, textValues.name);
    sortedSlots.forEach(({ slot, idx }) => drawSlotCard(ctx, slot, idx, images[slot.id], transforms[slot.id], W, H, slot.id === activeSlotId, showPlaceholders, true));
    // Colorful mixed birthday quote on left
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillStyle = '#f43f5e';
    ctx.font = `400 ${minSide * 0.088}px ${FONT_VIBE}`;
    ctx.fillText('Happy Birthday', W * 0.295, H * 0.365);
    ctx.fillStyle = '#ffffff';
    ctx.font = `italic 600 ${minSide * 0.036}px ${FONT_SERIF}`;
    wrapText(ctx, textValues.quote || 'Cheers to another year of you!', W * 0.295, H * 0.475, W * 0.40, minSide * 0.052, 3);
    drawButterfly(ctx, W * 0.855, H * 0.888, minSide * 0.095, -0.32);
    // White daisy flower bottom-left
    ctx.save();
    ctx.translate(W * 0.24, H * 0.79);
    for (let p = 0; p < 12; p++) {
      ctx.save();
      ctx.rotate((p / 12) * Math.PI * 2);
      ctx.fillStyle = '#ffffff';
      ctx.beginPath();
      ctx.ellipse(minSide * 0.06, 0, minSide * 0.055, minSide * 0.024, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();
    }
    ctx.fillStyle = '#f59e0b';
    ctx.beginPath();
    ctx.arc(0, 0, minSide * 0.026, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();
  }

  // ---------- 17. WHITE MIST PORTRAIT COLLAGE ----------
  else if (theme === 'sig_mist_collage') {
    ctx.fillStyle = '#ffffff';
    ctx.fillRect(0, 0, W, H);
    sortedSlots.forEach(({ slot, idx }) => drawSlotCard(ctx, slot, idx, images[slot.id], transforms[slot.id], W, H, slot.id === activeSlotId, showPlaceholders));
    // Soft dreamy white bottom mist fading over lower collage
    const mist = ctx.createLinearGradient(0, H * 0.62, 0, H);
    mist.addColorStop(0, 'rgba(255,255,255,0)');
    mist.addColorStop(0.55, 'rgba(255,255,255,0.82)');
    mist.addColorStop(1, 'rgba(255,255,255,0.98)');
    ctx.fillStyle = mist;
    ctx.fillRect(0, H * 0.62, W, H * 0.38);

    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillStyle = '#18181b';
    ctx.font = `400 ${minSide * 0.098}px ${FONT_SIG}`;
    ctx.fillText(textValues.event || 'Happy Birthday', W * 0.5, H * 0.805);
    ctx.font = `400 ${minSide * 0.088}px ${FONT_VIBE}`;
    ctx.fillText(textValues.name || 'Sona', W * 0.5, H * 0.875);
    if (textValues.date) {
      ctx.fillStyle = '#18181b';
      ctx.font = `600 ${minSide * 0.028}px ${FONT_SANS}`;
      ctx.fillText(fmtReadableDate(textValues.date), W * 0.5, H * 0.935);
    }
    drawHeart(ctx, W * 0.78, H * 0.865, minSide * 0.028, '#18181b');
    drawHeart(ctx, W * 0.84, H * 0.91, minSide * 0.02, '#18181b');
  }

  // ---------- 18. SIGNATURE HONEYCOMB DOODLE ----------
  else if (theme === 'sig_honeycomb_doodle') {
    ctx.fillStyle = '#faf9f6';
    ctx.fillRect(0, 0, W, H);
    sortedSlots.forEach(({ slot, idx }) => drawSlotCard(ctx, slot, idx, images[slot.id], transforms[slot.id], W, H, slot.id === activeSlotId, showPlaceholders));
    ctx.textAlign = 'left';
    ctx.textBaseline = 'middle';
    ctx.fillStyle = '#18181b';
    ctx.font = `400 ${minSide * 0.082}px ${FONT_SIG}`;
    ctx.fillText(textValues.event || 'Happy Anniversary', W * 0.06, H * 0.085);
    ctx.font = `400 ${minSide * 0.072}px ${FONT_SCRIPT}`;
    ctx.fillText(textValues.name || 'Dear', W * 0.20, H * 0.145);
    // Cute blush heart balloons
    drawHeart(ctx, W * 0.16, H * 0.22, minSide * 0.028, '#fda4af');
    drawHeart(ctx, W * 0.22, H * 0.24, minSide * 0.022, '#f9a8d4');
    drawButterfly(ctx, W * 0.34, H * 0.835, minSide * 0.065, -0.2);
    ctx.textAlign = 'right';
    ctx.fillStyle = '#18181b';
    ctx.font = `400 ${minSide * 0.056}px ${FONT_SIG}`;
    wrapText(ctx, textValues.quote || 'May you always be blessed with endless happiness', W * 0.88, H * 0.915, W * 0.56, minSide * 0.05, 2);
    drawHeart(ctx, W * 0.92, H * 0.925, minSide * 0.024, '#f43f5e');
  }

  // ---------- 19. SIGNATURE 2x2 INSET LINE GRID ----------
  else if (theme === 'sig_inset_2x2') {
    ctx.fillStyle = '#ffffff';
    ctx.fillRect(0, 0, W, H);
    sortedSlots.forEach(({ slot, idx }) => drawSlotCard(ctx, slot, idx, images[slot.id], transforms[slot.id], W, H, slot.id === activeSlotId, showPlaceholders, false, true));
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillStyle = '#18181b';
    ctx.font = `400 ${minSide * 0.105}px ${FONT_SIG}`;
    ctx.fillText([textValues.event, textValues.name].filter(Boolean).join(' ') || 'Happy Birthday', W * 0.5, H * 0.865);
    ctx.strokeStyle = '#18181b';
    ctx.lineWidth = 1.5;
    ctx.beginPath();
    ctx.moveTo(W * 0.30, H * 0.925);
    ctx.lineTo(W * 0.46, H * 0.925);
    ctx.moveTo(W * 0.54, H * 0.925);
    ctx.lineTo(W * 0.70, H * 0.925);
    ctx.stroke();
    drawHeart(ctx, W * 0.5, H * 0.928, minSide * 0.018, '#18181b');
  }

  // ---------- 20. CLEAN GALLERY SINGLE ----------
  else if (theme === 'sig_clean_single') {
    ctx.fillStyle = '#ffffff';
    ctx.fillRect(0, 0, W, H);
    sortedSlots.forEach(({ slot, idx }) => drawSlotCard(ctx, slot, idx, images[slot.id], transforms[slot.id], W, H, slot.id === activeSlotId, showPlaceholders));
    ctx.strokeStyle = '#18181b';
    ctx.lineWidth = Math.max(1.2, minSide * 0.0025);
    ctx.strokeRect(W * 0.068, H * 0.053, W * 0.864, H * 0.774);
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillStyle = '#18181b';
    ctx.font = `400 ${minSide * 0.10}px ${FONT_SIG}`;
    ctx.fillText([textValues.event, textValues.name].filter(Boolean).join(' ') || 'Happy Birthday', W * 0.5, H * 0.885);
    if (textValues.quote) {
      ctx.fillStyle = '#52525b';
      ctx.font = `italic 500 ${minSide * 0.03}px ${FONT_SERIF}`;
      ctx.fillText(textValues.quote, W * 0.5, H * 0.945);
    }
  }

  // ---------- 21. FULL-BLEED WEDDING SIGNATURE ----------
  else if (theme === 'sig_wedding_signature') {
    const hero = images['slot-1'];
    if (hero && hero.complete && hero.naturalWidth > 0) {
      drawCover(ctx, hero, 0, 0, W, H, transforms['slot-1']);
    } else {
      ctx.fillStyle = '#1c1917';
      ctx.fillRect(0, 0, W, H);
      if (showPlaceholders) {
        ctx.fillStyle = '#fde68a';
        ctx.font = `700 ${minSide * 0.04}px ${FONT_SANS}`;
        ctx.textAlign = 'center';
        ctx.fillText('+ Upload Couple Photo', W / 2, H / 2);
      }
    }
    const fade = ctx.createLinearGradient(0, H * 0.58, 0, H);
    fade.addColorStop(0, 'rgba(0,0,0,0)');
    fade.addColorStop(0.65, 'rgba(0,0,0,0.68)');
    fade.addColorStop(1, 'rgba(0,0,0,0.92)');
    ctx.fillStyle = fade;
    ctx.fillRect(0, H * 0.58, W, H * 0.42);
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillStyle = '#ffffff';
    ctx.font = `400 ${minSide * 0.14}px ${FONT_SIG}`;
    ctx.fillText(textValues.name || 'Deepak & Jyoti', W * 0.5, H * 0.80);
    if (textValues.date) {
      ctx.font = `500 ${minSide * 0.038}px ${FONT_SANS}`;
      ctx.fillText(fmtDateDots(textValues.date), W * 0.5, H * 0.885);
    }
    ctx.font = `500 ${minSide * 0.028}px ${FONT_SANS}`;
    ctx.fillText((textValues.quote || 'TOGETHER FOREVER!').toUpperCase(), W * 0.5, H * 0.925);
    ctx.strokeStyle = 'rgba(255,255,255,0.65)';
    ctx.lineWidth = 1.2;
    ctx.beginPath();
    ctx.moveTo(W * 0.25, H * 0.955);
    ctx.lineTo(W * 0.46, H * 0.955);
    ctx.moveTo(W * 0.54, H * 0.955);
    ctx.lineTo(W * 0.75, H * 0.955);
    ctx.stroke();
    drawHeart(ctx, W * 0.5, H * 0.957, minSide * 0.015, '#ffffff');
  }

  // ---------- 22. TIGHT EDGE-TO-EDGE B&W 3x3 + COLOR STICKER HERO ----------
  else if (theme === 'sig_bw_tight') {
    ctx.fillStyle = '#ffffff';
    ctx.fillRect(0, 0, W, H);
    sortedSlots.forEach(({ slot, idx }) => drawSlotCard(ctx, slot, idx, images[slot.id], transforms[slot.id], W, H, slot.id === activeSlotId, showPlaceholders, true));
    if (textValues.quote) {
      const g = ctx.createLinearGradient(0, H * 0.86, 0, H);
      g.addColorStop(0, 'rgba(0,0,0,0)');
      g.addColorStop(1, 'rgba(0,0,0,0.82)');
      ctx.fillStyle = g;
      ctx.fillRect(0, H * 0.86, W, H * 0.14);
      ctx.fillStyle = '#ffffff';
      ctx.textAlign = 'center';
      ctx.font = `italic 500 ${minSide * 0.036}px ${FONT_SERIF}`;
      ctx.fillText(textValues.quote, W * 0.5, H * 0.945);
    }
  }

  // ---------- 23. BLENDED STARRY HEXAGON CALENDAR (ZERO HARD BORDER!) ----------
  else if (theme === 'sig_starry_blend') {
    ctx.fillStyle = '#050608';
    ctx.fillRect(0, 0, W, H);
    if (bgImage && bgImage.complete && bgImage.naturalWidth > 0) drawCover(ctx, bgImage, 0, 0, W, H);

    // Draw soft-feathered left hero portrait seamlessly blending into black!
    const hero = images['slot-1'];
    if (hero && hero.complete && hero.naturalWidth > 0) {
      const off = document.createElement('canvas');
      off.width = Math.round(W * 0.72);
      off.height = H;
      const octx = off.getContext('2d')!;
      drawCover(octx, hero, 0, 0, off.width, off.height, transforms['slot-1']);
      // Horizontal feather mask on right edge (full canvas!)
      octx.globalCompositeOperation = 'destination-in';
      const hg = octx.createLinearGradient(0, 0, off.width, 0);
      hg.addColorStop(0, 'rgba(0,0,0,1)');
      hg.addColorStop(0.58, 'rgba(0,0,0,0.96)');
      hg.addColorStop(0.88, 'rgba(0,0,0,0.22)');
      hg.addColorStop(1, 'rgba(0,0,0,0)');
      octx.fillStyle = hg;
      octx.fillRect(0, 0, off.width, off.height);
      // Soft fade at bottom behind calendar (MUST span full 0..off.height!)
      const vg = octx.createLinearGradient(0, 0, 0, off.height);
      vg.addColorStop(0, 'rgba(0,0,0,1)');
      vg.addColorStop(0.62, 'rgba(0,0,0,1)');
      vg.addColorStop(1, 'rgba(0,0,0,0.18)');
      octx.fillStyle = vg;
      octx.fillRect(0, 0, off.width, off.height);
      ctx.drawImage(off, 0, 0);
    }

    // Draw only hexagon slots (skip slot-1 which is blended!)
    sortedSlots.filter(s => s.slot.id !== 'slot-1').forEach(({ slot, idx }) => drawSlotCard(ctx, slot, idx, images[slot.id], transforms[slot.id], W, H, slot.id === activeSlotId, showPlaceholders, true));

    if (layout.textConfig.calendarArea) {
      const ca = layout.textConfig.calendarArea;
      drawModernCalendar(ctx, ca.x * W, ca.y * H, ca.w * W, ca.h * H, textValues.date, 'white_dark');
    }
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillStyle = '#ffffff';
    ctx.font = `400 ${minSide * 0.068}px ${FONT_SCRIPT}`;
    ctx.fillText('Happy', W * 0.72, H * 0.785);
    ctx.font = `400 ${minSide * 0.098}px ${FONT_VIBE}`;
    ctx.fillText('Anniversary', W * 0.73, H * 0.855);
    if (textValues.name) {
      ctx.fillStyle = '#fde68a';
      ctx.font = `600 ${minSide * 0.03}px ${FONT_SANS}`;
      ctx.fillText(textValues.name, W * 0.73, H * 0.92);
    }
  }

  // ---------- 24. WARM CREAM 9-PHOTO DATE CARD ----------
  else if (theme === 'sig_cream_date_9') {
    if (bgImage && bgImage.complete && bgImage.naturalWidth > 0) drawCover(ctx, bgImage, 0, 0, W, H);
    else { ctx.fillStyle = '#fdf3dd'; ctx.fillRect(0, 0, W, H); }
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillStyle = '#18181b';
    ctx.font = `600 ${minSide * 0.044}px ${FONT_SERIF}`;
    ctx.fillText('HAPPY', W * 0.5, H * 0.075);
    ctx.font = `400 ${minSide * 0.115}px ${FONT_VIBE}`;
    ctx.fillText('Anniversary', W * 0.5, H * 0.13);
    ctx.font = `400 ${minSide * 0.088}px ${FONT_SIG}`;
    ctx.fillText(textValues.name || 'Amit & Pooja', W * 0.5, H * 0.194);
    drawHeart(ctx, W * 0.5, H * 0.228, minSide * 0.015, '#e11d48');

    sortedSlots.forEach(({ slot, idx }) => drawSlotCard(ctx, slot, idx, images[slot.id], transforms[slot.id], W, H, slot.id === activeSlotId, showPlaceholders));
    if (layout.textConfig.calendarArea) {
      const ca = layout.textConfig.calendarArea;
      drawModernCalendar(ctx, ca.x * W, ca.y * H, ca.w * W, ca.h * H, textValues.date, 'cream_big_date');
    }
    ctx.fillStyle = '#18181b';
    ctx.font = `600 ${minSide * 0.03}px ${FONT_SANS}`;
    ctx.fillText(textValues.quote || 'FOREVER & ALWAYS', W * 0.5, H * 0.935);
  }

  // ---------- 25. BLENDED DARK POLAROID ANNIVERSARY ----------
  else if (theme === 'sig_dark_polaroid_blend') {
    ctx.fillStyle = '#050507';
    ctx.fillRect(0, 0, W, H);
    const hero = images['slot-1'];
    if (hero && hero.complete && hero.naturalWidth > 0) {
      const off = document.createElement('canvas');
      off.width = Math.round(W * 0.74);
      off.height = Math.round(H * 0.74);
      const octx = off.getContext('2d')!;
      drawCover(octx, hero, 0, 0, off.width, off.height, transforms['slot-1']);
      octx.globalCompositeOperation = 'destination-in';
      const lg = octx.createLinearGradient(0, 0, off.width, 0);
      lg.addColorStop(0, 'rgba(0,0,0,0)');
      lg.addColorStop(0.36, 'rgba(0,0,0,1)');
      lg.addColorStop(1, 'rgba(0,0,0,1)');
      octx.fillStyle = lg;
      octx.fillRect(0, 0, off.width, off.height);
      // MUST span full 0..off.height so top half is preserved!
      const bg = octx.createLinearGradient(0, 0, 0, off.height);
      bg.addColorStop(0, 'rgba(0,0,0,1)');
      bg.addColorStop(0.62, 'rgba(0,0,0,1)');
      bg.addColorStop(1, 'rgba(0,0,0,0)');
      octx.fillStyle = bg;
      octx.fillRect(0, 0, off.width, off.height);
      ctx.drawImage(off, W * 0.26, 0);
    }

    sortedSlots.filter(s => s.slot.id !== 'slot-1').forEach(({ slot, idx }) => drawSlotCard(ctx, slot, idx, images[slot.id], transforms[slot.id], W, H, slot.id === activeSlotId, showPlaceholders, true));

    if (layout.textConfig.calendarArea) {
      const ca = layout.textConfig.calendarArea;
      drawModernCalendar(ctx, ca.x * W, ca.y * H, ca.w * W, ca.h * H, textValues.date, 'gold_dark');
    }
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillStyle = '#e7e5e4';
    ctx.font = `600 ${minSide * 0.025}px ${FONT_SANS}`;
    ctx.fillText(textValues.event || 'HAPPY ANNIVERSARY', W * 0.63, H * 0.635);
    ctx.fillStyle = '#ffffff';
    ctx.font = `400 ${minSide * 0.105}px ${FONT_VIBE}`;
    ctx.fillText(textValues.name || 'Naina & Kabir', W * 0.63, H * 0.695);
    ctx.fillStyle = '#e5e7eb';
    ctx.font = `italic 500 ${minSide * 0.026}px ${FONT_SERIF}`;
    wrapText(ctx, textValues.quote || '', W * 0.70, H * 0.84, W * 0.46, minSide * 0.038, 5);
  }

  // ---------- 26. BLENDED SAKURA BIRTHDAY CALENDAR ----------
  else if (theme === 'sig_sakura_blend') {
    const hero = images['slot-1'];
    if (hero && hero.complete && hero.naturalWidth > 0) drawCover(ctx, hero, 0, 0, W, H, transforms['slot-1']);
    else if (bgImage) drawCover(ctx, bgImage, 0, 0, W, H);
    // Soft dreamy blush wash at top-left & bottom
    const wash = ctx.createLinearGradient(0, H * 0.48, 0, H);
    wash.addColorStop(0, 'rgba(244,114,182,0)');
    wash.addColorStop(0.65, 'rgba(131,24,67,0.45)');
    wash.addColorStop(1, 'rgba(80,7,36,0.75)');
    ctx.fillStyle = wash;
    ctx.fillRect(0, H * 0.48, W, H * 0.52);

    sortedSlots.filter(s => s.slot.id !== 'slot-1').forEach(({ slot, idx }) => drawSlotCard(ctx, slot, idx, images[slot.id], transforms[slot.id], W, H, slot.id === activeSlotId, showPlaceholders));
    // Cute floating 3D pink hearts around polaroids
    drawPaperHeart3D(ctx, W * 0.63, H * 0.24, minSide * 0.03, '#ec4899', '#f9a8d4', -0.2);
    drawPaperHeart3D(ctx, W * 0.93, H * 0.43, minSide * 0.028, '#ec4899', '#f9a8d4', 0.2);
    drawPaperHeart3D(ctx, W * 0.61, H * 0.64, minSide * 0.026, '#ec4899', '#f9a8d4', -0.15);

    ctx.save();
    ctx.shadowColor = 'rgba(45,6,24,0.88)';
    ctx.shadowBlur = 14;
    ctx.shadowOffsetY = 2;
    ctx.textAlign = 'left';
    ctx.textBaseline = 'middle';
    ctx.fillStyle = '#ffffff';
    ctx.font = `400 ${minSide * 0.095}px ${FONT_VIBE}`;
    ctx.fillText(textValues.event || 'Happy Birthday', W * 0.06, H * 0.605);
    ctx.fillStyle = '#fce7f3';
    ctx.font = `400 ${minSide * 0.092}px ${FONT_VIBE}`;
    ctx.fillText(textValues.name || 'Anjali', W * 0.14, H * 0.67);
    ctx.restore();
    if (layout.textConfig.calendarArea) {
      const ca = layout.textConfig.calendarArea;
      drawModernCalendar(ctx, ca.x * W, ca.y * H, ca.w * W, ca.h * H, textValues.date, 'pink_overlay');
    }
  }

  // ---------- 27. 17-PHOTO GRAND FAMILY MOSAIC ----------
  else if (theme === 'sig_family_17') {
    ctx.fillStyle = '#ffffff';
    ctx.fillRect(0, 0, W, H);
    sortedSlots.forEach(({ slot, idx }) => drawSlotCard(ctx, slot, idx, images[slot.id], transforms[slot.id], W, H, slot.id === activeSlotId, showPlaceholders));
    // Crisp pill tag "Family ♡" in upper-left of center hero
    ctx.save();
    ctx.fillStyle = 'rgba(255,255,255,0.92)';
    ctx.beginPath();
    ctx.roundRect(W * 0.285, H * 0.258, W * 0.145, H * 0.088, 12);
    ctx.fill();
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillStyle = '#18181b';
    ctx.font = `400 ${minSide * 0.072}px ${FONT_VIBE}`;
    ctx.fillText(textValues.name || 'Family', W * 0.35, H * 0.305);
    drawHeart(ctx, W * 0.415, H * 0.312, minSide * 0.015, '#e11d48');
    ctx.restore();
  }

  // ---------- 28. BABY BOY ILLUSTRATED MILESTONE ----------
  else if (theme === 'sig_baby_boy_icons') {
    ctx.fillStyle = '#f8fdff';
    ctx.fillRect(0, 0, W, H);
    // Cute pastel bubble accents
    for (let i = 0; i < 16; i++) {
      ctx.fillStyle = 'rgba(14,165,233,0.16)';
      ctx.beginPath();
      ctx.arc(((i * 197) % 92 + 4) / 100 * W, ((i * 257) % 92 + 4) / 100 * H, minSide * (0.008 + (i % 3) * 0.005), 0, Math.PI * 2);
      ctx.fill();
    }
    const b = textValues.baby;
    const { day } = parseDate(b.birthDate);
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillStyle = '#dc2626';
    ctx.font = `400 ${minSide * 0.105}px ${FONT_VIBE}`;
    ctx.fillText(b.babyName || 'Aarav Mehta', W * 0.5, H * 0.078);

    sortedSlots.forEach(({ slot, idx }) => drawSlotCard(ctx, slot, idx, images[slot.id], transforms[slot.id], W, H, slot.id === activeSlotId, showPlaceholders));

    // Left Column Icons: Calendar, Scale, Blood Drop
    drawIconCalendar(ctx, W * 0.145, H * 0.34, minSide * 0.14, day, '#e11d48');
    ctx.fillStyle = '#18181b';
    ctx.font = `600 ${minSide * 0.025}px ${FONT_KIDS}`;
    ctx.fillText(fmtReadableDate(b.birthDate), W * 0.145, H * 0.425);

    drawIconScale(ctx, W * 0.145, H * 0.54, minSide * 0.14, '#60a5fa');
    ctx.fillStyle = '#18181b';
    ctx.fillText(b.weightKg || '3.2 kg', W * 0.145, H * 0.618);

    drawIconBloodDrop(ctx, W * 0.145, H * 0.72, minSide * 0.13, b.bloodGroup || 'O+');
    ctx.fillStyle = '#475569';
    ctx.font = `700 ${minSide * 0.017}px ${FONT_SANS}`;
    ctx.fillText('BLOOD GROUP', W * 0.145, H * 0.802);

    // Right Column Icons: Alarm Clock, Hospital Building
    drawIconClock(ctx, W * 0.855, H * 0.34, minSide * 0.14, '#facc15');
    ctx.fillStyle = '#18181b';
    ctx.fillText(b.birthTime || '08:42 AM', W * 0.855, H * 0.425);

    drawIconHospital(ctx, W * 0.855, H * 0.55, minSide * 0.14, '#db2777');
    ctx.fillStyle = '#18181b';
    ctx.font = `600 ${minSide * 0.022}px ${FONT_KIDS}`;
    wrapText(ctx, b.hospitalName || 'City Hospital', W * 0.855, H * 0.64, W * 0.22, minSide * 0.028, 2);

    // Proud Parents footer
    ctx.fillStyle = '#18181b';
    ctx.font = `italic 600 ${minSide * 0.035}px ${FONT_SERIF}`;
    ctx.fillText('Proud Parents', W * 0.5, H * 0.858);
    ctx.fillStyle = '#d97706';
    ctx.font = `400 ${minSide * 0.068}px ${FONT_VIBE}`;
    ctx.fillText(b.parentsName || 'Rohan & Priya', W * 0.5, H * 0.908);
    drawHeart(ctx, W * 0.5, H * 0.948, minSide * 0.017, '#0284c7');
  }

  // ---------- 29. BABY GIRL ILLUSTRATED MILESTONE ----------
  else if (theme === 'sig_baby_girl_icons') {
    ctx.fillStyle = '#f8b4be';
    ctx.fillRect(0, 0, W, H);
    if (bgImage && bgImage.complete && bgImage.naturalWidth > 0) {
      ctx.globalAlpha = 0.42;
      drawCover(ctx, bgImage, 0, 0, W, H);
      ctx.globalAlpha = 1;
    }
    const b = textValues.baby;
    const { day } = parseDate(b.birthDate);
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillStyle = '#111827';
    ctx.font = `700 ${minSide * 0.078}px ${FONT_KIDS}`;
    ctx.fillText(b.babyName || 'Anvi Patel', W * 0.5, H * 0.105);

    sortedSlots.forEach(({ slot, idx }) => drawSlotCard(ctx, slot, idx, images[slot.id], transforms[slot.id], W, H, slot.id === activeSlotId, showPlaceholders));

    // Left Column: BORN IN, WEIGHT, BLOOD
    ctx.fillStyle = '#831843';
    ctx.font = `700 ${minSide * 0.025}px ${FONT_SERIF}`;
    ctx.fillText('BORN IN', W * 0.14, H * 0.25);
    drawIconCalendar(ctx, W * 0.14, H * 0.325, minSide * 0.125, day, '#f43f5e');
    ctx.fillStyle = '#111827';
    ctx.font = `600 ${minSide * 0.022}px ${FONT_KIDS}`;
    ctx.fillText(fmtReadableDate(b.birthDate), W * 0.14, H * 0.398);

    ctx.fillStyle = '#831843';
    ctx.font = `700 ${minSide * 0.025}px ${FONT_SERIF}`;
    ctx.fillText('WEIGHT', W * 0.14, H * 0.49);
    drawIconScale(ctx, W * 0.14, H * 0.56, minSide * 0.125, '#fb923c');
    ctx.fillStyle = '#111827';
    ctx.font = `600 ${minSide * 0.024}px ${FONT_KIDS}`;
    ctx.fillText(b.weightKg || '2.9 kg', W * 0.14, H * 0.63);

    ctx.fillStyle = '#831843';
    ctx.font = `700 ${minSide * 0.025}px ${FONT_SERIF}`;
    ctx.fillText('BLOOD GROUP', W * 0.14, H * 0.72);
    drawIconBloodDrop(ctx, W * 0.14, H * 0.79, minSide * 0.115, b.bloodGroup || 'B+');

    // Right Column: BORN AT, HOSPITAL, DOCTOR
    ctx.fillStyle = '#831843';
    ctx.font = `700 ${minSide * 0.025}px ${FONT_SERIF}`;
    ctx.fillText('BORN AT', W * 0.86, H * 0.25);
    drawIconClock(ctx, W * 0.86, H * 0.325, minSide * 0.125, '#38bdf8');
    ctx.fillStyle = '#111827';
    ctx.font = `600 ${minSide * 0.022}px ${FONT_KIDS}`;
    ctx.fillText(b.birthTime || '09:42 AM', W * 0.86, H * 0.398);

    ctx.fillStyle = '#831843';
    ctx.font = `700 ${minSide * 0.025}px ${FONT_SERIF}`;
    ctx.fillText('HOSPITAL', W * 0.86, H * 0.49);
    drawIconHospital(ctx, W * 0.86, H * 0.56, minSide * 0.125, '#0284c7');
    ctx.fillStyle = '#111827';
    ctx.font = `600 ${minSide * 0.022}px ${FONT_KIDS}`;
    wrapText(ctx, b.hospitalName || 'Sunrise Care', W * 0.86, H * 0.635, W * 0.22, minSide * 0.026, 2);

    ctx.fillStyle = '#831843';
    ctx.font = `700 ${minSide * 0.025}px ${FONT_SERIF}`;
    ctx.fillText('BABY GIRL', W * 0.86, H * 0.72);
    drawHeart(ctx, W * 0.86, H * 0.785, minSide * 0.055, '#ec4899');
    ctx.fillStyle = '#ffffff';
    ctx.font = `700 ${minSide * 0.021}px ${FONT_KIDS}`;
    ctx.fillText('♥', W * 0.86, H * 0.785);

    // Center Proud Parents label (correctly spelled!)
    ctx.fillStyle = '#831843';
    ctx.font = `700 ${minSide * 0.032}px ${FONT_SERIF}`;
    ctx.fillText('PROUD PARENTS', W * 0.5, H * 0.575);
    ctx.fillStyle = '#111827';
    ctx.font = `600 ${minSide * 0.032}px ${FONT_KIDS}`;
    ctx.fillText(b.parentsName || 'Harsh & Diya', W * 0.5, H * 0.89);
  }

  // ---------- 30. 3D PAPER-CUT HEART BORDER SINGLE ----------
  else if (theme === 'sig_paper_hearts') {
    ctx.fillStyle = '#ffffff';
    ctx.fillRect(0, 0, W, H);
    sortedSlots.forEach(({ slot, idx }) => drawSlotCard(ctx, slot, idx, images[slot.id], transforms[slot.id], W, H, slot.id === activeSlotId, showPlaceholders));
    // Crisp 3D paper-cut hearts on opposite corners!
    drawPaperHeart3D(ctx, W * 0.90, H * 0.085, minSide * 0.068, '#e11d48', '#fb7185', 0.2);
    drawPaperHeart3D(ctx, W * 0.90, H * 0.145, minSide * 0.032, '#fbcfe8', '#ffe4e6', -0.1);
    drawPaperHeart3D(ctx, W * 0.095, H * 0.84, minSide * 0.044, '#e11d48', '#fb7185', -0.2);
    drawPaperHeart3D(ctx, W * 0.13, H * 0.91, minSide * 0.072, '#fda4af', '#ffe4e6', 0.12);
  }

  // Optional acrylic glass sheen
  if (showOuterFrame && !watermarkText) {
    const sheen = ctx.createLinearGradient(0, 0, W * 0.72, H * 0.6);
    sheen.addColorStop(0, 'rgba(255,255,255,0.10)');
    sheen.addColorStop(0.35, 'rgba(255,255,255,0.02)');
    sheen.addColorStop(0.55, 'rgba(255,255,255,0)');
    ctx.fillStyle = sheen;
    ctx.fillRect(0, 0, W, H);
  }

  if (watermarkText) {
    ctx.save();
    ctx.translate(W / 2, H / 2);
    ctx.rotate(-Math.PI / 6);
    ctx.fillStyle = 'rgba(255,255,255,0.32)';
    ctx.strokeStyle = 'rgba(0,0,0,0.2)';
    ctx.lineWidth = 2;
    ctx.font = `700 ${Math.round(minSide * 0.055)}px ${FONT_SANS}`;
    ctx.textAlign = 'center';
    ctx.strokeText(watermarkText, 0, 0);
    ctx.fillText(watermarkText, 0, 0);
    ctx.restore();
  }

  ctx.restore();
}
