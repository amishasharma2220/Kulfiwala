/**
 * Flavour slider configuration ("Find your flavour" on the homepage).
 *
 * Each entry describes one cinematic scene. The animation system in
 * components/flavours/FlavourSlider.tsx is fully data-driven, so adding Mango,
 * Rose, Paan… means supplying assets and appending an entry here: nothing in
 * the slider code is specific to these two flavours.
 *
 * Name, price and description shown on the slide come from the real catalogue
 * (data/products.tsx) through `productId`, so they can never drift from the
 * menu or from what the backend charges.
 *
 * Coordinates
 * - The kulfi lives in a 16:9 "scene frame" (the same frame as the optional
 *   motion video). `kulfi.cx/cy/w` are fractions of that frame, which lets a
 *   transparent kulfi sit pixel-exact on top of the kulfi inside the video.
 * - Ingredients are placed in % of the full-screen stage; `w` is in vmin.
 * - `layer` sets depth: back (behind the big type, slowest), mid, front
 *   (in front of the kulfi, fastest, slightly out of focus).
 */

export type FlavourLayer = "back" | "mid" | "front";

export interface FlavourIngredient {
  src: string;
  x: number;
  y: number;
  w: number;
  rot: number;
  layer: FlavourLayer;
  /** also shown on phones (phones get a lighter composition) */
  phone?: boolean;
  /** entrance style: "flutter" drifts down with a sway (petals), "spin" turns
   *  gently into place (buds); default is a straight parallax glide */
  enter?: "flutter" | "spin";
  /** idle personality once settled: "sway" rocks gently (leaves, petals, strands),
   *  "spin" turns slowly and continuously, "tumble" rolls like heavier fruit,
   *  "heavy" is a slow weighty half-turn (chocolate chunks), "flow" is a long
   *  lazy drift for ribbons of melted chocolate; default is a soft bob */
  idle?: "sway" | "spin" | "tumble" | "heavy" | "flow";
}

export interface FlavourVideo {
  src: string;
  /** smaller encode used on narrow screens */
  srcSmall?: string;
  /** poster and static fallback (same framing as the video) */
  poster: string;
}

export interface Flavour {
  key: string;
  /** catalogue id in data/products.tsx (and sku in backend/data/products.js) */
  productId: string;
  /** short display name for the flavour list ("Classic Malai") */
  label: string;
  /** big type behind the product: two words part around the kulfi; a single
   *  word (second entry "") sits whole behind it */
  title: [string, string];
  /** phones show the title above the kulfi: rejoin a word that was only split
   *  to part around it ("Man" + "go" -> "Mango") */
  joinTitleOnPhone?: boolean;
  headline: string;
  theme: {
    /** stage background */
    bg: string;
    /** soft glow behind the product */
    highlight: string;
    /** copy and controls (keep >= 4.5:1 against bg) */
    ink: string;
    /** oversized title colour, if it should differ from ink (large text, 3:1) */
    title?: string;
    /** text on ink-filled controls (cart button, hovered arrows); default cream */
    onInk?: string;
    /** light type on a dark stage: the title lightens (screen) instead of
     *  darkening (multiply) whatever passes behind it */
    dark?: boolean;
  };
  /** cx/cy/w: fractions of the 16:9 scene frame; rot: fine alignment in degrees */
  kulfi: { src: string; width: number; height: number; alt: string; cx: number; cy: number; w: number; rot?: number };
  ingredients: FlavourIngredient[];
  /** optional motion layer, revealed once the slide has settled */
  video?: FlavourVideo;
  /** softer, slower ingredient entrances and idle drift (e.g. floral scenes) */
  gentle?: boolean;
}

const story = (n: string) => `/story/ingredients/${n}.webp`;
const malai = (n: string) => `/flavours/malai/ingredients/${n}.webp`;
const mango = (n: string) => `/flavours/mango/ingredients/${n}.webp`;
const rose = (n: string) => `/flavours/rose/ingredients/${n}.webp`;
const paan = (n: string) => `/flavours/paan/ingredients/${n}.webp`;
const choc = (n: string) => `/flavours/chocolate/ingredients/${n}.webp`;

