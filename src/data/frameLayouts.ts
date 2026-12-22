export type FrameSlotShape = 'rect' | 'rounded' | 'circle' | 'hexagon' | 'polaroid' | 'scallop';

export type FrameCategoryTag =
  | 'single'
  | 'collage'
  | 'calendar'
  | 'birthday'
  | 'anniversary'
  | 'baby'
  | 'family';

export type FrameThemeId =
  | 'sparkle_dark'
  | 'ivory_floral'
  | 'cream_pastel_hex'
  | 'minimal_white'
  | 'gallery_border'
  | 'warm_bokeh'
  | 'monochrome_grid'
  | 'starry_night'
  | 'floral_calendar'
  | 'charcoal_gold'
  | 'blossom_pink'
  | 'family_white'
  | 'baby_blue'
  | 'baby_pink'
  | 'sweet_heart'
  | 'sig_wood_sign_bday'
  | 'sig_mist_collage'
  | 'sig_honeycomb_doodle'
  | 'sig_inset_2x2'
  | 'sig_clean_single'
  | 'sig_wedding_signature'
  | 'sig_bw_tight'
  | 'sig_starry_blend'
  | 'sig_cream_date_9'
  | 'sig_dark_polaroid_blend'
  | 'sig_sakura_blend'
  | 'sig_family_17'
  | 'sig_baby_boy_icons'
  | 'sig_baby_girl_icons'
  | 'sig_paper_hearts';

export type FrameColorId = 'black' | 'white' | 'walnut' | 'gold';

export interface FrameColorOption {
  id: FrameColorId;
  name: string;
  outerColor: string;
  highlightColor: string;
  shadowColor: string;
  innerAccent: string;
  swatch: string;
}

export const FRAME_COLOR_OPTIONS: FrameColorOption[] = [
  {
    id: 'black',
    name: 'Classic Matte Black',
    outerColor: '#1a1a1d',
    highlightColor: '#3a3a40',
    shadowColor: '#09090b',
    innerAccent: '#3f3f46',
    swatch: '#1a1a1d'
  },
  {
    id: 'white',
    name: 'Gallery White',
    outerColor: '#f5f3ef',
    highlightColor: '#ffffff',
    shadowColor: '#d1cbc2',
    innerAccent: '#e2dcd3',
    swatch: '#f5f3ef'
  },
  {
    id: 'walnut',
    name: 'Warm Walnut Wood',
    outerColor: '#5c3820',
    highlightColor: '#8d5b37',
    shadowColor: '#361e0f',
    innerAccent: '#9b6a43',
    swatch: '#6b4226'
  },
  {
    id: 'gold',
    name: 'Antique Gold',
    outerColor: '#a67f2e',
    highlightColor: '#ebd082',
    shadowColor: '#694d13',
    innerAccent: '#d9b556',
    swatch: '#c59b38'
  }
];

/** Real studio-grade watercolor / velvet / gold-foil / nursery background artwork */
export const THEME_BG_IMAGES: Partial<Record<FrameThemeId, string>> = {
  sparkle_dark: '/frame-assets/bg/sparkle_dark.jpg',
  ivory_floral: '/frame-assets/bg/ivory_floral.jpg',
  cream_pastel_hex: '/frame-assets/bg/cream_pastel_hex.jpg',
  starry_night: '/frame-assets/bg/starry_night.jpg',
  floral_calendar: '/frame-assets/bg/floral_calendar.jpg',
  charcoal_gold: '/frame-assets/bg/charcoal_gold.jpg',
  blossom_pink: '/frame-assets/bg/blossom_pink.jpg',
  family_white: '/frame-assets/bg/family_white.jpg',
  baby_blue: '/frame-assets/bg/baby_blue.jpg',
  baby_pink: '/frame-assets/bg/baby_pink.jpg',
  sweet_heart: '/frame-assets/bg/sweet_heart.jpg',
  sig_starry_blend: '/frame-assets/bg/starry_night.jpg',
  sig_cream_date_9: '/frame-assets/bg/floral_calendar.jpg',
  sig_sakura_blend: '/frame-assets/bg/blossom_pink.jpg',
  sig_baby_girl_icons: '/frame-assets/bg/baby_pink.jpg'
};

/** Local high-res sample photos used ONLY for finished showcase thumbnails & optional "Preview Sample" toggle */
export const SAMPLE_PHOTO_POOL = {
  couple1: '/frame-assets/samples/couple-1.jpg',
  couple2: '/frame-assets/samples/couple-2.jpg',
  couple3: '/frame-assets/samples/couple-3.jpg',
  couple4: '/frame-assets/samples/couple-4.jpg',
  birthday1: '/frame-assets/samples/birthday-1.jpg',
  birthday2: '/frame-assets/samples/birthday-2.jpg',
  family1: '/frame-assets/samples/family-1.jpg',
  family2: '/frame-assets/samples/family-2.jpg',
  baby1: '/frame-assets/samples/baby-parents.jpg',
  babyFun: '/frame-assets/samples/baby-1.jpg'
};

export interface FrameSizePrice {
  id: string;
  label: string;
  badge?: string;
  widthIn: number;
  heightIn: number;
  sellingPrice: number;
  mrp: number;
}

export const PORTRAIT_FRAME_SIZES: FrameSizePrice[] = [
  { id: '8x10', label: '8 × 10 Inch', badge: 'Budget Friendly', widthIn: 8, heightIn: 10, sellingPrice: 299, mrp: 599 },
  { id: '10x14', label: '10 × 14 Inch', badge: 'Most Popular', widthIn: 10, heightIn: 14, sellingPrice: 399, mrp: 799 },
  { id: '12x18', label: '12 × 18 Inch', badge: 'Premium Choice', widthIn: 12, heightIn: 18, sellingPrice: 599, mrp: 1199 }
];

export const LANDSCAPE_FRAME_SIZES: FrameSizePrice[] = [
  { id: '10x8', label: '10 × 8 Inch', badge: 'Budget Friendly', widthIn: 10, heightIn: 8, sellingPrice: 299, mrp: 599 },
  { id: '14x10', label: '14 × 10 Inch', badge: 'Most Popular', widthIn: 14, heightIn: 10, sellingPrice: 399, mrp: 799 },
  { id: '18x12', label: '18 × 12 Inch', badge: 'Premium Choice', widthIn: 18, heightIn: 12, sellingPrice: 599, mrp: 1199 }
];

