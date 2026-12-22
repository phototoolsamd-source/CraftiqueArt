import React, { useEffect, useState } from 'react';
import { FRAME_LAYOUTS, FrameCategoryTag, FrameLayoutDefinition } from '../../data/frameLayouts';
import { FRAME_LAYOUTS_V2, isV2Layout } from '../../data/frameLayoutsV2';
import { renderLayoutSampleThumbnail } from '../../utils/frameCanvasRenderer';
import { Sparkles, Camera, Calendar, Quote, ArrowRight, Heart, Baby, LayoutGrid, Frame, Crown } from 'lucide-react';

const ALL_FRAME_LAYOUTS: FrameLayoutDefinition[] = [...FRAME_LAYOUTS, ...FRAME_LAYOUTS_V2];
export const ALL_FRAME_LAYOUTS_COUNT = ALL_FRAME_LAYOUTS.length;

type FilterId = 'all' | 'v2' | 'v1' | FrameCategoryTag;

interface FrameGallerySectionProps {
  onSelectLayout: (layout: FrameLayoutDefinition) => void;
  compact?: boolean;
  embedded?: boolean;
}

const FILTERS: { id: FilterId; label: string; icon?: React.ReactNode }[] = [
  { id: 'all', label: 'All Designs' },
  { id: 'v2', label: 'Signature v2', icon: <Crown className="w-3.5 h-3.5" /> },
  { id: 'v1', label: 'Classic v1', icon: <Sparkles className="w-3.5 h-3.5" /> },
  { id: 'single', label: 'Single Photo', icon: <Frame className="w-3.5 h-3.5" /> },
  { id: 'collage', label: 'Collages', icon: <LayoutGrid className="w-3.5 h-3.5" /> },
  { id: 'calendar', label: 'Auto Calendar', icon: <Calendar className="w-3.5 h-3.5" /> },
  { id: 'birthday', label: 'Birthday', icon: <Sparkles className="w-3.5 h-3.5" /> },
  { id: 'anniversary', label: 'Anniversary', icon: <Heart className="w-3.5 h-3.5" /> },
  { id: 'baby', label: 'Newborn Baby', icon: <Baby className="w-3.5 h-3.5" /> }
];

const matchesFilter = (layout: FrameLayoutDefinition, filterId: FilterId): boolean => {
  if (filterId === 'all') return true;
  if (filterId === 'v2') return isV2Layout(layout);
  if (filterId === 'v1') return !isV2Layout(layout);
  return layout.categories.includes(filterId);
};

// Session-wide thumbnail cache so navigating back from designer is instantaneous
const thumbnailCache = new Map<string, string>();

