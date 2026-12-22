import {
  BABY_QUOTE_SUGGESTIONS,
  DEFAULT_QUOTE_SUGGESTIONS,
  FrameLayoutDefinition,
  SAMPLE_PHOTO_POOL
} from './frameLayouts';

const EVENTS = [
  'Happy Birthday',
  'Happy Anniversary',
  'Happy Engagement',
  'Wedding Memories',
  'Forever Love',
  'Special Day'
];

// 17-photo Family Mosaic slot generator (6 top + 2 left + 1 center hero + 2 right + 6 bottom)
function buildFamily17Slots() {
  const slots: FrameLayoutDefinition['slots'] = [];
  // Center big family hero
  slots.push({
    id: 'slot-1',
    label: 'Center Family Hero',
    x: 0.275,
    y: 0.245,
    w: 0.45,
    h: 0.51,
    shape: 'rect',
    borderColor: '#ffffff',
    borderWidth: 0.004,
    zIndex: 3
  });
  // 6 Top row tiles
  const gap = 0.008;
  const sidePad = 0.025;
  const topW = (1 - sidePad * 2 - gap * 5) / 6;
  for (let i = 0; i < 6; i++) {
    slots.push({
      id: `slot-${i + 2}`,
      label: `Top ${i + 1}`,
      x: sidePad + i * (topW + gap),
      y: 0.032,
      w: topW,
      h: 0.20,
      shape: 'rect',
      borderColor: '#ffffff',
      borderWidth: 0.003
    });
  }
  // 2 Left side tiles
  slots.push({ id: 'slot-8', label: 'Left Top', x: 0.025, y: 0.245, w: 0.24, h: 0.248, shape: 'rect', borderColor: '#ffffff', borderWidth: 0.003 });
  slots.push({ id: 'slot-9', label: 'Left Bottom', x: 0.025, y: 0.507, w: 0.24, h: 0.248, shape: 'rect', borderColor: '#ffffff', borderWidth: 0.003 });
  // 2 Right side tiles
  slots.push({ id: 'slot-10', label: 'Right Top', x: 0.735, y: 0.245, w: 0.24, h: 0.248, shape: 'rect', borderColor: '#ffffff', borderWidth: 0.003 });
  slots.push({ id: 'slot-11', label: 'Right Bottom', x: 0.735, y: 0.507, w: 0.24, h: 0.248, shape: 'rect', borderColor: '#ffffff', borderWidth: 0.003 });
  // 6 Bottom row tiles
  for (let i = 0; i < 6; i++) {
    slots.push({
      id: `slot-${i + 12}`,
      label: `Bottom ${i + 1}`,
      x: sidePad + i * (topW + gap),
      y: 0.768,
      w: topW,
      h: 0.20,
      shape: 'rect',
      borderColor: '#ffffff',
      borderWidth: 0.003
    });
  }
  return slots;
}

/**
 * 15 NEW Signature Edition Photo Frame Layouts (CRQ-PF-16 .. CRQ-PF-30)
 * Crafted with soft-feathered blended hero portraits, illustrated nursery icons,
 * 17-photo family mosaic, 9-photo date-card collage, wooden hanging sign,
 * tight white-lined B&W grid, and 3D paper-cut corner hearts.
 */
