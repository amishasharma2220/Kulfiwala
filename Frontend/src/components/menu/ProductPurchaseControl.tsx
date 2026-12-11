import { Minus, Plus } from "lucide-react";
import { useCart } from "@/context/CartContext";
import type { Product } from "@/data/products";

/**
 * Add to bag, then an inline quantity stepper, for one product.
 *
 * The cart (CartContext) is the only source of truth: the number shown is
 * read from it on every render, and every change goes through its own
 * functions, so the card, the cart drawer, the cart page and the product
 * detail modal always agree, and the saved cart persists as before.
 * - Add to bag uses addItem, exactly like the previous Add button (so the
 *   cart drawer still opens on the first add).
 * - The stepper uses updateQuantity; at zero it removes the line and the
 *   button returns to Add to bag. Each press reads the latest quantity.
 * The catalogue has no stock or option data, so there are no limits or
 * required choices to enforce here.
 */
const ProductPurchaseControl = ({ product }: { product: Product }) => {
  const { items, addItem, updateQuantity } = useCart();
  const qty = items.find((i) => (i._id || i.id) === product.id)?.quantity ?? 0;

  if (qty === 0) {
    return (
      <button
        type="button"
        className="at-buy"
        onClick={() => addItem({ id: product.id, name: product.name, price: product.price, image: product.image })}
        aria-label={`Add ${product.name} to cart`}
      >
        <span>Add to bag</span>
        <Plus className="at-buy-icon" aria-hidden="true" />
      </button>
    );
  }

  return (
    <div className="at-buy at-qty" role="group" aria-label={`${product.name} in your bag`}>
      <button
        type="button"
        className="at-qty-btn"
        onClick={() => updateQuantity(product.id, qty - 1)}
        aria-label={qty === 1 ? `Remove ${product.name} from bag` : `Remove one ${product.name}`}
      >
        <Minus aria-hidden="true" />
      </button>
      <span className="at-qty-count" aria-live="polite">
        {qty} in bag
      </span>
      <button
        type="button"
        className="at-qty-btn"
        onClick={() => updateQuantity(product.id, qty + 1)}
        aria-label={`Add one more ${product.name}`}
      >
        <Plus aria-hidden="true" />
      </button>
    </div>
  );
};

export default ProductPurchaseControl;
