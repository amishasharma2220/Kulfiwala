import { useEffect, useLayoutEffect, useRef, useState } from "react";
import { Link } from "react-router-dom";
import { ArrowRight } from "lucide-react";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { products } from "@/data/products";

gsap.registerPlugin(ScrollTrigger);

/**
 * "Not just a dessert. It's kulfi." — scroll-driven product story that sits
 * directly under the homepage hero.
 *
 * One pinned stage, one GSAP timeline scrubbed by scroll:
 *   1. the signature kulfi rises in as the section enters (before pinning)
 *   2. three oversized lines swap behind the kulfi while it turns and scales
 *   3. pistachios, then saffron and cardamom drift in on three depth layers,
 *      each introduced by the real menu flavour that uses it
 *   4. everything scatters, the stage settles on the video's own cream and the
 *      kulfi reveal commercial plays forward / backward with the scrollbar
 *   5. the final frame hands over to the bestsellers below
 *
 * The commercial is drawn on a <canvas> from pre-extracted WebP frames rather
 * than by seeking an <video>: seeking is coarse and laggy on iOS Safari, a
 * frame sequence is exact in every browser. Portrait screens download a
 * separate, lighter 4:5 frame set; frames only start downloading when the
 * section is close to the viewport. Reduced motion gets a static composition.
 */

const BASE = "/story";
const KULFI = `${BASE}/signature-kulfi.webp`;
const FRAMES = {
  landscape: { dir: `${BASE}/frames/desktop`, count: 96, w: 1280, h: 720 },
  portrait: { dir: `${BASE}/frames/mobile`, count: 64, w: 576, h: 720 },
} as const;
const frameSrc = (dir: string, i: number) => `${dir}/${String(i + 1).padStart(3, "0")}.webp`;

// Malai cream → a breath of pista → kesar gold → the commercial's own backdrop
const BG = ["#F8EFDB", "#EEEBCF", "#F2DDA6", "#DCC69A"];
const INK = "#39271E";
const MAROON = "#722D38";

type Group = "pista" | "kesar" | "elaichi";
type Layer = "back" | "mid" | "front";
interface Piece {
  src: string;
  group: Group;
  layer: Layer;
  /** resting position, % of the stage */
  x: number;
  y: number;
  /** width in vmin */
  w: number;
  rot: number;
  /** where it flies in from, in vw / vh relative to its resting spot */
  from: [number, number];
  /** shown on phones too (phones get a lighter composition) */
  phone?: boolean;
}

