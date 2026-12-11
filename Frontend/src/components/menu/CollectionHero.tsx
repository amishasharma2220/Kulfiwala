import { useEffect, useRef, useState, type CSSProperties } from "react";
import {
  COLLECTION_EYEBROW,
  HERO_HEIGHT,
  HERO_WIDTH,
  collectionFor,
  collections,
  countLabel,
} from "@/data/collections";

/**
 * The Floating Flavours collection hero. Pure presentation: the selected
 * `category` comes from the Menu page, the same value that filters the grid.
 *
 * Photographs
 * - Every collection photograph is a stacked <img>; only the one on show is
 *   opaque, so changing collection is a CSS opacity crossfade.
 * - The All photograph loads first, at high priority. The other six are
 *   mounted only after it has arrived and the page is idle, so they download
 *   in the background without competing with it, and switching later is
 *   immediate.
 * - A photograph is only brought forward once it has loaded: until then the
 *   previous one stays on screen (no blank or white frames). If the visitor
 *   moves on before it loads, the late load is ignored.
 * - The frame keeps the photographs' 21:9 proportions, so its height never
 *   changes between collections. On phones, a collection with an approved
 *   portrait photograph (All, 4:5) gets a 4:5 frame, capped so the collection
 *   navigation stays within reach; <picture> makes the phone download only
 *   that version.
 */

const SIZES = "(min-width: 1320px) 1240px, 100vw";

const CollectionHero = ({ category }: { category: string }) => {
  const active = collectionFor(category);
  const [mounted, setMounted] = useState<Set<string>>(() => new Set([active.category]));
  const [loaded, setLoaded] = useState<Set<string>>(() => new Set());
  const [failed, setFailed] = useState<Set<string>>(() => new Set());
  const [shown, setShown] = useState(active.category);
  const latest = useRef(active.category);
  latest.current = active.category;

  // the selected collection's photograph: mount it now, show it once it is ready
  useEffect(() => {
    setMounted((m) => (m.has(active.category) ? m : new Set(m).add(active.category)));
    if (loaded.has(active.category) || failed.has(active.category)) setShown(active.category);
  }, [active.category, loaded, failed]);

  // the rest, in the background: only after the first photograph has arrived, once the page is idle
  const firstReady = loaded.size > 0 || failed.size > 0;
  useEffect(() => {
    if (!firstReady) return;
    const all = () => setMounted(new Set(collections.map((c) => c.category)));
    const w = window as Window & {
      requestIdleCallback?: (cb: () => void, o?: { timeout: number }) => number;
      cancelIdleCallback?: (id: number) => void;
    };
    if (w.requestIdleCallback) {
      const id = w.requestIdleCallback(all, { timeout: 2500 });
      return () => w.cancelIdleCallback?.(id);
    }
    const id = window.setTimeout(all, 600);
    return () => window.clearTimeout(id);
  }, [firstReady]);

  const onLoad = (c: string) => {
    setLoaded((s) => new Set(s).add(c));
    if (latest.current === c) setShown(c);
  };
  const onError = (c: string) => {
    console.warn(`[menu] collection photograph failed to load: ${collectionFor(c).image.src}`);
    setFailed((s) => new Set(s).add(c));
    if (latest.current === c) setShown(c);
  };

  return (
    <section className="ff-hero" aria-labelledby="ff-hero-title">
      {/* every collection's copy shares one grid cell, so the block is always as tall as the
          longest headline and description: switching never moves the photograph */}
      <div className="ff-hero-text">
        {collections.map((c) =>
          c.category === active.category ? (
            <div className="ff-hero-copy is-on" key={c.category}>
              <p className="ff-eyebrow">{COLLECTION_EYEBROW}</p>
              <h1 id="ff-hero-title" className="ff-headline">
                {c.headline}
              </h1>
              <p className="ff-description">{c.description}</p>
            </div>
          ) : (
            <div className="ff-hero-copy" key={c.category} aria-hidden="true">
              <p className="ff-eyebrow">{COLLECTION_EYEBROW}</p>
              <p className="ff-headline">{c.headline}</p>
              <p className="ff-description">{c.description}</p>
            </div>
          ),
        )}
      </div>

      {/* the frame takes the selected photograph's proportions: 21:9, or 4:5 on phones where a portrait photograph exists */}
      <div
        className="ff-frame"
        data-portrait={active.image.mobile ? "" : undefined}
        style={
          {
            "--ff-pt": `${(HERO_HEIGHT / HERO_WIDTH) * 100}%`,
            // phones: every collection shares the 4:5 frame (square crops sit centred inside it)
            "--ff-pt-m": `${(active.image.mobile ? (active.image.mobile.square ? 1.25 : active.image.mobile.height / active.image.mobile.width) : HERO_HEIGHT / HERO_WIDTH) * 100}%`,
          } as CSSProperties
        }
      >
        {/* reserves the height (padding-top as a share of the width), so a change of proportions on phones can ease instead of jumping */}
        <div className="ff-sizer" aria-hidden="true" />
        {collections
          .filter((c) => mounted.has(c.category) && !failed.has(c.category))
          .map((c) => {
            const on = c.category === shown;
            const first = c.category === "All";
            return (
              <picture key={c.category}>
                {c.image.mobile && (
                  <source
                    media="(max-width: 767px)"
                    srcSet={c.image.mobile.src}
                    width={c.image.mobile.width}
                    height={c.image.mobile.height}
                  />
                )}
                <img
                  className={`ff-photo${on ? " is-on" : ""}`}
                  data-mshape={c.image.mobile?.square ? "square" : undefined}
                  src={c.image.src}
                  srcSet={`${c.image.src960} 960w, ${c.image.src} ${HERO_WIDTH}w`}
                  sizes={SIZES}
                  width={HERO_WIDTH}
                  height={HERO_HEIGHT}
                  alt={on ? c.image.alt : ""}
                  aria-hidden={on ? undefined : true}
                  loading="eager"
                  decoding="async"
                  draggable={false}
                  {...(first ? { fetchpriority: "high" } : {})}
                  onLoad={() => onLoad(c.category)}
                  onError={() => onError(c.category)}
                />
              </picture>
            );
          })}
      </div>

      <p className="ff-count" key={`count-${active.category}`}>
        {countLabel(active.category)}
      </p>
    </section>
  );
};

export default CollectionHero;
