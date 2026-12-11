import { badgeStyleFor } from "@/data/atelier";

/** A product's existing catalogue badge, in the Atelier's refined treatment. */
const ProductBadge = ({ badge }: { badge?: string }) => {
  if (!badge) return null;
  const s = badgeStyleFor(badge);
  return (
    <span className="at-badge" style={{ backgroundColor: s.bg, color: s.fg }}>
      {badge}
    </span>
  );
};

export default ProductBadge;