export interface FramePhotoSlot {
  id: string;
  label: string;
  /** Normalized coordinates (0..1) relative to canvas width/height */
  x: number;
  y: number;
  w: number;
  h: number;
  shape: FrameSlotShape;
  rotation?: number; // degrees
  grayscale?: boolean;
  borderWidth?: number; // normalized fraction of canvas min-side
  borderColor?: string;
  cornerRadius?: number; // normalized fraction of slot min-side
  shadow?: boolean;
  tape?: boolean; // adds translucent craft tape accent on polaroids
  zIndex?: number;
}

export interface FrameTextConfig {
  showEventDropdown?: boolean;
  defaultEvent?: string;
  eventOptions?: string[];
  showName?: boolean;
  nameLabel?: string;
  namePlaceholder?: string;
  defaultName?: string;
  showDate?: boolean;
  dateLabel?: string;
  defaultDate?: string;
  showQuote?: boolean;
  quoteLabel?: string;
  defaultQuote?: string;
  quoteSuggestions?: string[];
  isBabyTemplate?: boolean;
  hasCalendar?: boolean;
  calendarArea?: { x: number; y: number; w: number; h: number; theme: 'dark' | 'light' | 'pink' };
}

export interface FrameLayoutDefinition {
  id: string;
  sku: string;
  name: string;
  shortName: string;
  subtitle: string;
  orientation: 'portrait' | 'landscape';
  theme: FrameThemeId;
  categories: FrameCategoryTag[];
  photoCount: number;
  slots: FramePhotoSlot[];
  textConfig: FrameTextConfig;
  defaultFrameColor: FrameColorId;
  accentColor: string;
  featured?: boolean;
  popular?: boolean;
}

export interface SlotPhotoTransform {
  panX: number; // normalized -1..1
  panY: number; // normalized -1..1
  zoom: number; // 1..3
  rotation: number; // 0, 90, 180, 270
}

export interface BabyDetails {
  babyName: string;
  parentsName: string;
  birthDate: string; // YYYY-MM-DD
  birthTime: string;
  weightKg: string;
  hospitalName: string;
  bloodGroup: string;
  doctorName: string;
}

export interface FrameDesignTextValues {
  event: string;
  name: string;
  date: string; // YYYY-MM-DD
  quote: string;
  baby: BabyDetails;
}

const DEFAULT_EVENTS = [
  'Happy Birthday',
  'Happy Anniversary',
  'Happy Engagement',
  'Wedding Memories',
  'Forever Love',
  'Best Wishes',
  'Special Day'
];

export const DEFAULT_QUOTE_SUGGESTIONS: string[] = [
  'Every moment with you is my favourite memory.',
  'Together is our favourite place to be.',
  'Collect moments, not things. Forever & always.',
  'You are my sunshine, my joy, and my forever.',
  'Life is more beautiful because you are in it.',
  'Two hearts, one soul, endless love.',
  'Family — where life begins and love never ends.'
];

export const BABY_QUOTE_SUGGESTIONS: string[] = [
  'Ten little fingers, ten little toes, the sweetest blessing.',
  'A little miracle sent from above to fill our home with love.',
  'Welcome to the world, our precious little star.',
  'Dream big little one, you are so deeply loved.'
];

