import React, { useMemo, useState } from 'react';
import { FRAME_LAYOUTS, FrameCategoryTag, FrameLayoutDefinition } from '../../data/frameLayouts';
import { renderLayoutThumbnail } from '../../utils/frameCanvasRenderer';
import { Sparkles, Camera, Calendar, Quote, ArrowRight, Heart, Baby, LayoutGrid, Frame } from 'lucide-react';

interface FrameGallerySectionProps {
  onSelectLayout: (layout: FrameLayoutDefinition) => void;
  compact?: boolean;
}

const FILTERS: { id: 'all' | FrameCategoryTag; label: string; icon?: React.ReactNode }[] = [
  { id: 'all', label: 'All Designs' },
  { id: 'single', label: 'Single Photo', icon: <Frame className="w-3.5 h-3.5" /> },
  { id: 'collage', label: 'Collages', icon: <LayoutGrid className="w-3.5 h-3.5" /> },
  { id: 'calendar', label: 'Auto Calendar', icon: <Calendar className="w-3.5 h-3.5" /> },
  { id: 'birthday', label: 'Birthday', icon: <Sparkles className="w-3.5 h-3.5" /> },
  { id: 'anniversary', label: 'Anniversary', icon: <Heart className="w-3.5 h-3.5" /> },
  { id: 'baby', label: 'Newborn Baby', icon: <Baby className="w-3.5 h-3.5" /> }
];

export const FrameGallerySection: React.FC<FrameGallerySectionProps> = ({ onSelectLayout, compact = false }) => {
  const [activeFilter, setActiveFilter] = useState<'all' | FrameCategoryTag>('all');

  const thumbnails = useMemo(() => {
    const map: Record<string, string> = {};
    if (typeof document !== 'undefined') {
      FRAME_LAYOUTS.forEach(layout => {
        try {
          map[layout.id] = renderLayoutThumbnail(layout);
        } catch {
          map[layout.id] = '';
        }
      });
    }
    return map;
  }, []);

  const filtered = activeFilter === 'all'
    ? FRAME_LAYOUTS
    : FRAME_LAYOUTS.filter(l => l.categories.includes(activeFilter));

  return (
    <section
      id="photo-frames-section"
      className={`${compact ? 'py-10' : 'py-12'} w-full px-4 sm:px-6 lg:px-8 xl:px-12 2xl:px-16 border-b border-[#EBE3D5] dark:border-stone-800 bg-gradient-to-b from-[#FFFDF9] to-[#FAF7F2] dark:from-[#161412] dark:to-[#121110]`}
    >
      <div className="space-y-6">
        {/* Header */}
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-4">
          <div className="space-y-2 max-w-2xl">
            <div className="inline-flex items-center gap-2 bg-amber-100/90 dark:bg-amber-950/60 border border-amber-300/80 dark:border-amber-800 px-3 py-1 rounded-full text-[11px] font-bold text-amber-900 dark:text-amber-300">
              <Sparkles className="w-3.5 h-3.5 text-amber-700 dark:text-amber-400" />
              <span>NEW • LIVE INTERACTIVE PHOTO FRAME STUDIO</span>
            </div>
            <h2 className="font-serif text-2xl sm:text-3xl font-bold text-slate-900 dark:text-stone-100">
              Custom Photo Frame Designs <span className="text-[#B45309] dark:text-amber-500">({FRAME_LAYOUTS.length} Layouts)</span>
            </h2>
            <p className="text-xs sm:text-sm text-slate-600 dark:text-stone-400">
              Choose your layout, upload photos, drag & zoom to fit, customize quotes & dates (auto calendar!), and preview your exact framed artwork live before ordering.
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
            const count = f.id === 'all'
              ? FRAME_LAYOUTS.length
              : FRAME_LAYOUTS.filter(l => l.categories.includes(f.id as FrameCategoryTag)).length;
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
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 2xl:grid-cols-5 gap-5">
          {filtered.map(layout => {
            const thumb = thumbnails[layout.id];
            return (
              <div
                key={layout.id}
                onClick={() => onSelectLayout(layout)}
                className="group bg-white dark:bg-[#1A1816] rounded-3xl border border-[#E7DEC8] dark:border-stone-800 overflow-hidden shadow-xs hover:shadow-xl hover:border-amber-400 dark:hover:border-amber-600 transition-all duration-300 cursor-pointer flex flex-col"
              >
                {/* Live Canvas Thumbnail */}
                <div className="relative bg-[#F5EFE6] dark:bg-stone-900 p-4 flex items-center justify-center aspect-4/5 overflow-hidden">
                  {thumb ? (
                    <img
                      src={thumb}
                      alt={layout.name}
                      className="max-w-full max-h-full object-contain rounded shadow-md group-hover:scale-[1.03] transition-transform duration-500"
                    />
                  ) : (
                    <div className="text-xs text-slate-400">Preview Loading...</div>
                  )}

                  {/* Top Badges */}
                  <div className="absolute top-3 left-3 flex flex-col gap-1.5">
                    {layout.popular && (
                      <span className="bg-amber-600 text-white text-[10px] font-bold px-2.5 py-0.5 rounded-full shadow-xs">
                        Popular
                      </span>
                    )}
                    <span className="bg-black/75 backdrop-blur-md text-white text-[10px] font-semibold px-2.5 py-0.5 rounded-full inline-flex items-center gap-1">
                      <Camera className="w-3 h-3 text-amber-300" />
                      {layout.photoCount} {layout.photoCount === 1 ? 'Photo' : 'Photos'}
                    </span>
                  </div>

                  {/* Feature icon pills */}
                  <div className="absolute top-3 right-3 flex flex-col gap-1">
                    {layout.textConfig.hasCalendar && (
                      <span className="bg-white/95 dark:bg-stone-900/95 text-rose-600 dark:text-rose-400 p-1.5 rounded-full shadow-xs" title="Auto Dynamic Calendar">
                        <Calendar className="w-3.5 h-3.5" />
                      </span>
                    )}
                    {layout.textConfig.showQuote && (
                      <span className="bg-white/95 dark:bg-stone-900/95 text-amber-700 dark:text-amber-400 p-1.5 rounded-full shadow-xs" title="Custom Quote Box">
                        <Quote className="w-3.5 h-3.5" />
                      </span>
                    )}
                  </div>
                </div>

                {/* Details */}
                <div className="p-4 flex flex-col flex-1 justify-between gap-3">
                  <div>
                    <div className="flex items-center justify-between text-[10px] font-bold uppercase tracking-wider text-amber-800 dark:text-amber-400 mb-1">
                      <span>{layout.sku}</span>
                      <span>{layout.orientation === 'landscape' ? 'Landscape' : 'Portrait'}</span>
                    </div>
                    <h3 className="font-serif font-bold text-sm text-slate-900 dark:text-stone-100 leading-snug group-hover:text-[#B45309] dark:group-hover:text-amber-400 transition-colors">
                      {layout.name}
                    </h3>
                    <p className="text-[11px] text-slate-500 dark:text-stone-400 mt-1 line-clamp-2">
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
                      className="inline-flex items-center gap-1 bg-amber-50 dark:bg-amber-950/60 hover:bg-[#B45309] hover:text-white dark:hover:bg-amber-600 text-amber-900 dark:text-amber-200 border border-amber-200 dark:border-amber-800 px-3 py-1.5 rounded-full text-xs font-bold transition-all cursor-pointer"
                    >
                      <span>Customize Live</span>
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
