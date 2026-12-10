import { useLayoutEffect, useRef } from "react";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { craftChapters } from "@/data/craft";

gsap.registerPlugin(ScrollTrigger);

/**
 * The Art of Kulfi Making: four chapters, each one photograph and a few lines.
 *
 * - Wide landscape screens: the stage pins under the sticky navigation and
 *   scrolling moves through the chapters (photographs crossfade, the copy
 *   swaps with them, a four-step indicator follows), then releases.
 * - Phones, tablets in portrait, short screens: the chapters simply stack,
 *   photograph above copy, and fade in as they arrive. No pin.
 * - Reduced motion: the stacked layout, fully visible, nothing animated.
 * Every chapter's copy is always in the page, so the story reads the same
 * without any animation.
 */

// keep in sync with the .craft media query in index.css
const PINNED = "(min-width: 1024px) and (min-height: 620px) and (orientation: landscape) and (prefers-reduced-motion: no-preference)";
const STACKED =
  "(max-width: 1023px) and (prefers-reduced-motion: no-preference), (max-height: 619px) and (prefers-reduced-motion: no-preference), (orientation: portrait) and (prefers-reduced-motion: no-preference)";
const NAV_H = 64; // the sticky navigation (h-16)
const PIN_SCREENS = 2.6; // how many screens of scrolling the four chapters take
const pad = (n: number) => String(n).padStart(2, "0");

