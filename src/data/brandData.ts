// Shared brand content, types, and helpers for the Vivek Footwear showcase.

// ---------------------------------------------------------------------------
// Images
// ---------------------------------------------------------------------------

// Root-relative paths: the Vite build copies src/assets into dist/src/assets.
const IMAGE_BASE = '/src/assets/images';

export const IMAGES = {
  hero: `${IMAGE_BASE}/hero_luxury_footwear_1796542605541.jpg`,
  atelier: `${IMAGE_BASE}/atelier_craftsmanship_1796542605860.jpg`,
  mensFormal: `${IMAGE_BASE}/collection_mens_formal_1796542605171.jpg`,
  womensHeels: `${IMAGE_BASE}/collection_womens_heels_1796542605955.jpg`,
  luxurySneakers: `${IMAGE_BASE}/collection_luxury_sneakers_1796542605711.jpg`,
  lifestyle: `${IMAGE_BASE}/editorial_lifestyle_gallery_1796542607707.jpg`,
} as const;

// ---------------------------------------------------------------------------
// Brand info
// ---------------------------------------------------------------------------

export const BRAND_INFO = {
  name: 'Vivek Footwear',
  tagline: 'Crafted for Permanence, Poise, and Quiet Distinction',
  instagramUrl:
    'https://www.instagram.com/invites/contact/?utm_source=ig_contact_invite&utm_medium=copy_link&utm_content=kxulu2c',
  facebookUrl: 'https://www.facebook.com/share/1D4TkUGjmP/',
} as const;

// ---------------------------------------------------------------------------
// Public store configuration (mirrors GET /api/public-config)
// ---------------------------------------------------------------------------

export interface PublicStoreConfigStatus {
  whatsappConfigured: boolean;
  addressConfigured: boolean;
  coordinatesConfigured: boolean;
  mapsKeyConfigured: boolean;
}

export interface PublicStoreConfig {
  phone: string;
  whatsappNumber: string;
  email: string;
  address: string;
  lat: number | null;
  lng: number | null;
  hours: string;
  instagramUrl: string;
  facebookUrl: string;
  status: PublicStoreConfigStatus;
}

// Used until /api/public-config responds; matches the server's default settings.
export const DEFAULT_PUBLIC_CONFIG: PublicStoreConfig = {
  phone: '+91 8979651225',
  whatsappNumber: '918979651225',
  email: 'porwalvivek832@gmail.com',
  address: 'Ganj Muhal, Lakhna, Etawah, Pin Code - 206127',
  lat: null,
  lng: null,
  hours: '',
  instagramUrl: BRAND_INFO.instagramUrl,
  facebookUrl: BRAND_INFO.facebookUrl,
  status: {
    whatsappConfigured: true,
    addressConfigured: true,
    coordinatesConfigured: false,
    mapsKeyConfigured: false,
  },
};

// ---------------------------------------------------------------------------
// Helpers
// ---------------------------------------------------------------------------

/**
 * Builds a wa.me link for the given number. Returns an empty string when the
 * number is missing or too short to be valid, so callers can treat the result
 * as "not configured".
 */
export function buildWhatsAppUrl(
  whatsappNumber: string | null | undefined,
  message?: string
): string {
  const digits = (whatsappNumber ?? '').replace(/\D/g, '');
  if (digits.length < 7 || digits.length > 15) return '';
  const text = message?.trim()
    ? `Hello ${BRAND_INFO.name}, I would like to enquire about: ${message.trim()}`
    : `Hello ${BRAND_INFO.name}, I would like to know more about your footwear.`;
  return `https://wa.me/${digits}?text=${encodeURIComponent(text)}`;
}

/**
 * Returns the URL only if it is a valid http(s) URL; otherwise the fallback.
 */
export function getSafeExternalUrl(
  url: string | null | undefined,
  fallback: string
): string {
  const candidate = (url ?? '').trim();
  if (!candidate) return fallback;
  try {
    const parsed = new URL(candidate);
    if (parsed.protocol === 'http:' || parsed.protocol === 'https:') {
      return parsed.toString();
    }
  } catch {
    // fall through to fallback
  }
  return fallback;
}