export const FRAME_LAYOUTS: FrameLayoutDefinition[] = [
  // 1. Royal Golden Sparkle Birthday (4 photos)
  {
    id: 'pf-01-sparkle-bday',
    sku: 'CRQ-PF-01',
    name: 'Golden Sparkle Birthday Frame',
    shortName: 'Sparkle Birthday (4)',
    subtitle: 'Black velvet & champagne-gold roses with foil header, polaroid hero & 3 gold-trimmed memories.',
    orientation: 'portrait',
    theme: 'sparkle_dark',
    categories: ['collage', 'birthday'],
    photoCount: 4,
    defaultFrameColor: 'gold',
    accentColor: '#f5c451',
    featured: true,
    popular: true,
    slots: [
      { id: 'slot-1', label: 'Hero Polaroid', x: 0.065, y: 0.275, w: 0.495, h: 0.47, shape: 'polaroid', rotation: -3, borderColor: '#fffdf7', shadow: true, tape: true, zIndex: 3 },
      { id: 'slot-2', label: 'Memory 1', x: 0.625, y: 0.135, w: 0.305, h: 0.205, shape: 'rounded', rotation: 2, borderColor: '#e7c671', borderWidth: 0.008, cornerRadius: 0.05, shadow: true, zIndex: 2 },
      { id: 'slot-3', label: 'Memory 2', x: 0.615, y: 0.365, w: 0.305, h: 0.205, shape: 'rounded', rotation: -1.8, borderColor: '#e7c671', borderWidth: 0.008, cornerRadius: 0.05, shadow: true, zIndex: 2 },
      { id: 'slot-4', label: 'Memory 3', x: 0.625, y: 0.595, w: 0.305, h: 0.205, shape: 'rounded', rotation: 1.5, borderColor: '#e7c671', borderWidth: 0.008, cornerRadius: 0.05, shadow: true, zIndex: 2 }
    ],
    textConfig: {
      showEventDropdown: true,
      defaultEvent: 'Happy Birthday',
      eventOptions: DEFAULT_EVENTS,
      showName: true,
      nameLabel: 'Name / Title',
      namePlaceholder: 'e.g. Ananya',
      defaultName: 'Ananya',
      showDate: true,
      dateLabel: 'Event Date',
      defaultDate: '2026-08-15',
      showQuote: true,
      quoteLabel: 'Custom Quote / Wish',
      defaultQuote: 'Wishing you a year filled with laughter, light & endless memories.',
      quoteSuggestions: DEFAULT_QUOTE_SUGGESTIONS
    }
  },

  // 2. Floral Central Portrait Collage (7 photos - balanced non-overlapping grid)
  {
    id: 'pf-02-central-collage',
    sku: 'CRQ-PF-02',
    name: 'Ivory Rose Central Collage',
    shortName: 'Rose Collage (8)',
    subtitle: 'Hand-painted blush roses on cotton paper framing 1 center hero portrait & 7 balanced snapshots.',
    orientation: 'portrait',
    theme: 'ivory_floral',
    categories: ['collage', 'birthday', 'anniversary'],
    photoCount: 8,
    defaultFrameColor: 'walnut',
    accentColor: '#b45309',
    popular: true,
    slots: [
      { id: 'slot-1', label: 'Top Left', x: 0.075, y: 0.145, w: 0.265, h: 0.18, shape: 'rounded', borderColor: '#ffffff', borderWidth: 0.009, cornerRadius: 0.04, shadow: true },
      { id: 'slot-2', label: 'Top Center', x: 0.3675, y: 0.145, w: 0.265, h: 0.18, shape: 'rounded', borderColor: '#ffffff', borderWidth: 0.009, cornerRadius: 0.04, shadow: true },
      { id: 'slot-3', label: 'Top Right', x: 0.66, y: 0.145, w: 0.265, h: 0.18, shape: 'rounded', borderColor: '#ffffff', borderWidth: 0.009, cornerRadius: 0.04, shadow: true },
      { id: 'slot-4', label: 'Center Hero', x: 0.31, y: 0.345, w: 0.38, h: 0.43, shape: 'rounded', borderColor: '#e0c097', borderWidth: 0.012, cornerRadius: 0.04, shadow: true, zIndex: 3 },
      { id: 'slot-5', label: 'Left Side', x: 0.075, y: 0.355, w: 0.21, h: 0.205, shape: 'rounded', borderColor: '#ffffff', borderWidth: 0.009, cornerRadius: 0.04, shadow: true },
      { id: 'slot-6', label: 'Right Side', x: 0.715, y: 0.355, w: 0.21, h: 0.205, shape: 'rounded', borderColor: '#ffffff', borderWidth: 0.009, cornerRadius: 0.04, shadow: true },
      { id: 'slot-7', label: 'Bottom Left', x: 0.075, y: 0.58, w: 0.21, h: 0.195, shape: 'rounded', borderColor: '#ffffff', borderWidth: 0.009, cornerRadius: 0.04, shadow: true },
      { id: 'slot-8', label: 'Bottom Right', x: 0.715, y: 0.58, w: 0.21, h: 0.195, shape: 'rounded', borderColor: '#ffffff', borderWidth: 0.009, cornerRadius: 0.04, shadow: true }
    ],
    textConfig: {
      showEventDropdown: true,
      defaultEvent: 'Happy Birthday',
      eventOptions: DEFAULT_EVENTS,
      showName: true,
      nameLabel: 'Name',
      namePlaceholder: 'e.g. Rohan',
      defaultName: 'Priya',
      showDate: true,
      dateLabel: 'Date',
      defaultDate: '2026-09-10',
      showQuote: true,
      quoteLabel: 'Custom Quote / Message',
      defaultQuote: 'May every moment ahead shine brighter than yesterday.',
      quoteSuggestions: DEFAULT_QUOTE_SUGGESTIONS
    }
  },

  // 3. Honeycomb Hexagon Anniversary Collage (9 photos)
  {
    id: 'pf-03-hexagon-honeycomb',
    sku: 'CRQ-PF-03',
    name: 'Peony Honeycomb Hexagon Collage',
    shortName: 'Hexagon Collage (9)',
    subtitle: 'Watercolor peach peonies on cream linen with a gold-rimmed 9-hexagon honeycomb cluster.',
    orientation: 'portrait',
    theme: 'cream_pastel_hex',
    categories: ['collage', 'anniversary'],
    photoCount: 9,
    defaultFrameColor: 'gold',
    accentColor: '#92400e',
    featured: true,
    slots: [
      { id: 'slot-1', label: 'Hex 1', x: 0.145, y: 0.175, w: 0.225, h: 0.195, shape: 'hexagon', borderColor: '#fdfbf7', borderWidth: 0.009, shadow: true },
      { id: 'slot-2', label: 'Hex 2', x: 0.388, y: 0.155, w: 0.225, h: 0.195, shape: 'hexagon', borderColor: '#fdfbf7', borderWidth: 0.009, shadow: true },
      { id: 'slot-3', label: 'Hex 3', x: 0.63, y: 0.175, w: 0.225, h: 0.195, shape: 'hexagon', borderColor: '#fdfbf7', borderWidth: 0.009, shadow: true },
      { id: 'slot-4', label: 'Hex 4', x: 0.06, y: 0.36, w: 0.215, h: 0.185, shape: 'hexagon', borderColor: '#fdfbf7', borderWidth: 0.009, shadow: true },
      { id: 'slot-5', label: 'Center Hero', x: 0.30, y: 0.345, w: 0.40, h: 0.305, shape: 'hexagon', borderColor: '#d4a34c', borderWidth: 0.012, shadow: true, zIndex: 3 },
      { id: 'slot-6', label: 'Hex 6', x: 0.725, y: 0.36, w: 0.215, h: 0.185, shape: 'hexagon', borderColor: '#fdfbf7', borderWidth: 0.009, shadow: true },
      { id: 'slot-7', label: 'Hex 7', x: 0.145, y: 0.56, w: 0.225, h: 0.195, shape: 'hexagon', borderColor: '#fdfbf7', borderWidth: 0.009, shadow: true },
      { id: 'slot-8', label: 'Hex 8', x: 0.388, y: 0.635, w: 0.225, h: 0.18, shape: 'hexagon', borderColor: '#fdfbf7', borderWidth: 0.009, shadow: true },
      { id: 'slot-9', label: 'Hex 9', x: 0.63, y: 0.56, w: 0.225, h: 0.195, shape: 'hexagon', borderColor: '#fdfbf7', borderWidth: 0.009, shadow: true }
    ],
    textConfig: {
      showEventDropdown: true,
      defaultEvent: 'Happy Anniversary',
      eventOptions: DEFAULT_EVENTS,
      showName: true,
      nameLabel: 'Couple / Name',
      namePlaceholder: 'e.g. Aarav & Meera',
      defaultName: 'Aarav & Meera',
      showDate: true,
      dateLabel: 'Special Date',
      defaultDate: '2026-02-14',
      showQuote: true,
      quoteLabel: 'Custom Quote',
      defaultQuote: 'Two hearts, one journey, countless precious memories.',
      quoteSuggestions: DEFAULT_QUOTE_SUGGESTIONS
    }
  },

  // 4. Classic 2x2 Minimal Grid (4 photos)
  {
    id: 'pf-04-grid-2x2',
    sku: 'CRQ-PF-04',
    name: 'Classic 2×2 Minimal Grid',
    shortName: '2×2 Grid (4)',
    subtitle: 'Museum-grade warm cotton mat featuring a crisp 2×2 grid with delicate hairline borders.',
    orientation: 'portrait',
    theme: 'minimal_white',
    categories: ['collage', 'birthday'],
    photoCount: 4,
    defaultFrameColor: 'black',
    accentColor: '#1f2937',
    slots: [
      { id: 'slot-1', label: 'Top Left', x: 0.085, y: 0.075, w: 0.402, h: 0.36, shape: 'rounded', cornerRadius: 0.018, borderColor: '#ffffff', borderWidth: 0.006, shadow: true },
      { id: 'slot-2', label: 'Top Right', x: 0.513, y: 0.075, w: 0.402, h: 0.36, shape: 'rounded', cornerRadius: 0.018, borderColor: '#ffffff', borderWidth: 0.006, shadow: true },
      { id: 'slot-3', label: 'Bottom Left', x: 0.085, y: 0.455, w: 0.402, h: 0.36, shape: 'rounded', cornerRadius: 0.018, borderColor: '#ffffff', borderWidth: 0.006, shadow: true },
      { id: 'slot-4', label: 'Bottom Right', x: 0.513, y: 0.455, w: 0.402, h: 0.36, shape: 'rounded', cornerRadius: 0.018, borderColor: '#ffffff', borderWidth: 0.006, shadow: true }
    ],
    textConfig: {
      showEventDropdown: true,
      defaultEvent: 'Happy Birthday',
      eventOptions: DEFAULT_EVENTS,
      showName: true,
      nameLabel: 'Name',
      namePlaceholder: 'e.g. Neha',
      defaultName: 'Neha',
      showQuote: true,
      quoteLabel: 'Custom Quote / Caption',
      defaultQuote: 'Life is better with memories worth framing.',
      quoteSuggestions: DEFAULT_QUOTE_SUGGESTIONS
    }
  },

  // 5. Gallery Border Single Portrait (1 photo)
  {
    id: 'pf-05-gallery-single',
    sku: 'CRQ-PF-05',
    name: 'Gallery Border Single Portrait',
    shortName: 'Gallery Single (1)',
    subtitle: 'Timeless museum portrait inside a warm bevel mat board with royal calligraphy below.',
    orientation: 'portrait',
    theme: 'gallery_border',
    categories: ['single', 'birthday'],
    photoCount: 1,
    defaultFrameColor: 'black',
    accentColor: '#9f1239',
    slots: [
      { id: 'slot-1', label: 'Main Portrait', x: 0.09, y: 0.075, w: 0.82, h: 0.725, shape: 'rect', borderColor: '#ffffff', borderWidth: 0.007, shadow: true }
    ],
    textConfig: {
      showEventDropdown: true,
      defaultEvent: 'Happy Birthday',
      eventOptions: DEFAULT_EVENTS,
      showName: true,
      nameLabel: 'Name',
      namePlaceholder: 'e.g. Kavya',
      defaultName: 'Kavya',
      showQuote: true,
      quoteLabel: 'Bottom Quote / Wish',
      defaultQuote: 'Shine bright today and always.',
      quoteSuggestions: DEFAULT_QUOTE_SUGGESTIONS
    }
  },

  // 6. Warm Bokeh Couple Portrait (1 photo)
  {
    id: 'pf-06-bokeh-couple',
    sku: 'CRQ-PF-06',
    name: 'Golden Hour Couple Portrait',
    shortName: 'Couple Bokeh (1)',
    subtitle: 'Full-bleed cinematic portrait with warm golden vignette fade, glowing serif names & date.',
    orientation: 'portrait',
    theme: 'warm_bokeh',
    categories: ['single', 'anniversary'],
    photoCount: 1,
    defaultFrameColor: 'gold',
    accentColor: '#fbbf24',
    popular: true,
    slots: [
      { id: 'slot-1', label: 'Couple / Portrait', x: 0.0, y: 0.0, w: 1.0, h: 1.0, shape: 'rect' }
    ],
    textConfig: {
      showEventDropdown: true,
      defaultEvent: 'Forever Love',
      eventOptions: ['Forever Love', 'Together Forever', 'Happy Anniversary', 'Wedding Memories', 'Happy Engagement'],
      showName: true,
      nameLabel: 'Couple Names',
      namePlaceholder: 'e.g. Rahul & Anjali',
      defaultName: 'Rahul & Anjali',
      showDate: true,
      dateLabel: 'Wedding / Special Date',
      defaultDate: '2026-11-28',
      showQuote: true,
      quoteLabel: 'Custom Quote',
      defaultQuote: 'TOGETHER FOREVER',
      quoteSuggestions: DEFAULT_QUOTE_SUGGESTIONS
    }
  },

  // 7. Monochrome 8-Tile Ring + Vibrant Color Hero (9 photos - ZERO hidden slots!)
  {
    id: 'pf-07-bw-grid-hero',
    sku: 'CRQ-PF-07',
    name: 'Monochrome Ring + Color Hero',
    shortName: 'B&W Hero Grid (9)',
    subtitle: '8 artistic black-and-white border memories surrounding 1 bold full-color centerpiece portrait.',
    orientation: 'portrait',
    theme: 'monochrome_grid',
    categories: ['collage', 'anniversary', 'birthday'],
    photoCount: 9,
    defaultFrameColor: 'black',
    accentColor: '#f59e0b',
    featured: true,
    slots: [
      // Outer 8 B&W ring tiles — every single one clearly visible!
      { id: 'slot-2', label: 'B&W Top Left', x: 0.03, y: 0.028, w: 0.30, h: 0.27, shape: 'rect', grayscale: true, borderColor: '#18181b', borderWidth: 0.004 },
      { id: 'slot-3', label: 'B&W Top Mid', x: 0.35, y: 0.028, w: 0.30, h: 0.27, shape: 'rect', grayscale: true, borderColor: '#18181b', borderWidth: 0.004 },
      { id: 'slot-4', label: 'B&W Top Right', x: 0.67, y: 0.028, w: 0.30, h: 0.27, shape: 'rect', grayscale: true, borderColor: '#18181b', borderWidth: 0.004 },
      { id: 'slot-5', label: 'B&W Mid Left', x: 0.03, y: 0.312, w: 0.30, h: 0.26, shape: 'rect', grayscale: true, borderColor: '#18181b', borderWidth: 0.004 },
      { id: 'slot-6', label: 'B&W Mid Right', x: 0.67, y: 0.312, w: 0.30, h: 0.26, shape: 'rect', grayscale: true, borderColor: '#18181b', borderWidth: 0.004 },
      { id: 'slot-7', label: 'B&W Bot Left', x: 0.03, y: 0.586, w: 0.30, h: 0.265, shape: 'rect', grayscale: true, borderColor: '#18181b', borderWidth: 0.004 },
      { id: 'slot-8', label: 'B&W Bot Mid', x: 0.35, y: 0.586, w: 0.30, h: 0.265, shape: 'rect', grayscale: true, borderColor: '#18181b', borderWidth: 0.004 },
      { id: 'slot-9', label: 'B&W Bot Right', x: 0.67, y: 0.586, w: 0.30, h: 0.265, shape: 'rect', grayscale: true, borderColor: '#18181b', borderWidth: 0.004 },
      // Foreground Color Hero Card
      { id: 'slot-1', label: 'Color Hero (Center)', x: 0.22, y: 0.215, w: 0.56, h: 0.455, shape: 'rounded', borderColor: '#ffffff', borderWidth: 0.014, cornerRadius: 0.03, shadow: true, zIndex: 5 }
    ],
    textConfig: {
      showEventDropdown: true,
      defaultEvent: 'Happy Anniversary',
      eventOptions: DEFAULT_EVENTS,
      showName: true,
      nameLabel: 'Name(s)',
      namePlaceholder: 'e.g. Siddharth & Diya',
      defaultName: 'Siddharth & Diya',
      showQuote: true,
      quoteLabel: 'Custom Quote',
      defaultQuote: 'In a world full of monochrome, you are my colour.',
      quoteSuggestions: DEFAULT_QUOTE_SUGGESTIONS
    }
  },

  // 8. Starry Night Calendar + Hexagon Collage (7 photos)
  {
    id: 'pf-08-starry-calendar-hex',
    sku: 'CRQ-PF-08',
    name: 'Starry Night Calendar & Hexagons',
    shortName: 'Starry Calendar (7)',
    subtitle: 'Midnight galaxy bokeh sky with portrait, 6 gold-trimmed hexagons & live heart calendar.',
    orientation: 'portrait',
    theme: 'starry_night',
    categories: ['calendar', 'anniversary', 'collage'],
    photoCount: 7,
    defaultFrameColor: 'white',
    accentColor: '#fcd34d',
    popular: true,
    slots: [
      { id: 'slot-1', label: 'Main Portrait', x: 0.065, y: 0.065, w: 0.495, h: 0.565, shape: 'rounded', cornerRadius: 0.045, borderColor: '#f3d280', borderWidth: 0.009, shadow: true },
      { id: 'slot-2', label: 'Hex 1', x: 0.595, y: 0.075, w: 0.175, h: 0.15, shape: 'hexagon', borderColor: '#fef9c3', borderWidth: 0.006, shadow: true },
      { id: 'slot-3', label: 'Hex 2', x: 0.77, y: 0.16, w: 0.175, h: 0.15, shape: 'hexagon', borderColor: '#fef9c3', borderWidth: 0.006, shadow: true },
      { id: 'slot-4', label: 'Hex 3', x: 0.595, y: 0.255, w: 0.175, h: 0.15, shape: 'hexagon', borderColor: '#fef9c3', borderWidth: 0.006, shadow: true },
      { id: 'slot-5', label: 'Hex 4', x: 0.77, y: 0.34, w: 0.175, h: 0.15, shape: 'hexagon', borderColor: '#fef9c3', borderWidth: 0.006, shadow: true },
      { id: 'slot-6', label: 'Hex 5', x: 0.595, y: 0.435, w: 0.175, h: 0.15, shape: 'hexagon', borderColor: '#fef9c3', borderWidth: 0.006, shadow: true },
      { id: 'slot-7', label: 'Hex 6', x: 0.77, y: 0.52, w: 0.175, h: 0.15, shape: 'hexagon', borderColor: '#fef9c3', borderWidth: 0.006, shadow: true }
    ],
    textConfig: {
      showEventDropdown: true,
      defaultEvent: 'Happy Anniversary',
      eventOptions: DEFAULT_EVENTS,
      showName: true,
      nameLabel: 'Couple / Name',
      namePlaceholder: 'e.g. Kunal & Riya',
      defaultName: 'Kunal & Riya',
      showDate: true,
      dateLabel: 'Highlight Date (Auto Calendar)',
      defaultDate: '2026-05-21',
      hasCalendar: true,
      calendarArea: { x: 0.065, y: 0.675, w: 0.415, h: 0.25, theme: 'dark' },
      showQuote: true,
      quoteLabel: 'Custom Quote',
      defaultQuote: 'Written in the stars, meant to be forever.',
      quoteSuggestions: DEFAULT_QUOTE_SUGGESTIONS
    }
  },

  // 9. Burgundy Floral Date-Card Collage (8 photos around center date card)
  {
    id: 'pf-09-floral-calendar-collage',
    sku: 'CRQ-PF-09',
    name: 'Burgundy Rose Date-Card Collage',
    shortName: 'Floral Calendar (8)',
    subtitle: 'Watercolor burgundy roses on cream paper with 8 photos framing a centerpiece date card.',
    orientation: 'portrait',
    theme: 'floral_calendar',
    categories: ['calendar', 'anniversary', 'collage'],
    photoCount: 8,
    defaultFrameColor: 'walnut',
    accentColor: '#9f1239',
    slots: [
      { id: 'slot-1', label: 'Top Left', x: 0.075, y: 0.17, w: 0.265, h: 0.205, shape: 'rounded', cornerRadius: 0.035, borderColor: '#ffffff', borderWidth: 0.009, shadow: true },
      { id: 'slot-2', label: 'Top Center', x: 0.3675, y: 0.17, w: 0.265, h: 0.205, shape: 'rounded', cornerRadius: 0.035, borderColor: '#ffffff', borderWidth: 0.009, shadow: true },
      { id: 'slot-3', label: 'Top Right', x: 0.66, y: 0.17, w: 0.265, h: 0.205, shape: 'rounded', cornerRadius: 0.035, borderColor: '#ffffff', borderWidth: 0.009, shadow: true },
      { id: 'slot-4', label: 'Mid Left', x: 0.075, y: 0.398, w: 0.265, h: 0.205, shape: 'rounded', cornerRadius: 0.035, borderColor: '#ffffff', borderWidth: 0.009, shadow: true },
      { id: 'slot-5', label: 'Mid Right', x: 0.66, y: 0.398, w: 0.265, h: 0.205, shape: 'rounded', cornerRadius: 0.035, borderColor: '#ffffff', borderWidth: 0.009, shadow: true },
      { id: 'slot-6', label: 'Bot Left', x: 0.075, y: 0.626, w: 0.265, h: 0.205, shape: 'rounded', cornerRadius: 0.035, borderColor: '#ffffff', borderWidth: 0.009, shadow: true },
      { id: 'slot-7', label: 'Bot Center', x: 0.3675, y: 0.626, w: 0.265, h: 0.205, shape: 'rounded', cornerRadius: 0.035, borderColor: '#ffffff', borderWidth: 0.009, shadow: true },
      { id: 'slot-8', label: 'Bot Right', x: 0.66, y: 0.626, w: 0.265, h: 0.205, shape: 'rounded', cornerRadius: 0.035, borderColor: '#ffffff', borderWidth: 0.009, shadow: true }
    ],
    textConfig: {
      showEventDropdown: true,
      defaultEvent: 'Happy Anniversary',
      eventOptions: DEFAULT_EVENTS,
      showName: true,
      nameLabel: 'Couple / Name',
      namePlaceholder: 'e.g. Vivek & Pooja',
      defaultName: 'Vivek & Pooja',
      showDate: true,
      dateLabel: 'Highlight Date (Center Card)',
      defaultDate: '2026-05-21',
      hasCalendar: true,
      calendarArea: { x: 0.3675, y: 0.398, w: 0.265, h: 0.205, theme: 'light' },
      showQuote: true,
      quoteLabel: 'Footer Quote',
      defaultQuote: 'FOREVER & ALWAYS',
      quoteSuggestions: DEFAULT_QUOTE_SUGGESTIONS
    }
  },

  // 10. Polaroid Cascade Anniversary Calendar (5 photos)
  {
    id: 'pf-10-polaroid-anniversary',
    sku: 'CRQ-PF-10',
    name: 'Charcoal Gold Polaroid Calendar',
    shortName: 'Polaroid Gold (5)',
    subtitle: 'Matte slate & gold botanical line art with 4 taped polaroids, feature portrait & auto calendar.',
    orientation: 'portrait',
    theme: 'charcoal_gold',
    categories: ['calendar', 'anniversary', 'collage'],
    photoCount: 5,
    defaultFrameColor: 'gold',
    accentColor: '#eab308',
    featured: true,
    popular: true,
    slots: [
      { id: 'slot-1', label: 'Main Feature', x: 0.38, y: 0.075, w: 0.545, h: 0.535, shape: 'rounded', cornerRadius: 0.03, borderColor: '#dfc071', borderWidth: 0.01, shadow: true, zIndex: 2 },
      { id: 'slot-2', label: 'Polaroid 1', x: 0.06, y: 0.08, w: 0.275, h: 0.175, shape: 'polaroid', rotation: -5, borderColor: '#fffdf7', shadow: true, tape: true, zIndex: 3 },
      { id: 'slot-3', label: 'Polaroid 2', x: 0.08, y: 0.245, w: 0.275, h: 0.175, shape: 'polaroid', rotation: 4, borderColor: '#fffdf7', shadow: true, zIndex: 4 },
      { id: 'slot-4', label: 'Polaroid 3', x: 0.06, y: 0.41, w: 0.275, h: 0.175, shape: 'polaroid', rotation: -3.5, borderColor: '#fffdf7', shadow: true, zIndex: 3 },
      { id: 'slot-5', label: 'Polaroid 4', x: 0.08, y: 0.575, w: 0.275, h: 0.155, shape: 'polaroid', rotation: 3.5, borderColor: '#fffdf7', shadow: true, zIndex: 4 }
    ],
    textConfig: {
      showEventDropdown: true,
      defaultEvent: 'Happy Anniversary',
      eventOptions: DEFAULT_EVENTS,
      showName: true,
      nameLabel: 'Couple Names',
      namePlaceholder: 'e.g. Harsh & Nidhi',
      defaultName: 'Harsh & Nidhi',
      showDate: true,
      dateLabel: 'Highlight Date (Auto Calendar)',
      defaultDate: '2026-12-12',
      hasCalendar: true,
      calendarArea: { x: 0.065, y: 0.745, w: 0.375, h: 0.205, theme: 'dark' },
      showQuote: true,
      quoteLabel: 'Dedication Quote',
      defaultQuote: 'Every love story is beautiful, but ours is my favourite.',
      quoteSuggestions: DEFAULT_QUOTE_SUGGESTIONS
    }
  },

  // 11. Sakura Blossom Birthday Calendar (5 photos - ZERO quote collision!)
  {
    id: 'pf-11-blossom-pink-calendar',
    sku: 'CRQ-PF-11',
    name: 'Sakura Blossom Birthday Calendar',
    shortName: 'Sakura Pink (5)',
    subtitle: 'Hand-painted cherry blossoms with main portrait, 4 vertical polaroids & pink auto calendar.',
    orientation: 'portrait',
    theme: 'blossom_pink',
    categories: ['calendar', 'birthday', 'collage'],
    photoCount: 5,
    defaultFrameColor: 'white',
    accentColor: '#be185d',
    slots: [
      { id: 'slot-1', label: 'Main Portrait', x: 0.065, y: 0.065, w: 0.535, h: 0.525, shape: 'rounded', cornerRadius: 0.04, borderColor: '#ffffff', borderWidth: 0.012, shadow: true },
      { id: 'slot-2', label: 'Polaroid 1', x: 0.645, y: 0.065, w: 0.285, h: 0.205, shape: 'polaroid', rotation: 2.5, borderColor: '#ffffff', shadow: true, tape: true },
      { id: 'slot-3', label: 'Polaroid 2', x: 0.645, y: 0.285, w: 0.285, h: 0.205, shape: 'polaroid', rotation: -2, borderColor: '#ffffff', shadow: true },
      { id: 'slot-4', label: 'Polaroid 3', x: 0.645, y: 0.505, w: 0.285, h: 0.205, shape: 'polaroid', rotation: 2, borderColor: '#ffffff', shadow: true },
      { id: 'slot-5', label: 'Polaroid 4', x: 0.645, y: 0.725, w: 0.285, h: 0.205, shape: 'polaroid', rotation: -2, borderColor: '#ffffff', shadow: true }
    ],
    textConfig: {
      showEventDropdown: true,
      defaultEvent: 'Happy Birthday',
      eventOptions: DEFAULT_EVENTS,
      showName: true,
      nameLabel: 'Birthday Name',
      namePlaceholder: 'e.g. Shruti',
      defaultName: 'Shruti',
      showDate: true,
      dateLabel: 'Birthday Date (Auto Calendar)',
      defaultDate: '2026-07-04',
      hasCalendar: true,
      calendarArea: { x: 0.065, y: 0.715, w: 0.44, h: 0.215, theme: 'pink' },
      showQuote: true,
      quoteLabel: 'Birthday Quote',
      defaultQuote: 'Bloom where you are planted & sparkle every day.',
      quoteSuggestions: DEFAULT_QUOTE_SUGGESTIONS
    }
  },

  // 12. Landscape Family Collage (9 photos)
  {
    id: 'pf-12-family-landscape',
    sku: 'CRQ-PF-12',
    name: 'Eucalyptus Family Landscape Collage',
    shortName: 'Family Collage (9)',
    subtitle: 'Horizontal wide gallery frame (10×8 / 14×10 / 18×12) with botanical corners & 9 family portraits.',
    orientation: 'landscape',
    theme: 'family_white',
    categories: ['collage', 'family'],
    photoCount: 9,
    defaultFrameColor: 'walnut',
    accentColor: '#5c3820',
    popular: true,
    slots: [
      { id: 'slot-1', label: 'Center Hero', x: 0.295, y: 0.23, w: 0.41, h: 0.515, shape: 'rounded', cornerRadius: 0.025, borderColor: '#d4a373', borderWidth: 0.008, shadow: true, zIndex: 2 },
      { id: 'slot-2', label: 'Left Top', x: 0.045, y: 0.125, w: 0.225, h: 0.34, shape: 'rounded', cornerRadius: 0.025, borderColor: '#ffffff', borderWidth: 0.006, shadow: true },
      { id: 'slot-3', label: 'Left Bottom', x: 0.045, y: 0.495, w: 0.225, h: 0.34, shape: 'rounded', cornerRadius: 0.025, borderColor: '#ffffff', borderWidth: 0.006, shadow: true },
      { id: 'slot-4', label: 'Right Top', x: 0.73, y: 0.125, w: 0.225, h: 0.34, shape: 'rounded', cornerRadius: 0.025, borderColor: '#ffffff', borderWidth: 0.006, shadow: true },
      { id: 'slot-5', label: 'Right Bottom', x: 0.73, y: 0.495, w: 0.225, h: 0.34, shape: 'rounded', cornerRadius: 0.025, borderColor: '#ffffff', borderWidth: 0.006, shadow: true },
      { id: 'slot-6', label: 'Top Mini Left', x: 0.295, y: 0.055, w: 0.195, h: 0.15, shape: 'rounded', cornerRadius: 0.03, borderColor: '#ffffff', borderWidth: 0.005, shadow: true },
      { id: 'slot-7', label: 'Top Mini Right', x: 0.51, y: 0.055, w: 0.195, h: 0.15, shape: 'rounded', cornerRadius: 0.03, borderColor: '#ffffff', borderWidth: 0.005, shadow: true },
      { id: 'slot-8', label: 'Bottom Mini Left', x: 0.295, y: 0.77, w: 0.195, h: 0.11, shape: 'rounded', cornerRadius: 0.03, borderColor: '#ffffff', borderWidth: 0.005, shadow: true },
      { id: 'slot-9', label: 'Bottom Mini Right', x: 0.51, y: 0.77, w: 0.195, h: 0.11, shape: 'rounded', cornerRadius: 0.03, borderColor: '#ffffff', borderWidth: 0.005, shadow: true }
    ],
    textConfig: {
      showEventDropdown: false,
      defaultEvent: 'Our Family',
      showName: true,
      nameLabel: 'Family Heading',
      namePlaceholder: 'e.g. The Patel Family',
      defaultName: 'The Patel Family',
      showQuote: true,
      quoteLabel: 'Family Quote',
      defaultQuote: 'Family — where life begins and love never ends.',
      quoteSuggestions: DEFAULT_QUOTE_SUGGESTIONS
    }
  },

  // 13. Sky Blue Newborn Baby Milestone Frame (2 photos)
  {
    id: 'pf-13-baby-blue-milestone',
    sku: 'CRQ-PF-13',
    name: 'Sky Cloud Baby Boy Milestone',
    shortName: 'Baby Boy (2)',
    subtitle: 'Watercolor sky clouds, crescent moon & stars with scalloped baby cutout & birth stat cards.',
    orientation: 'portrait',
    theme: 'baby_blue',
    categories: ['baby'],
    photoCount: 2,
    defaultFrameColor: 'white',
    accentColor: '#0369a1',
    featured: true,
    slots: [
      { id: 'slot-1', label: 'Baby Photo', x: 0.22, y: 0.155, w: 0.56, h: 0.345, shape: 'scallop', borderColor: '#ffffff', borderWidth: 0.013, shadow: true },
      { id: 'slot-2', label: 'Parents Photo', x: 0.17, y: 0.675, w: 0.66, h: 0.215, shape: 'rounded', cornerRadius: 0.07, borderColor: '#ffffff', borderWidth: 0.012, shadow: true }
    ],
    textConfig: {
      isBabyTemplate: true,
      showQuote: true,
      quoteLabel: 'Welcome Quote',
      defaultQuote: 'A little miracle sent from above to fill our home with love.',
      quoteSuggestions: BABY_QUOTE_SUGGESTIONS
    }
  },

  // 14. Blossom Pink Baby Girl Milestone Frame (2 photos)
  {
    id: 'pf-14-baby-pink-milestone',
    sku: 'CRQ-PF-14',
    name: 'Blush Peony Baby Girl Milestone',
    shortName: 'Baby Girl (2)',
    subtitle: 'Dreamy blush peonies, butterflies & clouds with dual circular frames for baby & parents.',
    orientation: 'portrait',
    theme: 'baby_pink',
    categories: ['baby'],
    photoCount: 2,
    defaultFrameColor: 'white',
    accentColor: '#be185d',
    slots: [
      { id: 'slot-1', label: 'Baby Photo', x: 0.25, y: 0.145, w: 0.50, h: 0.355, shape: 'circle', borderColor: '#ffffff', borderWidth: 0.013, shadow: true },
      { id: 'slot-2', label: 'Parents Photo', x: 0.31, y: 0.675, w: 0.38, h: 0.22, shape: 'circle', borderColor: '#ffffff', borderWidth: 0.012, shadow: true }
    ],
    textConfig: {
      isBabyTemplate: true,
      showQuote: true,
      quoteLabel: 'Welcome Quote',
      defaultQuote: 'Ten little fingers, ten little toes, our sweetest blessing.',
      quoteSuggestions: BABY_QUOTE_SUGGESTIONS
    }
  },

  // 15. Sweet Heart Border Single Portrait (1 photo)
  {
    id: 'pf-15-sweet-heart-single',
    sku: 'CRQ-PF-15',
    name: 'Blush Hearts Romantic Portrait',
    shortName: 'Blush Hearts (1)',
    subtitle: 'Delicate watercolor hearts & rose petals framing your cherished portrait with love quote.',
    orientation: 'portrait',
    theme: 'sweet_heart',
    categories: ['single', 'anniversary'],
    photoCount: 1,
    defaultFrameColor: 'walnut',
    accentColor: '#be123c',
    slots: [
      { id: 'slot-1', label: 'Main Photo', x: 0.095, y: 0.075, w: 0.81, h: 0.725, shape: 'rounded', cornerRadius: 0.03, borderColor: '#ffffff', borderWidth: 0.012, shadow: true }
    ],
    textConfig: {
      showEventDropdown: false,
      defaultEvent: '',
      showName: true,
      nameLabel: 'Optional Name / Caption',
      namePlaceholder: 'e.g. Forever Yours',
      defaultName: 'Forever Yours',
      showQuote: true,
      quoteLabel: 'Optional Love Quote',
      defaultQuote: 'You have my whole heart, for my whole life.',
      quoteSuggestions: DEFAULT_QUOTE_SUGGESTIONS
    }
  }
];