export const FRAME_LAYOUTS_V2: FrameLayoutDefinition[] = [
  // 16. Wooden Hanging Sign Birthday Sparkle (4 photos)
  {
    id: 'sig-16-wood-sign-bday',
    sku: 'CRQ-PF-16',
    name: 'Wooden Sign Birthday (4 Photos)',
    shortName: 'Wood Sign Bday (4)',
    subtitle: 'Glossy black backdrop with hanging wooden sign, rose petals, daisy, butterfly & colorful wish.',
    orientation: 'portrait',
    theme: 'sig_wood_sign_bday' as any,
    categories: ['collage', 'birthday'],
    photoCount: 4,
    defaultFrameColor: 'black',
    accentColor: '#fbbf24',
    featured: true,
    popular: true,
    slots: [
      { id: 'slot-1', label: 'Bottom Left Tilted', x: 0.36, y: 0.62, w: 0.27, h: 0.22, shape: 'rect', rotation: -3, borderColor: '#ffffff', borderWidth: 0.008, shadow: true, zIndex: 2 },
      { id: 'slot-2', label: 'Right Top', x: 0.655, y: 0.27, w: 0.255, h: 0.18, shape: 'rect', borderColor: '#ffffff', borderWidth: 0.008, shadow: true },
      { id: 'slot-3', label: 'Right Middle', x: 0.625, y: 0.465, w: 0.255, h: 0.18, shape: 'rect', borderColor: '#ffffff', borderWidth: 0.008, shadow: true },
      { id: 'slot-4', label: 'Right Bottom', x: 0.655, y: 0.66, w: 0.255, h: 0.18, shape: 'rect', borderColor: '#ffffff', borderWidth: 0.008, shadow: true }
    ],
    textConfig: {
      showEventDropdown: true,
      defaultEvent: 'HAPPY BIRTHDAY',
      eventOptions: ['HAPPY BIRTHDAY', 'HAPPY ANNIVERSARY', 'BEST WISHES', 'SPECIAL DAY'],
      showName: true,
      nameLabel: 'Sign Subtitle',
      namePlaceholder: 'e.g. MY LOVE',
      defaultName: 'MY LOVE',
      showQuote: true,
      quoteLabel: 'Colorful Wish / Quote',
      defaultQuote: 'Happy Birthday, gorgeous! Cheers to another year of you!',
      quoteSuggestions: DEFAULT_QUOTE_SUGGESTIONS
    }
  },

  // 17. White Mist Cloud Collage (8 photos)
  {
    id: 'sig-17-mist-collage',
    sku: 'CRQ-PF-17',
    name: 'White Mist Portrait Collage',
    shortName: 'Mist Collage (8)',
    subtitle: 'Crisp white-grid photo mosaic fading into dreamy white bottom mist behind a bold hero portrait.',
    orientation: 'portrait',
    theme: 'sig_mist_collage' as any,
    categories: ['collage', 'birthday', 'anniversary'],
    photoCount: 8,
    defaultFrameColor: 'black',
    accentColor: '#1f2937',
    popular: true,
    slots: [
      { id: 'slot-2', label: 'Top Left', x: 0.03, y: 0.03, w: 0.30, h: 0.305, shape: 'rect', borderColor: '#ffffff', borderWidth: 0.006 },
      { id: 'slot-3', label: 'Top Center', x: 0.34, y: 0.03, w: 0.32, h: 0.305, shape: 'rect', borderColor: '#ffffff', borderWidth: 0.006 },
      { id: 'slot-4', label: 'Top Right', x: 0.67, y: 0.03, w: 0.30, h: 0.305, shape: 'rect', borderColor: '#ffffff', borderWidth: 0.006 },
      { id: 'slot-5', label: 'Mid Left', x: 0.03, y: 0.345, w: 0.30, h: 0.30, shape: 'rect', borderColor: '#ffffff', borderWidth: 0.006 },
      { id: 'slot-6', label: 'Mid Right', x: 0.67, y: 0.345, w: 0.30, h: 0.30, shape: 'rect', borderColor: '#ffffff', borderWidth: 0.006 },
      { id: 'slot-7', label: 'Bot Left', x: 0.03, y: 0.655, w: 0.30, h: 0.28, shape: 'rect', borderColor: '#ffffff', borderWidth: 0.006 },
      { id: 'slot-8', label: 'Bot Right', x: 0.67, y: 0.655, w: 0.30, h: 0.28, shape: 'rect', borderColor: '#ffffff', borderWidth: 0.006 },
      { id: 'slot-1', label: 'Center Hero Portrait', x: 0.275, y: 0.295, w: 0.45, h: 0.46, shape: 'rounded', cornerRadius: 0.03, borderColor: '#ffffff', borderWidth: 0.015, shadow: true, zIndex: 4 }
    ],
    textConfig: {
      showEventDropdown: true,
      defaultEvent: 'Happy Birthday',
      eventOptions: EVENTS,
      showName: true,
      nameLabel: 'Name',
      namePlaceholder: 'e.g. Sona',
      defaultName: 'Sona',
      showDate: true,
      dateLabel: 'Special Date',
      defaultDate: '2026-11-23',
      showQuote: true,
      quoteLabel: 'Optional Quote',
      defaultQuote: '',
      quoteSuggestions: DEFAULT_QUOTE_SUGGESTIONS
    }
  },

  // 18. Signature Honeycomb Anniversary (8 photos)
  {
    id: 'sig-18-honeycomb-doodle',
    sku: 'CRQ-PF-18',
    name: 'Signature Honeycomb Doodle Frame',
    shortName: 'Doodle Hexagon (8)',
    subtitle: 'Crisp ivory canvas with asymmetric 8-hexagon cluster, blush heart balloons & butterfly.',
    orientation: 'portrait',
    theme: 'sig_honeycomb_doodle' as any,
    categories: ['collage', 'anniversary'],
    photoCount: 8,
    defaultFrameColor: 'black',
    accentColor: '#e11d48',
    featured: true,
    slots: [
      { id: 'slot-1', label: 'Hex Top Right', x: 0.60, y: 0.06, w: 0.30, h: 0.21, shape: 'hexagon', borderColor: '#ffffff', borderWidth: 0.008, shadow: true },
      { id: 'slot-2', label: 'Hex Top Center', x: 0.34, y: 0.17, w: 0.30, h: 0.21, shape: 'hexagon', borderColor: '#ffffff', borderWidth: 0.008, shadow: true },
      { id: 'slot-3', label: 'Hex Upper Left', x: 0.08, y: 0.28, w: 0.30, h: 0.21, shape: 'hexagon', borderColor: '#ffffff', borderWidth: 0.008, shadow: true },
      { id: 'slot-4', label: 'Hex Mid Right', x: 0.60, y: 0.28, w: 0.30, h: 0.21, shape: 'hexagon', borderColor: '#ffffff', borderWidth: 0.008, shadow: true },
      { id: 'slot-5', label: 'Center Couple Hex', x: 0.34, y: 0.39, w: 0.30, h: 0.21, shape: 'hexagon', borderColor: '#f43f5e', borderWidth: 0.008, shadow: true, zIndex: 2 },
      { id: 'slot-6', label: 'Hex Low Left', x: 0.08, y: 0.50, w: 0.30, h: 0.21, shape: 'hexagon', borderColor: '#ffffff', borderWidth: 0.008, shadow: true },
      { id: 'slot-7', label: 'Hex Low Right', x: 0.60, y: 0.50, w: 0.30, h: 0.21, shape: 'hexagon', borderColor: '#ffffff', borderWidth: 0.008, shadow: true },
      { id: 'slot-8', label: 'Hex Bottom Mid', x: 0.34, y: 0.61, w: 0.30, h: 0.21, shape: 'hexagon', borderColor: '#ffffff', borderWidth: 0.008, shadow: true }
    ],
    textConfig: {
      showEventDropdown: true,
      defaultEvent: 'Happy Anniversary',
      eventOptions: EVENTS,
      showName: true,
      nameLabel: 'Subtitle / Name',
      namePlaceholder: 'e.g. Dear',
      defaultName: 'Dear',
      showQuote: true,
      quoteLabel: 'Blessing / Quote',
      defaultQuote: 'May you always be blessed with endless happiness',
      quoteSuggestions: DEFAULT_QUOTE_SUGGESTIONS
    }
  },

  // 19. Signature 2x2 White Inset Line Grid (4 photos)
  {
    id: 'sig-19-inset-2x2',
    sku: 'CRQ-PF-19',
    name: 'Signature 2×2 Inset-Line Grid',
    shortName: 'Inset 2×2 (4)',
    subtitle: 'Minimalist white frame with delicate white inner inset line inside each photo & signature font.',
    orientation: 'portrait',
    theme: 'sig_inset_2x2' as any,
    categories: ['collage', 'birthday'],
    photoCount: 4,
    defaultFrameColor: 'black',
    accentColor: '#18181b',
    popular: true,
    slots: [
      { id: 'slot-1', label: 'Top Left', x: 0.075, y: 0.055, w: 0.41, h: 0.36, shape: 'rect' },
      { id: 'slot-2', label: 'Top Right', x: 0.515, y: 0.055, w: 0.41, h: 0.36, shape: 'rect' },
      { id: 'slot-3', label: 'Bottom Left', x: 0.075, y: 0.435, w: 0.41, h: 0.36, shape: 'rect' },
      { id: 'slot-4', label: 'Bottom Right', x: 0.515, y: 0.435, w: 0.41, h: 0.36, shape: 'rect' }
    ],
    textConfig: {
      showEventDropdown: true,
      defaultEvent: 'Happy Birthday',
      eventOptions: EVENTS,
      showName: true,
      nameLabel: 'Name',
      namePlaceholder: 'e.g. Riya',
      defaultName: 'Riya',
      showQuote: true,
      quoteLabel: 'Optional Quote',
      defaultQuote: '',
      quoteSuggestions: DEFAULT_QUOTE_SUGGESTIONS
    }
  },

  // 20. Clean Minimal White Single Portrait (1 photo)
  {
    id: 'sig-20-clean-single',
    sku: 'CRQ-PF-20',
    name: 'Signature Clean Gallery Single',
    shortName: 'Clean Single (1)',
    subtitle: 'Crisp minimalist white border portrait with fine black inner line & handwritten wish below.',
    orientation: 'portrait',
    theme: 'sig_clean_single' as any,
    categories: ['single', 'birthday'],
    photoCount: 1,
    defaultFrameColor: 'black',
    accentColor: '#18181b',
    slots: [
      { id: 'slot-1', label: 'Main Portrait', x: 0.07, y: 0.055, w: 0.86, h: 0.77, shape: 'rect' }
    ],
    textConfig: {
      showEventDropdown: true,
      defaultEvent: 'Happy Birthday',
      eventOptions: EVENTS,
      showName: true,
      nameLabel: 'Name',
      namePlaceholder: 'e.g. Kavya',
      defaultName: 'Kavya',
      showQuote: true,
      quoteLabel: 'Short Quote',
      defaultQuote: 'Forever grateful for every smile.',
      quoteSuggestions: DEFAULT_QUOTE_SUGGESTIONS
    }
  },

  // 21. Full-Bleed Wedding Couple Signature (1 photo)
  {
    id: 'sig-21-wedding-signature',
    sku: 'CRQ-PF-21',
    name: 'Full-Bleed Wedding Signature Frame',
    shortName: 'Wedding Sign (1)',
    subtitle: 'Edge-to-edge couple portrait, dramatic dark fade, airy brush names, spaced date & heart rule.',
    orientation: 'portrait',
    theme: 'sig_wedding_signature' as any,
    categories: ['single', 'anniversary'],
    photoCount: 1,
    defaultFrameColor: 'black',
    accentColor: '#ffffff',
    featured: true,
    popular: true,
    slots: [
      { id: 'slot-1', label: 'Couple / Wedding Photo', x: 0, y: 0, w: 1, h: 1, shape: 'rect' }
    ],
    textConfig: {
      showEventDropdown: false,
      defaultEvent: '',
      showName: true,
      nameLabel: 'Couple Names',
      namePlaceholder: 'e.g. Deepak & Jyoti',
      defaultName: 'Deepak & Jyoti',
      showDate: true,
      dateLabel: 'Wedding / Special Date',
      defaultDate: '2026-12-06',
      showQuote: true,
      quoteLabel: 'Tagline / Quote',
      defaultQuote: 'TOGETHER FOREVER!',
      quoteSuggestions: DEFAULT_QUOTE_SUGGESTIONS
    }
  },

  // 22. Tight Edge-to-Edge B&W 3x3 + Vibrant Color Hero (9 photos)
  {
    id: 'sig-22-bw-tight-sticker',
    sku: 'CRQ-PF-22',
    name: 'Tight B&W 3×3 + Color Sticker Hero',
    shortName: 'Tight B&W Grid (9)',
    subtitle: 'Full edge-to-edge crisp white-lined 3×3 B&W mosaic with bold full-color hero portrait on top.',
    orientation: 'portrait',
    theme: 'sig_bw_tight' as any,
    categories: ['collage', 'birthday', 'anniversary'],
    photoCount: 9,
    defaultFrameColor: 'black',
    accentColor: '#ffffff',
    popular: true,
    slots: [
      { id: 'slot-2', label: 'B&W 1', x: 0.0, y: 0.0, w: 0.333, h: 0.333, shape: 'rect', grayscale: true, borderColor: '#ffffff', borderWidth: 0.005 },
      { id: 'slot-3', label: 'B&W 2', x: 0.333, y: 0.0, w: 0.334, h: 0.333, shape: 'rect', grayscale: true, borderColor: '#ffffff', borderWidth: 0.005 },
      { id: 'slot-4', label: 'B&W 3', x: 0.667, y: 0.0, w: 0.333, h: 0.333, shape: 'rect', grayscale: true, borderColor: '#ffffff', borderWidth: 0.005 },
      { id: 'slot-5', label: 'B&W 4', x: 0.0, y: 0.333, w: 0.333, h: 0.334, shape: 'rect', grayscale: true, borderColor: '#ffffff', borderWidth: 0.005 },
      { id: 'slot-6', label: 'B&W 5', x: 0.667, y: 0.333, w: 0.333, h: 0.334, shape: 'rect', grayscale: true, borderColor: '#ffffff', borderWidth: 0.005 },
      { id: 'slot-7', label: 'B&W 6', x: 0.0, y: 0.667, w: 0.333, h: 0.333, shape: 'rect', grayscale: true, borderColor: '#ffffff', borderWidth: 0.005 },
      { id: 'slot-8', label: 'B&W 7', x: 0.333, y: 0.667, w: 0.334, h: 0.333, shape: 'rect', grayscale: true, borderColor: '#ffffff', borderWidth: 0.005 },
      { id: 'slot-9', label: 'B&W 8', x: 0.667, y: 0.667, w: 0.333, h: 0.333, shape: 'rect', grayscale: true, borderColor: '#ffffff', borderWidth: 0.005 },
      { id: 'slot-1', label: 'Color Hero (Center)', x: 0.255, y: 0.26, w: 0.49, h: 0.56, shape: 'rounded', cornerRadius: 0.04, borderColor: '#ffffff', borderWidth: 0.018, shadow: true, zIndex: 5 }
    ],
    textConfig: {
      showEventDropdown: false,
      defaultEvent: '',
      showName: false,
      showQuote: true,
      quoteLabel: 'Optional Bottom Caption',
      defaultQuote: '',
      quoteSuggestions: DEFAULT_QUOTE_SUGGESTIONS
    }
  },

  // 23. Blended Starry Hexagon Calendar (6 photos - soft seamless hero fade!)
  {
    id: 'sig-23-starry-blend-hex',
    sku: 'CRQ-PF-23',
    name: 'Blended Starry Hex Calendar',
    shortName: 'Starry Blend (6)',
    subtitle: 'Seamless dark-faded left portrait on sparkling black backdrop, 5 crisp hexagons & heart calendar.',
    orientation: 'portrait',
    theme: 'sig_starry_blend' as any,
    categories: ['calendar', 'anniversary', 'collage'],
    photoCount: 6,
    defaultFrameColor: 'white',
    accentColor: '#ffffff',
    featured: true,
    popular: true,
    slots: [
      // Soft-feathered full-height left hero portrait (rendered with gradient fade mask!)
      { id: 'slot-1', label: 'Blended Main Portrait', x: 0.0, y: 0.0, w: 0.72, h: 1.0, shape: 'rect', zIndex: 1 },
      // 5 crisp cascading hexagons on right edge
      { id: 'slot-2', label: 'Hex 1', x: 0.56, y: 0.055, w: 0.23, h: 0.175, shape: 'hexagon', borderColor: '#ffffff', borderWidth: 0.008, shadow: true, zIndex: 3 },
      { id: 'slot-3', label: 'Hex 2', x: 0.72, y: 0.175, w: 0.23, h: 0.175, shape: 'hexagon', borderColor: '#ffffff', borderWidth: 0.008, shadow: true, zIndex: 3 },
      { id: 'slot-4', label: 'Hex 3', x: 0.56, y: 0.295, w: 0.23, h: 0.175, shape: 'hexagon', borderColor: '#ffffff', borderWidth: 0.008, shadow: true, zIndex: 3 },
      { id: 'slot-5', label: 'Hex 4', x: 0.72, y: 0.415, w: 0.23, h: 0.175, shape: 'hexagon', borderColor: '#ffffff', borderWidth: 0.008, shadow: true, zIndex: 3 },
      { id: 'slot-6', label: 'Hex 5', x: 0.56, y: 0.535, w: 0.23, h: 0.175, shape: 'hexagon', borderColor: '#ffffff', borderWidth: 0.008, shadow: true, zIndex: 3 }
    ],
    textConfig: {
      showEventDropdown: true,
      defaultEvent: 'Happy Anniversary',
      eventOptions: EVENTS,
      showName: true,
      nameLabel: 'Optional Couple Name',
      namePlaceholder: 'e.g. Riya & Karan',
      defaultName: '',
      showDate: true,
      dateLabel: 'Highlight Date (Heart Calendar)',
      defaultDate: '2026-09-11',
      hasCalendar: true,
      calendarArea: { x: 0.055, y: 0.68, w: 0.46, h: 0.26, theme: 'dark' },
      showQuote: true,
      quoteLabel: 'Optional Quote',
      defaultQuote: '',
      quoteSuggestions: DEFAULT_QUOTE_SUGGESTIONS
    }
  },

  // 24. Warm Cream 9-Photo Date Card Collage (3 top + 2 mid + 4 bottom!)
  {
    id: 'sig-24-cream-date-9',
    sku: 'CRQ-PF-24',
    name: 'Warm Floral 9-Photo Date Card',
    shortName: 'Floral Date 9 (9)',
    subtitle: 'Cream floral parchment with 3 top + 2 mid around a bold 21 MAY calendar + 4 bottom photos.',
    orientation: 'portrait',
    theme: 'sig_cream_date_9' as any,
    categories: ['calendar', 'anniversary', 'collage'],
    photoCount: 9,
    defaultFrameColor: 'black',
    accentColor: '#9f1239',
    popular: true,
    slots: [
      // Row 1 (3 photos)
      { id: 'slot-1', label: 'Top Left', x: 0.05, y: 0.25, w: 0.285, h: 0.195, shape: 'rounded', cornerRadius: 0.04, borderColor: '#fdfaf0', borderWidth: 0.006, shadow: true },
      { id: 'slot-2', label: 'Top Mid', x: 0.357, y: 0.25, w: 0.286, h: 0.195, shape: 'rounded', cornerRadius: 0.04, borderColor: '#fdfaf0', borderWidth: 0.006, shadow: true },
      { id: 'slot-3', label: 'Top Right', x: 0.665, y: 0.25, w: 0.285, h: 0.195, shape: 'rounded', cornerRadius: 0.04, borderColor: '#fdfaf0', borderWidth: 0.006, shadow: true },
      // Row 2 (2 photos flanking central calendar card)
      { id: 'slot-4', label: 'Mid Left', x: 0.05, y: 0.46, w: 0.285, h: 0.22, shape: 'rounded', cornerRadius: 0.04, borderColor: '#fdfaf0', borderWidth: 0.006, shadow: true },
      { id: 'slot-5', label: 'Mid Right', x: 0.665, y: 0.46, w: 0.285, h: 0.22, shape: 'rounded', cornerRadius: 0.04, borderColor: '#fdfaf0', borderWidth: 0.006, shadow: true },
      // Row 3 (4 photos!)
      { id: 'slot-6', label: 'Bot 1', x: 0.05, y: 0.695, w: 0.214, h: 0.19, shape: 'rounded', cornerRadius: 0.04, borderColor: '#fdfaf0', borderWidth: 0.005, shadow: true },
      { id: 'slot-7', label: 'Bot 2', x: 0.278, y: 0.695, w: 0.214, h: 0.19, shape: 'rounded', cornerRadius: 0.04, borderColor: '#fdfaf0', borderWidth: 0.005, shadow: true },
      { id: 'slot-8', label: 'Bot 3', x: 0.506, y: 0.695, w: 0.214, h: 0.19, shape: 'rounded', cornerRadius: 0.04, borderColor: '#fdfaf0', borderWidth: 0.005, shadow: true },
      { id: 'slot-9', label: 'Bot 4', x: 0.734, y: 0.695, w: 0.214, h: 0.19, shape: 'rounded', cornerRadius: 0.04, borderColor: '#fdfaf0', borderWidth: 0.005, shadow: true }
    ],
    textConfig: {
      showEventDropdown: true,
      defaultEvent: 'HAPPY ANNIVERSARY',
      eventOptions: EVENTS,
      showName: true,
      nameLabel: 'Couple Names',
      namePlaceholder: 'e.g. Amit & Pooja',
      defaultName: 'Amit & Pooja',
      showDate: true,
      dateLabel: 'Highlight Date (Center Card)',
      defaultDate: '2026-05-21',
      hasCalendar: true,
      calendarArea: { x: 0.357, y: 0.46, w: 0.286, h: 0.22, theme: 'light' },
      showQuote: true,
      quoteLabel: 'Footer Line',
      defaultQuote: 'FOREVER & ALWAYS',
      quoteSuggestions: DEFAULT_QUOTE_SUGGESTIONS
    }
  },

  // 25. Blended Dark Polaroid Anniversary Calendar (5 photos - seamless black fade!)
  {
    id: 'sig-25-dark-polaroid-blend',
    sku: 'CRQ-PF-25',
    name: 'Blended Dark Polaroid Anniversary',
    shortName: 'Dark Blend (5)',
    subtitle: 'Seamless dark-faded wedding hero, 4 left polaroids, gold calendar & heartfelt dedication quote.',
    orientation: 'portrait',
    theme: 'sig_dark_polaroid_blend' as any,
    categories: ['calendar', 'anniversary', 'collage'],
    photoCount: 5,
    defaultFrameColor: 'walnut',
    accentColor: '#eab308',
    featured: true,
    popular: true,
    slots: [
      // Soft-feathered right/upper hero portrait blending smoothly into pure black!
      { id: 'slot-1', label: 'Blended Hero Photo', x: 0.26, y: 0.0, w: 0.74, h: 0.72, shape: 'rect', zIndex: 1 },
      // 4 cascading tilted white polaroids on left
      { id: 'slot-2', label: 'Polaroid 1', x: 0.08, y: 0.05, w: 0.27, h: 0.17, shape: 'polaroid', rotation: -5, borderColor: '#ffffff', shadow: true, zIndex: 3 },
      { id: 'slot-3', label: 'Polaroid 2', x: 0.05, y: 0.20, w: 0.27, h: 0.17, shape: 'polaroid', rotation: 3, borderColor: '#ffffff', shadow: true, zIndex: 4 },
      { id: 'slot-4', label: 'Polaroid 3', x: 0.09, y: 0.35, w: 0.27, h: 0.17, shape: 'polaroid', rotation: -4, borderColor: '#ffffff', shadow: true, zIndex: 3 },
      { id: 'slot-5', label: 'Polaroid 4', x: 0.06, y: 0.50, w: 0.27, h: 0.17, shape: 'polaroid', rotation: 3, borderColor: '#ffffff', shadow: true, zIndex: 4 }
    ],
    textConfig: {
      showEventDropdown: true,
      defaultEvent: 'HAPPY ANNIVERSARY',
      eventOptions: EVENTS,
      showName: true,
      nameLabel: 'Couple Names',
      namePlaceholder: 'e.g. Naina & Kabir',
      defaultName: 'Naina & Kabir',
      showDate: true,
      dateLabel: 'Highlight Date (Gold Calendar)',
      defaultDate: '2026-03-10',
      hasCalendar: true,
      calendarArea: { x: 0.055, y: 0.72, w: 0.38, h: 0.22, theme: 'dark' },
      showQuote: true,
      quoteLabel: 'Love Dedication Paragraph',
      defaultQuote: 'Your love is all I ever wish for. From our little laughs to endless memories, every moment with you is my favourite place.',
      quoteSuggestions: DEFAULT_QUOTE_SUGGESTIONS
    }
  },

  // 26. Blended Sakura Blossom Birthday Calendar (5 photos - full-bleed soft hero!)
  {
    id: 'sig-26-sakura-blend-bday',
    sku: 'CRQ-PF-26',
    name: 'Blended Sakura Birthday Calendar',
    shortName: 'Sakura Blend (5)',
    subtitle: 'Full-bleed dreamy floral portrait, 4 right polaroids with floating pink hearts & crisp calendar.',
    orientation: 'portrait',
    theme: 'sig_sakura_blend' as any,
    categories: ['calendar', 'birthday', 'collage'],
    photoCount: 5,
    defaultFrameColor: 'black',
    accentColor: '#f472b6',
    popular: true,
    slots: [
      { id: 'slot-1', label: 'Full-Bleed Hero Portrait', x: 0.0, y: 0.0, w: 1.0, h: 1.0, shape: 'rect', zIndex: 1 },
      { id: 'slot-2', label: 'Polaroid 1', x: 0.65, y: 0.055, w: 0.28, h: 0.205, shape: 'polaroid', rotation: 3, borderColor: '#ffffff', shadow: true, zIndex: 3 },
      { id: 'slot-3', label: 'Polaroid 2', x: 0.64, y: 0.245, w: 0.28, h: 0.205, shape: 'polaroid', rotation: -2, borderColor: '#ffffff', shadow: true, zIndex: 4 },
      { id: 'slot-4', label: 'Polaroid 3', x: 0.66, y: 0.435, w: 0.28, h: 0.205, shape: 'polaroid', rotation: 2.5, borderColor: '#ffffff', shadow: true, zIndex: 3 },
      { id: 'slot-5', label: 'Polaroid 4', x: 0.64, y: 0.625, w: 0.28, h: 0.205, shape: 'polaroid', rotation: -2, borderColor: '#ffffff', shadow: true, zIndex: 4 }
    ],
    textConfig: {
      showEventDropdown: true,
      defaultEvent: 'Happy Birthday',
      eventOptions: EVENTS,
      showName: true,
      nameLabel: 'Name',
      namePlaceholder: 'e.g. Anjali',
      defaultName: 'Anjali',
      showDate: true,
      dateLabel: 'Birthday Date (Auto Calendar)',
      defaultDate: '2026-09-11',
      hasCalendar: true,
      calendarArea: { x: 0.06, y: 0.725, w: 0.46, h: 0.23, theme: 'pink' },
      showQuote: true,
      quoteLabel: 'Optional Quote',
      defaultQuote: '',
      quoteSuggestions: DEFAULT_QUOTE_SUGGESTIONS
    }
  },

  // 27. 17-Photo Family Mosaic (Landscape!)
  {
    id: 'sig-27-family-17-mosaic',
    sku: 'CRQ-PF-27',
    name: '17-Photo Grand Family Mosaic',
    shortName: 'Family 17 (17)',
    subtitle: 'Grand landscape mosaic packing 17 family memories (6 top + 2 left + center hero + 2 right + 6 bottom).',
    orientation: 'landscape',
    theme: 'sig_family_17' as any,
    categories: ['collage', 'family'],
    photoCount: 17,
    defaultFrameColor: 'black',
    accentColor: '#18181b',
    featured: true,
    popular: true,
    slots: buildFamily17Slots(),
    textConfig: {
      showEventDropdown: false,
      defaultEvent: '',
      showName: true,
      nameLabel: 'Corner Family Script',
      namePlaceholder: 'e.g. Family',
      defaultName: 'Family',
      showQuote: false,
      quoteSuggestions: DEFAULT_QUOTE_SUGGESTIONS
    }
  },

  // 28. Baby Boy Illustrated Milestone Frame (2 photos + real vector icons!)
  {
    id: 'sig-28-baby-boy-icons',
    sku: 'CRQ-PF-28',
    name: 'Baby Boy Illustrated Milestone',
    shortName: 'Baby Boy Icons (2)',
    subtitle: 'Crisp nursery frame with real illustrated Calendar, Clock, Scale, Blood Drop, Hospital & Parents icons.',
    orientation: 'portrait',
    theme: 'sig_baby_boy_icons' as any,
    categories: ['baby'],
    photoCount: 2,
    defaultFrameColor: 'black',
    accentColor: '#0284c7',
    featured: true,
    popular: true,
    slots: [
      { id: 'slot-1', label: 'Baby Photo', x: 0.27, y: 0.145, w: 0.46, h: 0.34, shape: 'scallop', borderColor: '#ffffff', borderWidth: 0.01, shadow: true },
      { id: 'slot-2', label: 'Parents Photo', x: 0.30, y: 0.51, w: 0.40, h: 0.32, shape: 'rounded', cornerRadius: 0.06, borderColor: '#ffffff', borderWidth: 0.01, shadow: true }
    ],
    textConfig: {
      isBabyTemplate: true,
      showQuote: false,
      quoteSuggestions: BABY_QUOTE_SUGGESTIONS
    }
  },

  // 29. Baby Girl Illustrated Milestone Frame (2 photos + real vector icons!)
  {
    id: 'sig-29-baby-girl-icons',
    sku: 'CRQ-PF-29',
    name: 'Baby Girl Illustrated Milestone',
    shortName: 'Baby Girl Icons (2)',
    subtitle: 'Blush floral nursery frame with dual circles & illustrated Calendar, Clock, Scale, Hospital & Doctor icons.',
    orientation: 'portrait',
    theme: 'sig_baby_girl_icons' as any,
    categories: ['baby'],
    photoCount: 2,
    defaultFrameColor: 'black',
    accentColor: '#be185d',
    popular: true,
    slots: [
      { id: 'slot-1', label: 'Baby Photo', x: 0.265, y: 0.175, w: 0.47, h: 0.345, shape: 'circle', borderColor: '#ffffff', borderWidth: 0.012, shadow: true },
      { id: 'slot-2', label: 'Parents Photo', x: 0.33, y: 0.61, w: 0.34, h: 0.23, shape: 'circle', borderColor: '#ffffff', borderWidth: 0.01, shadow: true }
    ],
    textConfig: {
      isBabyTemplate: true,
      showQuote: false,
      quoteSuggestions: BABY_QUOTE_SUGGESTIONS
    }
  },

  // 30. 3D Paper-Cut Heart Border Single (1 photo)
  {
    id: 'sig-30-paper-hearts-single',
    sku: 'CRQ-PF-30',
    name: '3D Paper-Cut Heart Portrait',
    shortName: '3D Hearts (1)',
    subtitle: 'Bright crisp single portrait with coral-pink inner frame & 3D folded paper hearts on opposite corners.',
    orientation: 'portrait',
    theme: 'sig_paper_hearts' as any,
    categories: ['single', 'anniversary', 'birthday'],
    photoCount: 1,
    defaultFrameColor: 'black',
    accentColor: '#e11d48',
    popular: true,
    slots: [
      { id: 'slot-1', label: 'Main Portrait', x: 0.075, y: 0.055, w: 0.85, h: 0.89, shape: 'rect', borderColor: '#fb7185', borderWidth: 0.012 }
    ],
    textConfig: {
      showEventDropdown: false,
      defaultEvent: '',
      showName: false,
      showQuote: false,
      quoteSuggestions: DEFAULT_QUOTE_SUGGESTIONS
    }
  }
];

