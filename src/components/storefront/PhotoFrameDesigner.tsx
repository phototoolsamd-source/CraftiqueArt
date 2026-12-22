import React, { useEffect, useRef, useState } from 'react';
import {
  FRAME_COLOR_OPTIONS,
  FRAME_LAYOUTS,
  FrameColorId,
  FrameDesignTextValues,
  FrameLayoutDefinition,
  SlotPhotoTransform,
  THEME_BG_IMAGES,
  createDefaultSlotTransforms,
  getDefaultTextValues,
  getFrameSizesForLayout,
  getSamplePhotoUrlsForLayout
} from '../../data/frameLayouts';
import { FRAME_LAYOUTS_V2, getSamplePhotosForV2, isV2Layout } from '../../data/frameLayoutsV2';

const ALL_FRAME_LAYOUTS: FrameLayoutDefinition[] = [...FRAME_LAYOUTS, ...FRAME_LAYOUTS_V2];
import {
  hitTestFrameSlot,
  loadCachedImage,
  renderFrameToCanvas,
  waitForFrameFonts
} from '../../utils/frameCanvasRenderer';
import { StoredFrameOriginalFile, saveFrameBundle } from '../../utils/frameUploadStore';
import { useCart } from '../../context/CartContext';
import { UploadedPhotoInfo } from '../../types';
import {
  ArrowLeft,
  UploadCloud,
  ZoomIn,
  ZoomOut,
  RotateCw,
  RotateCcw,
  Move,
  Download,
  ShoppingBag,
  CheckCircle2,
  AlertCircle,
  Trash2,
  Calendar,
  Quote,
  Sparkles,
  Plus,
  Minus,
  Baby,
  Image as ImageIcon,
  Layers
} from 'lucide-react';

interface PhotoFrameDesignerProps {
  initialLayout: FrameLayoutDefinition;
  onBack: () => void;
  onAddedToCart?: () => void;
}

interface SlotPhotoEntry {
  slotId: string;
  file: File;
  objectUrl: string;
  imageEl: HTMLImageElement;
  width: number;
  height: number;
  quality: 'Good quality' | 'Low resolution' | 'Potential blur';
}

