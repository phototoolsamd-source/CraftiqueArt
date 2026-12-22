import React, { useEffect, useMemo, useState } from 'react';
import {
  ArrowRight,
  Sparkles,
  CheckCircle2,
  ShieldCheck,
  Flame,
  ChevronLeft,
  ChevronRight,
  Pause,
  Play,
  Star,
  Truck
} from 'lucide-react';
import { Product } from '../../types';

interface HeroProps {
  onExplore: () => void;
  onCustomise: (sku?: string) => void;
  featuredProduct?: Product | null;
  products?: Product[];
}

interface SlideMeta {
  badge: string;
  tagline: string;
  hook: string;
  highlight: string;
}

const SLIDE_DURATION_MS = 5000;

const CATEGORY_COPY: Record<string, SlideMeta> = {
  'canvas-hanging': {
    badge: 'Bestseller Décor',
    tagline: 'HANDCRAFTED SCROLL ART',
    hook: 'Warm wooden rods, woven cotton tassels & museum-grade archival canvas — turn any blank wall into an instant conversation piece.',
    highlight: 'Ready to Hang'
  },
  'canvas-frame': {
    badge: 'Studio Favourite',
    tagline: 'GALLERY FRAMED ART',
    hook: 'Rich 12-color pigment depth sealed inside a sleek designer frame. Fade-resistant brilliance crafted to glow for decades.',
    highlight: '12-Color Giclée'
  },
  'personalized-photo-frame': {
    badge: 'Top Gift Pick',
    tagline: 'TIMELESS WALL MEMORIES',
    hook: 'Celebrate birthdays, weddings & little milestones with custom layouts, crisp matte finish & heirloom wooden borders.',
    highlight: 'Live Custom Preview'
  },
  'personalized-artwork-frame': {
    badge: 'Trending Now',
    tagline: 'BESPOKE PHOTO ART',
    hook: 'Your favorite photograph reimagined as bespoke studio artwork — thoughtfully retouched, printed & framed by hand.',
    highlight: 'Artist Retouched'
  },
  'miniature-frame': {
    badge: 'Unique Gift',
    tagline: '3D SHADOW BOX MAGIC',
    hook: 'Layered depth, crystal-clear cast acrylic & playful personalization — a joyful keepsake gift that stands out on every desk.',
    highlight: '3D Layered Acrylic'
  },
  'magazine-albums': {
    badge: 'Luxury Edition',
    tagline: 'YOUR STORY IN PRINT',
    hook: 'Flip through your trips, weddings & family moments like a glossy editorial magazine printed on velvet-thick archival pages.',
    highlight: 'Editorial Binding'
  },
  'photo-albums': {
    badge: 'Heirloom Craft',
    tagline: 'LINEN KEEPSAKE ALBUM',
    hook: 'Hand-bound woven linen covers cradling your happiest chapters — made to be passed around at every family gathering.',
    highlight: 'Woven Linen Cover'
  },
  'photo-magnets': {
    badge: 'Fun & Affordable',
    tagline: 'POLAROID MAGNET SETS',
    hook: 'Bring your phone gallery off the screen and straight onto your fridge with glossy, strong-hold polaroid keepsakes.',
    highlight: 'Strong Neodymium'
  },
  'birthday-party-supplies': {
    badge: 'Party Hit',
    tagline: 'CUSTOM CELEBRATION KITS',
    hook: 'Coordinated banners, toppers & keepsake decor personalized with name & theme — make their birthday feel truly royal.',
    highlight: 'Full Theme Kit'
  },
  'personalized-stickers': {
    badge: 'Brand Builder',
    tagline: 'DIE-CUT VINYL & DECALS',
    hook: 'Crisp die-cut stickers for packaging, gifting & branding — vibrant ink, smooth peel & exact sheet pricing in real time.',
    highlight: 'Precision Cut'
  }
};

