import type { CSSProperties } from "react";
import { Link } from "react-router-dom";
import ProductPurchaseControl from "@/components/menu/ProductPurchaseControl";
import { collectionLabel } from "@/data/atelier";
import { displayName, productFor, roomPath, type Room } from "@/data/tastingRoom";

/**
 * A plain stacked view of one flavour for windows smaller than the
 * validated desktop layouts (phones, tablets, short laptop windows). It
 * reuses the room's colours and copy and the menu's own Add to bag control,
 * so buying works exactly as it does on the menu. It is an interim safe
 * layout, not the tasting-room design for small screens.
 */
const TastingRoomFallback = ({ room, prev, next }: { room: Room; prev: Room; next: Room }) => {
  const product = productFor(room);
  const t = room.tokens;
  const vars = {
    "--ink": t.ink,
    "--ink2": t.ink2,
    "--label": t.label,
    "--accent": t.accent,
    "--focus": t.focus,
    "--trf-bg": room.background,
    "--trf-shadow": room.kulfi.dropShadow,
    // the menu's purchase control, in this room's button colours
    "--ff-espresso": t.btnBg,
    "--ff-cocoa": t.btnBg,
    "--ff-gold": t.focus,
    "--at-cream": t.btnFg,
  } as CSSProperties;

  return (
    <div className="trf" style={vars}>
      <div className="trf-inner">
        <Link to="/menu" className="trf-back">
          ← Back to menu
        </Link>
        <div className="trf-figure">
          <img src={room.kulfi.src} alt={product.name} decoding="async" />
        </div>
        <p className="tr-label">{collectionLabel(product.category)}</p>
        <h1 className="trf-title">{displayName(product)}</h1>
        <p className="tr-desc">{room.description}</p>
        <ul className="tr-notes" aria-label="Tasting notes">
          {room.notes.map((n) => (
            <li key={n}>{n}</li>
          ))}
        </ul>
        <p className="tr-price">
          <span className="sr-only">Price </span>₹{product.price}
        </p>
        <div className="trf-buy">
          <ProductPurchaseControl product={product} />
        </div>
        <details className="trf-story">
          <summary>The full story</summary>
          <p>{room.story}</p>
        </details>
        <nav className="trf-nav" aria-label="Flavours">
          <Link to={roomPath(prev.key)}>← {displayName(productFor(prev))}</Link>
          <Link to={roomPath(next.key)}>{displayName(productFor(next))} →</Link>
        </nav>
      </div>
    </div>
  );
};

export default TastingRoomFallback;
