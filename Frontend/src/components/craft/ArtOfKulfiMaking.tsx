import { useEffect, useLayoutEffect, useRef, useState } from "react";
import { Link } from "react-router-dom";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import {
  craftFrames,
  craftFrameSrc,
  craftStages,
  craftStillSrc,
  type CraftFrameSet,
} from "@/data/craft";

gsap.registerPlugin(ScrollTrigger);

/**
 * The Art of Kulfi Making: one continuous kulfi commercial in seven stages.
 *
 * - Wide landscape screens: the stage pins under the sticky navigation and the
 *   scroll position scrubs a 1280 x 720 frame sequence on a canvas. The copy
 *   sits on the left; the subject is always on the right.
 * - Phones and portrait tablets: the same, with a square 720 x 720 sequence
 *   above the copy and a shorter scroll.
 * - Reduced motion, short landscape screens, Save-Data, or frames that fail to
 *   load: seven still chapters, picture above copy, nothing pinned.
 *
 * Only one frame set is downloaded. Stage 1 loads first, then the rest streams
 * in coarse to fine. The canvas always shows the nearest frame that has
 * arrived, so it never goes blank while scrolling ahead of the download.
 * Scrolling drives everything: no autoplay, no snapping, fully reversible.
 */

// keep in sync with the .craft media queries in index.css
const WIDE =
  "(min-width: 1024px) and (min-height: 560px) and (orientation: landscape) and (prefers-reduced-motion: no-preference)";
const TALL =
  "(max-width: 1023px) and (min-height: 560px) and (prefers-reduced-motion: no-preference), (orientation: portrait) and (min-height: 560px) and (prefers-reduced-motion: no-preference)";
const NAV_H = 64; // the sticky navigation (h-16)
const SCREENS = { desktop: 7.5, mobile: 5.5 }; // scroll length of the pin, in screens
const HOLD = 0.9; // the commercial ends here; the rest of the pin holds the final frame
const pad = (n: number) => String(n).padStart(2, "0");

/** stage that owns a point on the commercial timeline */
const stageAt = (u: number) => {
  let i = 0;
  for (let k = 0; k < craftStages.length; k++) if (u >= craftStages[k].from - 1e-6) i = k;
  return i;
};

const lowData = () => {
  const c = (navigator as Navigator & { connection?: { saveData?: boolean; effectiveType?: string } }).connection;
  return !!c && (c.saveData === true || /(^|-)2g$/.test(c.effectiveType ?? ""));
};

/* ---------------------------------------------------------------- frames */

function createPlayer(canvas: HTMLCanvasElement, set: CraftFrameSet, onFail: () => void) {
  const { count } = craftFrames[set];
  const imgs: (HTMLImageElement | undefined)[] = new Array(count);
  let current = 0;
  let drawn = -1;
  let alive = true;
  let failures = 0;
  const ctx = canvas.getContext("2d", { alpha: false });

  const ready = (i: number) => {
    const img = imgs[i];
    return img && img.complete && img.naturalWidth > 0 ? img : undefined;
  };

  const draw = (force = false) => {
    if (!ctx || !canvas.width) return;
    // nearest frame that has arrived; prefer the one behind (the direction we came from)
    let img: HTMLImageElement | undefined;
    let at = -1;
    for (let d = 0; d < count && !img; d++) {
      if ((img = ready(current - d))) at = current - d;
      else if ((img = ready(current + d))) at = current + d;
    }
    if (!img || (at === drawn && !force)) return; // keep what is on screen
    drawn = at;
    const cw = canvas.width;
    const ch = canvas.height;
    const iw = img.naturalWidth;
    const ih = img.naturalHeight;
    // cover, anchored right of centre: the subject lives on the right
    const s = Math.max(cw / iw, ch / ih);
    const w = iw * s;
    const h = ih * s;
    const x = set === "desktop" ? (cw - w) * 0.85 : (cw - w) / 2;
    ctx.drawImage(img, x, (ch - h) / 2, w, h);
  };

  const show = (u: number) => {
    current = Math.round(Math.min(1, Math.max(0, u)) * (count - 1));
    draw();
  };

  const resize = () => {
    const r = canvas.getBoundingClientRect();
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    const w = Math.round(r.width * dpr);
    const h = Math.round(r.height * dpr);
    if (w && h && (w !== canvas.width || h !== canvas.height)) {
      canvas.width = w;
      canvas.height = h;
      draw(true);
    }
  };

  // download order: all of stage 1 in sequence, then the rest coarse to fine
  const order: number[] = [];
  const seen = new Set<number>();
  const push = (i: number) => {
    if (i >= 0 && i < count && !seen.has(i)) {
      seen.add(i);
      order.push(i);
    }
  };
  const stage1 = Math.ceil(craftStages[1].from * (count - 1));
  for (let i = 0; i <= stage1; i++) push(i);
  for (const step of [16, 8, 4, 2, 1]) for (let i = 0; i < count; i += step) push(i);
  push(count - 1);

  let next = 0;
  const pump = () => {
    if (!alive || next >= order.length) return;
    const i = order[next++];
    const img = new Image();
    img.decoding = "async";
    img.onload = () => {
      if (!alive) return;
      if (Math.abs(i - current) < Math.abs(drawn - current) || drawn < 0) draw();
      pump();
    };
    img.onerror = () => {
      if (!alive) return;
      imgs[i] = undefined;
      // the first frame, or many frames, missing: fall back to the still chapters
      if (i === 0 || ++failures > 6) onFail();
      else pump();
    };
    img.src = craftFrameSrc(set, i);
    imgs[i] = img;
  };
  const start = () => {
    for (let k = 0; k < 4; k++) pump(); // a few requests at a time
  };

  return {
    show,
    resize,
    start,
    destroy: () => {
      alive = false;
    },
  };
}