// ---------------------------------------------------------------------------
// Collections
// ---------------------------------------------------------------------------

export type CollectionSlug =
  | 'mens'
  | 'womens'
  | 'sneakers'
  | 'loafers'
  | 'ethnic'
  | 'sandals';

export interface Collection {
  slug: CollectionSlug;
  title: string;
  shortDesc: string;
  editorialIntro: string;
  craftHighlight: string;
  image: string;
  imagePosition?: string;
}

export const COLLECTIONS: Collection[] = [
  {
    slug: 'mens',
    title: "Men's Formal",
    shortDesc:
      'Oxfords, Derbies, and monk straps in polished calfskin for boardrooms and formal evenings.',
    editorialIntro:
      'Our formal archive celebrates restraint: clean vamps, close-trimmed soles, and hand-burnished toes that carry a quiet authority from the first meeting to the last toast of the evening.',
    craftHighlight:
      'Full-grain calfskin uppers, leather-lined interiors, and Goodyear-welted leather soles that can be resoled for years of wear.',
    image: IMAGES.mensFormal,
  },
  {
    slug: 'womens',
    title: "Women's Heels",
    shortDesc:
      'Sculpted pumps, slingbacks, and block heels balanced for elegance and all-day comfort.',
    editorialIntro:
      'Every heel in this collection is engineered around balance. Sculpted arches, cushioned forefoot beds, and carefully pitched heels let each silhouette move with grace from day to evening.',
    craftHighlight:
      'Nappa and suede uppers over memory-foam footbeds, with stacked leather or lacquered heels and non-slip rubber top-lifts.',
    image: IMAGES.womensHeels,
  },
  {
    slug: 'sneakers',
    title: 'Luxury Sneakers',
    shortDesc:
      'Minimal leather sneakers with cushioned soles, made for effortless weekend travel.',
    editorialIntro:
      'Refined enough for a smart-casual dinner, relaxed enough for a long weekend. Our sneakers pair tonal leather uppers with lightweight, shock-absorbing soles.',
    craftHighlight:
      'Soft-touch calfskin uppers, padded collars, and stitched cupsole construction for durability and comfort.',
    image: IMAGES.luxurySneakers,
  },
  {
    slug: 'loafers',
    title: 'Loafers & Moccasins',
    shortDesc:
      'Penny loafers, tassels, and driving moccasins in supple leather and suede.',
    editorialIntro:
      'The easiest way to look considered. Our loafers are built on soft, flexible constructions that mould to the foot and slip on effortlessly, from the office to the weekend.',
    craftHighlight:
      'Sacchetto-stitched suede and calfskin uppers with flexible leather or rubber-pebble soles.',
    image: IMAGES.mensFormal,
    imagePosition: 'object-left',
  },
  {
    slug: 'ethnic',
    title: 'Ethnic & Festive',
    shortDesc:
      'Hand-embellished mojaris, juttis, and kolhapuris for weddings and celebrations.',
    editorialIntro:
      'Rooted in tradition and finished for celebration. Our festive pieces pair heritage silhouettes with cushioned footbeds so they are as comfortable on the dance floor as they are in photographs.',
    craftHighlight:
      'Hand-stitched leather uppers with zari, thread, and bead embellishment over padded leather insoles.',
    image: IMAGES.lifestyle,
  },
  {
    slug: 'sandals',
    title: 'Sandals & Slides',
    shortDesc:
      'Leather sandals, slides, and flats for warm days and relaxed everyday wear.',
    editorialIntro:
      'Light, breathable, and made to last through every season. These sandals and slides bring the same leather quality as our formal pairs to everyday comfort.',
    craftHighlight:
      'Vegetable-tanned leather straps, contoured footbeds, and lightweight rubber outsoles.',
    image: IMAGES.womensHeels,
    imagePosition: 'object-bottom',
  },
];

// ---------------------------------------------------------------------------
// Footwear items
// ---------------------------------------------------------------------------

export interface FootwearItem {
  id: string;
  name: string;
  collection: CollectionSlug;
  collectionLabel: string;
  origin: string;
  description: string;
  materials: string;
  construction: string;
  lastShape: string;
  finishes: string[];
  image: string;
  imagePosition?: string;
  featured?: boolean;
}