const ing = (n: string) => `${BASE}/ingredients/${n}.webp`;
const PIECES: Piece[] = [
  // Pistachios — enter from every side
  { src: ing("pista-01"), group: "pista", layer: "mid", x: 13, y: 26, w: 11, rot: -24, from: [-38, -12], phone: true },
  { src: ing("pista-04"), group: "pista", layer: "mid", x: 85, y: 24, w: 10, rot: 32, from: [36, -22], phone: true },
  { src: ing("pista-07"), group: "pista", layer: "front", x: 91, y: 80, w: 17, rot: -18, from: [28, 36] },
  { src: ing("pista-02"), group: "pista", layer: "mid", x: 70, y: 66, w: 8, rot: 64, from: [30, 22], phone: true },
  { src: ing("pista-10"), group: "pista", layer: "back", x: 31, y: 84, w: 7, rot: 12, from: [-12, 40] },
  { src: ing("pista-05"), group: "pista", layer: "back", x: 61, y: 13, w: 6, rot: -40, from: [10, -40] },
  { src: ing("pista-12"), group: "pista", layer: "mid", x: 24, y: 55, w: 4, rot: 20, from: [-30, 4], phone: true },
  { src: ing("pista-13"), group: "pista", layer: "back", x: 77, y: 44, w: 3, rot: -30, from: [26, 0] },
  { src: ing("pista-16"), group: "pista", layer: "back", x: 41, y: 20, w: 1.8, rot: 0, from: [0, -30] },
  { src: ing("pista-18"), group: "pista", layer: "back", x: 57, y: 88, w: 1.5, rot: 30, from: [0, 30], phone: true },
  { src: ing("pista-20"), group: "pista", layer: "back", x: 66, y: 34, w: 1.3, rot: 0, from: [14, -10] },
  { src: ing("pista-22"), group: "pista", layer: "back", x: 19, y: 71, w: 1.3, rot: 0, from: [-14, 10] },
  { src: ing("pista-09"), group: "pista", layer: "front", x: 6, y: 60, w: 14, rot: 40, from: [-30, 8] },
  // Saffron — one strand pair in front, the rest scattered behind
  { src: ing("kesar-01"), group: "kesar", layer: "front", x: 25, y: 20, w: 12, rot: -12, from: [-26, -50] },
  { src: ing("kesar-02"), group: "kesar", layer: "front", x: 78, y: 34, w: 9, rot: 22, from: [20, -50], phone: true },
  { src: ing("kesar-05"), group: "kesar", layer: "back", x: 20, y: 9, w: 5, rot: -30, from: [-10, -50] },
  { src: ing("kesar-07"), group: "kesar", layer: "mid", x: 38, y: 74, w: 9, rot: 12, from: [-20, 40], phone: true },
  { src: ing("kesar-09"), group: "kesar", layer: "back", x: 89, y: 55, w: 6, rot: 50, from: [20, -30], phone: true },
  { src: ing("kesar-11"), group: "kesar", layer: "mid", x: 8, y: 40, w: 7, rot: -60, from: [-30, -30] },
  { src: ing("kesar-13"), group: "kesar", layer: "back", x: 55, y: 25, w: 6, rot: 80, from: [6, -44] },
  { src: ing("kesar-15"), group: "kesar", layer: "back", x: 67, y: 86, w: 5, rot: -24, from: [10, 36], phone: true },
  // Cardamom — pods mid-ground, loose seeds behind
  { src: ing("elaichi-01"), group: "elaichi", layer: "mid", x: 78, y: 74, w: 11, rot: -25, from: [40, 30], phone: true },
  { src: ing("elaichi-04"), group: "elaichi", layer: "mid", x: 17, y: 82, w: 9, rot: 35, from: [-40, 30], phone: true },
  { src: ing("elaichi-05"), group: "elaichi", layer: "back", x: 71, y: 9, w: 6, rot: 70, from: [10, -40] },
  { src: ing("elaichi-02"), group: "elaichi", layer: "front", x: 10, y: 13, w: 14, rot: 20, from: [-30, -40] },
  { src: ing("elaichi-08"), group: "elaichi", layer: "back", x: 46, y: 91, w: 2.6, rot: 0, from: [0, 30] },
  { src: ing("elaichi-10"), group: "elaichi", layer: "mid", x: 86, y: 42, w: 2.8, rot: 40, from: [20, 0], phone: true },
  { src: ing("elaichi-12"), group: "elaichi", layer: "back", x: 31, y: 41, w: 2.4, rot: -20, from: [-20, 0] },
];

// Depth: how far each layer drifts while pinned, and its focus
const DEPTH: Record<Layer, { drift: number; z: number; blur: number; opacity: number }> = {
  back: { drift: 4, z: 1, blur: 1.2, opacity: 0.75 },
  mid: { drift: 9, z: 3, blur: 0, opacity: 1 },
  front: { drift: 18, z: 5, blur: 3, opacity: 1 },
};

// Supporting copy is taken from the real menu, not written for the animation
const byId = (id: string) => products.find((p) => p.id === id);
const LABELS = [
  { key: "intro", title: "Timeless Kulfi", body: "Classic Indian kulfi, inspired by the streets of Old Delhi." },
  { key: "pista", title: byId("1")?.name ?? "Pista Kulfi", body: byId("1")?.description ?? "" },
  { key: "kesar", title: byId("2")?.name ?? "Kesar Kulfi", body: byId("2")?.description ?? "" },
  { key: "elaichi", title: byId("10")?.name ?? "Elaichi Kulfi", body: byId("10")?.description ?? "" },
];

