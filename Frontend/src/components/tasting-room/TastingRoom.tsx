import { Fragment, useEffect, useId, useRef, useState, type CSSProperties } from "react";
import { Link } from "react-router-dom";
import { useCart } from "@/context/CartContext";
import { collectionLabel } from "@/data/atelier";
import logo from "@/assets/logo.png";
import {
  COLLECTIONS,
  LAYERS,
  ROOMS,
  displayName,
  productFor,
  type Room,
} from "@/data/tastingRoom";

interface Props {
  room: Room;
  index: number;
  prev: Room;
  next: Room;
  scale: number;
  /** viewport height in CSS px (the open story omits its repeated notes below 760) */
  viewportH: number;
  onGo: (key: string) => void;
  onCollection: (category: string) => void;
}

/** Stage 03 minimum text sizes, applied when the layout scales below 1 */
const FLOORS: [string, number, number][] = [
  ["--fs-desc", 22, 18],
  ["--fs-notes", 15, 15],
  ["--fs-label", 13, 12],
  ["--fs-link", 15, 15],
  ["--fs-buy", 14, 14],
  ["--fs-sp", 17, 15],
];

/**
 * One Private Tasting Room at its approved static composition. Every
 * position comes from the room data in the 1440 × 900 design frame; the
 * frame is scaled as a whole by the page, so nothing here is hardcoded
 * per flavour.
 */