export const FOOTWEAR_ITEMS: FootwearItem[] = [
  {
    id: 'mens-heritage-oxford',
    name: 'The Heritage Oxford',
    collection: 'mens',
    collectionLabel: "Men's Formal",
    origin: 'Hand-finished',
    description:
      'A closed-lacing cap-toe Oxford with a hand-burnished toe and slim waist, made for suits and formal occasions.',
    materials: 'Full-grain calfskin, leather lining',
    construction: 'Goodyear welted',
    lastShape: 'Classic almond toe',
    finishes: ['Oxblood', 'Espresso', 'Black'],
    image: IMAGES.mensFormal,
    featured: true,
  },
  {
    id: 'mens-double-monk',
    name: 'The Double Monk',
    collection: 'mens',
    collectionLabel: "Men's Formal",
    origin: 'Hand-finished',
    description:
      'Twin brushed-brass buckles over a clean plain vamp: a confident alternative to laces for business and evening wear.',
    materials: 'Box calf, leather lining',
    construction: 'Goodyear welted',
    lastShape: 'Elongated chisel toe',
    finishes: ['Dark Brown', 'Black'],
    image: IMAGES.mensFormal,
    imagePosition: 'object-right',
  },
  {
    id: 'mens-wholecut-derby',
    name: 'The Wholecut Derby',
    collection: 'mens',
    collectionLabel: "Men's Formal",
    origin: 'Hand-finished',
    description:
      'An open-laced Derby with a generous fit and a softly rounded toe, made for long days on your feet.',
    materials: 'Full-grain calfskin, cushioned insole',
    construction: 'Blake stitched',
    lastShape: 'Rounded toe',
    finishes: ['Tan', 'Walnut', 'Black'],
    image: IMAGES.mensFormal,
    imagePosition: 'object-left',
  },
  {
    id: 'womens-sculpted-pump',
    name: 'The Sculpted Pump',
    collection: 'womens',
    collectionLabel: "Women's Heels",
    origin: 'Hand-finished',
    description:
      'A pointed-toe pump on a balanced 75mm heel with a cushioned forefoot, elegant from the office to the evening.',
    materials: 'Nappa leather, leather lining',
    construction: 'Cemented, cushioned footbed',
    lastShape: 'Pointed toe',
    finishes: ['Nude', 'Black', 'Burgundy'],
    image: IMAGES.womensHeels,
    featured: true,
  },
  {
    id: 'womens-block-slingback',
    name: 'The Block Slingback',
    collection: 'womens',
    collectionLabel: "Women's Heels",
    origin: 'Hand-finished',
    description:
      'A slingback with an adjustable strap and a stable 50mm block heel, made for comfortable all-day wear.',
    materials: 'Suede upper, leather lining',
    construction: 'Cemented, memory-foam footbed',
    lastShape: 'Soft square toe',
    finishes: ['Taupe', 'Black', 'Cognac'],
    image: IMAGES.womensHeels,
    imagePosition: 'object-right',
  },
  {
    id: 'sneakers-court-classic',
    name: 'The Court Classic',
    collection: 'sneakers',
    collectionLabel: 'Luxury Sneakers',
    origin: 'Hand-finished',
    description:
      'A minimal low-top sneaker with tonal stitching and a cushioned cupsole that works with tailoring and denim.',
    materials: 'Soft-touch calfskin, padded collar',
    construction: 'Stitched cupsole',
    lastShape: 'Rounded toe',
    finishes: ['White', 'Off-White', 'Black'],
    image: IMAGES.luxurySneakers,
    featured: true,
  },
  {
    id: 'sneakers-weekend-runner',
    name: 'The Weekend Runner',
    collection: 'sneakers',
    collectionLabel: 'Luxury Sneakers',
    origin: 'Hand-finished',
    description:
      'A lightweight suede-and-leather runner with a shock-absorbing sole, made for travel and long walks.',
    materials: 'Suede and calfskin panels',
    construction: 'Cemented EVA sole',
    lastShape: 'Athletic toe',
    finishes: ['Grey', 'Navy', 'Sand'],
    image: IMAGES.luxurySneakers,
    imagePosition: 'object-right',
  },
  {
    id: 'loafers-penny',
    name: 'The Penny Loafer',
    collection: 'loafers',
    collectionLabel: 'Loafers & Moccasins',
    origin: 'Hand-finished',
    description:
      'A classic penny loafer with a hand-sewn apron and a flexible sole that softens to the foot with every wear.',
    materials: 'Polished calfskin, leather lining',
    construction: 'Sacchetto stitched',
    lastShape: 'Moccasin toe',
    finishes: ['Cognac', 'Dark Brown', 'Black'],
    image: IMAGES.mensFormal,
    imagePosition: 'object-left',
    featured: true,
  },
  {
    id: 'loafers-driver',
    name: 'The Suede Driver',
    collection: 'loafers',
    collectionLabel: 'Loafers & Moccasins',
    origin: 'Hand-finished',
    description:
      'A soft, unstructured driving moccasin with a rubber-pebble sole, made for relaxed weekends.',
    materials: 'Reverse suede, unlined',
    construction: 'Hand-sewn moccasin',
    lastShape: 'Rounded moccasin toe',
    finishes: ['Tobacco', 'Navy', 'Olive'],
    image: IMAGES.mensFormal,
    imagePosition: 'object-center',
  },
  {
    id: 'ethnic-royal-mojari',
    name: 'The Royal Mojari',
    collection: 'ethnic',
    collectionLabel: 'Ethnic & Festive',
    origin: 'Handcrafted',
    description:
      'A hand-embroidered mojari with a cushioned insole, made to pair with sherwanis and kurtas for weddings and festivals.',
    materials: 'Leather upper with zari embroidery',
    construction: 'Hand-stitched',
    lastShape: 'Traditional curled toe',
    finishes: ['Gold', 'Maroon', 'Ivory'],
    image: IMAGES.lifestyle,
  },
  {
    id: 'ethnic-festive-jutti',
    name: 'The Festive Jutti',
    collection: 'ethnic',
    collectionLabel: 'Ethnic & Festive',
    origin: 'Handcrafted',
    description:
      'A lightweight embellished jutti with a padded footbed, comfortable through long celebrations.',
    materials: 'Leather upper with thread and bead work',
    construction: 'Hand-stitched',
    lastShape: 'Pointed toe',
    finishes: ['Rose Gold', 'Silver', 'Red'],
    image: IMAGES.lifestyle,
    imagePosition: 'object-right',
  },
  {
    id: 'sandals-everyday-slide',
    name: 'The Everyday Slide',
    collection: 'sandals',
    collectionLabel: 'Sandals & Slides',
    origin: 'Hand-finished',
    description:
      'A wide-strap leather slide on a contoured footbed, made for warm days and easy everyday wear.',
    materials: 'Vegetable-tanned leather',
    construction: 'Cemented rubber outsole',
    lastShape: 'Open toe, contoured footbed',
    finishes: ['Tan', 'Brown', 'Black'],
    image: IMAGES.womensHeels,
    imagePosition: 'object-bottom',
  },
  {
    id: 'sandals-strappy-flat',
    name: 'The Strappy Flat Sandal',
    collection: 'sandals',
    collectionLabel: 'Sandals & Slides',
    origin: 'Hand-finished',
    description:
      'A slim-strap flat sandal with an adjustable ankle buckle and a cushioned sole.',
    materials: 'Nappa leather straps',
    construction: 'Stitched and cemented',
    lastShape: 'Open toe',
    finishes: ['Nude', 'Gold', 'Black'],
    image: IMAGES.womensHeels,
    imagePosition: 'object-center',
  },
];

