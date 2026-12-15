/**
 * The Private Tasting Room: one room per flavour, all driven by rooms.json.
 *
 * rooms.json holds presentation only: the colour world, the kulfi placement,
 * the ingredient composition and the editorial copy for each room, all in
 * the 1440 × 900 design frame. Names, prices and categories are NOT stored
 * there: they are read from the catalogue (data/products.tsx) through
 * productId, so prices keep one source of truth.
 *
 * stage06-movement.json holds the documented movement envelopes and
 * coordinated movement groups for the next stage. It is kept with the data
 * but is deliberately not imported anywhere yet: nothing in the rooms moves.
 */
import data from "./rooms.json";
import { products, type Product } from "@/data/products";
import { ROOM_KEYS } from "./media";

export { ROOM_MEDIA, roomSupported, roomPath } from "./media";

export type DepthLayer = "distant" | "rear" | "main" | "foreground" | "fine";

export interface RoomIngredient {
  id: string;
  src: string;
  layer: DepthLayer;
  /** top-left of the image box and its size, in design px */
  x: number;
  y: number;
  w: number;
  h: number;
  /** transform origin (centre of the visible alpha bounds), px inside the box */
  ox: number;
  oy: number;
  rot: number;
  opacity: number;
  /** normalised anchor inside the ingredient stage, and size relative to the kulfi */
  nx: number;
  ny: number;
  sizeRelKulfi: number;
}

export interface RoomTokens {
  ink: string;
  ink2: string;
  label: string;
  btnBg: string;
  btnFg: string;
  navActive: string;
  navInactive: string;
  progress: string;
  progressTrack: string;
  focus: string;
  accent: string;
}

export interface Room {
  key: string;
  productId: string;
  background: string;
  tokens: RoomTokens;
  shadowRgb: string;
  kulfi: { src: string; x: number; y: number; w: number; h: number; dropShadow: string };
  suspension: { x: number; y: number; w: number; h: number; opacity: number };
  preview: string;
  title: { size: number; lines: string[] };
  description: string;
  notes: string[];
  story: string;
  ingredients: RoomIngredient[];
}

export interface LayerStyle {
  z: number;
  opacity: number;
  blur: number;
  shadow: string;
}

export const DESIGN = data.designFrame as { width: number; height: number };
export const LAYERS = data.layers as Record<DepthLayer, LayerStyle>;
export const ROOMS = data.rooms as Room[];

export const COLLECTIONS = ["Classic", "Fruity", "Floral", "Modern", "Fusion", "Premium"] as const;

for (const r of ROOMS) {
  if (ROOM_KEYS[r.productId] !== r.key) throw new Error(`Tasting room key map is out of step for ${r.key}`);
}

const byKey = new Map(ROOMS.map((r, i) => [r.key, i]));
const byProduct = new Map(ROOMS.map((r) => [r.productId, r.key]));

export const roomIndex = (key: string) => byKey.get(key) ?? -1;
export const roomAt = (i: number) => ROOMS[(i + ROOMS.length) % ROOMS.length];
export const roomKeyForProduct = (productId: string) => byProduct.get(productId);

export const productFor = (room: Room): Product => {
  const p = products.find((x) => x.id === room.productId);
  if (!p) throw new Error(`Tasting room ${room.key} has no catalogue product ${room.productId}`);
  return p;
};

/** catalogue name without the trailing " Kulfi" (Kesar Kulfi → Kesar) */
export const displayName = (p: Product) => p.name.replace(/ Kulfi$/, "");

export const firstRoomOf = (category: string) => ROOMS.find((r) => productFor(r).category === category);

/** every image a room draws, for preloading */
export const roomImages = (room: Room) => [room.kulfi.src, ...room.ingredients.map((i) => i.src)];