const LINES: { key: string; rows: string[]; color: string; align: string }[] = [
  { key: "l1", rows: ["Not just", "a dessert."], color: INK, align: "story-line--start" },
  { key: "l2", rows: ["It's", "kulfi."], color: MAROON, align: "story-line--split" },
  { key: "l3", rows: ["A taste", "of India."], color: INK, align: "story-line--end" },
];

const prefersReducedMotion = () =>
  typeof window !== "undefined" && window.matchMedia("(prefers-reduced-motion: reduce)").matches;

/* ---------------------------------------------------------------- frames */

function useFrameSequence(canvasRef: React.RefObject<HTMLCanvasElement>, enabled: boolean) {
  const state = useRef<{ imgs: HTMLImageElement[]; set: keyof typeof FRAMES; current: number }>({
    imgs: [],
    set: "landscape",
    current: 0,
  });

  const draw = (index?: number) => {
    const canvas = canvasRef.current;
    const s = state.current;
    if (!canvas || !s.imgs.length) return;
    if (index !== undefined) s.current = index;
    // nearest frame that has finished loading
    let img: HTMLImageElement | undefined;
    for (let d = 0; d < s.imgs.length && !img; d++) {
      const a = s.imgs[s.current - d];
      const b = s.imgs[s.current + d];
      if (a?.complete && a.naturalWidth) img = a;
      else if (b?.complete && b.naturalWidth) img = b;
    }
    if (!img) return;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;
    const cw = canvas.width;
    const ch = canvas.height;
    const scale = Math.max(cw / img.naturalWidth, ch / img.naturalHeight); // cover
    const w = img.naturalWidth * scale;
    const h = img.naturalHeight * scale;
    ctx.drawImage(img, (cw - w) / 2, (ch - h) / 2, w, h);
  };

  const resize = () => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    const r = canvas.getBoundingClientRect();
    canvas.width = Math.round(r.width * dpr);
    canvas.height = Math.round(r.height * dpr);
    draw();
  };

  const load = (set: keyof typeof FRAMES) => {
    const s = state.current;
    if (s.imgs.length && s.set === set) return;
    s.set = set;
    const { dir, count } = FRAMES[set];
    const imgs: HTMLImageElement[] = new Array(count);
    s.imgs = imgs;
    // coarse-to-fine order: a usable frame is always near while the rest stream in
    const order: number[] = [];
    const seen = new Set<number>();
    for (const step of [16, 8, 4, 2, 1])
      for (let i = 0; i < count; i += step) {
        if (seen.has(i)) continue;
        seen.add(i);
        order.push(i);
      }
    if (!seen.has(count - 1)) order.push(count - 1);
    let next = 0;
    const pump = () => {
      if (s.imgs !== imgs || next >= order.length) return;
      const i = order[next++];
      const img = new Image();
      img.decoding = "async";
      img.onload = img.onerror = () => {
        if (s.imgs !== imgs) return;
        if (Math.abs(i - s.current) <= 2) draw();
        pump();
      };
      img.src = frameSrc(dir, i);
      imgs[i] = img;
    };
    for (let k = 0; k < 6; k++) pump(); // 6 parallel requests
  };

  useEffect(() => {
    if (!enabled) return;
    const s = state.current;
    return () => {
      s.imgs = []; // stops the loader
    };
  }, [enabled]);

  return { draw, resize, load, count: (set: keyof typeof FRAMES) => FRAMES[set].count };
}

/* ------------------------------------------------------------- component */

const KulfiStory = () => {
  const [reduced] = useState(prefersReducedMotion);
  return reduced ? <KulfiStoryStatic /> : <KulfiStoryAnimated />;
};