// ---------------------------------------------------------------------------
// Why choose us
// ---------------------------------------------------------------------------

export interface WhyChoosePillar {
  number: string;
  title: string;
  description: string;
}

export const WHY_CHOOSE_PILLARS: WhyChoosePillar[] = [
  {
    number: '01',
    title: 'Genuine Leather',
    description:
      'Full-grain calfskin, suede, and nappa selected for character, durability, and a finish that ages gracefully.',
  },
  {
    number: '02',
    title: 'Comfort by Design',
    description:
      'Cushioned footbeds, balanced heels, and anatomical lasts so every pair feels as good as it looks.',
  },
  {
    number: '03',
    title: 'Personal Fitting',
    description:
      'Visit our store for a personal fitting and expert advice on the right size, style, and finish for you.',
  },
  {
    number: '04',
    title: 'Care for Years',
    description:
      'Welted constructions that can be resoled, plus guidance on care so your favourite pairs last for years.',
  },
];

// ---------------------------------------------------------------------------
// Gallery
// ---------------------------------------------------------------------------

export type GalleryPhotoCategory = 'Footwear' | 'Atelier' | 'Lifestyle';

export interface GalleryPhoto {
  id: string;
  title: string;
  caption: string;
  category: GalleryPhotoCategory;
  credit: string;
  image: string;
  /** Grid span classes used in the "All" gallery view. */
  aspectClass: string;
}

