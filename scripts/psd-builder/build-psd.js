#!/usr/bin/env node
/**
 * Craftique One-Click 300 DPI Layered PSD Builder
 * ------------------------------------------------
 * Reads a downloaded Google Drive order item folder containing:
 *   - Layout.json
 *   - Original Photos/slot-1.jpg, slot-2.png, ...
 *   - (optional) Preview.png
 *
 * Outputs a true multi-layer 300 DPI Photoshop file: Print_Ready_300DPI.psd
 * containing:
 *   - Background layer (color gradient / theme)
 *   - Clipped Photo layers (exact customer pan/zoom/rotation crop + vector/raster mask!)
 *   - Border / Frame accent layers
 *   - Editable Text layers (Event, Name, Quote, Date, or Newborn Baby stats)
 *   - Reference Preview layer (hidden by default so you can toggle & verify)
 */

const fs = require('fs');
const path = require('path');
const sharp = require('sharp');
const { writePsdBuffer } = require('ag-psd');

async function toImageData(sharpInstance, targetW, targetH) {
  const { data, info } = await sharpInstance
    .resize(targetW, targetH, { fit: 'fill' })
    .ensureAlpha()
    .raw()
    .toBuffer({ resolveWithObject: true });

  return {
    width: info.width,
    height: info.height,
    data: new Uint8ClampedArray(data.buffer, data.byteOffset, data.byteLength)
  };
}

function buildMaskSvg(slot, w, h) {
  const minSide = Math.min(w, h);
  if (slot.shape === 'circle') {
    return `<svg xmlns="http://www.w3.org/2000/svg" width="${w}" height="${h}"><ellipse cx="${w / 2}" cy="${h / 2}" rx="${w / 2}" ry="${h / 2}" fill="#ffffff"/></svg>`;
  }
  if (slot.shape === 'hexagon') {
    const pts = [];
    for (let i = 0; i < 6; i++) {
      const a = (Math.PI / 3) * i - Math.PI / 2;
      pts.push(`${(w / 2 + (w / 2) * Math.cos(a)).toFixed(1)},${(h / 2 + (h / 2) * Math.sin(a)).toFixed(1)}`);
    }
    return `<svg xmlns="http://www.w3.org/2000/svg" width="${w}" height="${h}"><polygon points="${pts.join(' ')}" fill="#ffffff"/></svg>`;
  }
  if (slot.shape === 'scallop') {
    const lobes = 12;
    const rx = w * 0.44;
    const ry = h * 0.44;
    const amp = minSide * 0.055;
    const pts = [];
    for (let i = 0; i <= 140; i++) {
      const t = (i / 140) * Math.PI * 2;
      const bump = Math.abs(Math.sin((lobes * t) / 2)) * amp;
      pts.push(`${(w / 2 + (rx + bump) * Math.cos(t)).toFixed(1)},${(h / 2 + (ry + bump) * Math.sin(t)).toFixed(1)}`);
    }
    return `<svg xmlns="http://www.w3.org/2000/svg" width="${w}" height="${h}"><polygon points="${pts.join(' ')}" fill="#ffffff"/></svg>`;
  }
  const r = slot.shape === 'polaroid'
    ? Math.min(minSide * 0.02, 24)
    : slot.shape === 'rounded'
    ? Math.min((slot.cornerRadius || 0.04) * minSide, minSide * 0.3)
    : 0;
  return `<svg xmlns="http://www.w3.org/2000/svg" width="${w}" height="${h}"><rect x="0" y="0" width="${w}" height="${h}" rx="${r}" ry="${r}" fill="#ffffff"/></svg>`;
}

const THEME_BG_FALLBACK = {
  sig_starry_blend: 'starry_night',
  sig_cream_date_9: 'floral_calendar',
  sig_sakura_blend: 'blossom_pink',
  sig_baby_girl_icons: 'baby_pink'
};

