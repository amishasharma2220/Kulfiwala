/**
 * Sweet Memories: the three editorial campaign photographs on the homepage.
 *
 * These are atmospheric campaign images only. They must never replace the
 * catalogue, menu, cart, checkout or Private Tasting Room product imagery.
 *
 * Each photograph keeps its original Gemini provenance mark in the
 * bottom-right corner. `desktopAnchor` is the vertical crop position used
 * in the 820 px desktop band; it was chosen per image so the mark always
 * stays inside the frame (tablet shows the full 3:4 frame, mobile keeps a
 * bottom-anchored 4:5 crop). The WebP files are derivatives of untouched
 * PNG masters and are never upscaled.
 */
export interface MemoryStory {
  key: string;
  theme: string;
  prompt: string;
  alt: string;
  /** native size of the master, which sets the largest derivative */
  width: number;
  height: number;
  /** widths available as /images/sweet-memories/<key>-<w>.webp */
  widths: number[];
  /** vertical object-position on desktop, in percent */
  desktopAnchor: number;
}

export const MEMORY_COPY = "Everyone has a kulfi memory. Tell us yours, and with your permission we may share it here.";

export const MEMORY_STORIES: MemoryStory[] = [
  {
    key: "childhood-summers",
    theme: "Childhood summers",
    prompt: "Was it the bell of the kulfi cart on a long summer afternoon?",
    alt: "A Malai kulfi on a brass plate by a sunlit window, with a child's hand reaching for it.",
    width: 864,
    height: 1152,
    widths: [432, 780, 864],
    desktopAnchor: 85,
  },
  {
    key: "moments-together",
    theme: "Moments together",
    prompt: "A wedding, a festival, an evening out with family?",
    alt: "Kesar, Pista and Malai kulfis on brass plates on a festive family table, with several hands reaching in.",
    width: 864,
    height: 1152,
    widths: [432, 780, 864],
    desktopAnchor: 85,
  },
  {
    key: "little-indulgences",
    theme: "Little indulgences",
    prompt: "Or a small treat you keep just for yourself?",
    alt: "A Rose kulfi with a few rose petals on a brass plate on a dark wooden side table, beside an open book and a vintage upholstered reading chair.",
    width: 1728,
    height: 2304,
    widths: [432, 780, 864, 1728],
    desktopAnchor: 100,
  },
];

export const memorySrc = (s: MemoryStory, w: number) => `/images/sweet-memories/${s.key}-${w}.webp`;
export const memorySrcSet = (s: MemoryStory) => s.widths.map((w) => `${memorySrc(s, w)} ${w}w`).join(", ");
export const memoryThumb = (s: MemoryStory) => memorySrc(s, 160);
