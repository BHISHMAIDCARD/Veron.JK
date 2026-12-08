export type ApparelCategory = 'women' | 'men';
export type ApparelSize = 'XS' | 'S' | 'M' | 'L' | 'XL';
export type ApparelSubcategory = 'Outerwear' | 'Tailoring' | 'Knitwear' | 'Trousers' | 'Skirts';

export interface ProductColor {
  name: string;
  hex: string;
}

export interface ProductImage {
  src: string;
  alt: string;
  position?: string;
}

export interface Product {
  id: string;
  slug: string;
  name: string;
  category: ApparelCategory;
  subcategory: ApparelSubcategory;
  collection: string;
  price: number;
  isNewArrival: boolean;
  isFeatured: boolean;
  isTrending: boolean;
  tag?: string;
  material: string;
  fit: string;
  origin: string;
  description: string;
  details: string[];
  care: string[];
  sizes: ApparelSize[];
  colors: ProductColor[];
  images: ProductImage[];
}

export const IMAGES = {
  heroAtelier: '/src/assets/images/hero_campaign_atelier_1796655503093.jpg',
  womenCamelCoat: '/src/assets/images/women_camel_overcoat_1796655501483.jpg',
  womenNoirTailoring: '/src/assets/images/women_noir_tailoring_1796655503617.jpg',
  womenCashmereKnit: '/src/assets/images/women_cashmere_knit_1796655504335.jpg',
  menCharcoalOvercoat: '/src/assets/images/men_charcoal_overcoat_1796655506756.jpg',
  menOatmealKnit: '/src/assets/images/men_oatmeal_knit_1796655504511.jpg',
} as const;

