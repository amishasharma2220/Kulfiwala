/**
 * "The Signature Six" (homepage, after the flavour slider).
 *
 * The six kulfis open from a closed bunch into a fan, then their ingredients
 * appear around them. Everything here is data: components/signature/SignatureSix.tsx
 * has no flavour-specific code.
 *
 * Product name, price and description come from the catalogue
 * (data/products.tsx) and the kulfi cut-out from the flavour slider
 * (data/flavours.ts), both through `flavourKey`, so nothing is duplicated.
 *
 * Units
 * - Every kulfi cut-out is the same 459 x 988 frame with the same lean baked
 *   in: the top already tilts 16.6 degrees to the left (see BAKED_TILT). Angles
 *   below are the final angle you see (negative = top tilts left).
 * - Sizes and offsets are in "kh", the height of one kulfi on screen.
 * - fan.x is a fraction of the fan's span (FAN_SPAN kulfi-heights wide) from
 *   its centre; fan.y is in kh (positive = lower).
 * - The fan follows the art-direction reference: angles a little gentler than
 *   the brief's -30/-18/-5 because the reference reads that way.
 * - Ingredient x/y are in kh from the kulfi's centre, in screen space.
 */

export const BAKED_TILT = -16.6;

export interface SignatureIngredient {
  src: string;
  x: number;
  y: number;
  /** width in kh */
  w: number;
  rot: number;
  /** behind the kulfis or in front of them */
  depth: "back" | "front";
  /** also used in the two-row phone/tablet layout, where it sits in the gap
   *  between two kulfis (x/y/w then come from `row`) */
  row?: { x: number; y: number; w: number };
}

export interface SignatureKulfi {
  flavourKey: string;
  /** short name under the kulfi */
  label: string;
  /** final fan placement on wide screens */
  fan: { x: number; y: number; angle: number; z: number };
  /** the closed bunch it opens from (x/y in kh from the fan centre) */
  bunch: { x: number; y: number; angle: number };
  /** two-row layout on phones and portrait tablets */
  row: { row: 0 | 1; col: 0 | 1 | 2 };
  ingredients: SignatureIngredient[];
}

const story = (n: string) => `/story/ingredients/${n}.webp`;
const f = (flavour: string, n: string) => `/flavours/${flavour}/ingredients/${n}.webp`;

export const signatureSix: SignatureKulfi[] = [
  {
    flavourKey: "kesar-pista",
    label: "Kesar Pista",
    fan: { x: -0.385, y: 0.165, angle: -26, z: 1 },
    bunch: { x: -0.3, y: 0.05, angle: -9 },
    row: { row: 0, col: 0 },
    // pistachios and saffron gathered low, outside the fan
    ingredients: [
      { src: story("pista-05"), x: -0.25, y: 0.05, w: 0.11, rot: -20, depth: "front", row: { x: 0.29, y: -0.3, w: 0.15 } },
      { src: story("pista-07"), x: -0.3, y: 0.19, w: 0.1, rot: 12, depth: "front" },
      { src: story("pista-01"), x: -0.17, y: 0.3, w: 0.1, rot: 34, depth: "front" },
      { src: story("kesar-02"), x: -0.26, y: 0.36, w: 0.1, rot: -24, depth: "back" },
    ],
  },
  {
    flavourKey: "classic-malai",
    label: "Classic Malai",
    fan: { x: -0.232, y: 0.02, angle: -15, z: 2 },
    bunch: { x: -0.18, y: 0.0, angle: -6 },
    row: { row: 0, col: 1 },
    // cardamom in the upper gap beside Kesar Pista
    ingredients: [
      { src: f("malai", "elaichi-pod-a"), x: -0.3, y: -0.47, w: 0.1, rot: -30, depth: "back", row: { x: 0.28, y: 0.16, w: 0.12 } },
      { src: f("malai", "elaichi-pod-b"), x: -0.35, y: -0.33, w: 0.09, rot: 24, depth: "back" },
      { src: f("malai", "elaichi-seed"), x: -0.24, y: -0.58, w: 0.04, rot: 0, depth: "back" },
    ],
  },
  {
    flavourKey: "mango",
    label: "Mango",
    fan: { x: -0.075, y: -0.07, angle: -4, z: 3 },
    bunch: { x: -0.06, y: -0.04, angle: -2 },
    row: { row: 0, col: 2 },
    // a few cubes falling just above the top
    ingredients: [
      { src: f("mango", "cube-a"), x: -0.24, y: -0.5, w: 0.09, rot: 10, depth: "back", row: { x: -0.29, y: -0.3, w: 0.12 } },
      { src: f("mango", "cube-b"), x: -0.28, y: -0.35, w: 0.08, rot: -14, depth: "back" },
      { src: f("mango", "cube-d"), x: -0.13, y: -0.58, w: 0.055, rot: 22, depth: "back" },
    ],
  },
  {
    flavourKey: "rose",
    label: "Rose",
    fan: { x: 0.075, y: -0.07, angle: 4, z: 3 },
    bunch: { x: 0.06, y: -0.04, angle: 2 },
    row: { row: 1, col: 0 },
    // petals drifting off the top
    ingredients: [
      { src: f("rose", "petal-b"), x: 0.12, y: -0.58, w: 0.09, rot: -24, depth: "back", row: { x: 0.29, y: -0.3, w: 0.15 } },
      { src: f("rose", "petal-c"), x: 0.26, y: -0.51, w: 0.11, rot: 12, depth: "back" },
      { src: f("rose", "petal-e"), x: 0.27, y: -0.36, w: 0.09, rot: 40, depth: "back" },
    ],
  },
  {
    flavourKey: "meetha-paan",
    label: "Meetha Paan",
    fan: { x: 0.232, y: 0.02, angle: 15, z: 2 },
    bunch: { x: 0.18, y: 0.0, angle: 6 },
    row: { row: 1, col: 1 },
    // betel leaf, gulkand and tutti-frutti in the upper gap beside Chocolate
    ingredients: [
      { src: f("paan", "leaf-b"), x: 0.34, y: -0.43, w: 0.15, rot: -12, depth: "back", row: { x: 0.26, y: 0.16, w: 0.14 } },
      { src: f("paan", "gulkand-a"), x: 0.3, y: -0.28, w: 0.085, rot: 0, depth: "back" },
      { src: f("paan", "tutti-a"), x: 0.22, y: -0.52, w: 0.035, rot: 15, depth: "back" },
      { src: f("paan", "tutti-c"), x: 0.4, y: -0.3, w: 0.035, rot: -20, depth: "back" },
    ],
  },
  {
    flavourKey: "chocolate",
    label: "Chocolate",
    fan: { x: 0.385, y: 0.165, angle: 26, z: 1 },
    bunch: { x: 0.3, y: 0.05, angle: 9 },
    row: { row: 1, col: 2 },
    // chunks and a curl gathered low, outside the fan
    ingredients: [
      { src: f("chocolate", "chunk-a"), x: 0.26, y: 0.06, w: 0.1, rot: 16, depth: "front", row: { x: -0.29, y: -0.3, w: 0.13 } },
      { src: f("chocolate", "chunk-c"), x: 0.2, y: 0.21, w: 0.11, rot: -10, depth: "front" },
      { src: f("chocolate", "curl-c"), x: 0.09, y: 0.34, w: 0.1, rot: 4, depth: "front" },
    ],
  },
];

/** visible angle of the three kulfis in each row of the two-row layout */
export const ROW_ANGLES = [-10, 0, 10] as const;