/** Maps each layout ID to realistic sample photos for finished showcase thumbnails */
export function getSamplePhotoUrlsForLayout(layout: FrameLayoutDefinition): Record<string, string> {
  const P = SAMPLE_PHOTO_POOL;
  const map: Record<string, string> = {};

  if (layout.id === 'pf-13-baby-blue-milestone') {
    map['slot-1'] = P.baby1;
    map['slot-2'] = P.family2;
    return map;
  }
  if (layout.id === 'pf-14-baby-pink-milestone') {
    map['slot-1'] = P.baby1;
    map['slot-2'] = P.couple1;
    return map;
  }
  if (layout.id === 'pf-12-family-landscape') {
    const seq = [P.family1, P.family2, P.couple1, P.couple4, P.birthday1, P.couple2, P.couple3, P.birthday2, P.family2];
    layout.slots.forEach((s, i) => { map[s.id] = seq[i % seq.length]; });
    return map;
  }

  const isBirthday = layout.categories.includes('birthday') && !layout.categories.includes('anniversary');
  const seq = isBirthday
    ? [P.birthday1, P.birthday2, P.couple1, P.couple4, P.couple2, P.couple3, P.family2, P.family1]
    : [P.couple1, P.couple2, P.couple3, P.couple4, P.birthday1, P.birthday2, P.family1, P.family2];

  layout.slots.forEach((s, i) => {
    map[s.id] = s.id === 'slot-1' ? seq[0] : seq[(i + 1) % seq.length];
  });
  return map;
}