function getBgColors(theme) {
  const map = {
    sparkle_dark: ['#0f0e13', '#1b1712'],
    ivory_floral: ['#fffdf9', '#f7efe3'],
    cream_pastel_hex: ['#fdf8f0', '#f4e6d8'],
    minimal_white: ['#fdfcfb', '#fdfcfb'],
    gallery_border: ['#fdfcfb', '#fdfcfb'],
    family_white: ['#fdfcfb', '#fdfcfb'],
    warm_bokeh: ['#2c1d11', '#110b07'],
    monochrome_grid: ['#09090b', '#09090b'],
    starry_night: ['#090e1d', '#131d36'],
    floral_calendar: ['#fff9f2', '#f8ece3'],
    charcoal_gold: ['#18181b', '#0c0a09'],
    blossom_pink: ['#fff1f5', '#fbcfe8'],
    baby_blue: ['#e0f2fe', '#bae6fd'],
    baby_pink: ['#fff1f2', '#fce7f3'],
    sweet_heart: ['#fff5f7', '#fff5f7'],
    sig_wood_sign_bday: ['#12110f', '#1e1b18'],
    sig_mist_collage: ['#ffffff', '#f8fafc'],
    sig_honeycomb_doodle: ['#fff8f4', '#fdeee6'],
    sig_inset_2x2: ['#ffffff', '#ffffff'],
    sig_clean_single: ['#ffffff', '#fafaf9'],
    sig_wedding_signature: ['#1c1917', '#0c0a09'],
    sig_bw_tight: ['#ffffff', '#f4f4f5'],
    sig_starry_blend: ['#090e1d', '#131d36'],
    sig_cream_date_9: ['#fff9f2', '#f8ece3'],
    sig_dark_polaroid_blend: ['#121110', '#1d1b18'],
    sig_sakura_blend: ['#fff1f5', '#fbcfe8'],
    sig_family_17: ['#ffffff', '#f8fafc'],
    sig_baby_boy_icons: ['#f8fdff', '#e0f2fe'],
    sig_baby_girl_icons: ['#f8b4be', '#fde2eb'],
    sig_paper_hearts: ['#ffffff', '#fff5f7']
  };
  return map[theme] || ['#fdfcfb', '#f5efe6'];
}

