import { useState, type CSSProperties } from "react";
import type { Product } from "@/data/products";
import { useNavigate } from "react-router-dom";
import ProductDetailModal from "@/components/ProductDetailModal";
import { roomPathForProduct, roomSupported } from "@/data/tastingRoom/media";
import ProductBadge from "@/components/menu/ProductBadge";
import ProductPurchaseControl from "@/components/menu/ProductPurchaseControl";
import { accentFor, collectionLabel, highlights, lines } from "@/data/atelier";

/**
 * The Kulfi Atelier product card: photograph, badge, collection label, name,
 * editorial line, ingredient highlights, price, Add to bag and a Discover
 * link. The photograph and the name open the existing product detail modal;
 * Discover opens the flavour's Private Tasting Room on supported desktop
 * windows (and the modal elsewhere); the purchase control is a separate sibling,
 * so buying never opens the modal.
 */
const AtelierProductCard = ({ product, eager = false }: { product: Product; eager?: boolean }) => {
  const [open, setOpen] = useState(false);
  const navigate = useNavigate();
  // Discover opens this flavour's Private Tasting Room on desktop windows the
  // rooms are validated for; elsewhere it keeps opening the detail modal
  const discover = () => {
    const path = roomPathForProduct(product.id);
    if (path && roomSupported()) navigate(path);
    else setOpen(true);
  };
  const accent = accentFor(product.category);
  const notes = highlights[product.id];

  return (
    <article
      className="at-card group"
      style={{ "--at-accent": accent.base, "--at-accent-text": accent.text } as CSSProperties}
      aria-labelledby={`at-name-${product.id}`}
    >
      <button type="button" className="at-photo" onClick={() => setOpen(true)} aria-label={`View details for ${product.name}`}>
        <img
          src={product.image}
          alt={`${product.name} on a brass plate`}
          width={1024}
          height={1024}
          loading={eager ? "eager" : "lazy"}
          decoding="async"
        />
      </button>

      <div className="at-info">
        <div className="at-badge-slot">
          <ProductBadge badge={product.badge} />
        </div>
        <p className="at-label">{collectionLabel(product.category)}</p>
        <h3 id={`at-name-${product.id}`} className="at-name">
          <button type="button" onClick={() => setOpen(true)} className="at-name-btn">
            {product.name}
          </button>
        </h3>
        <p className="at-line">{lines[product.id] ?? product.description}</p>
        {notes && (
          <p className="at-notes">
            <span className="at-dot" aria-hidden="true" />
            {notes.join(" · ")}
          </p>
        )}

        <div className="at-foot">
          <p className="at-price">
            <span className="sr-only">Price </span>₹{product.price}
          </p>
          <ProductPurchaseControl product={product} />
          <button type="button" className="at-discover" onClick={discover}>
            Discover this flavour<span className="sr-only">: {product.name}</span>
          </button>
        </div>
      </div>

      <ProductDetailModal product={product} open={open} onOpenChange={setOpen} />
    </article>
  );
};

export default AtelierProductCard;
