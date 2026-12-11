import { useState, useMemo, useRef, useLayoutEffect } from "react";
import { Search } from "lucide-react";
import { products } from "@/data/products";
import AtelierProductGrid from "@/components/menu/AtelierProductGrid";
import FusionProductSpotlight from "@/components/menu/FusionProductSpotlight";
import CollectionHero from "@/components/menu/CollectionHero";
import CollectionNav from "@/components/menu/CollectionNav";
import { collectionFor, productCount } from "@/data/collections";

/**
 * Menu: the Floating Flavours collection hero, the collection navigation and
 * the product grid. One `active` category drives all three; `search` only
 * narrows the grid and never changes the collection on show.
 */
const MenuPage = () => {
  const [active, setActive] = useState("All");
  const [search, setSearch] = useState("");
  const listingRef = useRef<HTMLElement>(null);

  const filtered = useMemo(() => {
    let list = active === "All" ? products : products.filter((p) => p.category === active);
    if (search.trim()) {
      const q = search.toLowerCase();
      list = list.filter(
        (p) => p.name.toLowerCase().includes(q) || p.description.toLowerCase().includes(q) || p.category.toLowerCase().includes(q)
      );
    }
    return list;
  }, [active, search]);

  // a collection change requested from below the hero (sticky navigation): what to restore after it renders
  const pending = useRef<{ heroH: number; heroOut: boolean; listingAbove: boolean } | null>(null);

  const select = (c: string) => {
    if (c === active) return;
    const hero = document.querySelector<HTMLElement>(".ff-hero");
    const nav = document.querySelector<HTMLElement>(".ff-nav");
    const frame = document.querySelector<HTMLElement>(".ff-frame");
    if (hero && listingRef.current) {
      const heroOut = hero.getBoundingClientRect().bottom < 64 + (nav?.offsetHeight ?? 0);
      // on phones the hero can change proportions (4:5 for All); off screen, resize it instantly
      if (heroOut && frame) frame.dataset.instant = "";
      pending.current = { heroH: hero.offsetHeight, heroOut, listingAbove: listingRef.current.getBoundingClientRect().top < 0 };
    }
    setActive(c);
  };

  useLayoutEffect(() => {
    const p = pending.current;
    pending.current = null;
    if (!p) return;
    const hero = document.querySelector<HTMLElement>(".ff-hero");
    const frame = document.querySelector<HTMLElement>(".ff-frame");
    // keep what the reader is looking at in place if the hero above changed height
    if (p.heroOut && hero) {
      const delta = hero.offsetHeight - p.heroH;
      if (delta) window.scrollBy({ top: delta, behavior: "instant" as ScrollBehavior });
    }
    if (frame) requestAnimationFrame(() => delete frame.dataset.instant);
    // chosen while deep in the grid: bring the start of the new collection into view
    // rather than leaving the reader below a shorter list
    const el = listingRef.current;
    if (p.listingAbove && el) {
      const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
      const navH = (document.querySelector(".ff-nav") as HTMLElement | null)?.offsetHeight ?? 0;
      window.scrollTo({ top: el.getBoundingClientRect().top + window.scrollY - 64 - navH - 8, behavior: reduce ? "auto" : "smooth" });
    }
  }, [active]);

  const collection = collectionFor(active);
  const n = filtered.length;
  const total = productCount(active);
  const query = search.trim();
  // Fusion's single flavour gets its own spotlight; with a search, or if Fusion
  // ever has more flavours, the normal grid takes over
  const spotlight = active === "Fusion" && !query && n === 1 && filtered[0].category === "Fusion";

  return (
    <div className="ff-page">
      <CollectionHero category={active} />
      <CollectionNav category={active} onSelect={select} />

      <section className="ff-listing" ref={listingRef} aria-labelledby="ff-listing-title">
        <div className="ff-listing-head">
          <div>
            <h2 id="ff-listing-title" className="ff-listing-title">
              {collection.listingTitle}
            </h2>
            <p className="ff-listing-count" aria-live="polite">
              {query ? `${n} of ${total} ${total === 1 ? "flavour" : "flavours"} match “${query}”` : `${total} ${total === 1 ? "flavour" : "flavours"}`}
            </p>
          </div>

          <div className="ff-search">
            <label htmlFor="menu-search" className="sr-only">
              Search kulfis
            </label>
            <Search className="ff-search-icon" aria-hidden="true" />
            <input
              id="menu-search"
              type="search"
              placeholder="Search kulfis"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              className="ff-search-input"
              autoComplete="off"
            />
          </div>
        </div>

        {spotlight ? (
          <FusionProductSpotlight product={filtered[0]} />
        ) : n > 0 ? (
          <AtelierProductGrid products={filtered} />
        ) : (
          <div className="ff-empty">
            <p className="ff-empty-title">No kulfis match “{query}”{active !== "All" ? ` in ${collection.listingTitle.replace(/^The /, "the ")}` : ""}</p>
            <p className="ff-empty-text">Check the spelling, or look across every flavour.</p>
            <div className="ff-empty-actions">
              <button type="button" className="ff-text-btn" onClick={() => setSearch("")}>
                Clear search
              </button>
              {active !== "All" && (
                <button type="button" className="ff-text-btn" onClick={() => select("All")}>
                  Search all flavours
                </button>
              )}
            </div>
          </div>
        )}
      </section>
    </div>
  );
};

export default MenuPage;