const KulfiStoryAnimated = () => {
  const root = useRef<HTMLElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const [near, setNear] = useState(false);
  const frames = useFrameSequence(canvasRef, true);

  // Assets (images and frames) only start downloading once the section is close
  useEffect(() => {
    const el = root.current;
    if (!el) return;
    const io = new IntersectionObserver(
      ([e]) => {
        if (e.isIntersecting) {
          setNear(true);
          io.disconnect();
        }
      },
      { rootMargin: "120% 0px" },
    );
    io.observe(el);
    return () => io.disconnect();
  }, []);

  useLayoutEffect(() => {
    const el = root.current;
    if (!el) return;
    const mm = gsap.matchMedia(el);

    mm.add(
      {
        wide: "(min-width: 768px)",
        phone: "(max-width: 767px)",
        portrait: "(orientation: portrait)",
      },
      (context) => {
        const { phone, portrait } = context.conditions as { phone: boolean; portrait: boolean };
        const q = gsap.utils.selector(el);
        const stage = q(".story-stage")[0] as HTMLElement;
        const set: keyof typeof FRAMES = portrait ? "portrait" : "landscape";
        const count = frames.count(set);
        const vw = (n: number) => () => (n * window.innerWidth) / 100;
        const vh = (n: number) => () => (n * window.innerHeight) / 100;

        // the frame set is chosen here; downloading starts when the section is near
        el.dataset.frameset = set;

        const pieces = q<HTMLElement>(".story-piece").filter((p) => !(phone && p.dataset.phone !== "1"));
        q<HTMLElement>(".story-piece").forEach((p) => (p.style.display = pieces.includes(p) ? "" : "none"));

        // ---- initial state
        gsap.set(stage, { backgroundColor: BG[0] });
        gsap.set(q(".story-row-inner"), { yPercent: 110 });
        gsap.set(q(".story-label"), { autoAlpha: 0, y: 16 });
        gsap.set(q(".story-video"), { autoAlpha: 0 });
        gsap.set(q(".story-end > *"), { autoAlpha: 0, y: 24 });
        gsap.set(q(".story-fade"), { autoAlpha: 0 });
        pieces.forEach((p) => {
          const [fx, fy] = (p.dataset.from ?? "0,0").split(",").map(Number);
          gsap.set(p, { x: vw(fx)(), y: vh(fy)(), rotation: Number(p.dataset.rot) - 40, scale: 0.6, autoAlpha: 0 });
        });

        // ---- 1. the kulfi rises in while the section scrolls into view
        const kulfi = q(".story-kulfi")[0];
        const restX = phone ? 0 : 24; // vw: sits right of line 1 on wide screens
        gsap.fromTo(
          kulfi,
          { x: vw(phone ? 0 : 34), y: vh(46), rotation: 28, scale: 0.85 },
          {
            x: vw(restX),
            y: vh(phone ? 8 : 3),
            rotation: 12,
            scale: phone ? 0.92 : 0.96,
            ease: "none",
            scrollTrigger: { trigger: el, start: "top bottom", end: "top top", scrub: 0.6, invalidateOnRefresh: true },
          },
        );
        // and line 1 reveals as the stage locks into place
        gsap.to(q(".story-line[data-line='l1'] .story-row-inner"), {
          yPercent: 0,
          stagger: 0.12,
          ease: "power3.out",
          scrollTrigger: { trigger: el, start: "top 60%", end: "top 5%", scrub: 0.6 },
        });
        gsap.to(q(".story-label[data-label='intro']"), {
          autoAlpha: 1,
          y: 0,
          scrollTrigger: { trigger: el, start: "top 25%", end: "top top", scrub: 0.6 },
        });

        // ---- 2..5 the pinned timeline (10 units long)
        const tl = gsap.timeline({
          defaults: { ease: "power2.inOut" },
          scrollTrigger: {
            trigger: el,
            start: "top top",
            end: () => `+=${window.innerHeight * (phone ? 3.2 : 3.6)}`,
            pin: stage,
            scrub: 0.8,
            anticipatePin: 1,
            invalidateOnRefresh: true,
            onRefresh: () => frames.resize(),
          },
        });

        // entrances move .story-row-inner, exits move the nested .story-row-text,
        // so the pre-pin reveal of line 1 and its pinned exit never fight
        const line = (k: string) => q(`.story-line[data-line='${k}'] .story-row-inner`);
        const lineOut = (k: string) => q(`.story-line[data-line='${k}'] .story-row-text`);
        const label = (k: string) => q(`.story-label[data-label='${k}']`);
        const swapLabel = (from: string, to: string, at: number) => {
          tl.to(label(from), { autoAlpha: 0, y: -12, duration: 0.4 }, at);
          tl.to(label(to), { autoAlpha: 1, y: 0, duration: 0.5 }, at + 0.3);
        };

        // 2. "It's kulfi." — kulfi swings to centre stage, a hint of pista in the air
        tl.to(kulfi, { x: 0, y: vh(phone ? 10 : 2), rotation: -8, scale: phone ? 1 : 1.04, duration: 1.4 }, 0.9)
          .to(lineOut("l1"), { yPercent: -160, stagger: 0.08, duration: 0.7, ease: "power3.in" }, 0.9)
          .to(line("l2"), { yPercent: 0, duration: 0.8, ease: "power3.out" }, 1.5)
          .to(stage, { backgroundColor: BG[1], duration: 1.4, ease: "none" }, 1.2);
        swapLabel("intro", "pista", 1.6);

        // 3. "A taste of India." — saffron gold, then cardamom
        tl.to(lineOut("l2"), { yPercent: -160, stagger: 0.06, duration: 0.7, ease: "power3.in" }, 2.9)
          .to(line("l3"), { yPercent: 0, stagger: 0.1, duration: 0.8, ease: "power3.out" }, 3.4)
          .to(kulfi, { x: vw(phone ? 0 : -20), rotation: 6, scale: phone ? 1.06 : 1.12, y: vh(phone ? 8 : 0), duration: 1.6 }, 2.9)
          .to(stage, { backgroundColor: BG[2], duration: 1.4, ease: "none" }, 2.9);
        swapLabel("pista", "kesar", 3.1);
        swapLabel("kesar", "elaichi", 3.9);

        // ingredient entrances, by group, each piece on its own path
        const enterAt: Record<Group, number> = { pista: 1.4, kesar: 3.0, elaichi: 3.5 };
        pieces.forEach((p, i) => {
          const g = p.dataset.group as Group;
          const layer = p.dataset.layer as Layer;
          const rot = Number(p.dataset.rot);
          const jitter = ((i * 37) % 10) / 10 * 0.6; // deterministic spread
          const t = enterAt[g] + jitter;
          tl.to(p, { x: 0, y: 0, rotation: rot, scale: 1, autoAlpha: DEPTH[layer].opacity, duration: 1.1, ease: "power3.out" }, t);
          // slow parallax drift while the story plays: nearer layers travel further
          tl.to(p, { y: vh(-DEPTH[layer].drift), rotation: rot + (i % 2 ? 14 : -14), duration: 4.8 - (t + 1.1) + 0.6, ease: "none" }, t + 1.1);
          // 4. scatter outward, as if blown toward the camera
          const dx = Number(p.dataset.x) - 50;
          const dy = Number(p.dataset.y) - 50;
          tl.to(p, { x: vw(dx * 0.9), y: vh(dy * 0.9 - DEPTH[layer].drift), scale: 1.5, autoAlpha: 0, duration: 1, ease: "power2.in" }, 4.9 + (layer === "front" ? 0 : 0.15));
        });

        // 4. hand over to the commercial: the kulfi lifts toward the lens and dissolves
        tl.to(kulfi, { scale: 1.7, y: vh(-8), rotation: 0, autoAlpha: 0, duration: 1, ease: "power2.in" }, 4.9)
          .to(lineOut("l3"), { yPercent: -160, stagger: 0.06, duration: 0.7, ease: "power3.in" }, 4.8)
          .to(label("elaichi"), { autoAlpha: 0, y: -12, duration: 0.4 }, 4.8)
          .to(stage, { backgroundColor: BG[3], duration: 0.8, ease: "none" }, 4.9)
          .to(q(".story-video"), { autoAlpha: 1, duration: 0.6, ease: "none" }, 5.4);

        // 5. the commercial, frame-accurate in both directions
        const playhead = { f: 0 };
        tl.to(
          playhead,
          {
            f: count - 1,
            duration: 3.6,
            ease: "none",
            onUpdate: () => frames.draw(Math.round(playhead.f)),
          },
          5.8,
        )
          .to(q(".story-fade"), { autoAlpha: 1, duration: 0.8, ease: "none" }, 8.8)
          .to(q(".story-end > *"), { autoAlpha: 1, y: 0, stagger: 0.12, duration: 0.6, ease: "power2.out" }, 8.9)
          .to({}, { duration: 0.4 }, 9.6); // brief hold on the final frame before releasing

        frames.resize();
        frames.draw(0);
      },
    );

    return () => mm.revert();
    // frames helpers are stable refs-based closures
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  // Stream the commercial's frames once the section is near AND the visitor has
  // started scrolling (or the page has settled), so they never compete with the
  // hero video on first load. The matchMedia block above picked the frame set.
  useEffect(() => {
    if (!near || !root.current) return;
    const pick = () => (root.current?.dataset.frameset as keyof typeof FRAMES) || "landscape";
    let started = false;
    const start = () => {
      if (started) return;
      started = true;
      frames.load(pick());
    };
    const timer = window.setTimeout(start, 3000);
    window.addEventListener("scroll", start, { once: true, passive: true });
    const onResize = () => started && frames.load(pick()); // orientation change → other set
    window.addEventListener("resize", onResize);
    return () => {
      window.clearTimeout(timer);
      window.removeEventListener("scroll", start);
      window.removeEventListener("resize", onResize);
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [near]);

  return (
    <section ref={root} className="story relative" aria-labelledby="story-title">
      <h2 id="story-title" className="sr-only">
        Not just a dessert. It's kulfi. A taste of India.
      </h2>

      <div className="story-stage relative h-[100svh] overflow-hidden" style={{ backgroundColor: BG[0] }}>
        {/* oversized type, behind everything */}
        <div aria-hidden="true" className="absolute inset-0 z-[2]">
          {LINES.map((l) => (
            <div key={l.key} data-line={l.key} className={`story-line ${l.align}`} style={{ color: l.color }}>
              {l.rows.map((r) => (
                <span key={r} className="story-row">
                  <span className="story-row-inner">
                    <span className="story-row-text">{r}</span>
                  </span>
                </span>
              ))}
            </div>
          ))}
        </div>

        {/* ingredients on three depth layers */}
        <div aria-hidden="true" className="absolute inset-0">
          {PIECES.map((p) => {
            const d = DEPTH[p.layer];
            return (
              <div
                key={p.src}
                className={`story-piece story-piece--${p.layer}`}
                data-group={p.group}
                data-layer={p.layer}
                data-rot={p.rot}
                data-from={p.from.join(",")}
                data-x={p.x}
                data-y={p.y}
                data-phone={p.phone ? "1" : "0"}
                style={{
                  left: `${p.x}%`,
                  top: `${p.y}%`,
                  width: `${p.w}vmin`,
                  zIndex: d.z,
                  ["--blur" as string]: `${d.blur}px`,
                }}
              >
                {near && <img src={p.src} alt="" decoding="async" draggable={false} />}
              </div>
            );
          })}
        </div>

        {/* the signature kulfi */}
        <div aria-hidden="true" className="story-kulfi absolute left-1/2 top-1/2 z-[4]">
          {near && <img src={KULFI} alt="" width={459} height={988} decoding="async" draggable={false} />}
        </div>

        {/* foreground supporting copy */}
        <div className="pointer-events-none absolute inset-x-0 bottom-0 z-[6]">
          {LABELS.map((l) => (
            <p key={l.key} data-label={l.key} className="story-label">
              <span className="story-label-title">{l.title}</span>
              <span className="story-label-body">{l.body}</span>
            </p>
          ))}
        </div>

        {/* the kulfi reveal commercial, scrubbed by scroll */}
        <div className="story-video absolute inset-0 z-[7]" style={{ backgroundColor: BG[3] }}>
          <canvas ref={canvasRef} className="story-canvas" aria-label="Kulfi reveal: saffron, cardamom and pistachio fall as a milk ribbon wraps the signature kulfi" role="img" />
          <div aria-hidden="true" className="story-fade absolute inset-x-0 bottom-0 h-[45%]" />
          <div className="story-end">
            <p className="story-end-title">Every bite takes you back to the streets of Old Delhi.</p>
            <div className="flex flex-wrap gap-3">
              <a href="#bestsellers" className="hero-cta inline-flex items-center gap-2 rounded-full bg-primary px-6 py-3 font-body text-base font-bold text-primary-foreground shadow-warm">
                Explore the collection
                <ArrowRight className="h-5 w-5" aria-hidden="true" />
              </a>
              <Link to="/menu" className="story-ghost inline-flex items-center gap-2 rounded-full border-2 px-6 py-3 font-body text-base font-bold">
                View full menu
              </Link>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
};

/* -------------------------------------------- reduced-motion composition */

const STATIC_PIECES = PIECES.filter((p) => p.phone);

const KulfiStoryStatic = () => (
  <section className="story story--static relative" aria-labelledby="story-title-static">
    <div className="relative overflow-hidden px-5 pb-16 pt-20 sm:px-10" style={{ backgroundColor: BG[0] }}>
      <h2 id="story-title-static" className="story-static-title" style={{ color: INK }}>
        <span className="block">Not just a dessert.</span>
        <span className="block" style={{ color: MAROON }}>
          It's kulfi.
        </span>
        <span className="block">A taste of India.</span>
      </h2>
      <div className="relative mx-auto mt-10 h-[min(70vh,640px)] max-w-5xl">
        {STATIC_PIECES.map((p) => (
          <img
            key={p.src}
            src={p.src}
            alt=""
            loading="lazy"
            decoding="async"
            className="absolute"
            style={{ left: `${p.x}%`, top: `${p.y}%`, width: `${p.w * 1.1}vmin`, transform: `translate(-50%,-50%) rotate(${p.rot}deg)` }}
          />
        ))}
        <img
          src={KULFI}
          alt="Signature kulfi on a wooden stick topped with crushed pistachio and saffron"
          width={459}
          height={988}
          loading="lazy"
          decoding="async"
          className="absolute left-1/2 top-1/2 h-[92%] w-auto -translate-x-1/2 -translate-y-1/2 rotate-[8deg] drop-shadow-2xl"
        />
      </div>
      <ul className="mx-auto mt-10 grid max-w-4xl gap-6 sm:grid-cols-3">
        {LABELS.slice(1).map((l) => (
          <li key={l.key} className="story-label story-label--static">
            <span className="story-label-title">{l.title}</span>
            <span className="story-label-body">{l.body}</span>
          </li>
        ))}
      </ul>
    </div>
    <div className="relative" style={{ backgroundColor: BG[3] }}>
      <img
        src={`${FRAMES.landscape.dir}/096.webp`}
        alt="The signature kulfi wrapped in a ribbon of milk among saffron, cardamom and pistachio"
        width={1280}
        height={720}
        loading="lazy"
        decoding="async"
        className="block h-auto w-full"
      />
      <div className="story-end story-end--static">
        <p className="story-end-title">Every bite takes you back to the streets of Old Delhi.</p>
        <div className="flex flex-wrap gap-3">
          <a href="#bestsellers" className="inline-flex items-center gap-2 rounded-full bg-primary px-6 py-3 font-body text-base font-bold text-primary-foreground shadow-warm">
            Explore the collection
            <ArrowRight className="h-5 w-5" aria-hidden="true" />
          </a>
          <Link to="/menu" className="story-ghost inline-flex items-center gap-2 rounded-full border-2 px-6 py-3 font-body text-base font-bold">
            View full menu
          </Link>
        </div>
      </div>
    </div>
  </section>
);

export default KulfiStory;
