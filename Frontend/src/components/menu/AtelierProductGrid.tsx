import type { CSSProperties } from "react";
import type { Product } from "@/data/products";
import AtelierProductCard from "@/components/menu/AtelierProductCard";
import { columnsFor } from "@/data/atelier";

/**
 * A centred, adaptive grid. The number of columns follows the number of
 * products actually shown (after category and search), not the category
 * name, and incomplete rows are centred, with no placeholder cards:
 * 19 → 4+4+4+4+3, 7 → 4+3, 5 → 3+2, 6 → 3+3, 3 → 3, 2 → a pair, 1 → one card.
 * Narrower screens wrap to fewer columns and stay centred; phones use two.
 */
const AtelierProductGrid = ({ products }: { products: Product[] }) => (
  <ul className="at-grid" style={{ "--at-cols": columnsFor(products.length) } as CSSProperties}>
    {products.map((p, i) => (
      <li key={p.id} className="at-cell">
        <AtelierProductCard product={p} eager={i < 4} />
      </li>
    ))}
  </ul>
);

export default AtelierProductGrid;
