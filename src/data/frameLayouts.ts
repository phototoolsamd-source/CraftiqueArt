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
  | 'sweet_heart';

export type FrameColorId = 'black' | 'white' | 'walnut' | 'gold';

export interface FrameColorOption {
  id: FrameColorId;
  name: string;
  outerColor: string;
  innerAccent: string;
  swatch: string;
}

export const FRAME_COLOR_OPTIONS: FrameColorOption[] = [
  { id: 'black', name: 'Classic Matte Black', outerColor: '#171717', innerAccent: '#2b2b2b', swatch: '#171717' },
  { id: 'white', name: 'Gallery White', outerColor: '#f5f5f4', innerAccent: '#d6d3d1', swatch: '#f5f5f4' },
  { id: 'walnut', name: 'Warm Walnut Wood', outerColor: '#5c3a21', innerAccent: '#825432', swatch: '#6b4226' },
  { id: 'gold', name: 'Antique Gold', outerColor: '#b08935', innerAccent: '#e2c574', swatch: '#c59b38' }
];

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
    shortName: 'Sparkle Birthday (4 Photos)',
    subtitle: 'Dark gold-sparkle backdrop with ribbon header, 3 vertical slots & tilted feature photo.',
    orientation: 'portrait',
    theme: 'sparkle_dark',
    categories: ['collage', 'birthday'],
    photoCount: 4,
    defaultFrameColor: 'black',
    accentColor: '#f5c451',
    featured: true,
    popular: true,
    slots: [
      { id: 'slot-1', label: 'Hero Photo (Left)', x: 0.07, y: 0.28, w: 0.48, h: 0.41, shape: 'polaroid', rotation: -3, borderColor: '#fffaf0', borderWidth: 0.012, shadow: true, zIndex: 2 },
      { id: 'slot-2', label: 'Side Photo 1', x: 0.61, y: 0.14, w: 0.31, h: 0.20, shape: 'rounded', rotation: 1.5, borderColor: '#f5c451', borderWidth: 0.006, cornerRadius: 0.06, shadow: true, zIndex: 1 },
      { id: 'slot-3', label: 'Side Photo 2', x: 0.61, y: 0.37, w: 0.31, h: 0.20, shape: 'rounded', rotation: -1.5, borderColor: '#f5c451', borderWidth: 0.006, cornerRadius: 0.06, shadow: true, zIndex: 1 },
      { id: 'slot-4', label: 'Side Photo 3', x: 0.61, y: 0.60, w: 0.31, h: 0.20, shape: 'rounded', rotation: 1, borderColor: '#f5c451', borderWidth: 0.006, cornerRadius: 0.06, shadow: true, zIndex: 1 }
    ],
    textConfig: {
      showEventDropdown: true,
      defaultEvent: 'Happy Birthday',
      eventOptions: DEFAULT_EVENTS,
      showName: true,
      nameLabel: 'Name / Title',
      namePlaceholder: 'e.g. Priya',
      defaultName: 'My Love',
      showDate: true,
      dateLabel: 'Event Date',
      defaultDate: '2026-08-15',
      showQuote: true,
      quoteLabel: 'Custom Quote / Wish',
      defaultQuote: 'Wishing you a year filled with laughter, light & endless memories.',
      quoteSuggestions: DEFAULT_QUOTE_SUGGESTIONS
    }
  },

  // 2. Floral Central Portrait Collage (7 photos)
  {
    id: 'pf-02-central-collage',
    sku: 'CRQ-PF-02',
    name: 'Floral Central Portrait Collage',
    shortName: 'Central Collage (7 Photos)',
    subtitle: 'Soft ivory floral canvas with 1 large center portrait surrounded by 6 cherished snapshots.',
    orientation: 'portrait',
    theme: 'ivory_floral',
    categories: ['collage', 'birthday', 'anniversary'],
    photoCount: 7,
    defaultFrameColor: 'black',
    accentColor: '#b45309',
    popular: true,
    slots: [
      { id: 'slot-1', label: 'Top Left', x: 0.07, y: 0.14, w: 0.26, h: 0.19, shape: 'rounded', borderColor: '#ffffff', borderWidth: 0.008, cornerRadius: 0.06, shadow: true, zIndex: 1 },
      { id: 'slot-2', label: 'Top Center', x: 0.37, y: 0.11, w: 0.26, h: 0.18, shape: 'rounded', borderColor: '#ffffff', borderWidth: 0.008, cornerRadius: 0.06, shadow: true, zIndex: 1 },
      { id: 'slot-3', label: 'Top Right', x: 0.67, y: 0.14, w: 0.26, h: 0.19, shape: 'rounded', borderColor: '#ffffff', borderWidth: 0.008, cornerRadius: 0.06, shadow: true, zIndex: 1 },
      { id: 'slot-4', label: 'Center Hero', x: 0.27, y: 0.31, w: 0.46, h: 0.37, shape: 'rounded', borderColor: '#d4a373', borderWidth: 0.012, cornerRadius: 0.06, shadow: true, zIndex: 3 },
      { id: 'slot-5', label: 'Bottom Left', x: 0.07, y: 0.38, w: 0.22, h: 0.25, shape: 'rounded', rotation: -3, borderColor: '#ffffff', borderWidth: 0.008, cornerRadius: 0.05, shadow: true, zIndex: 2 },
      { id: 'slot-6', label: 'Bottom Right', x: 0.71, y: 0.38, w: 0.22, h: 0.25, shape: 'rounded', rotation: 3, borderColor: '#ffffff', borderWidth: 0.008, cornerRadius: 0.05, shadow: true, zIndex: 2 },
      { id: 'slot-7', label: 'Feature Below', x: 0.35, y: 0.65, w: 0.30, h: 0.14, shape: 'rounded', borderColor: '#ffffff', borderWidth: 0.008, cornerRadius: 0.06, shadow: true, zIndex: 2 }
    ],
    textConfig: {
      showEventDropdown: true,
      defaultEvent: 'Happy Birthday',
      eventOptions: DEFAULT_EVENTS,
      showName: true,
      nameLabel: 'Name',
      namePlaceholder: 'e.g. Rohan',
      defaultName: 'Rohan',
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
    name: 'Honeycomb Hexagon Collage',
    shortName: 'Hexagon Collage (9 Photos)',
    subtitle: 'Botanical pastel canvas featuring a geometric honeycomb cluster of 9 hexagon photos.',
    orientation: 'portrait',
    theme: 'cream_pastel_hex',
    categories: ['collage', 'anniversary'],
    photoCount: 9,
    defaultFrameColor: 'gold',
    accentColor: '#92400e',
    featured: true,
    slots: [
      { id: 'slot-1', label: 'Hex 1 (Top Left)', x: 0.12, y: 0.16, w: 0.24, h: 0.21, shape: 'hexagon', borderColor: '#fdfbf7', borderWidth: 0.009, shadow: true },
      { id: 'slot-2', label: 'Hex 2 (Top Center)', x: 0.38, y: 0.16, w: 0.24, h: 0.21, shape: 'hexagon', borderColor: '#fdfbf7', borderWidth: 0.009, shadow: true },
      { id: 'slot-3', label: 'Hex 3 (Top Right)', x: 0.64, y: 0.16, w: 0.24, h: 0.21, shape: 'hexagon', borderColor: '#fdfbf7', borderWidth: 0.009, shadow: true },
      { id: 'slot-4', label: 'Hex 4 (Mid Left)', x: 0.06, y: 0.34, w: 0.22, h: 0.19, shape: 'hexagon', borderColor: '#fdfbf7', borderWidth: 0.009, shadow: true },
      { id: 'slot-5', label: 'Hex 5 (Center Hero)', x: 0.30, y: 0.33, w: 0.40, h: 0.31, shape: 'hexagon', borderColor: '#d97706', borderWidth: 0.011, shadow: true, zIndex: 2 },
      { id: 'slot-6', label: 'Hex 6 (Mid Right)', x: 0.72, y: 0.34, w: 0.22, h: 0.19, shape: 'hexagon', borderColor: '#fdfbf7', borderWidth: 0.009, shadow: true },
      { id: 'slot-7', label: 'Hex 7 (Bottom Left)', x: 0.12, y: 0.56, w: 0.24, h: 0.21, shape: 'hexagon', borderColor: '#fdfbf7', borderWidth: 0.009, shadow: true },
      { id: 'slot-8', label: 'Hex 8 (Bottom Center)', x: 0.38, y: 0.62, w: 0.24, h: 0.18, shape: 'hexagon', borderColor: '#fdfbf7', borderWidth: 0.009, shadow: true },
      { id: 'slot-9', label: 'Hex 9 (Bottom Right)', x: 0.64, y: 0.56, w: 0.24, h: 0.21, shape: 'hexagon', borderColor: '#fdfbf7', borderWidth: 0.009, shadow: true }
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
    shortName: '2×2 Grid (4 Photos)',
    subtitle: 'Clean museum white mat featuring a balanced 2×2 grid with crisp typography below.',
    orientation: 'portrait',
    theme: 'minimal_white',
    categories: ['collage', 'birthday'],
    photoCount: 4,
    defaultFrameColor: 'black',
    accentColor: '#1f2937',
    slots: [
      { id: 'slot-1', label: 'Top Left', x: 0.08, y: 0.07, w: 0.40, h: 0.36, shape: 'rounded', cornerRadius: 0.02, borderColor: '#e5e7eb', borderWidth: 0.004 },
      { id: 'slot-2', label: 'Top Right', x: 0.52, y: 0.07, w: 0.40, h: 0.36, shape: 'rounded', cornerRadius: 0.02, borderColor: '#e5e7eb', borderWidth: 0.004 },
      { id: 'slot-3', label: 'Bottom Left', x: 0.08, y: 0.46, w: 0.40, h: 0.36, shape: 'rounded', cornerRadius: 0.02, borderColor: '#e5e7eb', borderWidth: 0.004 },
      { id: 'slot-4', label: 'Bottom Right', x: 0.52, y: 0.46, w: 0.40, h: 0.36, shape: 'rounded', cornerRadius: 0.02, borderColor: '#e5e7eb', borderWidth: 0.004 }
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
    shortName: 'Gallery Single (1 Photo)',
    subtitle: 'Timeless portrait photo framed in a crisp white gallery mat with bottom wish strip.',
    orientation: 'portrait',
    theme: 'gallery_border',
    categories: ['single', 'birthday'],
    photoCount: 1,
    defaultFrameColor: 'black',
    accentColor: '#b91c1c',
    slots: [
      { id: 'slot-1', label: 'Main Portrait Photo', x: 0.08, y: 0.07, w: 0.84, h: 0.74, shape: 'rect', borderColor: '#e5e7eb', borderWidth: 0.005, shadow: true }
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
    name: 'Warm Bokeh Couple Portrait',
    shortName: 'Couple Bokeh (1 Photo)',
    subtitle: 'Full-bleed portrait with a warm golden glow fade and elegant couple names + date.',
    orientation: 'portrait',
    theme: 'warm_bokeh',
    categories: ['single', 'anniversary'],
    photoCount: 1,
    defaultFrameColor: 'black',
    accentColor: '#fbbf24',
    popular: true,
    slots: [
      { id: 'slot-1', label: 'Couple / Portrait Photo', x: 0.0, y: 0.0, w: 1.0, h: 1.0, shape: 'rect' }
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

  // 7. Monochrome 3x3 Grid + Color Hero Overlay (10 photos)
  {
    id: 'pf-07-bw-grid-hero',
    sku: 'CRQ-PF-07',
    name: 'B&W Grid + Color Hero Portrait',
    shortName: 'B&W Grid Hero (10 Photos)',
    subtitle: '9 artistic black-and-white memories behind 1 vibrant full-color hero portrait.',
    orientation: 'portrait',
    theme: 'monochrome_grid',
    categories: ['collage', 'anniversary', 'birthday'],
    photoCount: 10,
    defaultFrameColor: 'black',
    accentColor: '#f59e0b',
    featured: true,
    slots: [
      { id: 'slot-1', label: 'Hero Color Photo (Front)', x: 0.23, y: 0.22, w: 0.54, h: 0.52, shape: 'rounded', borderColor: '#ffffff', borderWidth: 0.015, cornerRadius: 0.04, shadow: true, zIndex: 5 },
      { id: 'slot-2', label: 'B&W Bg 1', x: 0.02, y: 0.02, w: 0.31, h: 0.28, shape: 'rect', grayscale: true, borderColor: '#111827', borderWidth: 0.005 },
      { id: 'slot-3', label: 'B&W Bg 2', x: 0.345, y: 0.02, w: 0.31, h: 0.28, shape: 'rect', grayscale: true, borderColor: '#111827', borderWidth: 0.005 },
      { id: 'slot-4', label: 'B&W Bg 3', x: 0.67, y: 0.02, w: 0.31, h: 0.28, shape: 'rect', grayscale: true, borderColor: '#111827', borderWidth: 0.005 },
      { id: 'slot-5', label: 'B&W Bg 4', x: 0.02, y: 0.31, w: 0.31, h: 0.28, shape: 'rect', grayscale: true, borderColor: '#111827', borderWidth: 0.005 },
      { id: 'slot-6', label: 'B&W Bg 5', x: 0.345, y: 0.31, w: 0.31, h: 0.28, shape: 'rect', grayscale: true, borderColor: '#111827', borderWidth: 0.005 },
      { id: 'slot-7', label: 'B&W Bg 6', x: 0.67, y: 0.31, w: 0.31, h: 0.28, shape: 'rect', grayscale: true, borderColor: '#111827', borderWidth: 0.005 },
      { id: 'slot-8', label: 'B&W Bg 7', x: 0.02, y: 0.60, w: 0.31, h: 0.28, shape: 'rect', grayscale: true, borderColor: '#111827', borderWidth: 0.005 },
      { id: 'slot-9', label: 'B&W Bg 8', x: 0.345, y: 0.60, w: 0.31, h: 0.28, shape: 'rect', grayscale: true, borderColor: '#111827', borderWidth: 0.005 },
      { id: 'slot-10', label: 'B&W Bg 9', x: 0.67, y: 0.60, w: 0.31, h: 0.28, shape: 'rect', grayscale: true, borderColor: '#111827', borderWidth: 0.005 }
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
    shortName: 'Starry Calendar (7 Photos)',
    subtitle: 'Midnight starry backdrop with main portrait, 6 hexagons & auto-highlighted monthly calendar.',
    orientation: 'portrait',
    theme: 'starry_night',
    categories: ['calendar', 'anniversary', 'collage'],
    photoCount: 7,
    defaultFrameColor: 'white',
    accentColor: '#fcd34d',
    popular: true,
    slots: [
      { id: 'slot-1', label: 'Main Portrait (Left)', x: 0.06, y: 0.07, w: 0.50, h: 0.56, shape: 'rounded', cornerRadius: 0.06, borderColor: '#fde68a', borderWidth: 0.007, shadow: true },
      { id: 'slot-2', label: 'Hex 1', x: 0.60, y: 0.07, w: 0.17, h: 0.15, shape: 'hexagon', borderColor: '#ffffff', borderWidth: 0.006, shadow: true },
      { id: 'slot-3', label: 'Hex 2', x: 0.77, y: 0.15, w: 0.17, h: 0.15, shape: 'hexagon', borderColor: '#ffffff', borderWidth: 0.006, shadow: true },
      { id: 'slot-4', label: 'Hex 3', x: 0.60, y: 0.25, w: 0.17, h: 0.15, shape: 'hexagon', borderColor: '#ffffff', borderWidth: 0.006, shadow: true },
      { id: 'slot-5', label: 'Hex 4', x: 0.77, y: 0.34, w: 0.17, h: 0.15, shape: 'hexagon', borderColor: '#ffffff', borderWidth: 0.006, shadow: true },
      { id: 'slot-6', label: 'Hex 5', x: 0.60, y: 0.44, w: 0.17, h: 0.15, shape: 'hexagon', borderColor: '#ffffff', borderWidth: 0.006, shadow: true },
      { id: 'slot-7', label: 'Hex 6', x: 0.77, y: 0.53, w: 0.17, h: 0.15, shape: 'hexagon', borderColor: '#ffffff', borderWidth: 0.006, shadow: true }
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
      calendarArea: { x: 0.06, y: 0.67, w: 0.41, h: 0.24, theme: 'dark' },
      showQuote: true,
      quoteLabel: 'Custom Quote',
      defaultQuote: 'Written in the stars, meant to be forever.',
      quoteSuggestions: DEFAULT_QUOTE_SUGGESTIONS
    }
  },

  // 9. Floral Calendar Collage (8 photos around center date card)
  {
    id: 'pf-09-floral-calendar-collage',
    sku: 'CRQ-PF-09',
    name: 'Floral Date-Card Collage',
    shortName: 'Floral Calendar (8 Photos)',
    subtitle: 'Cream botanical frame with 8 rectangular photos framing a bold centerpiece date & mini calendar.',
    orientation: 'portrait',
    theme: 'floral_calendar',
    categories: ['calendar', 'anniversary', 'collage'],
    photoCount: 8,
    defaultFrameColor: 'black',
    accentColor: '#9f1239',
    slots: [
      { id: 'slot-1', label: 'Row 1 Left', x: 0.07, y: 0.17, w: 0.27, h: 0.21, shape: 'rounded', cornerRadius: 0.04, borderColor: '#ffffff', borderWidth: 0.008, shadow: true },
      { id: 'slot-2', label: 'Row 1 Center', x: 0.365, y: 0.17, w: 0.27, h: 0.21, shape: 'rounded', cornerRadius: 0.04, borderColor: '#ffffff', borderWidth: 0.008, shadow: true },
      { id: 'slot-3', label: 'Row 1 Right', x: 0.66, y: 0.17, w: 0.27, h: 0.21, shape: 'rounded', cornerRadius: 0.04, borderColor: '#ffffff', borderWidth: 0.008, shadow: true },
      { id: 'slot-4', label: 'Row 2 Left', x: 0.07, y: 0.40, w: 0.27, h: 0.21, shape: 'rounded', cornerRadius: 0.04, borderColor: '#ffffff', borderWidth: 0.008, shadow: true },
      { id: 'slot-5', label: 'Row 2 Right', x: 0.66, y: 0.40, w: 0.27, h: 0.21, shape: 'rounded', cornerRadius: 0.04, borderColor: '#ffffff', borderWidth: 0.008, shadow: true },
      { id: 'slot-6', label: 'Row 3 Left', x: 0.07, y: 0.63, w: 0.27, h: 0.21, shape: 'rounded', cornerRadius: 0.04, borderColor: '#ffffff', borderWidth: 0.008, shadow: true },
      { id: 'slot-7', label: 'Row 3 Center', x: 0.365, y: 0.63, w: 0.27, h: 0.21, shape: 'rounded', cornerRadius: 0.04, borderColor: '#ffffff', borderWidth: 0.008, shadow: true },
      { id: 'slot-8', label: 'Row 3 Right', x: 0.66, y: 0.63, w: 0.27, h: 0.21, shape: 'rounded', cornerRadius: 0.04, borderColor: '#ffffff', borderWidth: 0.008, shadow: true }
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
      calendarArea: { x: 0.37, y: 0.40, w: 0.26, h: 0.21, theme: 'light' },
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
    name: 'Polaroid Cascade Anniversary Calendar',
    shortName: 'Polaroid Anniversary (5 Photos)',
    subtitle: 'Luxury charcoal & gold layout with 4 tilted polaroids, main portrait, quote & auto calendar.',
    orientation: 'portrait',
    theme: 'charcoal_gold',
    categories: ['calendar', 'anniversary', 'collage'],
    photoCount: 5,
    defaultFrameColor: 'walnut',
    accentColor: '#eab308',
    featured: true,
    popular: true,
    slots: [
      { id: 'slot-1', label: 'Main Feature Photo', x: 0.38, y: 0.08, w: 0.55, h: 0.54, shape: 'rounded', cornerRadius: 0.04, borderColor: '#eab308', borderWidth: 0.009, shadow: true, zIndex: 2 },
      { id: 'slot-2', label: 'Polaroid 1', x: 0.06, y: 0.09, w: 0.27, h: 0.16, shape: 'polaroid', rotation: -6, borderColor: '#ffffff', borderWidth: 0.008, shadow: true, zIndex: 3 },
      { id: 'slot-3', label: 'Polaroid 2', x: 0.08, y: 0.25, w: 0.27, h: 0.16, shape: 'polaroid', rotation: 5, borderColor: '#ffffff', borderWidth: 0.008, shadow: true, zIndex: 4 },
      { id: 'slot-4', label: 'Polaroid 3', x: 0.06, y: 0.41, w: 0.27, h: 0.16, shape: 'polaroid', rotation: -4, borderColor: '#ffffff', borderWidth: 0.008, shadow: true, zIndex: 3 },
      { id: 'slot-5', label: 'Polaroid 4', x: 0.08, y: 0.57, w: 0.27, h: 0.16, shape: 'polaroid', rotation: 4, borderColor: '#ffffff', borderWidth: 0.008, shadow: true, zIndex: 4 }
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
      calendarArea: { x: 0.07, y: 0.74, w: 0.37, h: 0.21, theme: 'dark' },
      showQuote: true,
      quoteLabel: 'Dedication Quote',
      defaultQuote: 'Every love story is beautiful, but ours is my absolute favourite.',
      quoteSuggestions: DEFAULT_QUOTE_SUGGESTIONS
    }
  },

  // 11. Blossom Pink Birthday Polaroid Calendar (5 photos)
  {
    id: 'pf-11-blossom-pink-calendar',
    sku: 'CRQ-PF-11',
    name: 'Blossom Pink Birthday Calendar',
    shortName: 'Pink Blossom (5 Photos)',
    subtitle: 'Soft cherry-blossom pastel canvas with 4 vertical polaroids, portrait & auto birthday calendar.',
    orientation: 'portrait',
    theme: 'blossom_pink',
    categories: ['calendar', 'birthday', 'collage'],
    photoCount: 5,
    defaultFrameColor: 'black',
    accentColor: '#be185d',
    slots: [
      { id: 'slot-1', label: 'Main Portrait (Left)', x: 0.07, y: 0.07, w: 0.54, h: 0.56, shape: 'rounded', cornerRadius: 0.06, borderColor: '#ffffff', borderWidth: 0.011, shadow: true },
      { id: 'slot-2', label: 'Polaroid 1', x: 0.65, y: 0.07, w: 0.28, h: 0.20, shape: 'polaroid', rotation: 3, borderColor: '#ffffff', borderWidth: 0.008, shadow: true },
      { id: 'slot-3', label: 'Polaroid 2', x: 0.65, y: 0.29, w: 0.28, h: 0.20, shape: 'polaroid', rotation: -2, borderColor: '#ffffff', borderWidth: 0.008, shadow: true },
      { id: 'slot-4', label: 'Polaroid 3', x: 0.65, y: 0.51, w: 0.28, h: 0.20, shape: 'polaroid', rotation: 2.5, borderColor: '#ffffff', borderWidth: 0.008, shadow: true },
      { id: 'slot-5', label: 'Polaroid 4', x: 0.65, y: 0.73, w: 0.28, h: 0.20, shape: 'polaroid', rotation: -2.5, borderColor: '#ffffff', borderWidth: 0.008, shadow: true }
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
      calendarArea: { x: 0.07, y: 0.72, w: 0.36, h: 0.22, theme: 'pink' },
      showQuote: true,
      quoteLabel: 'Birthday Quote',
      defaultQuote: 'Bloom where you are planted and sparkle every day.',
      quoteSuggestions: DEFAULT_QUOTE_SUGGESTIONS
    }
  },

  // 12. Landscape Family Collage (9 photos)
  {
    id: 'pf-12-family-landscape',
    sku: 'CRQ-PF-12',
    name: 'Family Memories Landscape Collage',
    shortName: 'Family Collage (9 Photos)',
    subtitle: 'Horizontal wide gallery layout (10×8 / 14×10 / 18×12) with central family portrait & 8 frames.',
    orientation: 'landscape',
    theme: 'family_white',
    categories: ['collage', 'family'],
    photoCount: 9,
    defaultFrameColor: 'black',
    accentColor: '#7c2d12',
    popular: true,
    slots: [
      { id: 'slot-1', label: 'Center Family Hero', x: 0.30, y: 0.24, w: 0.40, h: 0.52, shape: 'rounded', cornerRadius: 0.03, borderColor: '#d4a373', borderWidth: 0.008, shadow: true, zIndex: 2 },
      { id: 'slot-2', label: 'Left Top', x: 0.04, y: 0.16, w: 0.23, h: 0.32, shape: 'rounded', cornerRadius: 0.03, borderColor: '#e5e7eb', borderWidth: 0.005 },
      { id: 'slot-3', label: 'Left Bottom', x: 0.04, y: 0.51, w: 0.23, h: 0.32, shape: 'rounded', cornerRadius: 0.03, borderColor: '#e5e7eb', borderWidth: 0.005 },
      { id: 'slot-4', label: 'Right Top', x: 0.73, y: 0.16, w: 0.23, h: 0.32, shape: 'rounded', cornerRadius: 0.03, borderColor: '#e5e7eb', borderWidth: 0.005 },
      { id: 'slot-5', label: 'Right Bottom', x: 0.73, y: 0.51, w: 0.23, h: 0.32, shape: 'rounded', cornerRadius: 0.03, borderColor: '#e5e7eb', borderWidth: 0.005 },
      { id: 'slot-6', label: 'Top Mini Left', x: 0.29, y: 0.06, w: 0.18, h: 0.15, shape: 'rounded', cornerRadius: 0.04, borderColor: '#e5e7eb', borderWidth: 0.004 },
      { id: 'slot-7', label: 'Top Mini Right', x: 0.53, y: 0.06, w: 0.18, h: 0.15, shape: 'rounded', cornerRadius: 0.04, borderColor: '#e5e7eb', borderWidth: 0.004 },
      { id: 'slot-8', label: 'Bottom Mini Left', x: 0.29, y: 0.79, w: 0.18, h: 0.15, shape: 'rounded', cornerRadius: 0.04, borderColor: '#e5e7eb', borderWidth: 0.004 },
      { id: 'slot-9', label: 'Bottom Mini Right', x: 0.53, y: 0.79, w: 0.18, h: 0.15, shape: 'rounded', cornerRadius: 0.04, borderColor: '#e5e7eb', borderWidth: 0.004 }
    ],
    textConfig: {
      showEventDropdown: false,
      defaultEvent: 'Our Family',
      showName: true,
      nameLabel: 'Family Heading',
      namePlaceholder: 'e.g. The Patel Family',
      defaultName: 'The Family',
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
    name: 'Sky Blue Newborn Milestone Frame',
    shortName: 'Baby Boy Milestone (2 Photos)',
    subtitle: 'Pastel sky-blue cloud frame with scalloped baby cutout, parents photo & birth stat icons.',
    orientation: 'portrait',
    theme: 'baby_blue',
    categories: ['baby'],
    photoCount: 2,
    defaultFrameColor: 'white',
    accentColor: '#0369a1',
    featured: true,
    slots: [
      { id: 'slot-1', label: 'Baby Photo', x: 0.23, y: 0.15, w: 0.54, h: 0.34, shape: 'scallop', borderColor: '#ffffff', borderWidth: 0.012, shadow: true },
      { id: 'slot-2', label: 'Parents Photo', x: 0.14, y: 0.67, w: 0.72, h: 0.22, shape: 'rounded', cornerRadius: 0.08, borderColor: '#ffffff', borderWidth: 0.011, shadow: true }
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
    name: 'Blossom Pink Baby Girl Milestone',
    shortName: 'Baby Girl Milestone (2 Photos)',
    subtitle: 'Soft pink floral nursery frame with dual circular cutouts for baby & parents + birth stats.',
    orientation: 'portrait',
    theme: 'baby_pink',
    categories: ['baby'],
    photoCount: 2,
    defaultFrameColor: 'black',
    accentColor: '#be185d',
    slots: [
      { id: 'slot-1', label: 'Baby Photo', x: 0.24, y: 0.14, w: 0.52, h: 0.36, shape: 'circle', borderColor: '#ffffff', borderWidth: 0.012, shadow: true },
      { id: 'slot-2', label: 'Parents Photo', x: 0.30, y: 0.66, w: 0.40, h: 0.24, shape: 'circle', borderColor: '#ffffff', borderWidth: 0.011, shadow: true }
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
    name: 'Sweet Heart Border Portrait',
    shortName: 'Heart Border (1 Photo)',
    subtitle: 'Full portrait framed by a delicate blush-and-white inner border with cute corner hearts.',
    orientation: 'portrait',
    theme: 'sweet_heart',
    categories: ['single', 'anniversary'],
    photoCount: 1,
    defaultFrameColor: 'black',
    accentColor: '#e11d48',
    slots: [
      { id: 'slot-1', label: 'Main Photo', x: 0.08, y: 0.07, w: 0.84, h: 0.77, shape: 'rounded', cornerRadius: 0.03, borderColor: '#fda4af', borderWidth: 0.012, shadow: true }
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

export function getFrameSizesForLayout(layout: FrameLayoutDefinition): FrameSizePrice[] {
  return layout.orientation === 'landscape' ? LANDSCAPE_FRAME_SIZES : PORTRAIT_FRAME_SIZES;
}

export function getDefaultTextValues(layout: FrameLayoutDefinition): FrameDesignTextValues {
  return {
    event: layout.textConfig.defaultEvent || 'Happy Birthday',
    name: layout.textConfig.defaultName || '',
    date: layout.textConfig.defaultDate || new Date().toISOString().slice(0, 10),
    quote: layout.textConfig.defaultQuote || '',
    baby: {
      babyName: 'Aarav',
      parentsName: 'Rohan & Priya',
      birthDate: '2026-10-15',
      birthTime: '08:42 AM',
      weightKg: '3.2 kg',
      hospitalName: 'Sunrise Maternity Hospital',
      bloodGroup: 'O+',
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