export function isV2Layout(layout: FrameLayoutDefinition): boolean {
  return String(layout.theme || '').startsWith('sig_');
}

export function getSamplePhotosForV2(layout: FrameLayoutDefinition): Record<string, string> {
  const P = SAMPLE_PHOTO_POOL;
  const map: Record<string, string> = {};
  if (layout.id === 'sig-28-baby-boy-icons' || layout.id === 'sig-29-baby-girl-icons') {
    map['slot-1'] = P.baby1;
    map['slot-2'] = P.family2;
    return map;
  }
  if (layout.id === 'sig-27-family-17-mosaic') {
    const seq = [P.family1, P.family2, P.couple1, P.birthday1, P.couple4, P.couple2, P.couple3, P.birthday2];
    layout.slots.forEach((s, idx) => { map[s.id] = idx === 0 ? P.family1 : seq[idx % seq.length]; });
    return map;
  }
  const isBday = layout.categories.includes('birthday') && !layout.categories.includes('anniversary');
  const seq = isBday
    ? [P.birthday1, P.birthday2, P.couple1, P.couple4, P.couple2, P.couple3, P.family2]
    : [P.couple1, P.couple4, P.couple2, P.couple3, P.birthday1, P.birthday2, P.family1];
  layout.slots.forEach((s, i) => {
    map[s.id] = s.id === 'slot-1' ? seq[0] : seq[(i + 1) % seq.length];
  });
  return map;
}
