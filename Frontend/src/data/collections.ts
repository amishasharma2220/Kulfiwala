/**
 * Floating Flavours: the Menu page's collection metadata, in one place.
 *
 * Every collection state on the Menu page (hero photograph, headline,
 * description, flavour count, the active navigation item, the listing title
 * and the filtered products) is driven by a single `category` value.
 * `category` must match `Product.category` in data/products.tsx exactly;
 * "All" shows the whole catalogue.
 *
 * Counts are not written here: they are derived from the catalogue so they
 * can never drift from the products actually shown.
 */
import { products } from "@/data/products";

export interface CollectionHeroImage {
  /** native-size WebP (1493 x 640, the approved 21:9 composition) */
  src: string;
  /** a 960px copy for narrow screens */
  src960: string;
  /**
   * The phone photograph, served below 768px instead of the panoramic one
   * (the browser downloads only one of the two). Either an approved 4:5
   * portrait campaign photograph, or a central square crop of the panoramic
   * photograph (x 426-1066 of 1493, every kulfi, stick and ingredient inside
   * it with at least 40px to spare). Shown in a 4:5 frame on phones.
   */
  mobile?: { src: string; width: number; height: number; square?: boolean };
  alt: string;
}

export interface Collection {
  /** "All" or a Product.category value */
  category: string;
  headline: string;
  description: string;
  /** listing title under the collection navigation */
  listingTitle: string;
  image: CollectionHeroImage;
}

const portrait = (name: string): CollectionHeroImage["mobile"] => ({
  src: `/images/menu/heroes/menu-hero-${name}-mobile.webp`,
  width: 895,
  height: 1120,
});
const square = (name: string): CollectionHeroImage["mobile"] => ({
  src: `/images/menu/heroes/menu-hero-${name}-square.webp`,
  width: 640,
  height: 640,
  square: true,
});

const hero = (name: string, alt: string, mobile?: CollectionHeroImage["mobile"]): CollectionHeroImage => ({
  src: `/images/menu/heroes/menu-hero-${name}.webp`,
  src960: `/images/menu/heroes/menu-hero-${name}-960.webp`,
  mobile,
  alt,
});

export const COLLECTION_EYEBROW = "The Kulfiwala Collection";
export const HERO_WIDTH = 1493;
export const HERO_HEIGHT = 640;

/** in navigation order */
export const collections: Collection[] = [
  {
    category: "All",
    headline: "Tradition, in Every Flavour.",
    description: "From timeless favourites to unexpected indulgences.",
    listingTitle: "Explore Our Flavours",
    image: hero(
      "all-flavours",
      "Kulfis from across the collection floating with their ingredients",
      portrait("all-flavours"),
    ),
  },
  {
    category: "Classic",
    headline: "Timeless by Nature.",
    description: "The flavours that started it all.",
    listingTitle: "The Classic Collection",
    image: hero("classic", "The seven classic kulfis floating: pista, kesar, malai, elaichi, badam, kesar pista and rabri", portrait("classic")),
  },
  {
    category: "Fruity",
    headline: "A Taste of Summer.",
    description: "Naturally fruity. Deliciously creamy.",
    listingTitle: "The Fruity Collection",
    image: hero("fruity", "Mango, strawberry, litchi, sitaphal and coconut kulfis floating with their fruit", portrait("fruity")),
  },
  {
    category: "Floral",
    headline: "Delicately Fragrant.",
    description: "A little floral magic in every bite.",
    listingTitle: "The Floral Collection",
    image: hero("floral", "Rose and gulkand kulfis floating with rose petals and gulkand", square("floral")),
  },
  {
    category: "Modern",
    headline: "A Little More Indulgent.",
    description: "Contemporary favourites, traditionally crafted.",
    listingTitle: "The Modern Collection",
    image: hero("modern", "Chocolate and butterscotch kulfis floating with chocolate curls and butterscotch pieces", square("modern")),
  },
  {
    category: "Fusion",
    headline: "Delightfully Unexpected.",
    description: "A familiar tradition with an unexpected twist.",
    listingTitle: "The Fusion Collection",
    image: hero("fusion", "A meetha paan kulfi floating with betel leaves, gulkand and tutti-frutti", square("fusion")),
  },
  {
    category: "Premium",
    headline: "Indulgence, Perfected.",
    description: "Exceptional ingredients. Unforgettable richness.",
    listingTitle: "The Premium Collection",
    image: hero("premium", "Anjeer and dry fruit royal kulfis floating with figs, cashews, almonds and pistachios", square("premium")),
  },
];

export const collectionFor = (category: string) =>
  collections.find((c) => c.category === category) ?? collections[0];

/** number of products in a collection, from the catalogue itself */
export const productCount = (category: string) =>
  category === "All" ? products.length : products.filter((p) => p.category === category).length;

/** the line under the hero photograph */
export const countLabel = (category: string) => {
  const n = productCount(category);
  if (category === "All") {
    const groups = new Set(products.map((p) => p.category)).size;
    return `${n} Flavours · ${groups} Collections`;
  }
  return `${n} Handcrafted ${n === 1 ? "Flavour" : "Flavours"}`;
};
