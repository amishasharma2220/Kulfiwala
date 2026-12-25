import { useCallback, useEffect, useLayoutEffect, useRef, useState } from "react";
import type { CSSProperties, KeyboardEvent, PointerEvent } from "react";
import { Link } from "react-router-dom";
import { ArrowLeft, ArrowRight, Check, ShoppingBag } from "lucide-react";
import gsap from "gsap";
import { flavours, type Flavour, type FlavourLayer } from "@/data/flavours";
import { products } from "@/data/products";
import { useCart } from "@/context/CartContext";

/**
 * "Find your flavour" — a horizontal, cinematic flavour slider.
 *
 * Every slide is one scene built from data/flavours.ts: background panel,
 * oversized two-word title parted around the kulfi, the kulfi itself, cut-out
 * ingredients on three depth layers and, optionally, a motion video that the
 * transparent kulfi sits exactly on top of.
 *
 * Changing flavour runs one GSAP timeline (~1.3 s): the outgoing kulfi, words
 * and ingredients leave at different speeds, the incoming background sweeps
 * across behind a milky wave edge, and the new scene's layers land in a
 * staggered order. Nothing auto-advances; arrows, the flavour list, arrow keys
 * (when focused) and horizontal swipes drive it, and vertical scrolling is
 * never captured.
 */

/** stacked (phone-style) layout: phones and portrait tablets; mirrors index.css */
const STACKED = "(max-width: 767px), (orientation: portrait) and (max-width: 1100px)";
const SPEED: Record<FlavourLayer, number> = { back: 0.5, mid: 0.9, front: 1.3 };
const WAVE_W = 120; // px, the wavy leading edge of the incoming background

const productFor = (f: Flavour) => products.find((p) => p.id === f.productId);
/** text on ink-filled controls (the cart button, hovered arrows) */
const onInk = (f: Flavour) => f.theme.onInk ?? "#fff8ec";
const reducedMotion = () =>
  typeof window !== "undefined" && window.matchMedia("(prefers-reduced-motion: reduce)").matches;

const WaveEdge = ({ side, color }: { side: "left" | "right"; color: string }) => (
  <svg
    aria-hidden="true"
    className={`fs-wave fs-wave--${side}`}
    viewBox="0 0 120 800"
    preserveAspectRatio="none"
  >
    <path
      fill={color}
      d={
        side === "left"
          ? "M120 0 H70 C20 90 110 170 60 260 C10 350 100 430 55 520 C10 610 95 700 65 800 H120 Z"
          : "M0 0 H50 C100 90 10 170 60 260 C110 350 20 430 65 520 C110 610 25 700 55 800 H0 Z"
      }
    />
  </svg>
);