export const flavours: Flavour[] = [
  {
    key: "kesar-pista",
    label: "Kesar Pista",
    productId: "19",
    title: ["Kesar", "Pista"],
    headline: "A royal indulgence.",
    theme: { bg: "#E9C66F", highlight: "#F5D77F", ink: "#79501D" },
    kulfi: {
      src: "/story/signature-kulfi.webp",
      width: 459,
      height: 988,
      alt: "Kesar pista kulfi on a wooden stick, topped with crushed pistachio and saffron strands",
      cx: 0.5,
      cy: 0.513,
      w: 0.2168,
    },
    ingredients: [
      { src: story("pista-01"), x: 29, y: 22, w: 9, rot: -24, layer: "mid", phone: true, idle: "spin" },
      { src: story("pista-04"), x: 71, y: 28, w: 8, rot: 32, layer: "mid", phone: true, idle: "spin" },
      { src: story("pista-07"), x: 79, y: 62, w: 12, rot: -18, layer: "front", idle: "spin" },
      { src: story("pista-02"), x: 61, y: 13, w: 6, rot: 64, layer: "back", idle: "spin" },
      { src: story("pista-12"), x: 36, y: 60, w: 3.5, rot: 20, layer: "mid", phone: true },
      { src: story("pista-16"), x: 44, y: 11, w: 1.6, rot: 0, layer: "back" },
      { src: story("pista-20"), x: 58, y: 77, w: 1.4, rot: 0, layer: "back", phone: true },
      { src: story("kesar-01"), x: 23, y: 42, w: 11, rot: -12, layer: "front", idle: "sway" },
      { src: story("kesar-02"), x: 74, y: 45, w: 8, rot: 22, layer: "mid", phone: true, idle: "sway" },
      { src: story("kesar-07"), x: 41, y: 81, w: 7, rot: 12, layer: "back", idle: "sway" },
      { src: story("kesar-13"), x: 66, y: 20, w: 6, rot: 80, layer: "back", idle: "sway" },
      { src: story("elaichi-01"), x: 65, y: 71, w: 8, rot: -25, layer: "mid", phone: true },
      { src: story("elaichi-05"), x: 34, y: 31, w: 5, rot: 70, layer: "back" },
      { src: story("elaichi-10"), x: 58, y: 57, w: 2.6, rot: 40, layer: "mid" },
    ],
  },
  {
    key: "classic-malai",
    label: "Classic Malai",
    productId: "6",
    title: ["Classic", "Malai"],
    headline: "The timeless classic.",
    // background matched to the motion video's own backdrop so it melts in
    theme: { bg: "#F4EDE0", highlight: "#FFF4DB", ink: "#76503A" },
    kulfi: {
      src: "/flavours/malai/malai-kulfi.webp",
      width: 459,
      height: 989,
      alt: "Classic malai kulfi on a wooden stick",
      // measured against malai-motion.mp4 (silhouette overlap 99%)
      cx: 0.5009,
      cy: 0.513,
      w: 0.2168,
      rot: -0.45,
    },
    ingredients: [
      { src: malai("elaichi-pod-a"), x: 29, y: 24, w: 8, rot: -20, layer: "mid", phone: true, idle: "sway" },
      { src: malai("elaichi-open-a"), x: 76, y: 60, w: 10, rot: 18, layer: "front", idle: "sway" },
      { src: malai("elaichi-pod-b"), x: 66, y: 15, w: 6, rot: 40, layer: "back", idle: "sway" },
      { src: malai("elaichi-open-b"), x: 70, y: 36, w: 7, rot: -30, layer: "mid", phone: true, idle: "sway" },
      { src: malai("elaichi-seed"), x: 41, y: 13, w: 3, rot: 20, layer: "back", phone: true },
      { src: malai("drop-a"), x: 33, y: 47, w: 4.5, rot: 8, layer: "mid", phone: true },
      { src: malai("drop-b"), x: 40, y: 79, w: 4, rot: -8, layer: "back" },
      { src: malai("drop-c"), x: 22, y: 38, w: 5.5, rot: 6, layer: "front" },
      { src: malai("splash-a"), x: 62, y: 78, w: 12, rot: 0, layer: "back", phone: true },
      { src: malai("splash-b"), x: 36, y: 64, w: 10, rot: -4, layer: "mid" },
    ],
    video: {
      src: "/flavours/malai/malai-motion.mp4",
      srcSmall: "/flavours/malai/malai-motion-960.mp4",
      poster: "/flavours/malai/malai-scene.webp",
    },
  },
  {
    key: "mango",
    label: "Mango",
    productId: "4",
    title: ["Mango", "Kulfi"],
    headline: "A taste of Indian summer.",
    // background matched to mango-motion.mp4's own backdrop so its feathered
    // edge disappears; deeper ink keeps the copy above 4.5:1 on it
    theme: { bg: "#DA9B37", highlight: "#EDB651", ink: "#5E2A04", title: "#984A0C" },
    kulfi: {
      src: "/flavours/mango/mango-kulfi.webp",
      width: 459,
      height: 989,
      alt: "Mango kulfi on a wooden stick",
      // measured against the stable frames of mango-motion.mp4 (outline overlap 98.5%)
      cx: 0.5009,
      cy: 0.5159,
      w: 0.2212,
      rot: 0.05,
    },
    ingredients: [
      { src: mango("cube-a"), x: 30, y: 24, w: 8, rot: -14, layer: "mid", phone: true, idle: "tumble" },
      { src: mango("slice-a"), x: 77, y: 62, w: 13, rot: -20, layer: "front", idle: "sway" },
      { src: mango("cube-b"), x: 64, y: 14, w: 5.5, rot: 22, layer: "back", idle: "tumble" },
      { src: mango("slice-c"), x: 71, y: 34, w: 10, rot: 28, layer: "mid", phone: true, idle: "sway" },
      { src: mango("splash-a"), x: 37, y: 71, w: 12, rot: -8, layer: "back" },
      { src: mango("splash-b"), x: 63, y: 74, w: 12, rot: 10, layer: "mid" },
      { src: mango("cube-c"), x: 42, y: 12, w: 4, rot: 10, layer: "back", phone: true, idle: "tumble" },
      { src: mango("cube-d"), x: 22, y: 42, w: 9, rot: 30, layer: "front", idle: "tumble" },
      { src: mango("slice-b"), x: 33, y: 52, w: 9, rot: -30, layer: "mid", phone: true, idle: "sway" },
      { src: mango("drop-a"), x: 26, y: 62, w: 3, rot: 0, layer: "mid" },
      { src: mango("drop-b"), x: 58, y: 9, w: 2.6, rot: 0, layer: "back" },
      { src: mango("drop-c"), x: 74, y: 50, w: 2.8, rot: 0, layer: "mid", phone: true },
      { src: mango("drop-d"), x: 47, y: 86, w: 2.4, rot: 0, layer: "back" },
    ],
    video: {
      // frames 128-176 of the supplied clip played forward then back: the only
      // stretch where the video's kulfi holds the exact pose of mango-kulfi.webp
      src: "/flavours/mango/mango-motion.mp4",
      srcSmall: "/flavours/mango/mango-motion-960.mp4",
      poster: "/flavours/mango/mango-scene.webp",
    },
  },
  {
    key: "rose",
    label: "Rose",
    productId: "3",
    title: ["Rose", "Kulfi"],
    headline: "A delicate floral indulgence.",
    // background matched to rose-motion.mp4's own dusty-rose backdrop; deeper
    // ink keeps the copy above 4.5:1 on it, the big title keeps #852D4F
    theme: { bg: "#D49E8D", highlight: "#EBC3B8", ink: "#5C1A33", title: "#852D4F" },
    gentle: true,
    kulfi: {
      src: "/flavours/rose/rose-kulfi.webp",
      width: 459,
      height: 988,
      alt: "Rose kulfi on a wooden stick",
      // the video's kulfi is stationary (max 0.11 px drift over all 192 frames)
      cx: 0.5009,
      cy: 0.5149,
      w: 0.2212,
      rot: 0.05,
    },
    ingredients: [
      { src: rose("petal-a"), x: 28, y: 24, w: 9, rot: -18, layer: "mid", phone: true, enter: "flutter", idle: "sway" },
      { src: rose("petal-b"), x: 78, y: 60, w: 12, rot: 24, layer: "front", enter: "flutter", idle: "sway" },
      { src: rose("petal-c"), x: 64, y: 13, w: 6, rot: 40, layer: "back", enter: "flutter", idle: "sway" },
      { src: rose("petal-d"), x: 72, y: 34, w: 8, rot: -30, layer: "mid", phone: true, enter: "flutter", idle: "sway" },
      { src: rose("petal-e"), x: 37, y: 79, w: 7, rot: 15, layer: "back", enter: "flutter", idle: "sway" },
      { src: rose("petal-f"), x: 21, y: 44, w: 10, rot: -40, layer: "front", enter: "flutter", idle: "sway" },
      { src: rose("bud-a"), x: 33, y: 53, w: 6, rot: -20, layer: "mid", phone: true, enter: "spin", idle: "spin" },
      { src: rose("bud-b"), x: 42, y: 12, w: 4.5, rot: 15, layer: "back", enter: "spin", idle: "spin" },
      { src: rose("bud-c"), x: 66, y: 72, w: 6, rot: 25, layer: "mid", phone: true, enter: "spin", idle: "spin" },
      { src: rose("splash-a"), x: 60, y: 77, w: 14, rot: -6, layer: "back" },
      { src: rose("splash-b"), x: 38, y: 65, w: 13, rot: 8, layer: "mid" },
      { src: rose("drop-a"), x: 75, y: 48, w: 2.6, rot: 0, layer: "mid", phone: true },
      { src: rose("drop-b"), x: 57, y: 9, w: 2.4, rot: 0, layer: "back" },
      { src: rose("drop-c"), x: 26, y: 64, w: 2.2, rot: 0, layer: "mid" },
      // the fourth drop on the sheet carried a generator mark, so a clean one is reused
      { src: rose("drop-b"), x: 47, y: 88, w: 2.8, rot: 12, layer: "back" },
    ],
    video: {
      src: "/flavours/rose/rose-motion.mp4",
      srcSmall: "/flavours/rose/rose-motion-960.mp4",
      poster: "/flavours/rose/rose-scene.webp",
    },
  },
  {
    key: "meetha-paan",
    label: "Meetha Paan",
    productId: "8",
    title: ["Meetha", "Paan"],
    headline: "A refreshing Indian tradition.",
    // matched to the lighter sage of paan-motion.mp4 (the dark emerald scene
    // would leave a visible rectangle around the video); deep emerald type
    // bg = the video's own colour where its soft edge fades out (sampled)
    theme: { bg: "#7D9076", highlight: "#A9BA9C", ink: "#071C12", title: "#173F2B" },
    kulfi: {
      src: "/flavours/paan/paan-kulfi.webp",
      width: 457,
      height: 986,
      alt: "Meetha paan kulfi on a wooden stick",
      // the video's kulfi is stationary (max 0.21 px drift over all 190 frames)
      cx: 0.5001,
      cy: 0.5149,
      w: 0.2202,
      rot: 0.05,
    },
    ingredients: [
      { src: paan("leaf-a"), x: 28, y: 24, w: 9, rot: -20, layer: "mid", phone: true, enter: "flutter", idle: "sway" },
      { src: paan("leaf-b"), x: 78, y: 60, w: 12, rot: 30, layer: "front", enter: "flutter", idle: "sway" },
      { src: paan("leaf-c"), x: 64, y: 13, w: 6, rot: 50, layer: "back", enter: "flutter", idle: "sway" },
      { src: paan("leaf-d"), x: 72, y: 34, w: 8, rot: -35, layer: "mid", phone: true, enter: "flutter", idle: "sway" },
      { src: paan("leaf-e"), x: 37, y: 79, w: 7, rot: 15, layer: "back", enter: "flutter", idle: "sway" },
      { src: paan("leaf-f"), x: 21, y: 44, w: 10, rot: -50, layer: "front", enter: "flutter", idle: "sway" },
      { src: paan("gulkand-a"), x: 33, y: 53, w: 5.5, rot: 0, layer: "mid", phone: true },
      { src: paan("gulkand-c"), x: 66, y: 72, w: 5.5, rot: -10, layer: "mid", phone: true },
      { src: paan("splash-a"), x: 60, y: 77, w: 14, rot: -6, layer: "back" },
      { src: paan("splash-b"), x: 38, y: 65, w: 13, rot: 8, layer: "mid" },
      { src: paan("tutti-a"), x: 75, y: 48, w: 2.6, rot: 15, layer: "mid", phone: true, enter: "spin", idle: "spin" },
      { src: paan("tutti-b"), x: 57, y: 9, w: 2.2, rot: -20, layer: "back", enter: "spin", idle: "spin" },
      { src: paan("tutti-c"), x: 26, y: 64, w: 2.4, rot: 30, layer: "mid", enter: "spin", idle: "spin" },
      { src: paan("tutti-e"), x: 47, y: 88, w: 2.4, rot: 10, layer: "back", enter: "spin", idle: "spin" },
      { src: paan("tutti-g"), x: 84, y: 28, w: 3, rot: -15, layer: "front", enter: "spin", idle: "spin" },
      { src: paan("drop-c"), x: 69, y: 22, w: 2.4, rot: 0, layer: "mid" },
    ],
    video: {
      src: "/flavours/paan/paan-motion.mp4",
      srcSmall: "/flavours/paan/paan-motion-960.mp4",
      poster: "/flavours/paan/paan-scene.webp",
    },
  },
  {
    key: "chocolate",
    label: "Chocolate",
    productId: "5",
    title: ["Chocolate", "Kulfi"],
    headline: "Pure chocolate indulgence.",
    // bg = the video's own colour where its soft edge fades out (sampled from
    // the r 0.72 to 0.95 ring of every frame); champagne type on the dark stage
    theme: { bg: "#331A0D", highlight: "#75432D", ink: "#F1D5B5", title: "#E9C6A2", onInk: "#2D160F", dark: true },
    kulfi: {
      src: "/flavours/chocolate/chocolate-kulfi.webp",
      width: 450,
      height: 986,
      alt: "Chocolate kulfi on a wooden stick",
      // the source clip turns the kulfi 1.5 degrees over 8 s; the encode
      // counter-rotates every frame so it holds still (max 0.4 px drift)
      cx: 0.4982,
      cy: 0.5136,
      w: 0.2134,
      rot: -0.154,
    },
    ingredients: [
      { src: choc("ribbon-a"), x: 31, y: 66, w: 30, rot: -10, layer: "back", phone: true, idle: "flow" },
      { src: choc("ribbon-b"), x: 71, y: 34, w: 17, rot: 24, layer: "back", idle: "flow" },
      { src: choc("ribbon-c"), x: 70, y: 76, w: 22, rot: -6, layer: "back", idle: "flow" },
      { src: choc("chunk-a"), x: 24, y: 28, w: 11, rot: -12, layer: "mid", phone: true, idle: "heavy" },
      { src: choc("chunk-b"), x: 79, y: 62, w: 13, rot: 18, layer: "front", idle: "heavy" },
      { src: choc("chunk-c"), x: 63, y: 15, w: 7.5, rot: 30, layer: "back", idle: "heavy" },
      { src: choc("chunk-d"), x: 17, y: 71, w: 10, rot: -25, layer: "front", idle: "heavy" },
      { src: choc("curl-a"), x: 74, y: 24, w: 11, rot: -15, layer: "mid", phone: true, idle: "tumble" },
      { src: choc("curl-b"), x: 35, y: 84, w: 10, rot: 12, layer: "mid", idle: "tumble" },
      { src: choc("curl-c"), x: 30, y: 45, w: 8, rot: 20, layer: "mid", idle: "tumble" },
      { src: choc("bean-a"), x: 66, y: 52, w: 5, rot: 35, layer: "mid", phone: true, idle: "sway" },
      { src: choc("bean-b"), x: 38, y: 16, w: 4.2, rot: -40, layer: "back", idle: "sway" },
      { src: choc("bean-c"), x: 85, y: 44, w: 5.5, rot: 10, layer: "front", idle: "sway" },
      { src: choc("drop-a"), x: 59, y: 70, w: 2.6, rot: 0, layer: "mid", phone: true },
      { src: choc("drop-b"), x: 44, y: 30, w: 1.6, rot: 0, layer: "back" },
      { src: choc("drop-c"), x: 81, y: 15, w: 2.4, rot: 0, layer: "mid" },
      { src: choc("drop-d"), x: 22, y: 56, w: 2.2, rot: 0, layer: "back" },
    ],
    video: {
      src: "/flavours/chocolate/chocolate-motion.mp4",
      srcSmall: "/flavours/chocolate/chocolate-motion-960.mp4",
      poster: "/flavours/chocolate/chocolate-scene.webp",
    },
    gentle: true,
  },
];