export const GALLERY_PHOTOS: GalleryPhoto[] = [
  {
    id: 'gallery-hero',
    title: 'The Signature Edit',
    caption: 'A curated selection of our finest leather silhouettes.',
    category: 'Footwear',
    credit: 'Vivek Footwear Studio',
    image: IMAGES.hero,
    aspectClass: 'md:col-span-2 md:row-span-2',
  },
  {
    id: 'gallery-atelier',
    title: 'At the Workbench',
    caption: 'Hand-finishing a welted sole, one stitch at a time.',
    category: 'Atelier',
    credit: 'Atelier Archive',
    image: IMAGES.atelier,
    aspectClass: 'md:row-span-2',
  },
  {
    id: 'gallery-mens',
    title: 'Formal Classics',
    caption: 'Polished Oxfords and Derbies for formal occasions.',
    category: 'Footwear',
    credit: 'Vivek Footwear Studio',
    image: IMAGES.mensFormal,
    aspectClass: '',
  },
  {
    id: 'gallery-lifestyle',
    title: 'Everyday Elegance',
    caption: 'Our footwear, styled for life beyond the showroom.',
    category: 'Lifestyle',
    credit: 'Editorial Series',
    image: IMAGES.lifestyle,
    aspectClass: 'md:col-span-2',
  },
  {
    id: 'gallery-heels',
    title: 'The Evening Heel',
    caption: 'Sculpted heels balanced for comfort and poise.',
    category: 'Footwear',
    credit: 'Vivek Footwear Studio',
    image: IMAGES.womensHeels,
    aspectClass: '',
  },
  {
    id: 'gallery-sneakers',
    title: 'Weekend Ease',
    caption: 'Minimal leather sneakers for relaxed travel.',
    category: 'Lifestyle',
    credit: 'Editorial Series',
    image: IMAGES.luxurySneakers,
    aspectClass: 'md:col-span-2',
  },
];

// ---------------------------------------------------------------------------
// Testimonials
// ---------------------------------------------------------------------------

export interface Testimonial {
  id: string;
  quote: string;
  author: string;
  role: string;
  organization: string;
  silhouetteNote: string;
}

export const TESTIMONIALS: Testimonial[] = [
  {
    id: 'testimonial-1',
    quote:
      'I bought Oxfords for my wedding and still wear them to the office every week. Comfortable from day one and they still look new.',
    author: 'Rahul S.',
    role: 'Patron',
    organization: 'Etawah',
    silhouetteNote: 'The Heritage Oxford',
  },
  {
    id: 'testimonial-2',
    quote:
      'Finally heels I can wear through a full day of functions. The staff helped me find the perfect fit and colour.',
    author: 'Priya K.',
    role: 'Patron',
    organization: 'Lakhna',
    silhouetteNote: 'The Sculpted Pump',
  },
  {
    id: 'testimonial-3',
    quote:
      'Great quality, honest advice, and a wide range for the whole family. This is the only footwear store we visit now.',
    author: 'Amit V.',
    role: 'Patron',
    organization: 'Etawah',
    silhouetteNote: 'The Court Classic',
  },
];