const FlavourSlider = () => {
  const stageRef = useRef<HTMLDivElement>(null);
  const [active, setActive] = useState(0);
  const [near, setNear] = useState(false);
  const [loaded, setLoaded] = useState<Set<number>>(() => new Set([0, 1 % flavours.length]));
  const [added, setAdded] = useState<string | null>(null);
  const { addItem } = useCart();
  const ctl = useRef<{ go: (to: number, dir: 1 | -1) => void } | null>(null);
  const activeRef = useRef(0);

  // download scene images only when the section is close
  useEffect(() => {
    const el = stageRef.current;
    if (!el) return;
    const io = new IntersectionObserver(
      ([e]) => {
        if (e.isIntersecting) {
          setNear(true);
          io.disconnect();
        }
      },
      { rootMargin: "100% 0px" },
    );
    io.observe(el);
    return () => io.disconnect();
  }, []);

  // keep the neighbours of the active flavour loaded so the next one is ready
  useEffect(() => {
    setLoaded((prev) => {
      const n = flavours.length;
      const want = [active, (active + 1) % n, (active - 1 + n) % n];
      if (want.every((i) => prev.has(i))) return prev;
      const next = new Set(prev);
      want.forEach((i) => next.add(i));
      return next;
    });
  }, [active]);

  useLayoutEffect(() => {
    const stage = stageRef.current;
    if (!stage) return;
    const reduced = reducedMotion();
    const ctx = gsap.context(() => {});
    const slides = Array.from(stage.querySelectorAll<HTMLElement>(".fs-slide"));
    const bgs = Array.from(stage.querySelectorAll<HTMLElement>(".fs-bg"));
    const pick = (i: number) => {
      const s = slides[i];
      return {
        slide: s,
        bg: bgs[i],
        kulfi: s.querySelector<HTMLElement>(".fs-kulfi")!,
        // a single-word title has no right-hand word
        wordL: s.querySelector<HTMLElement>(".fs-word--l .fs-word-inner, .fs-word--c .fs-word-inner")!,
        wordR: s.querySelector<HTMLElement>(".fs-word--r .fs-word-inner"),
        type: s.querySelector<HTMLElement>(".fs-type")!,
        pieces: Array.from(s.querySelectorAll<HTMLElement>(".fs-piece")).filter((p) => getComputedStyle(p).display !== "none"),
        copy: Array.from(s.querySelectorAll<HTMLElement>(".fs-copy > *")),
        floats: Array.from(s.querySelectorAll<HTMLElement>(".fs-float")),
        video: s.querySelector<HTMLVideoElement>("video"),
        poster: s.querySelector<HTMLElement>(".fs-poster"),
      };
    };

    let current = 0;
    let busy: gsap.core.Timeline | null = null;
    let inView = false;
    let floats: gsap.core.Tween[] = [];
    let reveal: gsap.core.Animation[] = [];
    let fallbackTimer = 0;

    // ---------- idle float once a scene settles
    const startFloats = (i: number) => {
      if (reduced) return;
      const p = pick(i);
      const hasVideo = !!flavours[i].video;
      const soft = flavours[i].gentle ? 0.7 : 1; // gentle scenes drift less, and slower
      p.floats.forEach((el, k) => {
        const isKulfi = el.parentElement === p.kulfi;
        if (isKulfi && hasVideo) return; // must stay locked to the kulfi inside the video
        const amp = (isKulfi ? 10 : 6 + (k % 4) * 3) * soft;
        const sign = k % 2 ? 1 : -1;
        const idle = isKulfi ? undefined : el.parentElement?.dataset.idle;
        const yoyo = { ease: "sine.inOut", yoyo: true, repeat: -1 };
        // each ingredient's idle personality (data/flavours.ts → idle)
        if (idle === "spin") {
          // slow, continuous turn (tutti-frutti, pistachios, rosebuds) plus a gentle bob
          floats.push(gsap.to(el, { rotation: sign * 360, duration: (24 + (k % 4) * 5) / soft, ease: "none", repeat: -1 }));
          floats.push(gsap.to(el, { y: `+=${sign * amp * 0.6}`, duration: (3.2 + (k % 3) * 0.5) / soft, ...yoyo }));
        } else if (idle === "sway") {
          // a leaf or petal rocking on the air
          floats.push(gsap.to(el, { y: `+=${sign * amp}`, rotation: sign * 11 * soft, duration: (3.4 + (k % 4) * 0.5) / soft, ...yoyo }));
        } else if (idle === "tumble") {
          // heavier fruit pieces turning over as they hang
          floats.push(gsap.to(el, { y: `+=${sign * amp * 1.2}`, rotation: sign * 24, duration: (2.4 + (k % 4) * 0.4) / soft, ...yoyo }));
        } else if (idle === "heavy") {
          // dense pieces (chocolate chunks): a slow, weighty half-turn with little lift
          floats.push(gsap.to(el, { y: `+=${sign * amp * 0.7}`, rotation: sign * 16 * soft, duration: (5.4 + (k % 3) * 0.8) / soft, ...yoyo }));
        } else if (idle === "flow") {
          // ribbons of melted chocolate: a long, lazy drift that bends a little as it goes
          floats.push(
            gsap.to(el, {
              x: `+=${sign * amp * 1.4}`,
              y: `+=${-sign * amp * 0.5}`,
              rotation: sign * 4,
              skewX: sign * 3,
              duration: (6 + (k % 3)) / soft,
              ...yoyo,
            }),
          );
        } else {
          floats.push(
            gsap.to(el, {
              y: `+=${sign * -amp}`,
              rotation: (isKulfi ? 1.2 : sign * -6) * soft,
              duration: (isKulfi ? 3.6 : 2.6 + (k % 5) * 0.45) / soft,
              ...yoyo,
            }),
          );
        }
      });
    };
    const stopFloats = (i: number) => {
      floats.forEach((t) => t.kill());
      floats = [];
      gsap.set(pick(i).floats, { x: 0, y: 0, rotation: 0, skewX: 0 });
    };

    // ---------- motion video: revealed after the slide has settled
    const showMotionLayer = (i: number, layer: HTMLElement) => {
      const p = pick(i);
      reveal.push(gsap.to(layer, { autoAlpha: 1, duration: 0.9, ease: "power1.inOut" }));
      // the video carries its own cardamom and milk, so the cut-outs step back
      reveal.push(
        gsap.to(p.pieces, {
          autoAlpha: 0,
          duration: 0.6,
          stagger: 0.03,
          ease: "power1.out",
          // hidden pieces need no idle motion while the video plays
          onComplete: () => gsap.killTweensOf(p.pieces.map((el) => el.querySelector(".fs-float"))),
        }),
      );
    };
    const revealVideo = (i: number) => {
      const f = flavours[i];
      const p = pick(i);
      if (!f.video || !p.video || !p.poster || i !== current) return;
      if (reduced) {
        gsap.set(p.poster, { autoAlpha: 1 });
        gsap.set(p.pieces, { autoAlpha: 0 });
        return;
      }
      if (!inView) return; // the viewport observer calls back in when visible
      const v = p.video;
      if (!v.getAttribute("src")) {
        v.src = window.innerWidth < 768 && f.video.srcSmall ? f.video.srcSmall : f.video.src;
      }
      v.muted = true;
      v.defaultMuted = true;
      v.setAttribute("muted", "");
      const fallback = () => {
        if (i === current && Number(gsap.getProperty(v, "opacity")) === 0) showMotionLayer(i, p.poster!);
      };
      window.clearTimeout(fallbackTimer);
      fallbackTimer = window.setTimeout(fallback, 2500);
      const onPlaying = () => {
        window.clearTimeout(fallbackTimer);
        if (i === current && Number(gsap.getProperty(v, "opacity")) === 0) showMotionLayer(i, v);
      };
      v.addEventListener("playing", onPlaying, { once: true });
      v.play().catch(() => {
        window.clearTimeout(fallbackTimer);
        fallback(); // autoplay refused: the still scene is the static fallback
      });
    };
    const hideVideo = (i: number) => {
      reveal.forEach((t) => t.kill());
      reveal = [];
      window.clearTimeout(fallbackTimer);
      const p = pick(i);
      p.video?.pause();
      // a flavour without a motion video has nothing to hide
      const media = [p.video, p.poster].filter(Boolean);
      if (media.length) gsap.set(media, { autoAlpha: 0 });
      gsap.set(p.pieces, { autoAlpha: 1 });
    };

    const settle = (i: number) => {
      startFloats(i);
      revealVideo(i);
    };

    // ---------- initial state
    slides.forEach((s, i) => {
      gsap.set(s, { autoAlpha: i === 0 ? 1 : 0, zIndex: i === 0 ? 2 : 1 });
      gsap.set(bgs[i], { autoAlpha: i === 0 ? 1 : 0, x: 0, zIndex: i === 0 ? 2 : 1 });
      const p = pick(i);
      // a flavour without a motion video has nothing to hide
      const media = [p.video, p.poster].filter(Boolean);
      if (media.length) gsap.set(media, { autoAlpha: 0 });
    });
    stage.style.setProperty("--ink", flavours[0].theme.ink);
    stage.style.setProperty("--on-ink", onInk(flavours[0]));

    // ---------- the transition
    const go = (to: number, dir: 1 | -1) => {
      if (busy) busy.progress(1); // never stack timelines: finish the running one first
      if (to === current) return;
      const from = current;
      const out = pick(from);
      const inn = pick(to);
      stopFloats(from);
      hideVideo(from);
      current = to;
      activeRef.current = to;
      setActive(to);

      gsap.set(inn.slide, { autoAlpha: 1, zIndex: 3 });
      gsap.set(out.slide, { zIndex: 2 });
      gsap.set(inn.bg, { autoAlpha: 1, zIndex: 3 });
      gsap.set(out.bg, { zIndex: 2 });

      const done = () => {
        gsap.set(out.slide, { autoAlpha: 0, zIndex: 1 });
        gsap.set(out.bg, { autoAlpha: 0, zIndex: 1 });
        gsap.set([out.kulfi, out.wordL, out.wordR, ...out.pieces, ...out.copy].filter(Boolean), { clearProps: "transform,opacity,visibility" });
        gsap.set([out.type, inn.type], { clearProps: "clipPath" });
        gsap.set(inn.slide, { zIndex: 2 });
        gsap.set(inn.bg, { zIndex: 2 });
        busy = null;
        settle(to);
      };

      if (reduced) {
        stage.style.setProperty("--ink", flavours[to].theme.ink);
        stage.style.setProperty("--on-ink", onInk(flavours[to]));
        done();
        return;
      }

      const W = stage.clientWidth;
      const tl = gsap.timeline({ onComplete: done });
      busy = tl;

      // Background sweeps in behind its wavy edge. The two titles are masked to
      // their own side of that edge, so the new name is revealed by the sweep
      // and the old one is wiped away instead of the words colliding.
      const maskTitles = () => {
        const x = Number(gsap.getProperty(inn.bg, "x"));
        const edge = dir > 0 ? Math.max(x, 0) : Math.min(W + x, W);
        inn.type.style.clipPath = dir > 0 ? `inset(0 0 0 ${edge}px)` : `inset(0 ${W - edge}px 0 0)`;
        out.type.style.clipPath = dir > 0 ? `inset(0 ${W - edge}px 0 0)` : `inset(0 0 0 ${edge}px)`;
      };
      tl.fromTo(inn.bg, { x: dir * (W + WAVE_W) }, { x: 0, duration: 1.1, ease: "power3.inOut", onStart: maskTitles, onUpdate: maskTitles }, 0)
        .to(stage, { "--ink": flavours[to].theme.ink, "--on-ink": onInk(flavours[to]), duration: 0.7, ease: "none" }, 0.25);

      // outgoing scene: kulfi, then each word, then ingredients by depth
      tl.to(out.kulfi, { x: -dir * W * 0.85, rotation: -dir * 16, duration: 0.95, ease: "power3.inOut" }, 0)
        .to(out.wordL, { x: -dir * W * 0.55, duration: 0.95, ease: "power3.inOut" }, dir > 0 ? 0.05 : 0)
        .to(out.copy, { autoAlpha: 0, y: -14, duration: 0.3, stagger: 0.04, ease: "power1.in" }, 0);
      if (out.wordR) tl.to(out.wordR, { x: -dir * W * 0.7, duration: 0.95, ease: "power3.inOut" }, dir > 0 ? 0 : 0.05);
      out.pieces.forEach((el, k) => {
        const s = SPEED[el.dataset.layer as FlavourLayer];
        tl.to(el, { x: -dir * W * s, rotation: -dir * 35, duration: 0.9, ease: "power2.in" }, Math.min(k * 0.02, 0.16));
      });

      // incoming scene
      tl.fromTo(inn.kulfi, { x: dir * W * 0.75, rotation: dir * 18 }, { x: 0, rotation: 0, duration: 0.95, ease: "power3.out" }, 0.22)
        .fromTo(inn.copy, { autoAlpha: 0, y: 24 }, { autoAlpha: 1, y: 0, duration: 0.5, stagger: 0.07, ease: "power2.out" }, 0.66);
      // titles: the word nearer the incoming side lands first
      const words = [inn.wordL, inn.wordR].filter((w): w is HTMLElement => !!w);
      (dir > 0 ? words : [...words].reverse()).forEach((w, k) =>
        tl.fromTo(w, { x: dir * W * (0.5 + k * 0.12) }, { x: 0, duration: 0.95, ease: "expo.out" }, 0.16 + k * 0.08),
      );
      const gentle = !!flavours[to].gentle;
      const H = stage.clientHeight;
      inn.pieces.forEach((el, k) => {
        const layer = el.dataset.layer as FlavourLayer;
        const s = SPEED[layer];
        const at = { front: 0.24, mid: 0.3, back: 0.36 }[layer] + Math.min(k * 0.015, gentle ? 0.1 : 0.14);
        const dur = gentle ? 0.95 : 0.85;
        const ease = gentle ? "power2.out" : "power3.out";
        const enter = el.dataset.enter;
        if (enter === "flutter") {
          // petals drift in on a soft sway instead of gliding flat
          const sway = H * (0.03 + (k % 3) * 0.012);
          tl.fromTo(el, { x: dir * W * s, autoAlpha: 1 }, { x: 0, duration: dur, ease }, at)
            .fromTo(el, { y: -sway }, { keyframes: { y: [sway * 0.5, -sway * 0.2, 0] }, duration: dur, ease: "sine.inOut" }, at)
            .fromTo(el, { rotation: dir * 28 }, { keyframes: { rotation: [-dir * 10, dir * 4, 0] }, duration: dur, ease: "sine.inOut" }, at);
        } else if (enter === "spin") {
          // buds turn gently into place
          tl.fromTo(el, { x: dir * W * s, rotation: dir * 70, autoAlpha: 1 }, { x: 0, rotation: 0, duration: dur, ease: "power2.out" }, at);
        } else {
          tl.fromTo(el, { x: dir * W * s, rotation: dir * (gentle ? 22 : 40), autoAlpha: 1 }, { x: 0, rotation: 0, duration: dur, ease }, at);
        }
      });
    };
    ctl.current = { go };

    // ---------- pause the motion video whenever the section leaves the screen
    const io = new IntersectionObserver(
      ([e]) => {
        inView = e.isIntersecting;
        const p = pick(current);
        if (!p.video) return;
        if (!inView) p.video.pause();
        else if (!busy) {
          if (Number(gsap.getProperty(p.video, "opacity")) > 0) p.video.play().catch(() => {});
          else revealVideo(current);
        }
      },
      { threshold: 0.25 },
    );
    io.observe(stage);

    settle(0);

    return () => {
      io.disconnect();
      window.clearTimeout(fallbackTimer);
      busy?.kill();
      floats.forEach((t) => t.kill());
      reveal.forEach((t) => t.kill());
      slides.forEach((_, i) => pick(i).video?.pause());
      ctx.revert();
      ctl.current = null;
    };
  }, []);

  // Fit each two-word title to the room either side of the kulfi (desktop) or
  // to the stage width (phones), so new flavours need no manual type sizes.
  useLayoutEffect(() => {
    const stage = stageRef.current;
    if (!stage) return;
    const fit = () => {
      const W = stage.clientWidth;
      const H = stage.clientHeight;
      const phone = window.matchMedia(STACKED).matches;
      const fits: { type: HTMLElement; size: number; words: HTMLElement[]; joined: boolean }[] = [];
      stage.querySelectorAll<HTMLElement>(".fs-slide").forEach((s) => {
        const words = Array.from(s.querySelectorAll<HTMLElement>(".fs-word-inner"));
        const kulfi = s.querySelector<HTMLElement>(".fs-kulfi");
        const type = s.querySelector<HTMLElement>(".fs-type");
        if (!type || !kulfi) return;
        type.style.setProperty("--fs", "100px");
        const joined = phone && type.classList.contains("fs-type--join");
        const widest = (joined ? words.reduce((sum, w) => sum + w.offsetWidth, 0) : Math.max(...words.map((w) => w.offsetWidth))) || 1;
        const single = words.length === 1 || joined;
        const room = phone || single ? W * 0.9 : W / 2 - kulfi.offsetWidth / 2 - W * 0.06;
        const size = Math.min((room / widest) * 100, phone ? H * (single ? 0.12 : 0.085) : H * (single ? 0.3 : 0.24));
        fits.push({ type, size, words, joined });
      });
      // keep one hierarchy across flavours: short names may not tower over long ones.
      // One exceptionally long name (CHOCOLATE) is fitted on its own instead of
      // shrinking every other title to match it.
      const sizes = fits.map((f) => f.size).sort((a, b) => a - b);
      const smallest = sizes.length > 2 && sizes[0] < sizes[1] * 0.85 ? sizes[1] : sizes[0];
      fits.forEach(({ type, size, words, joined }) => {
        const fs = Math.max(Math.min(size, smallest * 1.15), 28);
        // a rejoined title is centred as a whole, not on the seam between its parts
        // (word widths are still at the 100px measuring size here)
        const shift = joined && words.length === 2 ? ((words[0].offsetWidth - words[1].offsetWidth) / 2) * (fs / 100) : 0;
        type.style.setProperty("--fs", `${fs.toFixed(1)}px`);
        type.style.setProperty("--join-shift", `${shift.toFixed(1)}px`);
      });
    };
    fit();
    document.fonts?.ready.then(fit).catch(() => {});
    window.addEventListener("resize", fit);
    return () => window.removeEventListener("resize", fit);
  }, [near]);

  const go = useCallback((to: number) => {
    const n = flavours.length;
    const cur = activeRef.current;
    const target = ((to % n) + n) % n;
    if (target === cur) return;
    // picking a flavour further down the list travels right-to-left, like Next
    ctl.current?.go(target, target > cur ? 1 : -1);
  }, []);
  const next = () => ctl.current?.go((activeRef.current + 1) % flavours.length, 1);
  const prev = () => ctl.current?.go((activeRef.current - 1 + flavours.length) % flavours.length, -1);

  const onKeyDown = (e: KeyboardEvent<HTMLDivElement>) => {
    if (e.key === "ArrowRight") {
      e.preventDefault();
      next();
    } else if (e.key === "ArrowLeft") {
      e.preventDefault();
      prev();
    }
  };

  // horizontal swipe on touch screens; vertical drags stay page scrolls
  const swipe = useRef<{ x: number; y: number; id: number } | null>(null);
  const onPointerDown = (e: PointerEvent<HTMLDivElement>) => {
    if (e.pointerType === "mouse") return;
    swipe.current = { x: e.clientX, y: e.clientY, id: e.pointerId };
  };
  const onPointerUp = (e: PointerEvent<HTMLDivElement>) => {
    const s = swipe.current;
    swipe.current = null;
    if (!s || s.id !== e.pointerId) return;
    const dx = e.clientX - s.x;
    const dy = e.clientY - s.y;
    if (Math.abs(dx) > 48 && Math.abs(dx) > Math.abs(dy) * 1.3) (dx < 0 ? next : prev)();
  };

  const addToCart = (f: Flavour) => {
    const p = productFor(f);
    if (!p) return;
    addItem({ id: p.id, name: p.name, price: p.price, image: p.image });
    setAdded(f.key);
    window.setTimeout(() => setAdded((k) => (k === f.key ? null : k)), 1800);
  };

  const current = flavours[active];
  const currentProduct = productFor(current);

  return (
    <section className="flavours relative" aria-labelledby="flavours-title">
      <div
        ref={stageRef}
        className="fs-stage"
        role="region"
        aria-roledescription="carousel"
        aria-label="Find your flavour"
        tabIndex={0}
        onKeyDown={onKeyDown}
        onPointerDown={onPointerDown}
        onPointerUp={onPointerUp}
        onPointerCancel={() => (swipe.current = null)}
      >
        {/* backgrounds */}
        <div className="fs-bgs" aria-hidden="true">
          {flavours.map((f) => (
            <div
              key={f.key}
              className="fs-bg"
              style={{
                backgroundColor: f.theme.bg,
                backgroundImage: `radial-gradient(circle at 50% var(--cy), ${f.theme.highlight} 0, transparent min(34vmax, 520px))`,
              }}
            >
              <WaveEdge side="left" color={f.theme.bg} />
              <WaveEdge side="right" color={f.theme.bg} />
            </div>
          ))}
        </div>

        <h2 id="flavours-title" className="fs-heading">
          Find your flavour.
        </h2>

        {/* scenes */}
        {flavours.map((f, i) => {
          const p = productFor(f);
          const load = near && loaded.has(i);
          const frame: CSSProperties = { transform: `translate(${-f.kulfi.cx * 100}%, ${-f.kulfi.cy * 100}%)` };
          return (
            <div
              key={f.key}
              className="fs-slide"
              role="group"
              aria-roledescription="slide"
              aria-label={`${i + 1} of ${flavours.length}: ${p?.name ?? f.label}`}
              aria-hidden={i !== active}
              {...(i !== active ? { inert: "" } : {})}
              style={{ ["--ink" as string]: f.theme.ink, ["--on-ink" as string]: onInk(f) }}
            >
              {f.video && (
                <div className="fs-frame fs-frame--media" style={frame} aria-hidden="true">
                  {load && <img className="fs-poster" src={f.video.poster} alt="" decoding="async" />}
                  <video className="fs-video" muted loop playsInline preload="none" disablePictureInPicture />
                </div>
              )}

              <div className={`fs-type ${f.joinTitleOnPhone ? "fs-type--join" : ""} ${f.theme.dark ? "fs-type--light" : ""}`} aria-hidden="true" style={{ ["--title" as string]: f.theme.title ?? f.theme.ink }}>
                {f.title[1] ? (
                  <>
                    <span className="fs-word fs-word--l">
                      <span className="fs-word-inner">{f.title[0]}</span>
                    </span>
                    <span className="fs-word fs-word--r">
                      <span className="fs-word-inner">{f.title[1]}</span>
                    </span>
                  </>
                ) : (
                  <span className="fs-word fs-word--c">
                    <span className="fs-word-inner">{f.title[0]}</span>
                  </span>
                )}
              </div>

              <div className="fs-frame fs-frame--kulfi" style={frame}>
                <div className="fs-kulfi" style={{ left: `${f.kulfi.cx * 100}%`, top: `${f.kulfi.cy * 100}%`, width: `${f.kulfi.w * 100}%` }}>
                  <div className="fs-float">
                    {load && (
                      <img
                        src={f.kulfi.src}
                        alt={f.kulfi.alt}
                        width={f.kulfi.width}
                        height={f.kulfi.height}
                        decoding="async"
                        draggable={false}
                        style={{ ["--r" as string]: `${f.kulfi.rot ?? 0}deg` }}
                      />
                    )}
                  </div>
                </div>
              </div>

              {f.ingredients.map((g, gi) => (
                <div
                  key={`${g.src}-${gi}`}
                  aria-hidden="true"
                  className={`fs-piece fs-piece--${g.layer} ${g.phone ? "" : "fs-piece--wide"}`}
                  data-layer={g.layer}
                  data-enter={g.enter}
                  data-idle={g.idle}
                  style={{ left: `${g.x}%`, top: `${g.y}%`, width: `${g.w}vmin` }}
                >
                  <div className="fs-float">
                    {load && <img src={g.src} alt="" decoding="async" draggable={false} style={{ ["--r" as string]: `${g.rot}deg` }} />}
                  </div>
                </div>
              ))}

              <div className="fs-copy">
                <p className="fs-eyebrow">{f.headline}</p>
                <h3 className="fs-name">
                  {p?.name}
                  {p && <span className="fs-price">₹{p.price}</span>}
                </h3>
                <p className="fs-desc">{p?.description}</p>
                <div className="fs-actions">
                  <button type="button" className="fs-add hero-cta" onClick={() => addToCart(f)} disabled={!p}>
                    {added === f.key ? <Check className="h-5 w-5" aria-hidden="true" /> : <ShoppingBag className="h-5 w-5" aria-hidden="true" />}
                    {added === f.key ? "Added to cart" : "Add to cart"}
                  </button>
                  <Link to="/menu" className="fs-explore">
                    See the menu
                  </Link>
                </div>
              </div>
            </div>
          );
        })}

        {/* controls */}
        <div className="fs-controls">
          <ol className="fs-dots">
            {flavours.map((f, i) => (
              <li key={f.key}>
                <button
                  type="button"
                  className="fs-dot"
                  aria-current={i === active ? "true" : undefined}
                  aria-label={`Show ${productFor(f)?.name ?? f.label}`}
                  onClick={() => go(i)}
                >
                  <span className="fs-dot-num">{String(i + 1).padStart(2, "0")}</span>
                  <span className="fs-dot-name">{f.label}</span>
                </button>
              </li>
            ))}
          </ol>
          <p className="fs-count" aria-hidden="true">
            <span>{String(active + 1).padStart(2, "0")}</span> / {String(flavours.length).padStart(2, "0")}
          </p>
          <div className="fs-arrows">
            <button type="button" className="fs-arrow" onClick={prev} aria-label="Previous flavour">
              <ArrowLeft className="h-5 w-5" aria-hidden="true" />
            </button>
            <button type="button" className="fs-arrow" onClick={next} aria-label="Next flavour">
              <ArrowRight className="h-5 w-5" aria-hidden="true" />
            </button>
          </div>
        </div>

        <p className="sr-only" aria-live="polite">
          {currentProduct ? `${currentProduct.name}, ${active + 1} of ${flavours.length}` : ""}
        </p>

        {/* soft cream waves into the sections above and below */}
        <svg className="fs-edge fs-edge--top" viewBox="0 0 1440 60" preserveAspectRatio="none" aria-hidden="true">
          <path d="M0 0 H1440 V22 C1200 58 960 6 720 30 C480 54 240 10 0 34 Z" />
        </svg>
        <svg className="fs-edge fs-edge--bottom" viewBox="0 0 1440 60" preserveAspectRatio="none" aria-hidden="true">
          <path d="M0 60 H1440 V30 C1200 4 960 52 720 28 C480 6 240 50 0 24 Z" />
        </svg>
      </div>
    </section>
  );
};

export default FlavourSlider;