export const FrameGallerySection: React.FC<FrameGallerySectionProps> = ({ onSelectLayout, compact = false, embedded = false }) => {
  const [activeFilter, setActiveFilter] = useState<FilterId>('all');
  const [thumbnails, setThumbnails] = useState<Record<string, string>>(() => {
    const initial: Record<string, string> = {};
    thumbnailCache.forEach((v, k) => { initial[k] = v; });
    return initial;
  });

  useEffect(() => {
    let cancelled = false;
    ALL_FRAME_LAYOUTS.forEach(layout => {
      if (thumbnailCache.has(layout.id)) return;
      renderLayoutSampleThumbnail(layout)
        .then(dataUrl => {
          thumbnailCache.set(layout.id, dataUrl);
          if (!cancelled) {
            setThumbnails(prev => ({ ...prev, [layout.id]: dataUrl }));
          }
        })
        .catch(() => undefined);
    });
    return () => { cancelled = true; };
  }, []);

  const filtered = ALL_FRAME_LAYOUTS.filter(l => matchesFilter(l, activeFilter));

  return (
    <section
      id="photo-frames-section"
      className={
        embedded
          ? 'mb-8 rounded-3xl border border-[#EBE3D5] dark:border-stone-800 bg-gradient-to-b from-[#FFFDF9] to-[#FAF7F2] dark:from-[#1A1816] dark:to-[#151311] p-5 sm:p-6 shadow-xs'
          : `${compact ? 'py-10' : 'py-12'} w-full px-4 sm:px-6 lg:px-8 xl:px-12 2xl:px-16 border-b border-[#EBE3D5] dark:border-stone-800 bg-gradient-to-b from-[#FFFDF9] to-[#FAF7F2] dark:from-[#161412] dark:to-[#121110]`
      }
    >
      <div className="space-y-6">
        {/* Header */}
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-4">
          <div className="space-y-2 max-w-2xl">
            <div className="inline-flex items-center gap-2 bg-amber-100/90 dark:bg-amber-950/60 border border-amber-300/80 dark:border-amber-800 px-3 py-1 rounded-full text-[11px] font-bold text-amber-900 dark:text-amber-300">
              <Sparkles className="w-3.5 h-3.5 text-amber-700 dark:text-amber-400" />
              <span>STUDIO EDITION • LIVE INTERACTIVE PHOTO FRAME DESIGNS</span>
            </div>
            <h2 className="font-serif text-2xl sm:text-3xl font-bold text-slate-900 dark:text-stone-100">
              Custom Photo Frame Designs <span className="text-[#B45309] dark:text-amber-500">({ALL_FRAME_LAYOUTS.length} Studio Layouts)</span>
            </h2>
            <p className="text-xs sm:text-sm text-slate-600 dark:text-stone-400">
              Handcrafted floral, gold-foil, starry & nursery themes. Upload your photos, drag & zoom to fit, personalize quotes & dates (auto calendar!), and preview your exact framed print live before ordering.
            </p>
          </div>

          {/* Pricing pill strip */}
          <div className="flex flex-wrap items-center gap-2 text-[11px] font-bold">
            <span className="px-3 py-1.5 rounded-full bg-white dark:bg-stone-900 border border-[#E5DAC8] dark:border-stone-700 text-slate-700 dark:text-stone-200 shadow-xs">
              8×10″ <span className="text-[#B45309] dark:text-amber-400">₹299</span>
            </span>
            <span className="px-3 py-1.5 rounded-full bg-amber-50 dark:bg-amber-950/60 border border-amber-300 dark:border-amber-800 text-amber-900 dark:text-amber-200 shadow-xs">
              10×14″ <span className="text-[#B45309] dark:text-amber-400">₹399</span>
            </span>
            <span className="px-3 py-1.5 rounded-full bg-white dark:bg-stone-900 border border-[#E5DAC8] dark:border-stone-700 text-slate-700 dark:text-stone-200 shadow-xs">
              12×18″ <span className="text-[#B45309] dark:text-amber-400">₹599</span>
            </span>
          </div>
        </div>

        {/* Filter Chips */}
        <div className="flex flex-wrap items-center gap-2">
          {FILTERS.map(f => {
            const count = ALL_FRAME_LAYOUTS.filter(l => matchesFilter(l, f.id)).length;
            const active = activeFilter === f.id;
            return (
              <button
                key={f.id}
                type="button"
                onClick={() => setActiveFilter(f.id)}
                className={`inline-flex items-center gap-1.5 px-3.5 py-2 rounded-full text-xs font-semibold transition-all cursor-pointer border ${
                  active
                    ? 'bg-[#B45309] dark:bg-amber-600 text-white border-[#B45309] dark:border-amber-600 shadow-sm'
                    : 'bg-white dark:bg-stone-900 text-slate-700 dark:text-stone-300 border-[#E5DAC8] dark:border-stone-700 hover:border-amber-400'
                }`}
              >
                {f.icon}
                <span>{f.label}</span>
                <span className={`text-[10px] px-1.5 py-0.2 rounded-full ${active ? 'bg-white/25 text-white' : 'bg-slate-100 dark:bg-stone-800 text-slate-500 dark:text-stone-400'}`}>
                  {count}
                </span>
              </button>
            );
          })}
        </div>

        {/* Design Cards Grid */}
        <div className={
          embedded
            ? 'grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 2xl:grid-cols-4 gap-5'
            : 'grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 2xl:grid-cols-5 gap-5'
        }>
          {filtered.map(layout => {
            const thumb = thumbnails[layout.id];
            const isLandscape = layout.orientation === 'landscape';
            return (
              <div
                key={layout.id}
                onClick={() => onSelectLayout(layout)}
                className="group bg-white dark:bg-[#1A1816] rounded-3xl border border-[#E7DEC8] dark:border-stone-800 overflow-hidden shadow-xs hover:shadow-xl hover:border-amber-400 dark:hover:border-amber-600 transition-all duration-300 cursor-pointer flex flex-col"
              >
                {/* Gallery Wall Mockup Stage — NO overlapping badges on the artwork! */}
                <div className="relative bg-gradient-to-b from-[#EDE6DC] to-[#E2D9CC] dark:from-[#26221E] dark:to-[#1E1A17] p-5 flex items-center justify-center aspect-4/5 overflow-hidden">
                  {/* Soft wall ambient spotlight */}
                  <div className="pointer-events-none absolute inset-0 bg-[radial-gradient(circle_at_50%_20%,rgba(255,255,255,0.45),transparent_70%)] dark:bg-[radial-gradient(circle_at_50%_20%,rgba(255,244,214,0.08),transparent_65%)]" />

                  {thumb ? (
                    <img
                      src={thumb}
                      alt={layout.name}
                      className={`relative z-10 object-contain drop-shadow-[0_14px_22px_rgba(0,0,0,0.34)] group-hover:scale-[1.03] group-hover:-translate-y-0.5 transition-all duration-500 ${
                        isLandscape ? 'w-full max-h-[82%]' : 'max-w-[96%] max-h-[96%]'
                      }`}
                    />
                  ) : (
                    <div className="relative z-10 w-3/4 h-4/5 rounded-lg bg-white/40 dark:bg-stone-800/60 animate-pulse flex items-center justify-center text-[11px] font-semibold text-stone-500">
                      Rendering…
                    </div>
                  )}
                </div>

                {/* Clean Non-Overlapping Details Bar */}
                <div className="p-4 flex flex-col flex-1 justify-between gap-3">
                  <div className="space-y-1.5">
                    {/* Metadata badges row */}
                    <div className="flex items-center justify-between gap-1.5">
                      <div className="flex items-center gap-1.5 min-w-0">
                        <span className="text-[10px] font-bold uppercase tracking-wider text-amber-800 dark:text-amber-400 shrink-0">
                          {layout.sku}
                        </span>
                        <span className="inline-flex items-center gap-1 text-[10px] font-semibold px-2 py-0.5 rounded-full bg-amber-50 dark:bg-amber-950/60 text-amber-900 dark:text-amber-200 border border-amber-200/80 dark:border-amber-800/70 shrink-0">
                          <Camera className="w-2.5 h-2.5" />
                          {layout.photoCount}
                        </span>
                        {isV2Layout(layout) ? (
                          <span className="text-[9px] font-bold px-1.5 py-0.5 rounded-full bg-rose-600 text-white shrink-0">
                            v2
                          </span>
                        ) : layout.popular ? (
                          <span className="text-[9px] font-bold px-1.5 py-0.5 rounded-full bg-amber-600 text-white shrink-0">
                            Popular
                          </span>
                        ) : null}
                      </div>
                      <div className="flex items-center gap-1 shrink-0">
                        {layout.textConfig.hasCalendar && (
                          <span className="inline-flex items-center text-rose-600 dark:text-rose-400" title="Auto Calendar">
                            <Calendar className="w-3 h-3" />
                          </span>
                        )}
                        {layout.textConfig.showQuote && (
                          <span className="inline-flex items-center text-stone-400 dark:text-stone-500" title="Custom Quote Box">
                            <Quote className="w-3 h-3" />
                          </span>
                        )}
                      </div>
                    </div>

                    <h3 className="font-serif font-bold text-sm text-slate-900 dark:text-stone-100 leading-snug group-hover:text-[#B45309] dark:group-hover:text-amber-400 transition-colors">
                      {layout.name}
                    </h3>
                    <p className="text-[11px] text-slate-500 dark:text-stone-400 line-clamp-2">
                      {layout.subtitle}
                    </p>
                  </div>

                  <div className="pt-2.5 border-t border-slate-100 dark:border-stone-800 flex items-center justify-between">
                    <div>
                      <span className="text-[10px] text-slate-400 line-through block">₹599</span>
                      <span className="font-bold text-base text-[#B45309] dark:text-amber-400">₹299</span>
                    </div>
                    <button
                      type="button"
                      onClick={(e) => {
                        e.stopPropagation();
                        onSelectLayout(layout);
                      }}
                      className="inline-flex items-center gap-1 whitespace-nowrap bg-amber-50 dark:bg-amber-950/60 hover:bg-[#B45309] hover:text-white dark:hover:bg-amber-600 text-amber-900 dark:text-amber-200 border border-amber-200 dark:border-amber-800 px-3 py-1.5 rounded-full text-xs font-bold transition-all cursor-pointer"
                    >
                      <span>{embedded ? 'Customize' : 'Customize Live'}</span>
                      <ArrowRight className="w-3.5 h-3.5" />
                    </button>
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </section>
  );
};
