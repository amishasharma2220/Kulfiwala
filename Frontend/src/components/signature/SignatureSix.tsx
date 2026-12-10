import { useEffect, useLayoutEffect, useMemo, useRef, useState, type CSSProperties } from "react";
import { Link } from "react-router-dom";
import { ArrowRight } from "lucide-react";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { flavours } from "@/data/flavours";
import { products, type Product } from "@/data/products";
import { BAKED_TILT, ROW_ANGLES, signatureSix } from "@/data/signatureSix";
import ProductDetailModal from "@/components/ProductDetailModal";

gsap.registerPlugin(ScrollTrigger);

/**
 * The Signature Six: the six slider flavours open from a closed bunch into a
 * fan as the section scrolls in, then their ingredients appear around them.
 *
 * - Wide screens: a short pin (0.9 of a screen) drives the fan open.
 * - Phones and portrait tablets: two rows of three open as they scroll past,
 *   no pin.
 * - Reduced motion: the finished composition, no scroll-linked movement.
 * Clicking a kulfi opens the same product details used on the menu.
 */

// keep in sync with the .s6 media queries in index.css
const ROWS = "(max-width: 1023px), (orientation: portrait) and (max-width: 1100px)";
const FAN = "(min-width: 1024px) and (orientation: landscape), (min-width: 1101px)";
const KULFI_RATIO = 459 / 988; // every cut-out shares this frame
const STICK_END = 0.49; // kh from the kulfi's centre to the tip of its stick
const FAN_SPAN = 2.65; // width of the fan, in kulfi heights
const FAN_DROP = 0.04; // kh: the falling cubes and petals above the centre need a little headroom
const ROW_PITCH = 1.5; // kh between the two rows (room for the labels); .s6-fan height is 3 kh

type Pose = { x: number; y: number; rotation: number };