function getCopyForProduct(p: Product): SlideMeta {
  const slug = (p.category_slug || p.category || '').toLowerCase().replace(/[^a-z0-9]+/g, '-');
  if (CATEGORY_COPY[slug]) return CATEGORY_COPY[slug];
  return {
    badge: 'Featured Craft',
    tagline: (p.category || 'HANDCRAFTED ART').toUpperCase(),
    hook:
      p.short_description && p.short_description.length > 25
        ? p.short_description
        : 'Crafted to order in our studio with archival inks, premium materials & meticulous hand-finishing.',
    highlight: p.material || 'Studio Quality'
  };
}

export const Hero: React.FC<HeroProps> = ({
  onExplore,
  onCustomise,
  featuredProduct,
  products = []
}) => {
  // Build a diverse showcase of up to 8 flagship products (one per category first)
  const slides = useMemo<Product[]>(() => {
    const valid = products.filter(p => Array.isArray(p.images) && p.images.length > 0 && p.images[0]);
    if (valid.length === 0) {
      return featuredProduct ? [featuredProduct] : [];
    }

    const picked: Product[] = [];
    const seenCategories = new Set<string>();

    // Prefer featured / popular categories first in curated order
    const prioritySlugs = [
      'canvas-hanging',
      'personalized-photo-frame',
      'canvas-frame',
      'miniature-frame',
      'magazine-albums',
      'photo-magnets',
      'birthday-party-supplies',
      'personalized-artwork-frame',
      'photo-albums',
      'personalized-stickers'
    ];

    for (const slug of prioritySlugs) {
      const match = valid.find(p => {
        const s = (p.category_slug || p.category || '').toLowerCase().replace(/[^a-z0-9]+/g, '-');
        return s === slug && !seenCategories.has(slug);
      });
      if (match) {
        picked.push(match);
        seenCategories.add(slug);
      }
      if (picked.length >= 8) break;
    }

    // Fill up if fewer than 6
    if (picked.length < 6) {
      for (const p of valid) {
        if (!picked.some(x => x.id === p.id)) {
          picked.push(p);
        }
        if (picked.length >= 8) break;
      }
    }

    return picked;
  }, [products, featuredProduct]);

  const [activeIndex, setActiveIndex] = useState(0);
  const [isPaused, setIsPaused] = useState(false);
  const [isHovered, setIsHovered] = useState(false);

  // Keep index valid when slides list updates
  useEffect(() => {
    if (activeIndex >= slides.length && slides.length > 0) {
      setActiveIndex(0);
    }
  }, [slides.length, activeIndex]);

  // Auto-advance slideshow
  useEffect(() => {
    if (slides.length <= 1 || isPaused || isHovered) return;
    const timer = window.setInterval(() => {
      setActiveIndex(prev => (prev + 1) % slides.length);
    }, SLIDE_DURATION_MS);
    return () => window.clearInterval(timer);
  }, [slides.length, isPaused, isHovered]);

  const goPrev = () => {
    if (slides.length <= 1) return;
    setActiveIndex(prev => (prev - 1 + slides.length) % slides.length);
  };

  const goNext = () => {
    if (slides.length <= 1) return;
    setActiveIndex(prev => (prev + 1) % slides.length);
  };

  const currentProduct = slides[activeIndex] || featuredProduct || null;
  const heroImage =
    currentProduct?.images?.[0] ||
    'https://images.unsplash.com/photo-1579783900882-c0d3dad7b119?w=900&auto=format&fit=crop&q=80';
  const heroTitle = currentProduct?.name || 'Personalized Premium Gallery Wrap Canvas';
  const heroMaterial = currentProduct?.material || 'Archival Artist Canvas • Stretched Pine Frame';
  const heroPrice = currentProduct?.selling_price || 799;
  const heroMrp = currentProduct?.mrp || 1499;
  const heroSku = currentProduct?.sku || '';
  const savings = Math.max(0, heroMrp - heroPrice);
  const discountPct = heroMrp > heroPrice ? Math.round(((heroMrp - heroPrice) / heroMrp) * 100) : 0;

  const copy = currentProduct
    ? getCopyForProduct(currentProduct)
    : {
        badge: 'Featured Studio Craft',
        tagline: 'BESPOKE STUDIO ART',
        hook: 'Handcrafted wall art, framed keepsakes & personalized gifts made with 12-color archival pigment inks.',
        highlight: 'Archival Quality'
      };

  const progressRunning = slides.length > 1 && !isPaused && !isHovered;

  return (
    <section className="relative overflow-hidden bg-gradient-to-b from-[#F7F2EB] to-[#FAF7F2] dark:from-[#181614] dark:to-[#121110] pt-8 pb-16 lg:pb-20 border-b border-[#EBE3D5] dark:border-stone-800 transition-colors">
      {/* Decorative ambient gradients */}
      <div className="absolute top-0 right-1/4 w-96 h-96 bg-amber-200/40 dark:bg-amber-900/15 rounded-full blur-3xl pointer-events-none" />
      <div className="absolute bottom-10 left-10 w-80 h-80 bg-orange-200/30 dark:bg-orange-950/15 rounded-full blur-3xl pointer-events-none" />

      <div className="w-full px-4 sm:px-6 lg:px-8 xl:px-12 2xl:px-16 relative z-10">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 xl:gap-12 items-center">
          {/* LEFT COLUMN: Brand Headline & CTAs */}
          <div className="lg:col-span-5 space-y-5 text-center lg:text-left">
            <div className="inline-flex items-center gap-2 bg-amber-100/90 dark:bg-amber-950/60 border border-amber-300/80 dark:border-amber-800 px-3.5 py-1.5 rounded-full text-xs font-semibold text-amber-900 dark:text-amber-200 shadow-xs">
              <Sparkles className="w-3.5 h-3.5 text-amber-700 dark:text-amber-400" />
              <span>Modern Indian Craftsmanship • Studio Archival Giclée</span>
            </div>

            <h1 className="font-serif text-4xl sm:text-5xl xl:text-[3.4rem] font-bold tracking-tight text-slate-900 dark:text-stone-100 leading-[1.12]">
              Create Something <br />
              <span className="text-[#B45309] dark:text-amber-500 italic font-normal">
                Personal & Cherished.
              </span>
            </h1>

            <p className="text-sm sm:text-base text-slate-600 dark:text-stone-300 max-w-xl mx-auto lg:mx-0 leading-relaxed">
              Transform your finest memories, celebrations, and corporate branding into bespoke museum-grade canvas wall art, luxury photobooks, and fine art prints. Live pricing & instant dynamic UPI payments.
            </p>

            {/* CTAs */}
            <div className="flex flex-col sm:flex-row items-center justify-center lg:justify-start gap-3.5 pt-1">
              <button
                type="button"
                onClick={() => onCustomise(heroSku || undefined)}
                className="w-full sm:w-auto bg-[#B45309] hover:bg-[#92400E] dark:bg-amber-600 dark:hover:bg-amber-700 text-white font-bold py-3.5 px-7 rounded-full shadow-lg shadow-amber-900/20 flex items-center justify-center gap-2 text-sm transition-all cursor-pointer group"
              >
                <span>Create Something Personal</span>
                <ArrowRight className="w-4 h-4 group-hover:translate-x-1 transition-transform" />
              </button>

              <button
                type="button"
                onClick={onExplore}
                className="w-full sm:w-auto bg-white dark:bg-stone-800 hover:bg-slate-50 dark:hover:bg-stone-700 text-slate-800 dark:text-stone-100 font-semibold py-3.5 px-6 rounded-full border border-[#DCD3C3] dark:border-stone-700 shadow-xs text-sm transition-all cursor-pointer"
              >
                Explore Products
              </button>
            </div>

            {/* Trust badges */}
            <div className="pt-3 grid grid-cols-2 sm:grid-cols-3 gap-2.5 text-xs text-slate-600 dark:text-stone-400 max-w-lg mx-auto lg:mx-0">
              <div className="flex items-center justify-center lg:justify-start gap-1.5">
                <CheckCircle2 className="w-4 h-4 text-emerald-600 dark:text-emerald-400 shrink-0" />
                <span>12-Color Archival Ink</span>
              </div>
              <div className="flex items-center justify-center lg:justify-start gap-1.5">
                <CheckCircle2 className="w-4 h-4 text-emerald-600 dark:text-emerald-400 shrink-0" />
                <span>Live Dynamic Price</span>
              </div>
              <div className="flex items-center justify-center lg:justify-start gap-1.5 col-span-2 sm:col-span-1">
                <CheckCircle2 className="w-4 h-4 text-emerald-600 dark:text-emerald-400 shrink-0" />
                <span>Instant UPI Payment</span>
              </div>
            </div>
          </div>

          {/* RIGHT COLUMN: Eye-Catching Sliding Product Details + Photo Slideshow */}
          <div
            className="lg:col-span-7 relative"
            onMouseEnter={() => setIsHovered(true)}
            onMouseLeave={() => setIsHovered(false)}
          >
            <div className="relative bg-white dark:bg-[#1B1815] rounded-[2rem] border border-[#E5DAC8] dark:border-stone-800/90 shadow-2xl shadow-amber-950/15 dark:shadow-black/50 overflow-hidden">
              {/* Decorative golden top glow line */}
              <div className="h-[2px] w-full bg-gradient-to-r from-amber-500/0 via-amber-500/80 to-amber-500/0" />

              <div className="grid grid-cols-1 md:grid-cols-12 items-stretch">
                {/* Sliding Engaging Product Details Panel */}
                <div className="md:col-span-5 order-2 md:order-1 p-5 sm:p-6 xl:p-7 flex flex-col justify-between gap-4 bg-gradient-to-br from-[#FFFDF9] via-[#FAF6EE] to-[#F3EBE0] dark:from-[#1E1A16] dark:via-[#191613] dark:to-[#14110F] border-t md:border-t-0 md:border-r border-[#EBE3D5] dark:border-stone-800/80">
                  {/* Animated copy container */}
                  <div key={`copy-${heroSku || activeIndex}`} className="animate-hero-slide-up space-y-3">
                    {/* Top badges */}
                    <div className="flex flex-wrap items-center gap-2">
                      <span className="inline-flex items-center gap-1 bg-amber-600/15 dark:bg-amber-500/20 text-amber-900 dark:text-amber-300 border border-amber-500/30 text-[10px] font-bold uppercase tracking-wider px-2.5 py-1 rounded-full">
                        <Flame className="w-3 h-3 text-amber-600 dark:text-amber-400" />
                        <span>{copy.badge}</span>
                      </span>
                      {discountPct > 0 && (
                        <span className="inline-flex items-center bg-emerald-600 text-white text-[10px] font-bold px-2 py-0.5 rounded-full shadow-xs">
                          {discountPct}% OFF
                        </span>
                      )}
                    </div>

                    {/* Category eyebrow */}
                    <div className="text-[10px] font-bold uppercase tracking-[0.18em] text-[#B45309] dark:text-amber-400">
                      {copy.tagline}
                    </div>

                    {/* Product title */}
                    <h2 className="font-serif text-xl sm:text-2xl font-bold text-slate-900 dark:text-stone-50 leading-snug line-clamp-2">
                      {heroTitle}
                    </h2>

                    {/* Engaging story/hook */}
                    <p className="text-xs sm:text-[13px] text-slate-600 dark:text-stone-300 leading-relaxed line-clamp-3">
                      {copy.hook}
                    </p>

                    {/* Quick highlight pills */}
                    <div className="flex flex-wrap gap-1.5 pt-0.5">
                      <span className="inline-flex items-center gap-1 text-[10px] font-semibold px-2.5 py-1 rounded-full bg-white/90 dark:bg-stone-800/80 border border-[#E4D9C6] dark:border-stone-700 text-slate-700 dark:text-stone-200">
                        <ShieldCheck className="w-3 h-3 text-amber-600 dark:text-amber-400" />
                        {copy.highlight}
                      </span>
                      <span className="inline-flex items-center gap-1 text-[10px] font-semibold px-2.5 py-1 rounded-full bg-white/90 dark:bg-stone-800/80 border border-[#E4D9C6] dark:border-stone-700 text-slate-700 dark:text-stone-200 truncate max-w-[180px]">
                        <Truck className="w-3 h-3 text-emerald-600 dark:text-emerald-400 shrink-0" />
                        <span className="truncate">{heroMaterial}</span>
                      </span>
                    </div>
                  </div>

                  {/* Price + CTA + Controls */}
                  <div className="space-y-3 pt-3 border-t border-[#E6DCCB] dark:border-stone-800">
                    <div className="flex items-end justify-between gap-2">
                      <div>
                        <div className="text-[10px] uppercase tracking-wider font-semibold text-slate-400 dark:text-stone-500">
                          Starting From
                        </div>
                        <div className="flex items-baseline gap-2">
                          <span className="font-serif font-bold text-2xl sm:text-3xl text-[#B45309] dark:text-amber-400">
                            ₹{heroPrice}
                          </span>
                          {heroMrp > heroPrice && (
                            <span className="text-xs text-slate-400 dark:text-stone-500 line-through">
                              ₹{heroMrp}
                            </span>
                          )}
                        </div>
                      </div>
                      {savings > 0 && (
                        <span className="text-[10px] font-bold text-emerald-700 dark:text-emerald-300 bg-emerald-50 dark:bg-emerald-950/60 border border-emerald-200 dark:border-emerald-800 px-2.5 py-1 rounded-full">
                          Save ₹{savings}
                        </span>
                      )}
                    </div>

                    <button
                      type="button"
                      onClick={() => onCustomise(heroSku)}
                      className="w-full bg-slate-900 hover:bg-[#B45309] dark:bg-amber-600 dark:hover:bg-amber-500 text-white font-bold py-2.5 px-4 rounded-xl text-xs sm:text-sm flex items-center justify-center gap-2 transition-all shadow-md cursor-pointer group"
                    >
                      <span>Customize This Product</span>
                      <ArrowRight className="w-4 h-4 group-hover:translate-x-1 transition-transform" />
                    </button>

                    {/* Slide controls row */}
                    {slides.length > 1 && (
                      <div className="flex items-center justify-between pt-1">
                        <div className="flex items-center gap-1.5 text-[11px] font-mono font-bold text-slate-500 dark:text-stone-400">
                          <span className="text-[#B45309] dark:text-amber-400">
                            {String(activeIndex + 1).padStart(2, '0')}
                          </span>
                          <span>/</span>
                          <span>{String(slides.length).padStart(2, '0')}</span>
                        </div>

                        <div className="flex items-center gap-1.5">
                          <button
                            type="button"
                            onClick={() => setIsPaused(p => !p)}
                            aria-label={isPaused ? 'Play slideshow' : 'Pause slideshow'}
                            className="w-7 h-7 rounded-full border border-[#DDD3C1] dark:border-stone-700 bg-white/80 dark:bg-stone-800 hover:border-amber-500 text-slate-600 dark:text-stone-300 flex items-center justify-center transition-colors cursor-pointer"
                          >
                            {isPaused ? <Play className="w-3 h-3" /> : <Pause className="w-3 h-3" />}
                          </button>
                          <button
                            type="button"
                            onClick={goPrev}
                            aria-label="Previous product"
                            className="w-7 h-7 rounded-full border border-[#DDD3C1] dark:border-stone-700 bg-white/80 dark:bg-stone-800 hover:border-amber-500 text-slate-700 dark:text-stone-200 flex items-center justify-center transition-colors cursor-pointer"
                          >
                            <ChevronLeft className="w-4 h-4" />
                          </button>
                          <button
                            type="button"
                            onClick={goNext}
                            aria-label="Next product"
                            className="w-7 h-7 rounded-full border border-[#DDD3C1] dark:border-stone-700 bg-white/80 dark:bg-stone-800 hover:border-amber-500 text-slate-700 dark:text-stone-200 flex items-center justify-center transition-colors cursor-pointer"
                          >
                            <ChevronRight className="w-4 h-4" />
                          </button>
                        </div>
                      </div>
                    )}
                  </div>
                </div>

                {/* Product Image Stage */}
                <div
                  onClick={() => onCustomise(heroSku)}
                  className="md:col-span-7 order-1 md:order-2 relative min-h-[260px] sm:min-h-[340px] lg:min-h-[390px] xl:min-h-[430px] bg-stone-900 overflow-hidden cursor-pointer group"
                >
                  <img
                    key={`img-${heroSku || activeIndex}`}
                    src={heroImage}
                    alt={heroTitle}
                    className="absolute inset-0 w-full h-full object-cover animate-hero-image group-hover:scale-[1.03] transition-transform duration-700"
                  />

                  {/* Subtle cinematic vignette */}
                  <div className="pointer-events-none absolute inset-0 bg-gradient-to-t from-black/55 via-transparent to-black/15" />

                  {/* Top-right studio rating chip */}
                  <div className="absolute top-3.5 right-3.5 bg-black/55 backdrop-blur-md text-white text-[11px] font-bold px-3 py-1.5 rounded-full flex items-center gap-1.5 border border-white/15 shadow-lg">
                    <Star className="w-3.5 h-3.5 fill-amber-400 text-amber-400" />
                    <span>4.9</span>
                    <span className="text-white/70 font-normal hidden sm:inline">• 4,800+ Homes</span>
                  </div>

                  {/* Bottom quick tap hint */}
                  <div className="absolute bottom-4 left-4 right-4 flex items-center justify-between gap-2 text-white">
                    <span className="text-[11px] font-semibold bg-black/45 backdrop-blur-md px-3 py-1 rounded-full border border-white/15 truncate">
                      {currentProduct?.category || 'Handcrafted Art'}
                    </span>
                    <span className="text-[11px] font-bold bg-amber-600/90 group-hover:bg-amber-500 px-3 py-1 rounded-full shadow-md transition-colors shrink-0 inline-flex items-center gap-1">
                      <span>View & Customize</span>
                      <ArrowRight className="w-3 h-3" />
                    </span>
                  </div>

                  {/* Animated auto-slide progress bar */}
                  {slides.length > 1 && (
                    <div className="absolute bottom-0 left-0 right-0 h-1 bg-white/20">
                      <div
                        key={`prog-${activeIndex}-${isPaused}-${isHovered}`}
                        className={`h-full bg-gradient-to-r from-amber-400 to-orange-500 ${
                          progressRunning ? 'animate-hero-progress' : 'w-0'
                        }`}
                        style={
                          progressRunning
                            ? { animationDuration: `${SLIDE_DURATION_MS}ms` }
                            : undefined
                        }
                      />
                    </div>
                  )}
                </div>
              </div>
            </div>

            {/* Interactive Thumbnail Selector Strip */}
            {slides.length > 1 && (
              <div className="mt-3.5 flex items-center gap-2 overflow-x-auto pb-1">
                {slides.map((p, idx) => {
                  const active = idx === activeIndex;
                  return (
                    <button
                      key={p.id || p.sku}
                      type="button"
                      onClick={() => setActiveIndex(idx)}
                      title={p.name}
                      className={`shrink-0 flex items-center gap-2 p-1.5 pr-3 rounded-2xl border transition-all cursor-pointer ${
                        active
                          ? 'bg-white dark:bg-[#24201B] border-amber-500 ring-1 ring-amber-500/60 shadow-md scale-[1.02]'
                          : 'bg-white/70 dark:bg-[#191613]/80 border-[#E5DAC8] dark:border-stone-800 hover:border-amber-400/70 opacity-75 hover:opacity-100'
                      }`}
                    >
                      <img
                        src={p.images[0]}
                        alt={p.category || p.name}
                        className="w-9 h-9 rounded-xl object-cover shrink-0 bg-stone-200 dark:bg-stone-800"
                      />
                      <span
                        className={`text-[11px] font-semibold whitespace-nowrap max-w-[110px] truncate ${
                          active
                            ? 'text-slate-900 dark:text-amber-300 font-bold'
                            : 'text-slate-600 dark:text-stone-400'
                        }`}
                      >
                        {p.category?.replace('Personalized ', '') || p.name}
                      </span>
                    </button>
                  );
                })}
              </div>
            )}
          </div>
        </div>
      </div>
    </section>
  );
};