export function getFrameSizesForLayout(layout: FrameLayoutDefinition): FrameSizePrice[] {
  return layout.orientation === 'landscape' ? LANDSCAPE_FRAME_SIZES : PORTRAIT_FRAME_SIZES;
}

export function getDefaultTextValues(layout: FrameLayoutDefinition): FrameDesignTextValues {
  const isGirl =
    layout.id === 'pf-14-baby-pink-milestone' ||
    layout.id === 'sig-29-baby-girl-icons';
  return {
    event: layout.textConfig.defaultEvent || 'Happy Birthday',
    name: layout.textConfig.defaultName || '',
    date: layout.textConfig.defaultDate || new Date().toISOString().slice(0, 10),
    quote: layout.textConfig.defaultQuote || '',
    baby: {
      babyName: isGirl ? 'Anvi Patel' : 'Aarav Mehta',
      parentsName: isGirl ? 'Harsh & Diya' : 'Rohan & Priya',
      birthDate: '2026-10-15',
      birthTime: '08:42 AM',
      weightKg: isGirl ? '2.9 kg' : '3.2 kg',
      hospitalName: 'Sunrise Care',
      bloodGroup: isGirl ? 'B+' : 'O+',
      doctorName: 'Dr. Shah'
    }
  };
}

export function createDefaultSlotTransforms(layout: FrameLayoutDefinition): Record<string, SlotPhotoTransform> {
  const map: Record<string, SlotPhotoTransform> = {};
  layout.slots.forEach(s => {
    map[s.id] = { panX: 0, panY: 0, zoom: 1, rotation: 0 };
  });
  return map;
}