const SignatureSix = () => {
  const root = useRef<HTMLElement>(null);
  const [active, setActive] = useState<string | null>(null);
  const [detail, setDetail] = useState<Product | null>(null);
  const [detailOpen, setDetailOpen] = useState(false);

  const items = useMemo(
    () =>
      signatureSix.map((s) => {
        const fl = flavours.find((f) => f.key === s.flavourKey);
        if (!fl) throw new Error(`signatureSix: unknown flavour ${s.flavourKey}`);
        return {
          ...s,
          kulfi: fl.kulfi,
          product: products.find((p) => p.id === fl.productId),
        };
      }),
    [],
  );

  useLayoutEffect(() => {
    const el = root.current;
    if (!el) return;
    const mm = gsap.matchMedia(el);

    mm.add({ fan: FAN, rows: ROWS, reduce: "(prefers-reduced-motion: reduce)" }, (context) => {
      const { rows, reduce } = context.conditions as {
        fan: boolean;
        rows: boolean;
        reduce: boolean;
      };
      const q = gsap.utils.selector(el);
      const stage = q(".s6-stage")[0] as HTMLElement;
      const fanEl = q(".s6-fan")[0] as HTMLElement;
      const lis = q<HTMLElement>(".s6-item");
      const poses = lis.map((li) => li.querySelector<HTMLElement>(".s6-pose")!);
      const rises = lis.map((li) => li.querySelector<HTMLElement>(".s6-rise")!);
      const labels = lis.map((li) => li.querySelector<HTMLElement>(".s6-label")!);
      const ings = lis.map((li) => Array.from(li.querySelectorAll<HTMLElement>(".s6-ing")));
      const floats = q<HTMLElement>(".s6-float");
      el.dataset.mode = rows ? "rows" : "fan";

      // ---------- geometry (re-measured on every refresh, so resizing re-lays the scene)
      const geo = { kh: 0, fw: 0 };
      const measure = () => {
        const fw = fanEl.clientWidth;
        if (rows) {
          geo.kh = Math.min(fw * 0.6, window.innerHeight * 0.3, 330);
        } else {
          // the reference: neighbours about 0.4 of a kulfi apart, the fan
          // FAN_SPAN kulfi-heights wide; whichever runs out first sets the size
          const fh = fanEl.clientHeight;
          geo.kh = Math.min(fh / 1.34, fw / FAN_SPAN);
        }
        geo.fw = rows ? fw : geo.kh * FAN_SPAN;
        fanEl.style.setProperty("--kh", `${geo.kh.toFixed(1)}px`);
      };
      measure();

      // two-row layout: centre line of each row, in px from the middle of the fan
      const rowY = (r: number) => (r - 0.5) * geo.kh * ROW_PITCH - geo.kh * 0.1;
      const finalPose = (i: number): Pose => {
        const s = items[i];
        const { kh, fw } = geo;
        if (rows) {
          const c = s.row.col;
          const spread = Math.min(kh * 0.56, fw * 0.31);
          return {
            x: (c - 1) * spread,
            y: rowY(s.row.row) + (c === 1 ? -0.04 * kh : 0.03 * kh),
            rotation: ROW_ANGLES[c] - BAKED_TILT,
          };
        }
        return {
          x: s.fan.x * fw,
          y: (s.fan.y + FAN_DROP) * kh,
          rotation: s.fan.angle - BAKED_TILT,
        };
      };
      const startPose = (i: number): Pose => {
        const s = items[i];
        const { kh } = geo;
        if (rows) {
          // each row starts gathered around its own centre
          const end = finalPose(i);
          return {
            x: end.x * 0.25,
            y: end.y + kh * 0.08,
            rotation: ROW_ANGLES[s.row.col] * 0.3 - BAKED_TILT,
          };
        }
        return {
          x: s.bunch.x * kh,
          y: s.bunch.y * kh + kh * 0.06,
          rotation: s.bunch.angle - BAKED_TILT,
        };
      };
      const angleOf = (i: number) => (rows ? ROW_ANGLES[items[i].row.col] : items[i].fan.angle);
      // the label hangs just under the tip of the stick, wherever the stick points
      const labelAt = (i: number) => {
        const p = finalPose(i);
        if (rows) {
          // one baseline per row; labels stay on their column (the tilted sticks
          // point inwards, which would crowd the names together)
          const c = items[i].row.col;
          const col = Math.max(Math.abs(p.x), geo.fw * 0.33) * Math.sign(c - 1);
          return { x: col, y: rowY(items[i].row.row) + 0.56 * geo.kh };
        }
        const a = (angleOf(i) * Math.PI) / 180;
        return {
          x: p.x - Math.sin(a) * STICK_END * geo.kh,
          y: p.y + Math.cos(a) * STICK_END * geo.kh + 10,
        };
      };
      const ingAt = (i: number, k: number) => {
        const g = items[i].ingredients.filter((n) => !rows || n.row)[k];
        const p = finalPose(i);
        const o = rows ? g.row! : g;
        return {
          x: p.x + o.x * geo.kh,
          y: p.y + o.y * geo.kh,
          rotation: g.rot,
          w: o.w,
        };
      };

      // phones only keep the ingredients that have a row placement
      ings.forEach((list, i) =>
        list.forEach((node, k) => {
          const keep = !rows || !!items[i].ingredients[k].row;
          node.style.display = keep ? "" : "none";
        }),
      );
      const shown = ings.map((list) => list.filter((n) => n.style.display !== "none"));
      const sizeIngs = () => shown.forEach((list, i) => list.forEach((n, k) => n.style.setProperty("--w", String(ingAt(i, k).w))));
      sizeIngs();

      const placeLabels = () => labels.forEach((l, i) => gsap.set(l, { x: labelAt(i).x, y: labelAt(i).y, xPercent: -50 }));
      const settleAll = () => {
        poses.forEach((p, i) =>
          gsap.set(p, {
            ...finalPose(i),
            xPercent: -50,
            yPercent: -50,
            scale: 1,
            autoAlpha: 1,
          }),
        );
        shown.forEach((list, i) =>
          list.forEach((n, k) => {
            const a = ingAt(i, k);
            gsap.set(n, {
              x: a.x,
              y: a.y,
              rotation: a.rotation,
              xPercent: -50,
              yPercent: -50,
              scale: 1,
              autoAlpha: 1,
            });
          }),
        );
        placeLabels();
      };

      // ---------- reduced motion: the finished composition, nothing scroll-linked
      if (reduce) {
        gsap.set(q(".s6-head > *, .s6-foot > *"), { clearProps: "all" });
        settleAll();
        el.dataset.settled = "";
        const onResize = () => {
          measure();
          sizeIngs();
          settleAll();
        };
        window.addEventListener("resize", onResize);
        return () => {
          window.removeEventListener("resize", onResize);
          delete el.dataset.settled;
        };
      }

      ScrollTrigger.addEventListener("refreshInit", measure);
      ScrollTrigger.addEventListener("refreshInit", sizeIngs);
      ScrollTrigger.addEventListener("refresh", placeLabels);

      // ---------- idle drift once settled: a few pixels, slow, paused off-screen
      const idle = floats.map((n, k) =>
        gsap.to(n, {
          y: (k % 2 ? 1 : -1) * (3 + (k % 4)),
          rotation: k % 3 === 0 ? 0.35 : -0.25,
          duration: 4.6 + (k % 5) * 0.7,
          ease: "sine.inOut",
          yoyo: true,
          repeat: -1,
          paused: true,
          delay: (k % 6) * 0.35,
        }),
      );
      let settled = false;
      let settleAt = 0.985;
      let inView = false;
      const syncIdle = () => idle.forEach((t) => (settled && inView ? t.play() : t.pause()));
      const io = new IntersectionObserver(([e]) => {
        inView = e.isIntersecting;
        syncIdle();
      });
      io.observe(el);
      const setSettled = (v: boolean) => {
        if (v === settled) return;
        settled = v;
        if (v) el.dataset.settled = "";
        else {
          delete el.dataset.settled;
          gsap.to(floats, {
            y: 0,
            rotation: 0,
            duration: 0.4,
            overwrite: false,
          });
        }
        syncIdle();
      };

      // ---------- A. heading, and the closed bunch rising in as the section arrives
      gsap.set(q(".s6-eyebrow, .s6-sub"), { autoAlpha: 0, y: 14 });
      gsap.set(q(".s6-title-inner"), { yPercent: 105 });
      gsap.set(q(".s6-foot > *"), { autoAlpha: 0, y: 16 });
      gsap.set(labels, { autoAlpha: rows ? 0 : 1 });
      placeLabels();

      const arrive = gsap.timeline({
        defaults: { ease: "power2.out" },
        scrollTrigger: {
          trigger: el,
          start: rows ? "top 88%" : "top 85%",
          end: rows ? "top 30%" : "top top",
          scrub: 0.6,
          invalidateOnRefresh: true,
        },
      });
      arrive
        .to(q(".s6-eyebrow"), { autoAlpha: 1, y: 0, duration: 0.3 }, 0)
        .to(q(".s6-title-inner"), { yPercent: 0, duration: 0.45, ease: "power3.out" }, 0.08)
        .to(q(".s6-sub"), { autoAlpha: 1, y: 0, duration: 0.3 }, 0.28);
      if (!rows) {
        // the bunch rises into view on its own wrapper, so this never fights the
        // fan timeline below over the same transform
        rises.forEach((r, i) => {
          arrive.fromTo(
            r,
            { y: () => geo.kh * 0.55, rotation: 4, autoAlpha: 0 },
            {
              y: 0,
              rotation: 0,
              autoAlpha: 1,
              duration: 0.6,
              ease: "power2.out",
            },
            0.3 + Math.abs(i - 2.5) * 0.03,
          );
        });
      }
      shown.flat().forEach((n) => gsap.set(n, { autoAlpha: 0 }));

      // ---------- C/D/E. the fan opens, ingredients appear, then the call to action
      const open = gsap.timeline({
        defaults: { ease: "power2.inOut" },
        scrollTrigger: rows
          ? {
              trigger: fanEl,
              start: "top 82%",
              end: "bottom 70%",
              scrub: 0.7,
              invalidateOnRefresh: true,
              onUpdate: (st) => setSettled(st.progress >= settleAt),
            }
          : {
              trigger: el,
              start: "top top",
              end: () => `+=${window.innerHeight * 0.9}`,
              pin: stage,
              scrub: 0.8,
              anticipatePin: 1,
              invalidateOnRefresh: true,
              onUpdate: (st) => setSettled(st.progress >= settleAt),
            },
      });

      poses.forEach((p, i) => {
        // centre flavours open first; the outer ones travel further and settle last
        const order = rows ? items[i].row.row * 0.5 + Math.abs(items[i].row.col - 1) * 0.05 : Math.abs(i - 2.5) * 0.06;
        open.fromTo(
          p,
          {
            x: () => startPose(i).x,
            y: () => startPose(i).y,
            rotation: () => startPose(i).rotation,
            xPercent: -50,
            yPercent: -50,
            scale: rows ? 0.96 : 0.94,
            autoAlpha: rows ? 0 : 1,
          },
          {
            x: () => finalPose(i).x,
            y: () => finalPose(i).y,
            rotation: () => finalPose(i).rotation,
            scale: 1,
            autoAlpha: 1,
            duration: rows ? 0.55 : 1,
          },
          order,
        );
      });

      // ingredients emerge once the kulfis are about two thirds of the way out
      shown.forEach((list, i) => {
        const base = rows ? items[i].row.row * 0.5 + 0.38 : 0.62 + Math.abs(i - 2.5) * 0.05;
        list.forEach((n, k) => {
          const back = n.dataset.depth === "back";
          open.fromTo(
            n,
            {
              x: () => ingAt(i, k).x * 0.86 + finalPose(i).x * 0.14,
              y: () => ingAt(i, k).y * 0.86 + finalPose(i).y * 0.14,
              rotation: () => ingAt(i, k).rotation - 16,
              xPercent: -50,
              yPercent: -50,
              scale: 0.86,
              autoAlpha: 0,
            },
            {
              x: () => ingAt(i, k).x,
              y: () => ingAt(i, k).y,
              rotation: () => ingAt(i, k).rotation,
              scale: 1,
              autoAlpha: 1,
              duration: rows ? 0.3 : 0.42,
              ease: "power2.out",
            },
            base + (back ? 0 : 0.06) + k * 0.03,
          );
        });
      });
      if (rows) {
        labels.forEach((l, i) => open.to(l, { autoAlpha: 1, duration: 0.2, ease: "none" }, items[i].row.row * 0.5 + 0.45));
      }
      open.to(
        q(".s6-foot > *"),
        {
          autoAlpha: 1,
          y: 0,
          duration: 0.3,
          stagger: 0.08,
          ease: "power2.out",
        },
        rows ? 0.95 : 1.12,
      );
      // a short hold at the end: the finished fan stays put before the page moves on
      const contentEnd = open.duration();
      if (!rows) open.to({}, { duration: 0.3 });
      settleAt = contentEnd / open.duration() - 0.01;

      return () => {
        ScrollTrigger.removeEventListener("refreshInit", measure);
        ScrollTrigger.removeEventListener("refreshInit", sizeIngs);
        ScrollTrigger.removeEventListener("refresh", placeLabels);
        io.disconnect();
        idle.forEach((t) => t.kill());
        delete el.dataset.settled;
        delete el.dataset.mode;
      };
    });

    return () => mm.revert();
  }, [items]);

  // images further down the page settle the scroll positions once they decode
  useEffect(() => {
    const t = window.setTimeout(() => ScrollTrigger.refresh(), 300);
    return () => window.clearTimeout(t);
  }, []);

  const lastKulfi = useRef<HTMLButtonElement | null>(null);
  const openDetail = (p: Product | undefined, from: HTMLButtonElement) => {
    if (!p) return;
    lastKulfi.current = from;
    setDetail(p);
    setDetailOpen(true);
  };
  const onDetailChange = (open: boolean) => {
    setDetailOpen(open);
    // the dialog was opened from state, not a trigger: hand focus back to the kulfi
    if (!open) window.setTimeout(() => lastKulfi.current?.focus({ preventScroll: true }), 0);
  };

  return (
    <section ref={root} className="s6" aria-labelledby="s6-title" data-hover={active ? "" : undefined}>
      <div className="s6-stage">
        <div className="s6-backdrop" aria-hidden="true" />

        <header className="s6-head">
          <p className="s6-eyebrow">Handcrafted. Timeless. Indian.</p>
          <h2 id="s6-title" className="s6-title">
            <span className="s6-title-inner">The Signature Six.</span>
          </h2>
          <p className="s6-sub">Six extraordinary flavours. One timeless tradition.</p>
        </header>

        <ul className="s6-fan" aria-label="The signature six flavours">
          {items.map((s) => {
            const p = s.product;
            const on = active === s.flavourKey;
            return (
              <li key={s.flavourKey} className="s6-item" data-active={on ? "" : undefined} style={{ zIndex: on ? 10 : s.fan.z }}>
                {s.ingredients.map((g, k) => {
                  const len = Math.hypot(g.x, g.y) || 1;
                  const nudge: CSSProperties = {
                    ["--hx" as string]: `${((g.x / len) * 7).toFixed(1)}px`,
                    ["--hy" as string]: `${((g.y / len) * 7).toFixed(1)}px`,
                  };
                  return (
                    <span key={`${g.src}-${k}`} className={`s6-ing s6-ing--${g.depth}`} data-depth={g.depth} aria-hidden="true">
                      <span className="s6-float s6-float--ing">
                        <span className="s6-nudge" style={nudge}>
                          <img src={g.src} alt="" loading="lazy" decoding="async" draggable={false} />
                        </span>
                      </span>
                    </span>
                  );
                })}

                <div className="s6-pose">
                  <div className="s6-rise">
                    <div className="s6-float">
                      <span className="s6-lift">
                        <img
                          src={s.kulfi.src}
                          alt=""
                          width={s.kulfi.width}
                          height={s.kulfi.height}
                          loading="lazy"
                          decoding="async"
                          draggable={false}
                          style={{ aspectRatio: `${KULFI_RATIO}` }}
                        />
                      </span>
                      {/* the hit area follows the kulfi itself, not the transparent frame
                        around it, so neighbouring frames never steal the pointer */}
                      <button
                        type="button"
                        className="s6-kulfi"
                        style={{ ["--tilt" as string]: `${BAKED_TILT}deg` }}
                        aria-label={p ? `${p.name}, ₹${p.price}. View details` : s.label}
                        onPointerEnter={(e) => e.pointerType === "mouse" && setActive(s.flavourKey)}
                        onPointerLeave={(e) => e.pointerType === "mouse" && setActive((a) => (a === s.flavourKey ? null : a))}
                        onFocus={() => setActive(s.flavourKey)}
                        onBlur={() => setActive((a) => (a === s.flavourKey ? null : a))}
                        onClick={(e) => openDetail(p, e.currentTarget)}
                      />
                    </div>
                  </div>
                </div>

                <p className="s6-label" aria-hidden="true">
                  <span className="s6-label-name">{s.label}</span>
                  {p && <span className="s6-label-price">₹{p.price}</span>}
                </p>
              </li>
            );
          })}
        </ul>

        <div className="s6-foot">
          <p className="s6-line">From royal classics to contemporary indulgence.</p>
          <Link to="/menu" className="s6-cta">
            Explore all flavours
            <ArrowRight className="h-4 w-4" aria-hidden="true" />
          </Link>
        </div>
      </div>

      <ProductDetailModal product={detail} open={detailOpen} onOpenChange={onDetailChange} />
    </section>
  );
};

export default SignatureSix;