const ArtOfKulfiMaking = () => {
  const root = useRef<HTMLElement>(null);

  useLayoutEffect(() => {
    const el = root.current;
    if (!el) return;
    const mm = gsap.matchMedia(el);
    const q = gsap.utils.selector(el);

    // the introduction rises in as the section arrives (both layouts)
    const intro = () =>
      gsap.from(q(".craft-intro > *"), {
        autoAlpha: 0,
        y: 22,
        duration: 0.9,
        stagger: 0.12,
        ease: "power2.out",
        scrollTrigger: { trigger: q(".craft-intro")[0], start: "top 82%", toggleActions: "play none none reverse" },
      });

    mm.add(PINNED, () => {
      const stage = q(".craft-stage")[0] as HTMLElement;
      const photos = q<HTMLElement>(".craft-photo");
      const imgs = q<HTMLElement>(".craft-photo img");
      const texts = q<HTMLElement>(".craft-text");
      const nums = q<HTMLElement>(".craft-num");
      const fills = q<HTMLElement>(".craft-bar-fill");
      const n = craftChapters.length;

      intro();

      // decode all four photographs before the stage arrives, so a crossfade
      // never reveals one that is still loading
      ScrollTrigger.create({
        trigger: el,
        start: "top bottom+=100%",
        once: true,
        onEnter: () => q<HTMLImageElement>(".craft-photo img").forEach((img) => img.decode?.().catch(() => {})),
      });

      gsap.set(photos.slice(1), { autoAlpha: 0 });
      gsap.set(texts.slice(1), { autoAlpha: 0, y: 22 });
      gsap.set(nums.slice(1), { autoAlpha: 0, y: 10 });
      gsap.set(fills, { scaleX: 0, transformOrigin: "left center" });
      gsap.set(fills[0], { scaleX: 1 });

      // chapter one settles in while the stage scrolls up to the navigation
      // (on inner wrappers: the pinned timeline below owns the outer elements)
      gsap.from([q(".craft-photo-in")[0], q(".craft-text-in")[0], q(".craft-progress")[0]], {
        autoAlpha: 0,
        y: 36,
        stagger: 0.08,
        ease: "power2.out",
        scrollTrigger: { trigger: stage, start: "top 88%", end: `top ${NAV_H + 80}px`, scrub: 0.6 },
      });

      // one unit of timeline per chapter; each change sits on a chapter boundary
      const tl = gsap.timeline({
        defaults: { ease: "power2.inOut" },
        scrollTrigger: {
          trigger: stage,
          start: `top ${NAV_H}px`,
          end: () => `+=${window.innerHeight * PIN_SCREENS}`,
          pin: true,
          scrub: 0.6,
          anticipatePin: 1,
          invalidateOnRefresh: true,
        },
      });
      // a slow push-in on each photograph across the time it is on screen
      imgs.forEach((img, i) => tl.fromTo(img, { scale: 1 }, { scale: 1.04, ease: "none", duration: i === 0 ? 1.18 : 1.36 }, Math.max(0, i - 0.18)));
      for (let i = 1; i < n; i++) {
        const t = i - 0.2;
        tl.to(photos[i], { autoAlpha: 1, duration: 0.4, ease: "power1.inOut" }, t)
          .to(photos[i - 1], { autoAlpha: 0, duration: 0.4, ease: "power1.inOut" }, t + 0.05)
          .to(texts[i - 1], { autoAlpha: 0, y: -18, duration: 0.2, ease: "power1.in" }, t)
          .to(texts[i], { autoAlpha: 1, y: 0, duration: 0.26, ease: "power2.out" }, t + 0.18)
          .to(nums[i - 1], { autoAlpha: 0, y: -10, duration: 0.18, ease: "power1.in" }, t)
          .to(nums[i], { autoAlpha: 1, y: 0, duration: 0.2, ease: "power2.out" }, t + 0.18)
          .to(fills[i], { scaleX: 1, duration: 0.3, ease: "power2.out" }, t + 0.1);
      }
      tl.to({}, { duration: 0.01 }, n); // the last chapter holds as long as the others
    });

    mm.add(STACKED, () => {
      intro();
      q<HTMLElement>(".craft-chapter").forEach((ch) => {
        gsap.from(ch.children, {
          autoAlpha: 0,
          y: 26,
          duration: 0.9,
          stagger: 0.12,
          ease: "power2.out",
          scrollTrigger: { trigger: ch, start: "top 86%", toggleActions: "play none none reverse" },
        });
      });
    });

    return () => mm.revert();
  }, []);

  return (
    <section ref={root} className="craft" aria-labelledby="craft-title">
      <header className="craft-intro">
        <p className="craft-eyebrow">Rooted in tradition. Perfected with time.</p>
        <h2 id="craft-title" className="craft-title">
          The Art of Kulfi Making.
        </h2>
        <p className="craft-sub">Some things are worth taking time for.</p>
      </header>

      <div className="craft-stage">
        {/* chapter indicator (wide screens only; each chapter also carries its number) */}
        <div className="craft-progress" aria-hidden="true">
          <span className="craft-count">
            <span className="craft-nums">
              {craftChapters.map((c, i) => (
                <span key={c.key} className="craft-num">
                  {pad(i + 1)}
                </span>
              ))}
            </span>
            <span className="craft-total">/ {pad(craftChapters.length)}</span>
          </span>
          <span className="craft-bars">
            {craftChapters.map((c) => (
              <span key={c.key} className="craft-bar">
                <span className="craft-bar-fill" />
              </span>
            ))}
          </span>
        </div>

        {craftChapters.map((c, i) => (
          <div key={c.key} className="craft-chapter">
            <figure className="craft-photo">
              <span className="craft-photo-in">
                <img
                  src={c.image.src}
                  alt={c.image.alt}
                  width={c.image.width}
                  height={c.image.height}
                  loading="lazy"
                  decoding="async"
                  draggable={false}
                />
              </span>
            </figure>
            <div className="craft-text">
              <div className="craft-text-in">
                <p className="craft-label">
                  {pad(i + 1)} / {c.label}
                </p>
                <h3 className="craft-heading">{c.heading}</h3>
                <p className="craft-body">{c.body}</p>
              </div>
            </div>
          </div>
        ))}
      </div>
    </section>
  );
};

export default ArtOfKulfiMaking;