/* ------------------------------------------------------------- component */

const ArtOfKulfiMaking = () => {
  const root = useRef<HTMLElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const [mode, setMode] = useState<"anim" | "static">("anim");
  const [stage, setStage] = useState(0);

  useLayoutEffect(() => {
    const el = root.current;
    const canvas = canvasRef.current;
    if (!el || !canvas || mode !== "anim") return;
    if (lowData()) {
      setMode("static");
      return;
    }
    const mm = gsap.matchMedia(el);
    const q = gsap.utils.selector(el);

    const run = (set: CraftFrameSet) => {
      el.dataset.mode = set;
      const stageEl = q(".craft-stage")[0] as HTMLElement;
      const line = q(".craft-line-fill")[0] as HTMLElement;
      const player = createPlayer(canvas, set, () => setMode("static"));
      player.resize();
      player.show(0);

      const ro = new ResizeObserver(() => player.resize());
      ro.observe(canvas);

      // start downloading a little before the section is on screen
      const loader = ScrollTrigger.create({
        trigger: el,
        start: "top bottom+=120%",
        once: true,
        onEnter: () => player.start(),
      });

      let last = -1;
      const proxy = { u: 0 };
      const tween = gsap.to(proxy, {
        u: 1,
        ease: "none",
        onUpdate: () => {
          const p = proxy.u;
          const u = Math.min(1, p / HOLD);
          player.show(u);
          line.style.transform = `scaleX(${p})`;
          const s = stageAt(u);
          if (s !== last) {
            last = s;
            setStage(s);
          }
        },
        scrollTrigger: {
          trigger: stageEl,
          start: `top ${NAV_H}px`,
          end: () => `+=${window.innerHeight * SCREENS[set]}`,
          pin: true,
          scrub: 0.25, // a touch of easing, no lag
          anticipatePin: 1,
          invalidateOnRefresh: true,
        },
      });

      return () => {
        tween.scrollTrigger?.kill();
        tween.kill();
        loader.kill();
        ro.disconnect();
        player.destroy();
        delete el.dataset.mode;
      };
    };

    mm.add(WIDE, () => run("desktop"));
    mm.add(TALL, () => run("mobile"));

    return () => mm.revert();
  }, [mode]);

  // a stage that cannot animate shows the still chapters instead
  useEffect(() => {
    if (mode === "static") ScrollTrigger.refresh();
  }, [mode]);

  const last = craftStages.length - 1;

  return (
    <section ref={root} className={`craft craft--${mode}`} aria-labelledby="craft-title">
      <header className="craft-intro">
        <p className="craft-eyebrow">Rooted in tradition. Perfected with time.</p>
        <h2 id="craft-title" className="craft-title">
          The Art of Kulfi Making.
        </h2>
        <p className="craft-sub">Some things are worth taking time for.</p>
      </header>

      {/* the animated commercial (hidden by CSS wherever it does not run) */}
      {mode === "anim" && (
        <div className="craft-stage">
          <div className="craft-film">
            <canvas
              ref={canvasRef}
              className="craft-canvas"
              role="img"
              aria-label="Kulfi being made: milk poured into a kadhai, simmered, infused with saffron, pistachios and cardamom, poured into moulds, frozen and unmoulded"
            />
          </div>
          <div className="craft-copy">
            <div className="craft-meta" aria-hidden="true">
              <span className="craft-count">
                <span className="craft-count-now">{pad(stage + 1)}</span>
                <span className="craft-count-total"> / {pad(craftStages.length)}</span>
              </span>
              <span className="craft-line">
                <span className="craft-line-fill" />
              </span>
            </div>
            <div className="craft-texts">
              {craftStages.map((s, i) => (
                <div key={s.key} className={`craft-text${i === stage ? " is-active" : ""}`} aria-hidden={i !== stage}>
                  <h3 className="craft-heading">{s.heading}</h3>
                  <p className="craft-body">{s.body}</p>
                  {i === last && (
                    <Link to="/menu" className="craft-cta" tabIndex={i === stage ? 0 : -1}>
                      Explore our flavours
                    </Link>
                  )}
                </div>
              ))}
            </div>
          </div>
        </div>
      )}

      {/* still chapters: reduced motion, short screens, Save-Data, or a failed download */}
      <ol className="craft-stills">
        {craftStages.map((s, i) => (
          <li key={s.key} className="craft-still">
            <picture>
              <source media="(min-width: 768px)" srcSet={craftStillSrc("desktop", i)} width={1280} height={720} />
              <img
                src={craftStillSrc("mobile", i)}
                alt={s.still.alt}
                width={720}
                height={720}
                loading="lazy"
                decoding="async"
                draggable={false}
              />
            </picture>
            <div className="craft-still-text">
              <p className="craft-still-num" aria-hidden="true">
                {pad(i + 1)} / {pad(craftStages.length)}
              </p>
              <h3 className="craft-heading">{s.heading}</h3>
              <p className="craft-body">{s.body}</p>
              {i === last && (
                <Link to="/menu" className="craft-cta">
                  Explore our flavours
                </Link>
              )}
            </div>
          </li>
        ))}
      </ol>
    </section>
  );
};

export default ArtOfKulfiMaking;
