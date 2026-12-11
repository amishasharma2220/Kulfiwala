/**
 * The Kulfi Atelier: presentation metadata for the Menu's product listing.
 *
 * Presentation only. Product ids, names, prices, categories, badges and the
 * catalogue descriptions stay in data/products.tsx (the modal still shows
 * the catalogue description); cart quantities live in CartContext. Nothing
 * here duplicates them.
 *
 * - accents: each collection's accent. `text` is a darker variant of `base`
 *   that keeps small text at WCAG AA (≥ 4.5:1) on the Menu's ivory (#F8F4EB).
 * - badges: refined styles for the badges the catalogue already assigns.
 * - lines: short editorial lines for the cards. PROPOSED COPY: each one only
 *   rephrases the product's own catalogue description (no new ingredients,
 *   methods or claims); the business should approve the wording.
 * - highlights: ingredients named in each product's catalogue description,
 *   and nothing else. (data/ingredients.ts is marked unverified, so it is
 *   deliberately not used here.)
 */

export interface Accent {
  base: string;
  text: string;
}

export const accents: Record<string, Accent> = {
  Classic: { base: "#A58A58", text: "#806B44" },
  Fruity: { base: "#D5A14D", text: "#8A6832" },
  Floral: { base: "#C58D9D", text: "#8B646F" },
  Modern: { base: "#89614B", text: "#89614B" },
  Fusion: { base: "#81935F", text: "#65744B" },
  Premium: { base: "#B69B6A", text: "#7F6C4A" },
};
const neutralAccent: Accent = { base: "#A58A58", text: "#806B44" };
export const accentFor = (category: string) => accents[category] ?? neutralAccent;

export const collectionLabel = (category: string) => `The ${category} Collection`;

export interface BadgeStyle {
  bg: string;
  fg: string;
}

/** keyed by the catalogue's badge text */
export const badgeStyles: Record<string, BadgeStyle> = {
  Bestseller: { bg: "#E8DCC2", fg: "#6E5833" },
  "Chef's Pick": { bg: "#3B291B", fg: "#FFF9ED" },
  New: { bg: "#EAD5DB", fg: "#7E4A5B" },
  Trending: { bg: "#DCE3CE", fg: "#52653C" },
  Royal: { bg: "#D9C39A", fg: "#654B27" },
  Popular: { bg: "#EFE6D6", fg: "#6B5633" },
};
/** any other badge the catalogue uses (currently "Seasonal") */
export const neutralBadge: BadgeStyle = { bg: "#ECE6DC", fg: "#5E5140" };
export const badgeStyleFor = (badge: string) => badgeStyles[badge] ?? neutralBadge;

/** by product id */
export const lines: Record<string, string> = {
  "1": "Rich, nutty and timelessly indulgent.",
  "2": "Royal saffron, finished with almonds.",
  "6": "Traditional, creamy and softly spiced.",
  "10": "Aromatic, with a fragrant twist.",
  "12": "Creamy and generously nutty.",
  "19": "Saffron and pistachio, together.",
  "17": "Luscious, layered and golden.",
  "4": "Fresh, sunny and seasonal.",
  "9": "Fresh and fruity, with real fruit.",
  "13": "Light, delicate and refreshing.",
  "15": "Seasonal, creamy and sweet.",
  "18": "Tropical, with shredded coconut.",
  "3": "Delicately fragrant. Beautifully creamy.",
  "7": "Rose petal jam, finished with mukhwas.",
  "5": "Rich, dark and indulgent.",
  "16": "Caramel warmth with a crunch.",
  "8": "An unexpected twist on an Indian tradition.",
  "14": "Luxurious fig, with a honey drizzle.",
  "11": "Generously loaded. Truly royal.",
};

/** by product id: only ingredients the catalogue description names */
export const highlights: Record<string, string[]> = {
  "1": ["Pistachio", "Crushed nuts"],
  "2": ["Saffron", "Almonds"],
  "6": ["Malai", "Cardamom"],
  "10": ["Cardamom"],
  "12": ["Almond", "Sliced nuts"],
  "19": ["Saffron", "Pistachios"],
  "17": ["Rabri"],
  "4": ["Alphonso mango"],
  "9": ["Strawberry pieces"],
  "13": ["Litchi"],
  "15": ["Custard apple"],
  "18": ["Shredded coconut"],
  "3": ["Rose petals"],
  "7": ["Gulkand", "Mukhwas"],
  "5": ["Dark chocolate"],
  "16": ["Caramel", "Crunchy bits"],
  "8": ["Betel leaf", "Gulkand", "Tutti-frutti"],
  "14": ["Fig", "Honey"],
  "11": ["Pistachios", "Almonds", "Cashews", "Raisins"],
};

/** the Fusion spotlight's longer line; it restates the catalogue description */
export const spotlightCopy: Record<string, string> = {
  "8": "Betel leaf, gulkand and colourful tutti-frutti come together in a creamy kulfi.",
};

/** columns for the adaptive grid, from the number of products shown (see AtelierProductGrid) */
export const columnsFor = (n: number) => {
  if (n <= 4) return Math.max(n, 1);
  if (n % 4 === 1 && n % 3 !== 1) return 3; // 5, 9: avoid a lone last card
  if (n % 4 === 2 && n % 3 === 0) return 3; // 6: 3+3 rather than 4+2
  return 4;
};
