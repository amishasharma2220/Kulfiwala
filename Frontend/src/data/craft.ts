/**
 * "The Art of Kulfi Making" (homepage, after the Features strip).
 *
 * Four chapters, each one approved campaign photograph (public/craft, 4:3,
 * 1152 x 864) with its copy. components/craft/ArtOfKulfiMaking.tsx renders
 * them; nothing there is chapter-specific.
 *
 * The copy is proposed marketing copy. Lines that describe how the kulfi is
 * actually made (fresh milk, slow simmering, made by hand, traditional moulds)
 * need the business to confirm them before publishing.
 */

export interface CraftChapter {
  key: string;
  /** "THE INGREDIENTS" (the number is added from the position) */
  label: string;
  heading: string;
  body: string;
  image: { src: string; alt: string; width: number; height: number };
}

const photo = (name: string, alt: string) => ({ src: `/craft/${name}.webp`, alt, width: 1152, height: 864 });

export const craftChapters: CraftChapter[] = [
  {
    key: "ingredients",
    label: "The Ingredients",
    heading: "It begins with purity.",
    body: "Fresh milk. Fragrant spices. Carefully selected ingredients. Every great kulfi begins with the simplest things.",
    image: photo(
      "craft-01-ingredients",
      "Milk poured from a hammered brass jug into a brass kadhai, with saffron, pistachios and green cardamom on a stone counter",
    ),
  },
  {
    key: "slow-craft",
    label: "The Slow Craft",
    heading: "Good things take time.",
    body: "Slowly simmered to develop the rich, unmistakably creamy texture that makes traditional kulfi so special.",
    image: photo("craft-02-slow-craft", "Milk simmering in a brass kadhai over a stove, stirred with a wooden spoon"),
  },
  {
    key: "tradition",
    label: "The Tradition",
    heading: "Crafted by hand. Rooted in heritage.",
    body: "Carefully poured into traditional moulds, carrying forward the timeless art of Indian kulfi making.",
    image: photo("craft-03-tradition", "Hands pouring the thickened milk from a brass lota into a rack of metal kulfi moulds"),
  },
  {
    key: "final-indulgence",
    label: "The Final Indulgence",
    heading: "Worth every moment.",
    body: "Rich, creamy and unmistakably Indian. A little indulgence, perfected with patience and made to be savoured.",
    image: photo(
      "craft-04-final-indulgence",
      "Two saffron and pistachio kulfis on a brass plate, with the kulfi moulds in the background",
    ),
  },
];