const TastingRoom = ({ room, index, prev, next, scale, viewportH, onGo, onCollection }: Props) => {
  const { addItem, totalItems, setIsCartOpen } = useCart();
  const product = productFor(room);
  const nextProduct = productFor(next);
  const prevProduct = productFor(prev);
  const name = displayName(product);
  const [storyOpen, setStoryOpen] = useState(false);
  const toggleRef = useRef<HTMLButtonElement>(null);
  const headRef = useRef<HTMLHeadingElement>(null);
  const reopenFocus = useRef(false);
  const panelId = useId();
  const headId = useId();

  // each flavour opens with its story closed
  useEffect(() => {
    setStoryOpen(false);
  }, [room.key]);

  useEffect(() => {
    if (storyOpen) headRef.current?.focus();
    else if (reopenFocus.current) toggleRef.current?.focus();
    reopenFocus.current = false;
  }, [storyOpen]);

  const closeStory = () => {
    reopenFocus.current = true;
    setStoryOpen(false);
  };

  useEffect(() => {
    if (!storyOpen) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") closeStory();
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [storyOpen]);

  const vars: Record<string, string | number> = { "--tr-s": scale };
  for (const [k, v] of Object.entries(room.tokens)) vars[`--${k}`] = v;
  if (scale < 1) for (const [v, base, floor] of FLOORS) if (base * scale < floor) vars[v] = `${(floor / scale).toFixed(2)}px`;

  const showPanelNotes = viewportH >= 760;
  const category = product.category;

  return (
    <div className="tr" style={{ ...(vars as CSSProperties), background: room.background }}>
      <div className="tr-frame">
        <div className="tr-stage" aria-hidden="true">
          {room.ingredients.map((i) => {
            const L = LAYERS[i.layer];
            const shadow = L.shadow.replace("{rgb}", room.shadowRgb);
            return (
              <img
                key={i.id}
                src={i.src}
                alt=""
                width={Math.round(i.w)}
                height={Math.round(i.h)}
                decoding="async"
                draggable={false}
                style={{
                  left: i.x,
                  top: i.y,
                  width: i.w,
                  height: i.h,
                  zIndex: L.z,
                  transformOrigin: `${i.ox}px ${i.oy}px`,
                  transform: `rotate(${i.rot}deg)`,
                  filter: `${L.blur ? `blur(${L.blur}px) ` : ""}drop-shadow(${shadow})`,
                  opacity: i.opacity,
                }}
              />
            );
          })}
          <div
            style={{
              position: "absolute",
              left: room.suspension.x,
              top: room.suspension.y,
              width: room.suspension.w,
              height: room.suspension.h,
              borderRadius: "50%",
              background: `radial-gradient(closest-side,rgba(${room.shadowRgb},${room.suspension.opacity}),rgba(${room.shadowRgb},${(room.suspension.opacity * 0.4).toFixed(3)}) 55%,rgba(${room.shadowRgb},0))`,
              filter: "blur(6px)",
              zIndex: 3,
            }}
          />
          <img
            src={room.kulfi.src}
            alt=""
            decoding="async"
            fetchPriority="high"
            draggable={false}
            style={{ left: room.kulfi.x, top: room.kulfi.y, height: room.kulfi.h, width: "auto", zIndex: 4, filter: room.kulfi.dropShadow }}
          />
        </div>

        <header className="tr-header">
          <Link to="/menu">← Back to menu</Link>
          <Link to="/" className="tr-logo" aria-label="Kulfiwala home">
            <img src={logo} alt="Kulfiwala" />
          </Link>
          <button type="button" className="tr-bag" onClick={() => setIsCartOpen(true)} aria-label={`Open bag, ${totalItems} ${totalItems === 1 ? "item" : "items"}`}>
            Bag {totalItems > 0 && <b aria-hidden="true">{totalItems}</b>}
          </button>
        </header>

        <section className="tr-story" aria-labelledby="tr-title">
          <p className="tr-label">{collectionLabel(category)}</p>
          <h1 id="tr-title" className="tr-title" style={{ fontSize: room.title.size }} aria-label={name}>
            {room.title.lines.map((l, i) => (
              <Fragment key={i}>
                {i > 0 && <br />}
                <span aria-hidden="true">{l}</span>
              </Fragment>
            ))}
          </h1>

          {storyOpen ? (
            <section id={panelId} className="tr-sp" aria-labelledby={headId}>
              <div className="tr-sp-head">
                <h2 id={headId} ref={headRef} tabIndex={-1} className="tr-sp-k">
                  The story
                </h2>
                <button type="button" className="tr-sp-x" onClick={closeStory}>
                  <span aria-hidden="true">×</span> Close<span className="sr-only"> the story</span>
                </button>
              </div>
              <p className="tr-sp-p">{room.story}</p>
              {showPanelNotes && (
                <ul className="tr-notes" aria-label="Tasting notes">
                  {room.notes.map((n) => (
                    <li key={n}>{n}</li>
                  ))}
                </ul>
              )}
            </section>
          ) : (
            <>
              <p className="tr-desc">{room.description}</p>
              <div className="tr-rule" aria-hidden="true" />
              <ul className="tr-notes" aria-label="Tasting notes">
                {room.notes.map((n) => (
                  <li key={n}>{n}</li>
                ))}
              </ul>
            </>
          )}

          <p className="tr-price">
            <span className="sr-only">Price </span>₹{product.price}
          </p>
          <div className="tr-row">
            <button
              type="button"
              className="tr-buy"
              onClick={() => addItem({ id: product.id, name: product.name, price: product.price, image: product.image })}
              aria-label={`Add ${product.name} to bag`}
            >
              Add to bag <span className="tr-buy-plus" aria-hidden="true">+</span>
            </button>
            <button
              type="button"
              ref={toggleRef}
              className="tr-link"
              aria-expanded={storyOpen}
              aria-controls={storyOpen ? panelId : undefined}
              onClick={() => (storyOpen ? closeStory() : setStoryOpen(true))}
            >
              {storyOpen ? "Hide the story" : "The full story"}
            </button>
          </div>
        </section>

        <nav className="tr-next" aria-label="Flavours">
          <small aria-hidden="true">Next flavour</small>
          <button type="button" className="tr-next-go" onClick={() => onGo(next.key)} aria-label={`Next flavour: ${displayName(nextProduct)}`}>
            <img src={next.preview} alt="" decoding="async" />
            <span>{displayName(nextProduct)}</span>
          </button>
          <div className="tr-arrows">
            <button type="button" onClick={() => onGo(prev.key)} aria-label={`Previous flavour: ${displayName(prevProduct)}`}>
              ←
            </button>
            <button type="button" onClick={() => onGo(next.key)} aria-label={`Next flavour: ${displayName(nextProduct)}`}>
              →
            </button>
          </div>
        </nav>

        <div className="tr-rail">
          <ul className="tr-rail-c" aria-label="Collections">
            {COLLECTIONS.map((c) => (
              <li key={c}>
                <button type="button" aria-current={c === category ? "true" : undefined} onClick={() => onCollection(c)}>
                  {c}
                </button>
              </li>
            ))}
          </ul>
          <p className="tr-pos" aria-label={`Flavour ${index + 1} of ${ROOMS.length}`}>
            <span aria-hidden="true">{String(index + 1).padStart(2, "0")}</span> <em aria-hidden="true">/ {ROOMS.length}</em>
            <span className="tr-bar" aria-hidden="true">
              <i style={{ width: `${((index + 1) / ROOMS.length) * 100}%` }} />
            </span>
          </p>
        </div>
      </div>
    </div>
  );
};

export default TastingRoom;
