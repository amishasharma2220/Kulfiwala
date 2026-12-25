import { useCallback, useEffect, useRef, useState, type CSSProperties } from "react";
import { Link } from "react-router-dom";
import { MEMORY_COPY, MEMORY_STORIES as S, memorySrc, memorySrcSet, memoryThumb } from "@/data/sweetMemories";
import "./sweetMemories.css";

/** genuine Playfair Display 400 italic for the second heading line */
const ITALIC_HREF = "https://fonts.googleapis.com/css2?family=Playfair+Display:ital,wght@1,400&display=swap";

/** image width the browser should pick for each layout (see sweetMemories.css) */
const SIZES = "(min-width: 1152px) min(60vw, 864px), (min-width: 700px) min(46vw, 480px), 100vw";

const pad = (n: number) => String(n).padStart(2, "0");

/**
 * Sweet Memories: three editorial photographs that invite visitors to share
 * their own kulfi memory. Manual navigation only (no autoplay): previous and
 * next, thumbnails, the arrow keys while focus is in the section, and a
 * horizontal swipe on the photograph.
 */
const SweetMemories = () => {
  const [cur, setCur] = useState(0);
  /** stories whose photograph may load (the current one and the next) */
  const [ready, setReady] = useState<Set<number>>(() => new Set([0]));
  const [revealed, setRevealed] = useState(false);
  const [announce, setAnnounce] = useState("");
  const [animate, setAnimate] = useState(false);
  const [was, setWas] = useState<number | null>(null);
  const sec = useRef<HTMLElement>(null);
  const imgs = useRef<(HTMLImageElement | null)[]>([]);
  const token = useRef(0);
  const wasTimer = useRef<number>();
  const curRef = useRef(0);
  // the story most recently asked for; relative moves count from it so quick
  // repeated clicks are not lost while a photograph is still loading
  const targetRef = useRef(0);
  const reduce = useRef(false);

  useEffect(() => {
    reduce.current = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  }, []);

  // the italic face loads with the section and is removed again with it
  useEffect(() => {
    if (document.querySelector(`link[href="${ITALIC_HREF}"]`)) return;
    const link = document.createElement("link");
    link.rel = "stylesheet";
    link.href = ITALIC_HREF;
    link.dataset.sweetMemories = "";
    document.head.appendChild(link);
    return () => link.remove();
  }, []);

  // reveal once in view, and start loading the next story's photograph
  useEffect(() => {
    const el = sec.current;
    if (!el) return;
    if (reduce.current || !("IntersectionObserver" in window)) {
      setRevealed(true);
      setReady(new Set([0, 1]));
      return;
    }
    const near = new IntersectionObserver(
      (es) => {
        if (es.some((e) => e.isIntersecting)) {
          setReady((r) => new Set([...r, 1]));
          near.disconnect();
        }
      },
      { rootMargin: "600px 0px" }
    );
    const seen = new IntersectionObserver(
      (es) => {
        if (es.some((e) => e.isIntersecting)) {
          setRevealed(true);
          seen.disconnect();
        }
      },
      { threshold: 0.2 }
    );
    near.observe(el);
    seen.observe(el);
    return () => {
      near.disconnect();
      seen.disconnect();
    };
  }, []);

  const go = useCallback(async (n: number) => {
    const next = ((n % S.length) + S.length) % S.length;
    targetRef.current = next;
    const from = curRef.current;
    const t = ++token.current; // also cancels a change still waiting to show
    if (next === from) return;
    // make sure the photograph and the one after it can load
    setReady((r) => new Set([...r, next, (next + 1) % S.length]));
    // wait (briefly) for the new photograph so the frame is never blank
    await new Promise((r) => requestAnimationFrame(() => r(null)));
    const im = imgs.current[next];
    if (im && !(im.complete && im.naturalWidth > 0)) {
      await Promise.race([im.decode().catch(() => undefined), new Promise((r) => setTimeout(r, 1500))]);
    }
    if (t !== token.current) return; // a newer choice won
    curRef.current = next;
    setAnimate(!reduce.current);
    window.clearTimeout(wasTimer.current);
    // keep the previous photograph underneath until the new one has loaded
    // and faded in, so the frame is never empty (slow connections included)
    const loaded = !!im && im.complete && im.naturalWidth > 0;
    if (!reduce.current || !loaded) {
      setWas(from);
      const clear = () => {
        if (t === token.current) wasTimer.current = window.setTimeout(() => setWas(null), reduce.current ? 0 : 520);
      };
      if (loaded || !im) clear();
      else im.addEventListener("load", clear, { once: true });
    } else setWas(null);
    setCur(next);
    setAnnounce(`Story ${next + 1} of ${S.length}: ${S[next].theme}`);
  }, []);

  useEffect(() => () => window.clearTimeout(wasTimer.current), []);

  const onKey = (e: React.KeyboardEvent) => {
    if (e.altKey || e.ctrlKey || e.metaKey) return;
    if (e.key === "ArrowRight") {
      e.preventDefault();
      go(targetRef.current + 1);
    } else if (e.key === "ArrowLeft") {
      e.preventDefault();
      go(targetRef.current - 1);
    }
  };

  const swipe = useRef<{ x: number; y: number } | null>(null);
  const onDown = (e: React.PointerEvent) => {
    if (e.pointerType !== "mouse") swipe.current = { x: e.clientX, y: e.clientY };
  };
  const onUp = (e: React.PointerEvent) => {
    const s = swipe.current;
    swipe.current = null;
    if (!s) return;
    const dx = e.clientX - s.x,
      dy = e.clientY - s.y;
    if (Math.abs(dx) > 48 && Math.abs(dx) > Math.abs(dy) * 1.4) go(targetRef.current + (dx < 0 ? 1 : -1));
  };

  return (
    <section
      ref={sec}
      className={`smem rv${revealed ? " in" : ""}`}
      aria-roledescription="carousel"
      aria-labelledby="smem-title"
      onKeyDown={onKey}
    >
      <div className="smem-in">
        <div className="smem-ph" onPointerDown={onDown} onPointerUp={onUp} onPointerCancel={() => (swipe.current = null)}>
          {S.map((s, i) => (
            <img
              key={s.key}
              ref={(el) => (imgs.current[i] = el)}
              // loading must be set before src: WebKit (Safari) starts the
              // download as soon as src appears if it is not yet marked lazy
              loading="lazy"
              decoding="async"
              src={ready.has(i) ? memorySrc(s, 864) : undefined}
              srcSet={ready.has(i) ? memorySrcSet(s) : undefined}
              sizes={SIZES}
              width={s.width}
              height={s.height}
              alt={i === cur ? s.alt : ""}
              aria-hidden={i === cur ? undefined : true}
              className={[i === cur ? "on" : "", i === cur && animate ? "z" : "", i === was ? "was" : ""].filter(Boolean).join(" ")}
              style={{ "--sm-dy": `${s.desktopAnchor}%` } as CSSProperties}
            />
          ))}
        </div>

        <div className="smem-hd">
          <p className="smem-eb">Sweet memories</p>
          <h2 id="smem-title" className="smem-h">
            <span>Some flavours</span> <span className="l2">stay with you.</span>
          </h2>
        </div>

        <div className="smem-tx">
          <div className="smem-sts">
            {S.map((s, i) => (
              <div key={s.key} className={`smem-st${i === cur ? " on" : ""}`} aria-hidden={i !== cur}>
                <p className="smem-meta">
                  <span className="n">{pad(i + 1)}</span>
                  <i />
                  <span className="t">{s.theme}</span>
                </p>
                <p className="smem-pr">{s.prompt}</p>
                <p className="smem-cp">{MEMORY_COPY}</p>
                <Link className="smem-cta" to="/contact?topic=memory" tabIndex={i === cur ? 0 : -1}>
                  Share your kulfi memory <span aria-hidden="true">→</span>
                </Link>
              </div>
            ))}
          </div>
          <div className="smem-gap" />
          <div className="smem-nav" role="group" aria-label="Choose a story">
            <div className="smem-ths">
              {S.map((s, i) => (
                <button
                  key={s.key}
                  type="button"
                  className="smem-th"
                  aria-label={`Story ${i + 1}: ${s.theme}`}
                  aria-current={i === cur ? "true" : "false"}
                  onClick={() => go(i)}
                >
                  <span className="f">
                    <img loading="lazy" decoding="async" src={memoryThumb(s)} alt="" width={160} height={213} />
                  </span>
                  <span className="l">{s.theme}</span>
                </button>
              ))}
            </div>
            <div className="smem-arr">
              <span className="smem-cnt">
                {pad(cur + 1)} <em>/ {pad(S.length)}</em>
              </span>
              <button type="button" className="smem-ab" aria-label="Previous story" onClick={() => go(targetRef.current - 1)}>
                ←
              </button>
              <button type="button" className="smem-ab" aria-label="Next story" onClick={() => go(targetRef.current + 1)}>
                →
              </button>
            </div>
          </div>
        </div>
      </div>
      <p className="sr-only" aria-live="polite">
        {announce}
      </p>
    </section>
  );
};

export default SweetMemories;
