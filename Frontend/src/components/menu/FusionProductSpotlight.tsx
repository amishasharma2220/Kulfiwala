import { useState, type CSSProperties } from "react";
import type { Product } from "@/data/products";
import { useNavigate } from "react-router-dom";
import ProductDetailModal from "@/components/ProductDetailModal";
import { roomPathForProduct, roomSupported } from "@/data/tastingRoom/media";
import ProductBadge from "@/components/menu/ProductBadge";
import ProductPurchaseControl from "@/components/menu/ProductPurchaseControl";
import { accentFor, collectionLabel, highlights, lines, spotlightCopy } from "@/data/atelier";

/**
 * The Fusion collection's single flavour, presented as a featured dessert
 * rather than one card in an empty grid. Shares the badge, purchase control
 * and modal with the cards; reads the name, price and badge from the
 * catalogue.
 */
const FusionProductSpotlight = ({ product }: { product: Product }) => {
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
      className="at-spot"
      style={{ "--at-accent": accent.base, "--at-accent-text": accent.text } as CSSProperties}
      aria-labelledby={`at-spot-${product.id}`}
    >
      <button type="button" className="at-photo at-spot-photo" onClick={() => setOpen(true)} aria-label={`View details for ${product.name}`}>
        <img src={product.image} alt={`${product.name} on a brass plate`} width={1024} height={1024} decoding="async" />
      </button>

      <div className="at-spot-info">
        <div className="at-spot-meta">
          <p className="at-label">{collectionLabel(product.category)}</p>
          <ProductBadge badge={product.badge} />
        </div>
        <h3 id={`at-spot-${product.id}`} className="at-spot-name">
          <button type="button" onClick={() => setOpen(true)} className="at-name-btn">
            {product.name}
          </button>
        </h3>
        <p className="at-spot-line">{lines[product.id] ?? product.description}</p>
        <span className="at-rule" aria-hidden="true" />
        <p className="at-spot-copy">{spotlightCopy[product.id] ?? product.description}</p>
        {notes && (
          <p className="at-notes at-spot-notes">
            <span className="at-dot" aria-hidden="true" />
            {notes.join(" · ")}
          </p>
        )}
        <p className="at-price at-spot-price">
          <span className="sr-only">Price </span>₹{product.price}
        </p>
        <ProductPurchaseControl product={product} />
        <button type="button" className="at-discover" onClick={discover}>
          Discover this flavour<span className="sr-only">: {product.name}</span>
        </button>
      </div>

      <ProductDetailModal product={product} open={open} onOpenChange={setOpen} />
    </article>
  );
};

export default FusionProductSpotlight;