export const PhotoFrameDesigner: React.FC<PhotoFrameDesignerProps> = ({
  initialLayout,
  onBack,
  onAddedToCart
}) => {
  const { addToCart } = useCart();

  const [layout, setLayout] = useState<FrameLayoutDefinition>(initialLayout);
  const sizes = getFrameSizesForLayout(layout);
  const [selectedSizeId, setSelectedSizeId] = useState<string>(sizes[1]?.id || sizes[0].id);
  const [frameColor, setFrameColor] = useState<FrameColorId>(initialLayout.defaultFrameColor);
  const [textValues, setTextValues] = useState<FrameDesignTextValues>(() => getDefaultTextValues(initialLayout));
  const [transforms, setTransforms] = useState<Record<string, SlotPhotoTransform>>(() => createDefaultSlotTransforms(initialLayout));
  const [slotPhotos, setSlotPhotos] = useState<Record<string, SlotPhotoEntry>>({});
  const [activeSlotId, setActiveSlotId] = useState<string | null>(initialLayout.slots[0]?.id || null);
  const [quantity, setQuantity] = useState<number>(1);
  const [notes, setNotes] = useState<string>('');
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [addedToast, setAddedToast] = useState(false);
  const [bgImage, setBgImage] = useState<HTMLImageElement | null>(null);
  const [fontsLoaded, setFontsLoaded] = useState(false);
  const [showSampleOverlay, setShowSampleOverlay] = useState(false);
  const [sampleImages, setSampleImages] = useState<Record<string, HTMLImageElement | undefined>>({});

  const canvasRef = useRef<HTMLCanvasElement>(null);
  const bulkFileInputRef = useRef<HTMLInputElement>(null);
  const singleFileInputRef = useRef<HTMLInputElement>(null);
  const targetSlotForUploadRef = useRef<string | null>(null);

  // Drag-to-pan state
  const dragRef = useRef<{
    dragging: boolean;
    slotId: string | null;
    startX: number;
    startY: number;
    origPanX: number;
    origPanY: number;
  }>({ dragging: false, slotId: null, startX: 0, startY: 0, origPanX: 0, origPanY: 0 });

  const selectedSize = sizes.find(s => s.id === selectedSizeId) || sizes[0];
  const uploadedCount = layout.slots.filter(s => Boolean(slotPhotos[s.id])).length;
  const allUploaded = uploadedCount === layout.slots.length;

  // Switch design layout smoothly (keeps any overlapping slot photos!)
  const handleSwitchLayout = (next: FrameLayoutDefinition) => {
    setLayout(next);
    const nextSizes = getFrameSizesForLayout(next);
    setSelectedSizeId(nextSizes[1]?.id || nextSizes[0].id);
    setFrameColor(next.defaultFrameColor);
    setTextValues(prev => ({
      ...getDefaultTextValues(next),
      event: next.textConfig.showEventDropdown ? prev.event || next.textConfig.defaultEvent || 'Happy Birthday' : prev.event,
      name: prev.name || next.textConfig.defaultName || '',
      date: prev.date || next.textConfig.defaultDate || '2026-08-15',
      quote: next.textConfig.defaultQuote || prev.quote
    }));
    setTransforms(prev => {
      const merged = createDefaultSlotTransforms(next);
      Object.keys(merged).forEach(k => {
        if (prev[k]) merged[k] = prev[k];
      });
      return merged;
    });
    setActiveSlotId(next.slots[0]?.id || null);
    setErrorMsg(null);
  };

  // Load Google Fonts & current layout's real studio background texture
  useEffect(() => {
    let active = true;
    waitForFrameFonts().then(() => { if (active) setFontsLoaded(true); });
    const bgUrl = THEME_BG_IMAGES[layout.theme];
    if (bgUrl) {
      loadCachedImage(bgUrl).then(img => { if (active) setBgImage(img); });
    } else {
      setBgImage(null);
    }
    const sampleUrls = isV2Layout(layout)
      ? getSamplePhotosForV2(layout)
      : getSamplePhotoUrlsForLayout(layout);
    const ids = Object.keys(sampleUrls);
    Promise.all(ids.map(id => loadCachedImage(sampleUrls[id]))).then(loaded => {
      if (!active) return;
      const map: Record<string, HTMLImageElement | undefined> = {};
      ids.forEach((id, i) => { if (loaded[i]) map[id] = loaded[i]!; });
      setSampleImages(map);
    });
    return () => { active = false; };
  }, [layout.id, layout.theme]);

  // Re-render live canvas whenever state changes
  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const imgMap: Record<string, HTMLImageElement | undefined> = {};
    layout.slots.forEach(s => {
      if (slotPhotos[s.id]) {
        imgMap[s.id] = slotPhotos[s.id].imageEl;
      } else if (showSampleOverlay && sampleImages[s.id]) {
        imgMap[s.id] = sampleImages[s.id];
      }
    });

    const isLandscape = layout.orientation === 'landscape';
    const aspect = selectedSize.widthIn / selectedSize.heightIn;
    const wPx = isLandscape ? 1050 : Math.round(920 * aspect);
    const hPx = isLandscape ? Math.round(1050 / aspect) : 920;

    renderFrameToCanvas({
      canvas,
      layout,
      images: imgMap,
      transforms,
      textValues,
      frameColor,
      bgImage,
      showOuterFrame: true,
      activeSlotId: showSampleOverlay ? null : activeSlotId,
      showPlaceholders: !showSampleOverlay,
      widthPx: wPx,
      heightPx: hPx
    });
  }, [layout, selectedSize, slotPhotos, transforms, textValues, frameColor, activeSlotId, bgImage, fontsLoaded, showSampleOverlay, sampleImages]);

  const loadImageFile = (slotId: string, file: File): Promise<SlotPhotoEntry> => {
    return new Promise((resolve, reject) => {
      const objectUrl = URL.createObjectURL(file);
      const img = new Image();
      img.onload = () => {
        const w = img.naturalWidth;
        const h = img.naturalHeight;
        let quality: 'Good quality' | 'Low resolution' | 'Potential blur' = 'Good quality';
        if (w < 600 || h < 600) quality = 'Potential blur';
        else if (w < 1100 || h < 1100) quality = 'Low resolution';
        resolve({ slotId, file, objectUrl, imageEl: img, width: w, height: h, quality });
      };
      img.onerror = () => reject(new Error(`Could not read image ${file.name}`));
      img.src = objectUrl;
    });
  };

  const handleBulkUpload = async (files: FileList | null) => {
    if (!files || files.length === 0) return;
    setErrorMsg(null);
    const list = Array.from(files).filter(f => f.type.startsWith('image/'));
    if (list.length === 0) {
      setErrorMsg('Please select valid image files (JPG, PNG, WEBP).');
      return;
    }

    // Fill empty slots first, then overwrite from slot 1
    const emptySlots = layout.slots.filter(s => !slotPhotos[s.id]);
    const targetSlots = [...emptySlots, ...layout.slots.filter(s => Boolean(slotPhotos[s.id]))];

    const updates: Record<string, SlotPhotoEntry> = {};
    const resetTransforms: Record<string, SlotPhotoTransform> = {};

    for (let i = 0; i < Math.min(list.length, targetSlots.length); i++) {
      const slot = targetSlots[i];
      try {
        updates[slot.id] = await loadImageFile(slot.id, list[i]);
        resetTransforms[slot.id] = { panX: 0, panY: 0, zoom: 1, rotation: 0 };
      } catch (e: any) {
        setErrorMsg(e.message);
      }
    }

    setSlotPhotos(prev => ({ ...prev, ...updates }));
    setTransforms(prev => ({ ...prev, ...resetTransforms }));
    const firstUpdated = Object.keys(updates)[0];
    if (firstUpdated) setActiveSlotId(firstUpdated);
  };

  const handleSingleSlotUpload = async (files: FileList | null) => {
    const slotId = targetSlotForUploadRef.current;
    if (!slotId || !files || files.length === 0) return;
    const file = files[0];
    if (!file.type.startsWith('image/')) {
      setErrorMsg('Please select a valid image file.');
      return;
    }
    setErrorMsg(null);
    try {
      const entry = await loadImageFile(slotId, file);
      setSlotPhotos(prev => ({ ...prev, [slotId]: entry }));
      setTransforms(prev => ({ ...prev, [slotId]: { panX: 0, panY: 0, zoom: 1, rotation: 0 } }));
      setActiveSlotId(slotId);
    } catch (e: any) {
      setErrorMsg(e.message);
    }
  };

  const removeSlotPhoto = (slotId: string) => {
    setSlotPhotos(prev => {
      const copy = { ...prev };
      if (copy[slotId]?.objectUrl) {
        try { URL.revokeObjectURL(copy[slotId].objectUrl); } catch {}
      }
      delete copy[slotId];
      return copy;
    });
  };

  // Convert pointer event on canvas to normalized inner artwork coords
  const getNormalizedCoords = (e: React.PointerEvent<HTMLCanvasElement>) => {
    const canvas = canvasRef.current;
    if (!canvas) return { nx: 0, ny: 0 };
    const rect = canvas.getBoundingClientRect();
    const isLandscape = layout.orientation === 'landscape';
    const aspect = selectedSize.widthIn / selectedSize.heightIn;
    const innerW = isLandscape ? 1050 : Math.round(920 * aspect);
    const innerH = isLandscape ? Math.round(1050 / aspect) : 920;
    const border = Math.round(Math.min(innerW, innerH) * 0.045);

    const cx = ((e.clientX - rect.left) / rect.width) * canvas.width;
    const cy = ((e.clientY - rect.top) / rect.height) * canvas.height;
    return {
      nx: (cx - border) / innerW,
      ny: (cy - border) / innerH
    };
  };

  const handlePointerDown = (e: React.PointerEvent<HTMLCanvasElement>) => {
    const { nx, ny } = getNormalizedCoords(e);
    const hit = hitTestFrameSlot(layout, nx, ny);
    if (!hit) return;
    setActiveSlotId(hit.id);
    if (slotPhotos[hit.id]) {
      const cur = transforms[hit.id] || { panX: 0, panY: 0, zoom: 1, rotation: 0 };
      dragRef.current = {
        dragging: true,
        slotId: hit.id,
        startX: e.clientX,
        startY: e.clientY,
        origPanX: cur.panX,
        origPanY: cur.panY
      };
      (e.target as HTMLCanvasElement).setPointerCapture(e.pointerId);
    }
  };

  const handlePointerMove = (e: React.PointerEvent<HTMLCanvasElement>) => {
    if (!dragRef.current.dragging || !dragRef.current.slotId) return;
    const canvas = canvasRef.current;
    if (!canvas) return;
    const rect = canvas.getBoundingClientRect();
    const slot = layout.slots.find(s => s.id === dragRef.current.slotId);
    if (!slot) return;

    const dx = e.clientX - dragRef.current.startX;
    const dy = e.clientY - dragRef.current.startY;
    const slotPxW = rect.width * slot.w;
    const slotPxH = rect.height * slot.h;

    const nextPanX = Math.max(-1.2, Math.min(1.2, dragRef.current.origPanX + (dx / Math.max(40, slotPxW)) * 2));
    const nextPanY = Math.max(-1.2, Math.min(1.2, dragRef.current.origPanY + (dy / Math.max(40, slotPxH)) * 2));

    setTransforms(prev => ({
      ...prev,
      [slot.id]: {
        ...(prev[slot.id] || { panX: 0, panY: 0, zoom: 1, rotation: 0 }),
        panX: Number(nextPanX.toFixed(4)),
        panY: Number(nextPanY.toFixed(4))
      }
    }));
  };

  const handlePointerUp = () => {
    dragRef.current.dragging = false;
    dragRef.current.slotId = null;
  };

  const handleWheelZoom = (e: React.WheelEvent<HTMLCanvasElement>) => {
    if (!activeSlotId || !slotPhotos[activeSlotId]) return;
    e.preventDefault();
    const delta = e.deltaY < 0 ? 0.08 : -0.08;
    setTransforms(prev => {
      const cur = prev[activeSlotId] || { panX: 0, panY: 0, zoom: 1, rotation: 0 };
      const nextZoom = Math.max(1, Math.min(3, Number((cur.zoom + delta).toFixed(2))));
      return { ...prev, [activeSlotId]: { ...cur, zoom: nextZoom } };
    });
  };

  const updateActiveTransform = (patch: Partial<SlotPhotoTransform>) => {
    if (!activeSlotId) return;
    setTransforms(prev => ({
      ...prev,
      [activeSlotId]: {
        ...(prev[activeSlotId] || { panX: 0, panY: 0, zoom: 1, rotation: 0 }),
        ...patch
      }
    }));
  };

  // Export clean low-res preview PNG (no outer frame, for Drive + Photoshop reference)
  const generateCleanPreviewDataUrl = (widthPx: number, heightPx: number, watermark?: string) => {
    const off = document.createElement('canvas');
    const imgMap: Record<string, HTMLImageElement | undefined> = {};
    Object.values(slotPhotos).forEach(entry => {
      imgMap[entry.slotId] = entry.imageEl;
    });
    renderFrameToCanvas({
      canvas: off,
      layout,
      images: imgMap,
      transforms,
      textValues,
      frameColor,
      bgImage,
      showOuterFrame: Boolean(watermark),
      activeSlotId: null,
      showPlaceholders: false,
      widthPx,
      heightPx,
      watermarkText: watermark
    });
    return off.toDataURL('image/png', 0.9);
  };

  const handleDownloadSamplePreview = () => {
    const aspect = selectedSize.widthIn / selectedSize.heightIn;
    const isLand = layout.orientation === 'landscape';
    const w = isLand ? 900 : Math.round(900 * aspect);
    const h = isLand ? Math.round(900 / aspect) : 900;
    const url = generateCleanPreviewDataUrl(w, h, 'CRAFTIQUE SAMPLE PREVIEW');
    const a = document.createElement('a');
    a.href = url;
    a.download = `${layout.sku}_${selectedSize.id}_Preview.png`;
    a.click();
  };

  const handleAddToCart = () => {
    if (!allUploaded) {
      setErrorMsg(`કૃપા કરીને બધા ${layout.photoCount} ફોટા અપલોડ કરો (${uploadedCount}/${layout.photoCount} uploaded).`);
      return;
    }
    setErrorMsg(null);

    const isLand = layout.orientation === 'landscape';
    const aspect = selectedSize.widthIn / selectedSize.heightIn;
    // Clean artwork preview for Google Drive (no outer frame, no watermark)
    const cleanPreviewDataUrl = generateCleanPreviewDataUrl(
      isLand ? 1200 : Math.round(1200 * aspect),
      isLand ? Math.round(1200 / aspect) : 1200
    );
    // Compact cart thumbnail (JPEG small so localStorage stays tiny!)
    const thumbCanvas = document.createElement('canvas');
    const imgMap: Record<string, HTMLImageElement | undefined> = {};
    Object.values(slotPhotos).forEach(entry => {
      imgMap[entry.slotId] = entry.imageEl;
    });
    renderFrameToCanvas({
      canvas: thumbCanvas,
      layout,
      images: imgMap,
      transforms,
      textValues,
      frameColor,
      bgImage,
      showOuterFrame: true,
      showPlaceholders: false,
      widthPx: isLand ? 420 : Math.round(420 * aspect),
      heightPx: isLand ? Math.round(420 / aspect) : 420
    });
    const cartThumb = thumbCanvas.toDataURL('image/jpeg', 0.72);

    const cartItemId = `cart-pf-${Date.now()}-${Math.random().toString(36).substring(2, 7)}`;

    const originals: StoredFrameOriginalFile[] = layout.slots
      .map(slot => {
        const entry = slotPhotos[slot.id];
        if (!entry) return null;
        return {
          slotId: slot.id,
          slotLabel: slot.label,
          file: entry.file,
          fileName: entry.file.name,
          mimeType: entry.file.type || 'image/jpeg',
          size: entry.file.size
        };
      })
      .filter((x): x is StoredFrameOriginalFile => Boolean(x));

    const layoutJson = {
      schemaVersion: '1.0',
      generator: 'Craftique Photo Frame Studio',
      layoutId: layout.id,
      layoutSku: layout.sku,
      layoutName: layout.name,
      theme: layout.theme,
      orientation: layout.orientation,
      size: {
        id: selectedSize.id,
        label: selectedSize.label,
        widthIn: selectedSize.widthIn,
        heightIn: selectedSize.heightIn,
        dpi: 300,
        bleedIn: 0.125,
        pixelWidth: Math.round((selectedSize.widthIn + 0.25) * 300),
        pixelHeight: Math.round((selectedSize.heightIn + 0.25) * 300)
      },
      frameColor,
      textValues,
      hasCalendar: Boolean(layout.textConfig.hasCalendar),
      calendarArea: layout.textConfig.calendarArea || null,
      notes: notes.trim(),
      slots: layout.slots.map(s => ({
        ...s,
        transform: transforms[s.id] || { panX: 0, panY: 0, zoom: 1, rotation: 0 },
        originalFileName: slotPhotos[s.id]?.file.name || null
      }))
    };

    // Keep heavy original files & clean Preview.png in memory store (outside localStorage!)
    saveFrameBundle({
      cartItemId,
      layoutId: layout.id,
      layoutSku: layout.sku,
      layoutName: layout.name,
      sizeId: selectedSize.id,
      widthIn: selectedSize.widthIn,
      heightIn: selectedSize.heightIn,
      dpi: 300,
      bleedIn: 0.125,
      frameColor,
      previewDataUrl: cleanPreviewDataUrl,
      layoutJson,
      originals
    });

    // Lightweight metadata for cart item
    const uploadedMeta: UploadedPhotoInfo[] = layout.slots.map(slot => {
      const entry = slotPhotos[slot.id];
      return {
        url: '', // Stored in memory bundle + uploaded directly to Google Drive on checkout
        name: `${slot.id}_${entry?.file.name || 'photo.jpg'}`,
        size: entry?.file.size || 0,
        width: entry?.width,
        height: entry?.height,
        quality: entry?.quality || 'Good quality'
      };
    });

    const frameColorLabel = FRAME_COLOR_OPTIONS.find(f => f.id === frameColor)?.name || frameColor;

    // Add to cart with matching ID via custom property override
    addToCart({
      cart_item_id: cartItemId,
      product_id: `frame-${layout.id}`,
      sku: layout.sku,
      product_name: `${layout.name} (Custom Photo Frame)`,
      image: cartThumb,
      size: `${selectedSize.label} (${selectedSize.widthIn}×${selectedSize.heightIn} in)`,
      material: 'Archival Photo Paper + Matte Lamination',
      finish: 'Anti-Glare Museum Print',
      frame: frameColorLabel,
      quantity,
      unit_price: selectedSize.sellingPrice,
      total: selectedSize.sellingPrice * quantity,
      customization: {
        text: layout.textConfig.isBabyTemplate
          ? `Baby: ${textValues.baby.babyName} | Parents: ${textValues.baby.parentsName}`
          : [textValues.event, textValues.name, textValues.date].filter(Boolean).join(' • '),
        notes: [
          textValues.quote ? `Quote: "${textValues.quote}"` : '',
          notes ? `Notes: ${notes}` : '',
          `Drive Bundle: ${originals.length} originals + Preview.png + Layout.json`
        ].filter(Boolean).join(' | '),
        photos: uploadedMeta,
        event_name: textValues.event,
        event_date: layout.textConfig.isBabyTemplate ? textValues.baby.birthDate : textValues.date,
        is_custom_frame: true,
        frame_layout_id: layout.id,
        frame_layout_sku: layout.sku,
        frame_color: frameColor,
        frame_quote: textValues.quote
      },
      selected_extras: []
    } as any);

    setAddedToast(true);
    setTimeout(() => setAddedToast(false), 3000);
    onAddedToCart?.();
  };

  const activeSlot = layout.slots.find(s => s.id === activeSlotId) || null;
  const activeTransform = activeSlotId ? (transforms[activeSlotId] || { panX: 0, panY: 0, zoom: 1, rotation: 0 }) : null;

  return (
    <div className="w-full max-w-[1880px] mx-auto px-4 sm:px-6 lg:px-10 py-6 space-y-6">
      {/* Top Bar */}
      <div className="flex flex-wrap items-center justify-between gap-3">
        <button
          type="button"
          onClick={onBack}
          className="inline-flex items-center gap-2 text-xs sm:text-sm font-bold text-amber-900 dark:text-amber-200 bg-amber-50 dark:bg-amber-950/60 hover:bg-amber-100 border border-amber-200 dark:border-amber-800 px-4 py-2 rounded-full transition-colors cursor-pointer"
        >
          <ArrowLeft className="w-4 h-4" />
          <span>Back to All Frame Designs</span>
        </button>

        <div className="flex items-center gap-2 text-xs font-bold">
          <span className="px-3 py-1.5 rounded-full bg-emerald-50 dark:bg-emerald-950/50 border border-emerald-300 dark:border-emerald-800 text-emerald-800 dark:text-emerald-300 flex items-center gap-1.5">
            <Layers className="w-3.5 h-3.5" />
            <span>Live Preview + Full-Res Originals Saved to Google Drive</span>
          </span>
        </div>
      </div>

      {/* Main Split Studio */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
        {/* LEFT: STICKY LIVE CANVAS PREVIEW */}
        <div className="lg:col-span-6 xl:col-span-6 lg:sticky lg:top-24 space-y-4">
          <div className="bg-white dark:bg-[#1A1816] rounded-3xl p-4 sm:p-6 border border-[#E5DAC8] dark:border-stone-800 shadow-lg space-y-4">
            <div className="flex items-center justify-between gap-2">
              <div>
                <span className="text-[10px] font-bold uppercase tracking-wider text-amber-800 dark:text-amber-400">
                  {layout.sku} • Live Canvas Studio
                </span>
                <h1 className="font-serif font-bold text-lg sm:text-xl text-slate-900 dark:text-stone-100">
                  {layout.name}
                </h1>
              </div>
              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={() => setShowSampleOverlay(v => !v)}
                  className={`inline-flex items-center gap-1.5 text-xs font-semibold px-3 py-1.5 rounded-full border transition-colors cursor-pointer ${
                    showSampleOverlay
                      ? 'bg-amber-600 text-white border-amber-600'
                      : 'border-amber-300 dark:border-amber-700 bg-amber-50/70 dark:bg-amber-950/40 text-amber-900 dark:text-amber-200 hover:bg-amber-100'
                  }`}
                  title="Toggle finished sample look for empty slots"
                >
                  <Sparkles className="w-3.5 h-3.5" />
                  <span>{showSampleOverlay ? 'Hide Sample' : 'Sample Look'}</span>
                </button>
                <button
                  type="button"
                  onClick={handleDownloadSamplePreview}
                  className="inline-flex items-center gap-1.5 text-xs font-semibold px-3 py-1.5 rounded-full border border-slate-300 dark:border-stone-700 hover:bg-slate-50 dark:hover:bg-stone-800 text-slate-700 dark:text-stone-200 cursor-pointer"
                  title="Download low-res sample preview image"
                >
                  <Download className="w-3.5 h-3.5" />
                  <span className="hidden sm:inline">Download</span>
                </button>
              </div>
            </div>

            {/* Canvas Container */}
            <div className="bg-[#EFEAE2] dark:bg-stone-900/90 rounded-2xl p-3 sm:p-5 flex items-center justify-center border border-[#E2D8C8] dark:border-stone-800">
              <canvas
                ref={canvasRef}
                onPointerDown={handlePointerDown}
                onPointerMove={handlePointerMove}
                onPointerUp={handlePointerUp}
                onPointerCancel={handlePointerUp}
                onWheel={handleWheelZoom}
                className="max-w-full max-h-[62vh] w-auto h-auto rounded-lg shadow-2xl touch-none cursor-grab active:cursor-grabbing"
              />
            </div>

            {/* Active Slot Crop Toolbar */}
            <div className="bg-slate-50 dark:bg-stone-900/70 p-3 rounded-2xl border border-slate-200 dark:border-stone-800 space-y-2.5">
              <div className="flex flex-wrap items-center justify-between gap-2 text-xs">
                <div className="flex items-center gap-1.5 font-semibold text-slate-700 dark:text-stone-200">
                  <Move className="w-3.5 h-3.5 text-amber-700 dark:text-amber-400" />
                  <span>
                    {activeSlot ? `Editing: ${activeSlot.label}` : 'Click any photo slot on preview to adjust'}
                  </span>
                </div>
                {activeSlot && (
                  <button
                    type="button"
                    onClick={() => {
                      targetSlotForUploadRef.current = activeSlot.id;
                      singleFileInputRef.current?.click();
                    }}
                    className="text-[11px] font-bold text-[#B45309] dark:text-amber-400 hover:underline cursor-pointer"
                  >
                    {slotPhotos[activeSlot.id] ? 'Replace Photo' : '+ Upload This Slot'}
                  </button>
                )}
              </div>

              {activeSlot && slotPhotos[activeSlot.id] && activeTransform && (
                <div className="flex flex-wrap items-center gap-3">
                  <div className="flex items-center gap-2 flex-1 min-w-[160px]">
                    <ZoomOut className="w-3.5 h-3.5 text-slate-500" />
                    <input
                      type="range"
                      min={1}
                      max={3}
                      step={0.05}
                      value={activeTransform.zoom}
                      onChange={(e) => updateActiveTransform({ zoom: parseFloat(e.target.value) })}
                      className="flex-1 accent-amber-600 cursor-pointer"
                    />
                    <ZoomIn className="w-3.5 h-3.5 text-slate-500" />
                    <span className="text-[11px] font-bold text-slate-600 dark:text-stone-300 w-10 text-right">
                      {Math.round(activeTransform.zoom * 100)}%
                    </span>
                  </div>

                  <button
                    type="button"
                    onClick={() => updateActiveTransform({ rotation: (activeTransform.rotation + 90) % 360 })}
                    className="p-2 rounded-lg bg-white dark:bg-stone-800 border border-slate-200 dark:border-stone-700 hover:border-amber-400 text-slate-700 dark:text-stone-200 cursor-pointer"
                    title="Rotate 90°"
                  >
                    <RotateCw className="w-3.5 h-3.5" />
                  </button>

                  <button
                    type="button"
                    onClick={() => updateActiveTransform({ panX: 0, panY: 0, zoom: 1, rotation: 0 })}
                    className="p-2 rounded-lg bg-white dark:bg-stone-800 border border-slate-200 dark:border-stone-700 hover:border-amber-400 text-slate-700 dark:text-stone-200 cursor-pointer"
                    title="Reset Crop"
                  >
                    <RotateCcw className="w-3.5 h-3.5" />
                  </button>
                </div>
              )}
              <p className="text-[10px] text-slate-500 dark:text-stone-400">
                Tip: Drag photo directly on the preview to reposition, use scroll wheel or slider to zoom.
              </p>
            </div>
          </div>

          {/* Quick Design Switcher */}
          <div className="bg-white dark:bg-[#1A1816] rounded-2xl p-3 border border-[#E5DAC8] dark:border-stone-800">
            <div className="text-[10px] font-bold uppercase tracking-wider text-slate-500 dark:text-stone-400 mb-2 px-1">
              Switch Layout ({ALL_FRAME_LAYOUTS.length} Designs)
            </div>
            <div className="flex gap-2 overflow-x-auto pb-1">
              {ALL_FRAME_LAYOUTS.map(l => (
                <button
                  key={l.id}
                  type="button"
                  onClick={() => handleSwitchLayout(l)}
                  className={`shrink-0 px-3 py-1.5 rounded-full text-[11px] font-semibold border transition-all cursor-pointer ${
                    l.id === layout.id
                      ? 'bg-[#B45309] text-white border-[#B45309]'
                      : 'bg-slate-50 dark:bg-stone-900 text-slate-700 dark:text-stone-300 border-slate-200 dark:border-stone-700 hover:border-amber-400'
                  }`}
                >
                  {l.shortName}
                </button>
              ))}
            </div>
          </div>
        </div>

        {/* RIGHT: CUSTOMIZER STEPS */}
        <div className="lg:col-span-6 xl:col-span-6 space-y-5">
          {/* Hidden file inputs */}
          <input
            ref={bulkFileInputRef}
            type="file"
            multiple
            accept="image/*"
            className="hidden"
            onChange={(e) => {
              handleBulkUpload(e.target.files);
              e.target.value = '';
            }}
          />
          <input
            ref={singleFileInputRef}
            type="file"
            accept="image/*"
            className="hidden"
            onChange={(e) => {
              handleSingleSlotUpload(e.target.files);
              e.target.value = '';
            }}
          />

          {/* STEP 1: SIZE & PRICE */}
          <div className="bg-white dark:bg-[#1A1816] rounded-3xl p-5 border border-[#E5DAC8] dark:border-stone-800 shadow-xs space-y-3">
            <h3 className="font-serif font-bold text-base text-slate-900 dark:text-stone-100">
              1. Select Frame Size ({layout.orientation === 'landscape' ? 'Landscape' : 'Portrait'})
            </h3>
            <div className="grid grid-cols-3 gap-3">
              {sizes.map(sz => {
                const active = sz.id === selectedSizeId;
                return (
                  <button
                    key={sz.id}
                    type="button"
                    onClick={() => setSelectedSizeId(sz.id)}
                    className={`p-3 rounded-2xl border text-left transition-all cursor-pointer relative ${
                      active
                        ? 'bg-amber-50 dark:bg-amber-950/50 border-amber-500 ring-1 ring-amber-500 shadow-xs'
                        : 'bg-slate-50/60 dark:bg-stone-900/50 border-slate-200 dark:border-stone-700 hover:border-amber-300'
                    }`}
                  >
                    {sz.badge && (
                      <span className="text-[9px] font-bold uppercase tracking-wide text-amber-800 dark:text-amber-300 block mb-0.5">
                        {sz.badge}
                      </span>
                    )}
                    <div className="font-bold text-sm text-slate-900 dark:text-stone-100">{sz.label}</div>
                    <div className="flex items-baseline gap-1.5 mt-1">
                      <span className="font-bold text-base text-[#B45309] dark:text-amber-400">₹{sz.sellingPrice}</span>
                      <span className="text-[10px] text-slate-400 line-through">₹{sz.mrp}</span>
                    </div>
                  </button>
                );
              })}
            </div>
          </div>

          {/* STEP 2: FRAME COLOR */}
          <div className="bg-white dark:bg-[#1A1816] rounded-3xl p-5 border border-[#E5DAC8] dark:border-stone-800 shadow-xs space-y-3">
            <h3 className="font-serif font-bold text-base text-slate-900 dark:text-stone-100">
              2. Choose Outer Frame Finish
            </h3>
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-2.5">
              {FRAME_COLOR_OPTIONS.map(fc => {
                const active = fc.id === frameColor;
                return (
                  <button
                    key={fc.id}
                    type="button"
                    onClick={() => setFrameColor(fc.id)}
                    className={`p-2.5 rounded-2xl border flex items-center gap-2 transition-all cursor-pointer ${
                      active
                        ? 'bg-amber-50 dark:bg-amber-950/50 border-amber-500 ring-1 ring-amber-500'
                        : 'bg-slate-50/60 dark:bg-stone-900/50 border-slate-200 dark:border-stone-700 hover:border-amber-300'
                    }`}
                  >
                    <span
                      className="w-6 h-6 rounded-full border border-slate-300 shrink-0 shadow-xs"
                      style={{ backgroundColor: fc.swatch }}
                    />
                    <span className="text-[11px] font-semibold text-slate-800 dark:text-stone-200 leading-tight text-left">
                      {fc.name.replace('Classic ', '').replace('Warm ', '')}
                    </span>
                  </button>
                );
              })}
            </div>
          </div>

          {/* STEP 3: PHOTO UPLOAD */}
          <div className="bg-white dark:bg-[#1A1816] rounded-3xl p-5 border border-[#E5DAC8] dark:border-stone-800 shadow-xs space-y-4">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div>
                <h3 className="font-serif font-bold text-base text-slate-900 dark:text-stone-100">
                  3. Upload Photos ({uploadedCount}/{layout.photoCount})
                </h3>
                <p className="text-[11px] text-slate-500 dark:text-stone-400">
                  Original full-resolution photos are saved directly to Google Drive for 300 DPI printing.
                </p>
              </div>
              <span className={`text-[11px] font-bold px-2.5 py-1 rounded-full ${
                allUploaded
                  ? 'bg-emerald-100 dark:bg-emerald-950 text-emerald-800 dark:text-emerald-300'
                  : 'bg-amber-100 dark:bg-amber-950 text-amber-800 dark:text-amber-300'
              }`}>
                {allUploaded ? '✓ All Ready' : `${layout.photoCount - uploadedCount} Left`}
              </span>
            </div>

            {/* Bulk Upload Drop Button */}
            <button
              type="button"
              onClick={() => bulkFileInputRef.current?.click()}
              className="w-full border-2 border-dashed border-amber-300 dark:border-stone-700 hover:border-amber-500 bg-amber-50/40 dark:bg-stone-900/60 rounded-2xl p-4 text-center transition-all cursor-pointer flex flex-col items-center gap-1"
            >
              <UploadCloud className="w-7 h-7 text-amber-600 dark:text-amber-400" />
              <span className="font-bold text-xs sm:text-sm text-slate-800 dark:text-stone-100">
                Upload All {layout.photoCount} Photos Together (Auto-Fill Slots)
              </span>
              <span className="text-[10px] text-slate-500 dark:text-stone-400">
                JPG, PNG, WEBP • High-resolution photos recommended
              </span>
            </button>

            {/* Individual Slots Grid */}
            <div className="grid grid-cols-2 sm:grid-cols-3 gap-2.5">
              {layout.slots.map((slot, idx) => {
                const entry = slotPhotos[slot.id];
                const isActive = slot.id === activeSlotId;
                return (
                  <div
                    key={slot.id}
                    onClick={() => setActiveSlotId(slot.id)}
                    className={`rounded-2xl border p-2 flex items-center gap-2 transition-all cursor-pointer ${
                      isActive
                        ? 'border-amber-500 bg-amber-50/60 dark:bg-amber-950/30 ring-1 ring-amber-400'
                        : 'border-slate-200 dark:border-stone-700 bg-slate-50/50 dark:bg-stone-900/50 hover:border-amber-300'
                    }`}
                  >
                    <div
                      onClick={(e) => {
                        e.stopPropagation();
                        targetSlotForUploadRef.current = slot.id;
                        singleFileInputRef.current?.click();
                      }}
                      className="w-11 h-11 rounded-xl overflow-hidden bg-slate-200 dark:bg-stone-800 shrink-0 flex items-center justify-center relative"
                      title="Click to upload/replace"
                    >
                      {entry ? (
                        <img src={entry.objectUrl} alt={slot.label} className="w-full h-full object-cover" />
                      ) : (
                        <ImageIcon className="w-4 h-4 text-slate-400" />
                      )}
                    </div>
                    <div className="flex-1 min-w-0">
                      <div className="text-[11px] font-bold text-slate-800 dark:text-stone-200 truncate">
                        {idx + 1}. {slot.label}
                      </div>
                      <div className="flex items-center gap-1.5 mt-0.5">
                        <button
                          type="button"
                          onClick={(e) => {
                            e.stopPropagation();
                            targetSlotForUploadRef.current = slot.id;
                            singleFileInputRef.current?.click();
                          }}
                          className="text-[10px] font-bold text-[#B45309] dark:text-amber-400 hover:underline cursor-pointer"
                        >
                          {entry ? 'Change' : 'Upload'}
                        </button>
                        {entry && (
                          <button
                            type="button"
                            onClick={(e) => {
                              e.stopPropagation();
                              removeSlotPhoto(slot.id);
                            }}
                            className="text-slate-400 hover:text-red-500 cursor-pointer"
                            title="Remove photo"
                          >
                            <Trash2 className="w-3 h-3" />
                          </button>
                        )}
                      </div>
                      {entry && entry.quality !== 'Good quality' && (
                        <span className="text-[9px] text-amber-600 dark:text-amber-400 font-semibold block">
                          {entry.quality} ({entry.width}×{entry.height})
                        </span>
                      )}
                    </div>
                  </div>
                );
              })}
            </div>
          </div>

          {/* STEP 4: TEXT, AUTO CALENDAR & QUOTE BOX */}
          <div className="bg-white dark:bg-[#1A1816] rounded-3xl p-5 border border-[#E5DAC8] dark:border-stone-800 shadow-xs space-y-4">
            <h3 className="font-serif font-bold text-base text-slate-900 dark:text-stone-100 flex items-center gap-2">
              {layout.textConfig.isBabyTemplate ? (
                <><Baby className="w-4 h-4 text-sky-600" /> 4. Baby Birth Details & Quote</>
              ) : (
                <><Sparkles className="w-4 h-4 text-amber-600" /> 4. Custom Text, Date & Quote</>
              )}
            </h3>

            {layout.textConfig.isBabyTemplate ? (
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-xs">
                <div>
                  <label className="font-semibold text-slate-600 dark:text-stone-300 block mb-1">Baby Name *</label>
                  <input
                    type="text"
                    value={textValues.baby.babyName}
                    onChange={e => setTextValues(v => ({ ...v, baby: { ...v.baby, babyName: e.target.value } }))}
                    className="w-full px-3 py-2 rounded-xl border border-slate-300 dark:border-stone-700 bg-slate-50 dark:bg-stone-900 text-slate-900 dark:text-stone-100"
                  />
                </div>
                <div>
                  <label className="font-semibold text-slate-600 dark:text-stone-300 block mb-1">Parents Name *</label>
                  <input
                    type="text"
                    value={textValues.baby.parentsName}
                    onChange={e => setTextValues(v => ({ ...v, baby: { ...v.baby, parentsName: e.target.value } }))}
                    className="w-full px-3 py-2 rounded-xl border border-slate-300 dark:border-stone-700 bg-slate-50 dark:bg-stone-900 text-slate-900 dark:text-stone-100"
                  />
                </div>
                <div>
                  <label className="font-semibold text-slate-600 dark:text-stone-300 block mb-1">Date of Birth *</label>
                  <input
                    type="date"
                    value={textValues.baby.birthDate}
                    onChange={e => setTextValues(v => ({ ...v, baby: { ...v.baby, birthDate: e.target.value } }))}
                    className="w-full px-3 py-2 rounded-xl border border-slate-300 dark:border-stone-700 bg-slate-50 dark:bg-stone-900 text-slate-900 dark:text-stone-100"
                  />
                </div>
                <div>
                  <label className="font-semibold text-slate-600 dark:text-stone-300 block mb-1">Birth Time *</label>
                  <input
                    type="text"
                    value={textValues.baby.birthTime}
                    onChange={e => setTextValues(v => ({ ...v, baby: { ...v.baby, birthTime: e.target.value } }))}
                    placeholder="e.g. 08:42 AM"
                    className="w-full px-3 py-2 rounded-xl border border-slate-300 dark:border-stone-700 bg-slate-50 dark:bg-stone-900 text-slate-900 dark:text-stone-100"
                  />
                </div>
                <div>
                  <label className="font-semibold text-slate-600 dark:text-stone-300 block mb-1">Weight (kg)</label>
                  <input
                    type="text"
                    value={textValues.baby.weightKg}
                    onChange={e => setTextValues(v => ({ ...v, baby: { ...v.baby, weightKg: e.target.value } }))}
                    placeholder="e.g. 3.2 kg"
                    className="w-full px-3 py-2 rounded-xl border border-slate-300 dark:border-stone-700 bg-slate-50 dark:bg-stone-900 text-slate-900 dark:text-stone-100"
                  />
                </div>
                <div>
                  <label className="font-semibold text-slate-600 dark:text-stone-300 block mb-1">Blood Group</label>
                  <input
                    type="text"
                    value={textValues.baby.bloodGroup}
                    onChange={e => setTextValues(v => ({ ...v, baby: { ...v.baby, bloodGroup: e.target.value } }))}
                    placeholder="e.g. O+"
                    className="w-full px-3 py-2 rounded-xl border border-slate-300 dark:border-stone-700 bg-slate-50 dark:bg-stone-900 text-slate-900 dark:text-stone-100"
                  />
                </div>
                <div className="sm:col-span-2">
                  <label className="font-semibold text-slate-600 dark:text-stone-300 block mb-1">Hospital Name</label>
                  <input
                    type="text"
                    value={textValues.baby.hospitalName}
                    onChange={e => setTextValues(v => ({ ...v, baby: { ...v.baby, hospitalName: e.target.value } }))}
                    className="w-full px-3 py-2 rounded-xl border border-slate-300 dark:border-stone-700 bg-slate-50 dark:bg-stone-900 text-slate-900 dark:text-stone-100"
                  />
                </div>
              </div>
            ) : (
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-xs">
                {layout.textConfig.showEventDropdown && (
                  <div>
                    <label className="font-semibold text-slate-600 dark:text-stone-300 block mb-1">Event / Heading</label>
                    <select
                      value={textValues.event}
                      onChange={e => setTextValues(v => ({ ...v, event: e.target.value }))}
                      className="w-full px-3 py-2 rounded-xl border border-slate-300 dark:border-stone-700 bg-slate-50 dark:bg-stone-900 text-slate-900 dark:text-stone-100"
                    >
                      {(layout.textConfig.eventOptions || ['Happy Birthday', 'Happy Anniversary']).map(opt => (
                        <option key={opt} value={opt}>{opt}</option>
                      ))}
                    </select>
                  </div>
                )}

                {layout.textConfig.showName && (
                  <div>
                    <label className="font-semibold text-slate-600 dark:text-stone-300 block mb-1">
                      {layout.textConfig.nameLabel || 'Name / Title'}
                    </label>
                    <input
                      type="text"
                      value={textValues.name}
                      onChange={e => setTextValues(v => ({ ...v, name: e.target.value }))}
                      placeholder={layout.textConfig.namePlaceholder || 'Enter name'}
                      className="w-full px-3 py-2 rounded-xl border border-slate-300 dark:border-stone-700 bg-slate-50 dark:bg-stone-900 text-slate-900 dark:text-stone-100"
                    />
                  </div>
                )}

                {layout.textConfig.showDate && (
                  <div className="sm:col-span-2">
                    <label className="font-semibold text-slate-600 dark:text-stone-300 flex items-center gap-1.5 mb-1">
                      <Calendar className="w-3.5 h-3.5 text-rose-500" />
                      <span>{layout.textConfig.dateLabel || 'Special Date'}</span>
                      {layout.textConfig.hasCalendar && (
                        <span className="text-[10px] bg-rose-100 dark:bg-rose-950 text-rose-700 dark:text-rose-300 px-2 py-0.5 rounded-full font-bold">
                          Updates Live Calendar
                        </span>
                      )}
                    </label>
                    <input
                      type="date"
                      value={textValues.date}
                      onChange={e => setTextValues(v => ({ ...v, date: e.target.value }))}
                      className="w-full px-3 py-2 rounded-xl border border-slate-300 dark:border-stone-700 bg-slate-50 dark:bg-stone-900 text-slate-900 dark:text-stone-100"
                    />
                  </div>
                )}
              </div>
            )}

            {/* Dedicated Quote Box */}
            {layout.textConfig.showQuote && (
              <div className="pt-3 border-t border-slate-100 dark:border-stone-800 space-y-2">
                <label className="text-xs font-bold text-slate-800 dark:text-stone-200 flex items-center gap-1.5">
                  <Quote className="w-3.5 h-3.5 text-amber-600 dark:text-amber-400" />
                  <span>{layout.textConfig.quoteLabel || 'Custom Quote Box'}</span>
                  <span className="ml-auto text-[10px] font-normal text-slate-400">
                    {textValues.quote.length}/120
                  </span>
                </label>
                <textarea
                  rows={2}
                  maxLength={120}
                  value={textValues.quote}
                  onChange={e => setTextValues(v => ({ ...v, quote: e.target.value }))}
                  placeholder="Write your personal quote or wish here..."
                  className="w-full px-3 py-2.5 rounded-xl border border-amber-300/80 dark:border-stone-700 bg-amber-50/30 dark:bg-stone-900 text-xs text-slate-900 dark:text-stone-100 focus:outline-none focus:ring-2 focus:ring-amber-500/30"
                />
                {layout.textConfig.quoteSuggestions && (
                  <div className="flex flex-wrap gap-1.5">
                    {layout.textConfig.quoteSuggestions.slice(0, 4).map((q, i) => (
                      <button
                        key={i}
                        type="button"
                        onClick={() => setTextValues(v => ({ ...v, quote: q }))}
                        className="text-[10px] px-2.5 py-1 rounded-full bg-slate-100 dark:bg-stone-800 hover:bg-amber-100 dark:hover:bg-amber-950/60 text-slate-600 dark:text-stone-300 border border-slate-200 dark:border-stone-700 transition-colors cursor-pointer"
                      >
                        “{q.length > 34 ? q.slice(0, 34) + '…' : q}”
                      </button>
                    ))}
                  </div>
                )}
              </div>
            )}

            {/* Studio notes */}
            <div>
              <label className="text-[11px] font-semibold text-slate-600 dark:text-stone-400 block mb-1">
                Special Instructions for Designer (Optional)
              </label>
              <input
                type="text"
                value={notes}
                onChange={e => setNotes(e.target.value)}
                placeholder="e.g. Keep faces bright, Gujarati text needed, gift packing..."
                className="w-full px-3 py-2 rounded-xl border border-slate-200 dark:border-stone-700 bg-slate-50 dark:bg-stone-900 text-xs text-slate-800 dark:text-stone-200"
              />
            </div>
          </div>

          {/* STEP 5: ADD TO CART */}
          <div className="bg-white dark:bg-[#1A1816] rounded-3xl p-5 border border-[#E5DAC8] dark:border-stone-800 shadow-md space-y-3">
            {errorMsg && (
              <div className="p-3 rounded-xl bg-red-50 dark:bg-red-950/50 border border-red-200 dark:border-red-800 text-red-700 dark:text-red-300 text-xs flex items-center gap-2 font-semibold">
                <AlertCircle className="w-4 h-4 shrink-0" />
                <span>{errorMsg}</span>
              </div>
            )}

            {addedToast && (
              <div className="p-3 rounded-xl bg-emerald-50 dark:bg-emerald-950/50 border border-emerald-300 dark:border-emerald-700 text-emerald-800 dark:text-emerald-300 text-xs flex items-center gap-2 font-bold">
                <CheckCircle2 className="w-4 h-4 shrink-0" />
                <span>Added to cart! Checkout uploads your full-resolution originals & layout to Google Drive.</span>
              </div>
            )}

            <div className="flex flex-wrap items-center justify-between gap-4">
              <div>
                <div className="flex items-center gap-2">
                  <div className="flex items-center border border-slate-300 dark:border-stone-700 rounded-xl overflow-hidden">
                    <button
                      type="button"
                      onClick={() => setQuantity(Math.max(1, quantity - 1))}
                      className="p-2 hover:bg-slate-100 dark:hover:bg-stone-800 cursor-pointer"
                    >
                      <Minus className="w-3.5 h-3.5" />
                    </button>
                    <span className="px-3 text-sm font-bold">{quantity}</span>
                    <button
                      type="button"
                      onClick={() => setQuantity(quantity + 1)}
                      className="p-2 hover:bg-slate-100 dark:hover:bg-stone-800 cursor-pointer"
                    >
                      <Plus className="w-3.5 h-3.5" />
                    </button>
                  </div>
                  <div>
                    <div className="text-xl font-serif font-bold text-[#B45309] dark:text-amber-400">
                      ₹{(selectedSize.sellingPrice * quantity).toLocaleString('en-IN')}
                    </div>
                    <div className="text-[10px] text-slate-400">
                      {selectedSize.label} • {FRAME_COLOR_OPTIONS.find(f => f.id === frameColor)?.name}
                    </div>
                  </div>
                </div>
              </div>

              <button
                type="button"
                onClick={handleAddToCart}
                className="flex-1 sm:flex-none bg-[#B45309] hover:bg-[#92400E] dark:bg-amber-600 dark:hover:bg-amber-700 text-white font-bold py-3.5 px-7 rounded-2xl shadow-lg text-sm flex items-center justify-center gap-2 transition-all cursor-pointer"
              >
                <ShoppingBag className="w-4 h-4" />
                <span>Add Frame to Cart</span>
              </button>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
