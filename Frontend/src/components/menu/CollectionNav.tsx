import { useLayoutEffect, useRef, type KeyboardEvent } from "react";
import { collections } from "@/data/collections";

/**
 * Editorial collection navigation. Controlled by the Menu page's single
 * category state: it reports a choice with onSelect and shows `category` as
 * selected, with a thin antique-gold underline that slides between items.
 * On narrow screens it is one scrollable row that keeps the selected item
 * in view. Left/Right/Home/End move between collections.
 */
const CollectionNav = ({ category, onSelect }: { category: string; onSelect: (c: string) => void }) => {
  const rowRef = useRef<HTMLDivElement>(null);
  const lineRef = useRef<HTMLSpanElement>(null);

  // place the underline under the selected item, and bring that item into view
  useLayoutEffect(() => {
    const row = rowRef.current;
    const line = lineRef.current;
    if (!row || !line) return;
    const place = (first = false) => {
      const btn = row.querySelector<HTMLButtonElement>(`[data-cat="${category}"]`);
      if (!btn) return;
      const label = btn.querySelector<HTMLSpanElement>(".ff-nav-label") ?? btn;
      // position within the scrolling row, measured from the rendered boxes
      const x = label.getBoundingClientRect().left - row.getBoundingClientRect().left + row.scrollLeft;
      if (first) line.style.transition = "none";
      line.style.width = `${label.offsetWidth}px`;
      line.style.transform = `translateX(${x}px)`;
      if (first) {
        void line.offsetWidth;
        line.style.transition = "";
      }
      // horizontal only: never scroll the page
      if (row.scrollWidth > row.clientWidth) {
        const left = btn.offsetLeft - (row.clientWidth - btn.offsetWidth) / 2;
        const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
        row.scrollTo({ left, behavior: first || reduce ? "auto" : "smooth" });
      }
    };
    place(!line.style.width);
    const ro = new ResizeObserver(() => place(true));
    ro.observe(row);
    // the labels change width when the brand fonts arrive
    let live = true;
    document.fonts?.ready.then(() => live && place(true));
    return () => {
      live = false;
      ro.disconnect();
    };
  }, [category]);

  const onKeyDown = (e: KeyboardEvent<HTMLDivElement>) => {
    const i = collections.findIndex((c) => c.category === category);
    let next = -1;
    if (e.key === "ArrowRight") next = (i + 1) % collections.length;
    else if (e.key === "ArrowLeft") next = (i - 1 + collections.length) % collections.length;
    else if (e.key === "Home") next = 0;
    else if (e.key === "End") next = collections.length - 1;
    if (next < 0) return;
    e.preventDefault();
    const c = collections[next].category;
    onSelect(c);
    rowRef.current?.querySelector<HTMLButtonElement>(`[data-cat="${c}"]`)?.focus();
  };

  return (
    <nav className="ff-nav" aria-label="Collections">
      <div className="ff-nav-row" ref={rowRef} role="group" aria-label="Filter by collection" onKeyDown={onKeyDown}>
        {collections.map((c) => (
          <button
            key={c.category}
            type="button"
            data-cat={c.category}
            aria-pressed={c.category === category}
            className="ff-nav-item"
            onClick={() => onSelect(c.category)}
          >
            <span className="ff-nav-label">{c.category}</span>
          </button>
        ))}
        <span className="ff-nav-line" ref={lineRef} aria-hidden="true" />
      </div>
    </nav>
  );
};

export default CollectionNav;
