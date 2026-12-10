/**
 * "The Art of Kulfi Making" (homepage, after the Features strip).
 *
 * One continuous, scroll-scrubbed kulfi commercial in seven stages. The
 * pictures are a pre-rendered WebP frame sequence (public/craft/seq), built
 * offline from the approved campaign photographs and videos onto one ivory
 * set; components/craft/ArtOfKulfiMaking.tsx draws them on a canvas and swaps
 * the copy below as the reader scrolls.
 *
 * `from` is where each stage starts on the commercial's own timeline (0 to 1).
 * The frames were rendered against these numbers, so change them together.
 *
 * The copy is proposed marketing copy. Lines that describe how the kulfi is
 * actually made (slow simmering, traditional moulds, slow freezing) need the
 * business to confirm them before publishing.
 */

export interface CraftStage {
  key: string;
  heading: string;
  body: string;
  /** start of the stage on the commercial timeline, 0 to 1 */
  from: number;
  /** a still of the stage, used when the animation is off */
  still: { alt: string };
}

export const craftStages: CraftStage[] = [
  {
    key: "purity",
    heading: "It begins with purity.",
    body: "Every indulgence begins with something pure.",
    from: 0,
    still: { alt: "Milk poured from a hammered brass jug into a brass kadhai" },
  },
  {
    key: "time",
    heading: "Good things take time.",
    body: "Slowly simmered for a rich, creamy texture.",
    from: 0.14,
    still: { alt: "Milk in a brass kadhai, stirred with a wooden ladle" },
  },
  {
    key: "tradition",
    heading: "Infused with tradition.",
    body: "Saffron, pistachios and aromatic cardamom.",
    from: 0.28,
    still: { alt: "Saffron strands, pistachios and green cardamom falling into the kadhai" },
  },
  {
    key: "poured",
    heading: "Poured with care.",
    body: "Carefully poured into traditional moulds.",
    from: 0.44,
    still: { alt: "The thickened milk poured from the kadhai into a rack of metal kulfi moulds" },
  },
  {
    key: "patience",
    heading: "Patience makes perfection.",
    body: "Slowly frozen into a timeless indulgence.",
    from: 0.6,
    still: { alt: "A rack of frosted kulfi moulds, filled and set" },
  },
  {
    key: "unveiling",
    heading: "The moment of unveiling.",
    body: "A little moment worth waiting for.",
    from: 0.74,
    still: { alt: "A single kulfi sliding out of its upturned mould" },
  },
  {
    key: "every-bite",
    heading: "Tradition, in every bite.",
    body: "Slowly crafted. Richly infused. A timeless taste of India.",
    from: 0.88,
    still: { alt: "A saffron and pistachio kulfi with pistachios and saffron strands around it" },
  },
];

/** the frame sequences; only one set is downloaded, chosen by the layout */
export const craftFrames = {
  desktop: { dir: "/craft/seq/desktop", count: 300, width: 1280, height: 720 },
  mobile: { dir: "/craft/seq/mobile", count: 200, width: 720, height: 720 },
} as const;

export type CraftFrameSet = keyof typeof craftFrames;

export const craftFrameSrc = (set: CraftFrameSet, i: number) =>
  `${craftFrames[set].dir}/${String(i + 1).padStart(3, "0")}.webp`;

export const craftStillSrc = (set: CraftFrameSet, i: number) => `/craft/stills/${set}/${i + 1}.webp`;