async function buildBackgroundLayer(theme, W, H) {
  const assetKey = THEME_BG_FALLBACK[theme] || theme;
  const bgAssetPath = path.resolve(__dirname, '..', '..', 'public', 'frame-assets', 'bg', `${assetKey}.jpg`);
  if (fs.existsSync(bgAssetPath)) {
    const { data, info } = await sharp(bgAssetPath)
      .resize(W, H, { fit: 'cover', position: 'center' })
      .ensureAlpha()
      .raw()
      .toBuffer({ resolveWithObject: true });
    return {
      name: `Background_Artwork (${theme})`,
      left: 0,
      top: 0,
      imageData: {
        width: info.width,
        height: info.height,
        data: new Uint8ClampedArray(data.buffer, data.byteOffset, data.byteLength)
      }
    };
  }
  const [c1, c2] = getBgColors(theme);
  const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="${W}" height="${H}">
    <defs><linearGradient id="bg" x1="0" y1="0" x2="0" y2="1"><stop offset="0%" stop-color="${c1}"/><stop offset="100%" stop-color="${c2}"/></linearGradient></defs>
    <rect width="${W}" height="${H}" fill="url(#bg)"/>
  </svg>`;
  const imageData = await toImageData(sharp(Buffer.from(svg)), W, H);
  return { name: `Background (${theme})`, left: 0, top: 0, imageData };
}

async function buildMaskedPhotoLayer(slot, originalPath, W, H, bleedPx) {
  const innerW = W - bleedPx * 2;
  const innerH = H - bleedPx * 2;
  const minSide = Math.min(innerW, innerH);
  const sw = Math.max(10, Math.round(slot.w * innerW));
  const sh = Math.max(10, Math.round(slot.h * innerH));
  const left = Math.round(bleedPx + slot.x * innerW);
  const top = Math.round(bleedPx + slot.y * innerH);

  const isPolaroid = slot.shape === 'polaroid';
  const padSide = isPolaroid ? Math.round(Math.min(sw, sh) * 0.055) : Math.round((slot.borderWidth || 0) * minSide);
  const padBottom = isPolaroid ? Math.round(sh * 0.16) : padSide;
  const iw = Math.max(10, sw - padSide * 2);
  const ih = Math.max(10, sh - padSide - padBottom);

  const tr = slot.transform || { panX: 0, panY: 0, zoom: 1, rotation: 0 };

  let img = sharp(originalPath).rotate();
  if (tr.rotation) img = img.rotate(tr.rotation);
  const meta = await img.metadata();
  const natW = meta.width || iw;
  const natH = meta.height || ih;

  // Cover scale * zoom
  const coverScale = Math.max(iw / natW, ih / natH);
  const zoom = Math.max(1, Number(tr.zoom) || 1);
  const rw = Math.max(iw, Math.round(natW * coverScale * zoom));
  const rh = Math.max(ih, Math.round(natH * coverScale * zoom));

  const panOffsetX = Math.round(((tr.panX || 0) * iw * 0.5));
  const panOffsetY = Math.round(((tr.panY || 0) * ih * 0.5));
  let extractLeft = Math.round((rw - iw) / 2 - panOffsetX);
  let extractTop = Math.round((rh - ih) / 2 - panOffsetY);
  extractLeft = Math.max(0, Math.min(rw - iw, extractLeft));
  extractTop = Math.max(0, Math.min(rh - ih, extractTop));

  let cropped = img.resize(rw, rh).extract({ left: extractLeft, top: extractTop, width: iw, height: ih });
  if (slot.grayscale) cropped = cropped.grayscale();

  // Apply crisp vector mask shape onto alpha channel
  const maskBuf = await sharp(Buffer.from(buildMaskSvg(slot, iw, ih)))
    .resize(iw, ih)
    .toColourspace('b-w')
    .raw()
    .toBuffer();

  const rgba = await cropped.ensureAlpha().raw().toBuffer();
  for (let i = 0; i < iw * ih; i++) {
    rgba[i * 4 + 3] = maskBuf[i];
  }

  const children = [];

  // Border / Polaroid Backing Layer
  if (padSide > 0 || isPolaroid) {
    const borderHex = slot.borderColor || '#ffffff';
    const bSvg = buildMaskSvg(slot, sw, sh).replace('#ffffff', borderHex);
    const borderImg = await toImageData(sharp(Buffer.from(bSvg)), sw, sh);
    children.push({
      name: `${slot.id} Frame`,
      left,
      top,
      imageData: borderImg
    });
  }

  children.push({
    name: `${slot.id} - ${slot.label}`,
    left: left + padSide,
    top: top + padSide,
    imageData: {
      width: iw,
      height: ih,
      data: new Uint8ClampedArray(rgba.buffer, rgba.byteOffset, rgba.byteLength)
    }
  });

  return {
    name: `Photo_${slot.id} (${slot.label})`,
    opened: true,
    children
  };
}

function buildEditableTextLayers(layoutJson, W, H, bleedPx) {
  const layers = [];
  const tv = layoutJson.textValues || {};
  const innerW = W - bleedPx * 2;
  const innerH = H - bleedPx * 2;
  const minSide = Math.min(innerW, innerH);
  const darkBg = [
    'sparkle_dark', 'warm_bokeh', 'monochrome_grid', 'starry_night', 'charcoal_gold',
    'sig_wood_sign_bday', 'sig_wedding_signature', 'sig_starry_blend', 'sig_dark_polaroid_blend'
  ].includes(layoutJson.theme);
  const textColor = darkBg ? { r: 253, g: 230, b: 138 } : { r: 28, g: 25, b: 23 };

  const makeTextLayer = (name, text, xFrac, yFrac, fontSizeFrac, color = textColor) => ({
    name,
    text: {
      text: String(text || ''),
      transform: [1, 0, 0, 1, bleedPx + innerW * xFrac, bleedPx + innerH * yFrac],
      style: {
        fontSize: Math.round(minSide * fontSizeFrac),
        fillColor: color
      }
    }
  });

  if (tv.baby && ['baby_blue', 'baby_pink', 'sig_baby_boy_icons', 'sig_baby_girl_icons'].includes(layoutJson.theme)) {
    const b = tv.baby;
    layers.push(makeTextLayer('Baby_Name', b.babyName || 'Baby Name', 0.5, 0.12, 0.065));
    layers.push(makeTextLayer('Baby_Stats_1', `DATE: ${b.birthDate || ''} | TIME: ${b.birthTime || ''}`, 0.5, 0.54, 0.025));
    layers.push(makeTextLayer('Baby_Stats_2', `WEIGHT: ${b.weightKg || ''} | BLOOD: ${b.bloodGroup || ''}`, 0.5, 0.58, 0.025));
    layers.push(makeTextLayer('Baby_Stats_3', `HOSPITAL: ${b.hospitalName || ''} | PARENTS: ${b.parentsName || ''}`, 0.5, 0.62, 0.022));
  } else {
    if (tv.event) layers.push(makeTextLayer('Event_Title', tv.event, 0.5, 0.08, 0.05));
    if (tv.name) layers.push(makeTextLayer('Name_Title', tv.name, 0.5, 0.87, 0.062));
    if (tv.date) layers.push(makeTextLayer('Event_Date', tv.date, 0.5, 0.96, 0.026));
  }

  if (tv.quote) {
    layers.push(makeTextLayer('Quote_Text', `"${tv.quote}"`, 0.5, 0.92, 0.028));
  }

  return layers;
}

async function processItemFolder(itemDir) {
  const layoutPath = path.join(itemDir, 'Layout.json');
  if (!fs.existsSync(layoutPath)) {
    throw new Error(`Layout.json not found in: ${itemDir}`);
  }

  const layoutJson = JSON.parse(fs.readFileSync(layoutPath, 'utf8'));
  const size = layoutJson.size || { widthIn: 10, heightIn: 14, dpi: 300, bleedIn: 0.125 };
  const dpi = size.dpi || 300;
  const bleedPx = Math.round((size.bleedIn || 0.125) * dpi);
  const W = size.pixelWidth || Math.round((size.widthIn + (size.bleedIn || 0.125) * 2) * dpi);
  const H = size.pixelHeight || Math.round((size.heightIn + (size.bleedIn || 0.125) * 2) * dpi);

  console.log(`\n🎨 Building 300 DPI Layered PSD: ${layoutJson.layoutName} (${W} × ${H} px @ ${dpi} DPI)`);

  const children = [];

  // 1. Background
  children.push(await buildBackgroundLayer(layoutJson.theme, W, H));

  // 2. Photos sorted by zIndex
  const photosDir = path.join(itemDir, 'Original Photos');
  const sortedSlots = [...(layoutJson.slots || [])].sort((a, b) => (a.zIndex || 1) - (b.zIndex || 1));

  for (const slot of sortedSlots) {
    const matchInfo = (layoutJson.originals || []).find(o => o.slotId === slot.id);
    let candidatePath = matchInfo ? path.join(photosDir, matchInfo.savedFilename) : null;
    if (!candidatePath || !fs.existsSync(candidatePath)) {
      const files = fs.existsSync(photosDir) ? fs.readdirSync(photosDir) : [];
      const found = files.find(f => f.startsWith(`${slot.id}.`) || f.startsWith(`${slot.id}_`));
      if (found) candidatePath = path.join(photosDir, found);
    }

    if (candidatePath && fs.existsSync(candidatePath)) {
      console.log(`   📸 Layer: ${slot.id} (${slot.label}) <- ${path.basename(candidatePath)}`);
      children.push(await buildMaskedPhotoLayer(slot, candidatePath, W, H, bleedPx));
    } else {
      console.warn(`   ⚠️  Missing photo file for ${slot.id}`);
    }
  }

  // 3. Editable text layers
  const textLayers = buildEditableTextLayers(layoutJson, W, H, bleedPx);
  if (textLayers.length > 0) {
    children.push({
      name: 'Editable_Text',
      opened: true,
      children: textLayers
    });
  }

  // 4. Hidden reference Preview.png layer so operator can toggle & compare
  const previewPath = path.join(itemDir, 'Preview.png');
  if (fs.existsSync(previewPath)) {
    const prevImg = await toImageData(sharp(previewPath), W - bleedPx * 2, H - bleedPx * 2);
    children.push({
      name: 'Reference_Preview (Toggle Eye)',
      hidden: true,
      opacity: 1,
      left: bleedPx,
      top: bleedPx,
      imageData: prevImg
    });
  }

  const psd = {
    width: W,
    height: H,
    channels: 3,
    bitsPerChannel: 8,
    colorMode: 3, // RGB
    resolutionInfo: {
      horizontalResolution: dpi,
      horizontalResolutionUnit: 'PPI',
      widthUnit: 'Inches',
      verticalResolution: dpi,
      verticalResolutionUnit: 'PPI',
      heightUnit: 'Inches'
    },
    children
  };

  const buffer = Buffer.from(writePsdBuffer(psd));
  const outName = `${layoutJson.orderNumber || 'ORDER'}_${layoutJson.layoutSku || 'FRAME'}_${size.id || 'PRINT'}_300DPI.psd`;
  const outPath = path.join(itemDir, outName);
  fs.writeFileSync(outPath, buffer);
  console.log(`✅ SAVED: ${outPath} (${(buffer.length / (1024 * 1024)).toFixed(2)} MB)`);
  return outPath;
}

async function main() {
  const inputPath = process.argv[2];
  if (!inputPath || !fs.existsSync(inputPath)) {
    console.error('Usage: node build-psd.js <path-to-downloaded-order-or-item-folder>');
    process.exit(1);
  }

  // Accept either a single item folder (has Layout.json) OR a parent order folder with Item_01_* subfolders
  if (fs.existsSync(path.join(inputPath, 'Layout.json'))) {
    await processItemFolder(inputPath);
  } else {
    const subEntries = fs.readdirSync(inputPath, { withFileTypes: true }).filter(e => e.isDirectory());
    let built = 0;
    for (const d of subEntries) {
      const candidate = path.join(inputPath, d.name);
      if (fs.existsSync(path.join(candidate, 'Layout.json'))) {
        await processItemFolder(candidate);
        built++;
      }
    }
    if (built === 0) {
      console.error('No Layout.json found in the given folder or its subfolders.');
      process.exit(1);
    }
  }
}

main().catch(err => {
  console.error('❌ PSD Build Error:', err);
  process.exit(1);
});