export const PRODUCTS: Product[] = [
  {
    id: 'vrn-w-camel-coat',
    slug: 'double-breasted-camel-wool-coat',
    name: 'Double-Breasted Camel Wool Coat',
    category: 'women',
    subcategory: 'Outerwear',
    collection: 'Autumn / Winter 2026',
    price: 420,
    isNewArrival: true,
    isFeatured: true,
    isTrending: true,
    tag: 'Signature Piece',
    material: '100% Double-Faced Virgin Wool',
    fit: 'Relaxed Dropped Shoulder',
    origin: 'Tailored in Porto, Portugal',
    description:
      'Cut from heavyweight double-faced virgin wool with hand-finished internal seams, this elongated coat drapes effortlessly over fine knitwear and wide tailoring.',
    details: [
      'Hand-stitched double-faced construction with unlined fluidity',
      'Notched architectural lapel and horn-effect tonal buttons',
      'Deep welt patch pockets and back walking vent',
      'Model is 178 cm / 5\'10" and wears size S',
    ],
    care: ['Specialist dry clean only', 'Steam lightly to refresh wool fibers', 'Store on a wide wooden hanger'],
    sizes: ['XS', 'S', 'M', 'L', 'XL'],
    colors: [
      { name: 'Warm Camel', hex: '#B48A5E' },
      { name: 'Oatmeal', hex: '#D8CFC2' },
      { name: 'Obsidian', hex: '#1A1A1A' },
    ],
    images: [
      {
        src: IMAGES.womenCamelCoat,
        alt: 'Double-Breasted Camel Wool Coat front lookbook view',
        position: 'object-top',
      },
      {
        src: IMAGES.womenCamelCoat,
        alt: 'Double-Breasted Camel Wool Coat lapel and wool texture detail',
        position: 'object-[50%_35%] scale-125',
      },
      {
        src: IMAGES.heroAtelier,
        alt: 'Autumn Winter Atelier Outerwear Campaign',
        position: 'object-[70%_25%]',
      },
    ],
  },
  {
    id: 'vrn-m-charcoal-overcoat',
    slug: 'tailored-charcoal-merino-overcoat',
    name: 'Tailored Charcoal Merino Overcoat',
    category: 'men',
    subcategory: 'Outerwear',
    collection: 'Monochrome Tailoring',
    price: 460,
    isNewArrival: true,
    isFeatured: true,
    isTrending: true,
    tag: 'Signature Piece',
    material: '90% Virgin Wool, 10% Cashmere',
    fit: 'Structured Straight Silhouette',
    origin: 'Tailored in Biella, Italy',
    description:
      'Engineered with a sharp peak lapel and clean concealed placket, this charcoal overcoat balances Italian worsted structure with the soft loft of brushed cashmere.',
    details: [
      'Italian milled wool-cashmere melton (540 gsm)',
      'Half-canvas chest construction for natural shoulder drape',
      'Full cupro twill lining with twin interior welt pockets',
      'Model is 187 cm / 6\'1" and wears size M',
    ],
    care: ['Dry clean only', 'Brush gently with a garment brush after wear', 'Do not tumble dry'],
    sizes: ['S', 'M', 'L', 'XL'],
    colors: [
      { name: 'Charcoal', hex: '#343638' },
      { name: 'Obsidian', hex: '#141414' },
      { name: 'Stone Gray', hex: '#8F918E' },
    ],
    images: [
      {
        src: IMAGES.menCharcoalOvercoat,
        alt: 'Tailored Charcoal Merino Overcoat studio lookbook',
        position: 'object-top',
      },
      {
        src: IMAGES.menCharcoalOvercoat,
        alt: 'Tailored Charcoal Merino Overcoat shoulder and collar detail',
        position: 'object-[50%_28%] scale-125',
      },
      {
        src: IMAGES.heroAtelier,
        alt: 'Atelier Outerwear Menswear Campaign',
        position: 'object-[58%_22%]',
      },
    ],
  },
  {
    id: 'vrn-w-noir-blazer',
    slug: 'sculpted-noir-wool-blazer',
    name: 'Sculpted Noir Wool Blazer',
    category: 'women',
    subcategory: 'Tailoring',
    collection: 'Monochrome Tailoring',
    price: 310,
    isNewArrival: false,
    isFeatured: true,
    isTrending: true,
    tag: 'Monochrome Edit',
    material: '100% Super 120s Responsible Wool',
    fit: 'Relaxed Boyfriend Tailoring',
    origin: 'Tailored in Porto, Portugal',
    description:
      'A single-breasted blazer defined by crisp squared shoulders, subtle waist shaping, and matte corozo buttons. Designed to pair seamlessly with our wide pleated wool trousers.',
    details: [
      'Breathable Super 120s tropical wool suitable year-round',
      'Single-breasted two-button closure with flap pockets',
      'Interior buttoned pocket and breathable viscose-cupro lining',
      'Model is 177 cm / 5\'9" and wears size S',
    ],
    care: ['Dry clean only', 'Cool iron under pressing cloth', 'Hang immediately after wear'],
    sizes: ['XS', 'S', 'M', 'L', 'XL'],
    colors: [
      { name: 'Obsidian Black', hex: '#141414' },
      { name: 'Slate', hex: '#4B4E52' },
    ],
    images: [
      {
        src: IMAGES.womenNoirTailoring,
        alt: 'Sculpted Noir Wool Blazer full silhouette',
        position: 'object-top',
      },
      {
        src: IMAGES.womenNoirTailoring,
        alt: 'Sculpted Noir Wool Blazer lapel tailoring detail',
        position: 'object-[50%_30%] scale-125',
      },
    ],
  },
  {
    id: 'vrn-m-oatmeal-crewneck',
    slug: 'heavy-ribbed-merino-crewneck',
    name: 'Heavy Ribbed Merino Crewneck',
    category: 'men',
    subcategory: 'Knitwear',
    collection: 'Atelier Knitwear',
    price: 225,
    isNewArrival: true,
    isFeatured: true,
    isTrending: true,
    tag: 'New Season',
    material: '100% Extra-Fine Merino Wool',
    fit: 'Boxy Contemporary Fit',
    origin: 'Knitted in Hawick, Scotland',
    description:
      'Knitted in alternating architectural horizontal and vertical ribs from five-gauge extra-fine merino, delivering rich texture and insulating warmth without bulk.',
    details: [
      '5-gauge dual-directional fisherman rib structure',
      'Double-layered collar rib that retains shape over time',
      'Fully fashioned raglan shoulder seams for clean articulation',
      'Model is 185 cm / 6\'1" and wears size M',
    ],
    care: ['Hand wash cold with wool detergent', 'Reshape and dry flat', 'Fold rather than hang'],
    sizes: ['S', 'M', 'L', 'XL'],
    colors: [
      { name: 'Oatmeal Melange', hex: '#CFC7BA' },
      { name: 'Espresso', hex: '#3B2F2A' },
      { name: 'Charcoal', hex: '#2B2B2B' },
    ],
    images: [
      {
        src: IMAGES.menOatmealKnit,
        alt: 'Heavy Ribbed Merino Crewneck front studio look',
        position: 'object-top',
      },
      {
        src: IMAGES.menOatmealKnit,
        alt: 'Heavy Ribbed Merino Crewneck knit structure close-up',
        position: 'object-[50%_28%] scale-125',
      },
    ],
  },
  {
    id: 'vrn-w-ivory-cashmere',
    slug: 'ribbed-ivory-cashmere-mock-neck',
    name: 'Ribbed Ivory Cashmere Mock-Neck',
    category: 'women',
    subcategory: 'Knitwear',
    collection: 'Atelier Knitwear',
    price: 295,
    isNewArrival: true,
    isFeatured: false,
    isTrending: true,
    tag: 'Limited Run',
    material: '100% Grade-A Inner Mongolian Cashmere',
    fit: 'Relaxed Cropped Volume',
    origin: 'Knitted in Umbria, Italy',
    description:
      'Spun from four-ply Grade-A cashmere in a plush vertical rib, featuring a softly sculpted mock collar and dropped sleeves engineered to drape cleanly over bias-cut silk.',
    details: [
      'Plush 4-ply Grade-A traceable cashmere yarn',
      'Wide ribbed cuffs designed to push up effortlessly',
      'Soft tubular mock neckline that sits neatly without constriction',
      'Model is 176 cm / 5\'9" and wears size S',
    ],
    care: ['Hand wash cold or specialist dry clean', 'Dry flat on towel', 'Use cashmere comb lightly as needed'],
    sizes: ['XS', 'S', 'M', 'L'],
    colors: [
      { name: 'Ivory', hex: '#EFECE6' },
      { name: 'Warm Sand', hex: '#D4C7B4' },
    ],
    images: [
      {
        src: IMAGES.womenCashmereKnit,
        alt: 'Ribbed Ivory Cashmere Mock-Neck editorial portrait',
        position: 'object-top',
      },
      {
        src: IMAGES.womenCashmereKnit,
        alt: 'Ribbed Ivory Cashmere Mock-Neck yarn texture',
        position: 'object-[50%_25%] scale-125',
      },
    ],
  },
  {
    id: 'vrn-w-belted-trench',
    slug: 'architectural-belted-wool-trench',
    name: 'Architectural Belted Wool Trench',
    category: 'women',
    subcategory: 'Outerwear',
    collection: 'Autumn / Winter 2026',
    price: 490,
    isNewArrival: true,
    isFeatured: false,
    isTrending: true,
    tag: 'Atelier Edit',
    material: '100% Compact Melton Wool',
    fit: 'Cinched Longline Silhouette',
    origin: 'Tailored in Milan, Italy',
    description:
      'Reimagining the heritage trench in dense obsidian wool melton with structured storm lapels, buttoned cuff tabs, and a tonal matte-buckle waist belt.',
    details: [
      'Double-breasted front closure with windproof collar hook',
      'Removable self-fabric waist belt with tonal buckle',
      'Structured epaulettes and deep angled welt pockets',
      'Full silk-blend satin lining for effortless layering',
    ],
    care: ['Specialist dry clean only', 'Remove belt before cleaning', 'Steam vertically'],
    sizes: ['XS', 'S', 'M', 'L'],
    colors: [
      { name: 'Obsidian', hex: '#141414' },
      { name: 'Dark Espresso', hex: '#352A26' },
    ],
    images: [
      {
        src: IMAGES.heroAtelier,
        alt: 'Architectural Belted Wool Trench campaign portrait',
        position: 'object-[72%_20%]',
      },
      {
        src: IMAGES.womenNoirTailoring,
        alt: 'Monochrome Tailoring companion styling',
        position: 'object-top',
      },
    ],
  },
  {
    id: 'vrn-m-stone-topcoat',
    slug: 'stone-cashmere-blend-topcoat',
    name: 'Stone Cashmere-Blend Topcoat',
    category: 'men',
    subcategory: 'Outerwear',
    collection: 'Autumn / Winter 2026',
    price: 440,
    isNewArrival: true,
    isFeatured: false,
    isTrending: true,
    tag: 'Atelier Edit',
    material: '85% Virgin Wool, 15% Cashmere',
    fit: 'Tailored Over-Knit Fit',
    origin: 'Tailored in Biella, Italy',
    description:
      'A minimalist single-breasted topcoat rendered in architectural travertine gray. Designed with clean three-button closure and crisp notch lapels for effortless transition from studio to evening.',
    details: [
      'Brushed stone-gray wool-cashmere blend',
      'Clean concealed interior chest pockets',
      'Single center back vent for stride mobility',
      'Model is 186 cm / 6\'1" and wears size M',
    ],
    care: ['Dry clean only', 'Store in breathable garment bag', 'Do not bleach'],
    sizes: ['S', 'M', 'L', 'XL'],
    colors: [
      { name: 'Travertine Gray', hex: '#A7A7A2' },
      { name: 'Charcoal', hex: '#353739' },
    ],
    images: [
      {
        src: IMAGES.heroAtelier,
        alt: 'Stone Cashmere-Blend Topcoat in travertine gallery',
        position: 'object-[58%_18%]',
      },
      {
        src: IMAGES.menCharcoalOvercoat,
        alt: 'Companion charcoal wool coat silhouette',
        position: 'object-top',
      },
    ],
  },
  {
    id: 'vrn-m-espresso-trousers',
    slug: 'double-pleated-espresso-wool-trousers',
    name: 'Double-Pleated Espresso Trousers',
    category: 'men',
    subcategory: 'Trousers',
    collection: 'Monochrome Tailoring',
    price: 195,
    isNewArrival: false,
    isFeatured: false,
    isTrending: true,
    material: '100% Italian Flannel Wool',
    fit: 'Relaxed Tapered Leg',
    origin: 'Tailored in Porto, Portugal',
    description:
      'Cut with deep double forward pleats and an extended waistband tab, these soft brushed wool flannel trousers move fluidly from tailored shirting to heavy knitwear.',
    details: [
      'Mid-weight 320 gsm brushed Italian wool flannel',
      'Extended hook-and-bar waistband with interior brace buttons',
      'Side slant pockets and twin buttoned rear welt pockets',
      'Pressed front crease with subtle ankle taper',
    ],
    care: ['Dry clean only', 'Steam on medium heat', 'Hang by cuff clips'],
    sizes: ['S', 'M', 'L', 'XL'],
    colors: [
      { name: 'Espresso', hex: '#3D312B' },
      { name: 'Obsidian', hex: '#161616' },
      { name: 'Stone', hex: '#8F8B82' },
    ],
    images: [
      {
        src: IMAGES.menOatmealKnit,
        alt: 'Double-Pleated Espresso Trousers tailored drape',
        position: 'object-[50%_75%]',
      },
      {
        src: IMAGES.menCharcoalOvercoat,
        alt: 'Tailored trouser silhouette in obsidian',
        position: 'object-[50%_78%]',
      },
    ],
  },
  {
    id: 'vrn-w-champagne-skirt',
    slug: 'bias-cut-champagne-satin-midi-skirt',
    name: 'Bias-Cut Champagne Satin Skirt',
    category: 'women',
    subcategory: 'Skirts',
    collection: 'Atelier Knitwear',
    price: 185,
    isNewArrival: false,
    isFeatured: false,
    isTrending: false,
    material: '100% Heavyweight Mulberry Silk Satin',
    fit: 'Fluid Bias-Cut Midi',
    origin: 'Crafted in Como, Italy',
    description:
      'Cut on the true bias from luminous 30-momme mulberry silk satin, skimming the silhouette with liquid drape and a concealed elastic interior waist for weightless comfort.',
    details: [
      '30-momme matte-lustre Italian mulberry silk',
      'Clean concealed waistband with invisible side zipper',
      'French interior seams throughout for refined durability',
      'Midi length falling gracefully above the ankle',
    ],
    care: ['Dry clean or hand wash cold in silk wash', 'Steam from reverse side only'],
    sizes: ['XS', 'S', 'M', 'L'],
    colors: [
      { name: 'Champagne', hex: '#D8CBB8' },
      { name: 'Obsidian', hex: '#141414' },
    ],
    images: [
      {
        src: IMAGES.womenCashmereKnit,
        alt: 'Bias-Cut Champagne Satin Skirt fluid drape',
        position: 'object-[50%_78%]',
      },
      {
        src: IMAGES.womenCashmereKnit,
        alt: 'Bias-Cut Champagne Satin Skirt paired with cashmere knit',
        position: 'object-top',
      },
    ],
  },
  {
    id: 'vrn-m-poplin-shirt',
    slug: 'crisp-organic-poplin-tailored-shirt',
    name: 'Crisp Organic Poplin Shirt',
    category: 'men',
    subcategory: 'Tailoring',
    collection: 'Monochrome Tailoring',
    price: 145,
    isNewArrival: false,
    isFeatured: false,
    isTrending: false,
    material: '100% Long-Staple Organic Cotton',
    fit: 'Clean Architectural Fit',
    origin: 'Tailored in Braga, Portugal',
    description:
      'Woven from densely spun two-ply organic cotton poplin with a subtle papery finish, mother-of-pearl buttons, and an unconstructed spread collar designed to wear open or buttoned.',
    details: [
      'High-density 120/2 organic cotton poplin',
      'Genuine mother-of-pearl buttons with single-needle stitching',
      'Curved shirttail hem and squared single-button cuffs',
      'Pre-washed for immediate softness without losing crispness',
    ],
    care: ['Machine wash cold gentle cycle', 'Line dry', 'Warm iron while slightly damp'],
    sizes: ['XS', 'S', 'M', 'L', 'XL'],
    colors: [
      { name: 'Optic White', hex: '#F9F9F7' },
      { name: 'Stone Gray', hex: '#C2C2BD' },
      { name: 'Obsidian', hex: '#181818' },
    ],
    images: [
      {
        src: IMAGES.menCharcoalOvercoat,
        alt: 'Crisp Organic Poplin Shirt styled under charcoal overcoat',
        position: 'object-[50%_26%]',
      },
      {
        src: IMAGES.menCharcoalOvercoat,
        alt: 'Crisp Organic Poplin Shirt full tailored look',
        position: 'object-top',
      },
    ],
  },
];

export const PROMO_CODES: Record<string, { discountRate: number; label: string }> = {
  VERON15: { discountRate: 0.15, label: '15% Atelier Welcome Privilege' },
  WINTER10: { discountRate: 0.1, label: '10% Winter Capsule Privilege' },
};

export function formatPrice(amount: number): string {
  return new Intl.NumberFormat('en-US', {
    style: 'currency',
    currency: 'USD',
    maximumFractionDigits: 0,
  }).format(amount);
}

export function getProductBySlug(slug: string): Product | undefined {
  return PRODUCTS.find((p) => p.slug === slug);
}

export function getProductById(id: string): Product | undefined {
  return PRODUCTS.find((p) => p.id === id);
}
