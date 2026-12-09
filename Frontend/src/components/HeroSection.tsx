import { useEffect, useRef, useState } from "react";
import { Link } from "react-router-dom";
import { ArrowRight } from "lucide-react";
import { useAuth } from "@/context/AuthContext";

/**
 * Homepage hero: the kulfi commercial plays edge to edge behind the copy.
 *
 * Composition (from the video itself): the plate of kulfi fills the right of the
 * frame and the camera slowly pushes in, so the products span roughly 37%–100%
 * of the width at their closest. The video is therefore always anchored to the
 * right, and the copy lives in the dark stone on the left.
 *
 * xl+ (≥1280px): nearly full-screen; the transparent navbar floats over the top.
 * Below xl: putting text on the video would cover the kulfi, so the video sits
 * on top (all three kulfi in view) and the copy follows on a dark panel.
 *
 * The AI kulfi photo is the poster: it paints first (preloaded in index.html),
 * then cross-fades into the video once it is actually playing. If autoplay is
 * blocked, data-saver is on or the visitor prefers reduced motion, the photo
 * simply stays.
 *
 * Video files live in /public/videos (stable URLs on Vercel):
 *   kulfi-hero.mp4      1280×594, 7 s seamless loop, no audio (~2.1 MB)
 *   kulfi-hero-960.mp4  960×446 for phones (~0.9 MB)
 */
const POSTER_SRC = "/images/hero-kulfi.webp";
const POSTER_SRCSET = "/images/hero-kulfi-900.webp 900w, /images/hero-kulfi.webp 1344w";
const ALT =
  "Three kulfis on wooden sticks resting on crushed ice in a brass plate, garnished with pistachio and saffron";

const shouldUseVideo = () => {
  if (typeof window === "undefined") return false;
  if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return false;
  const conn = (navigator as Navigator & { connection?: { saveData?: boolean } }).connection;
  return !conn?.saveData;
};

const HeroSection = () => {
  const { user } = useAuth();
  const firstName = user?.name?.split(" ")[0];
  const videoRef = useRef<HTMLVideoElement>(null);
  const [useVideo] = useState(shouldUseVideo);
  const [playing, setPlaying] = useState(false);

  useEffect(() => {
    const v = videoRef.current;
    if (!v) return;
    // iOS Safari only autoplays when the element is muted *as an attribute*,
    // which React does not render, so set it explicitly before playing.
    v.muted = true;
    v.defaultMuted = true;
    v.setAttribute("muted", "");
    v.play().catch(() => {
      /* autoplay refused (e.g. Low Power Mode): the poster photo stays */
    });
  }, []);

  return (
    <section className="hero relative isolate -mt-16 overflow-hidden bg-[hsl(25_12%_15%)] pt-16 xl:pt-0">
      {/* Media */}
      <div className="relative aspect-[3/2] w-full overflow-hidden sm:aspect-[16/9] xl:absolute xl:inset-0 xl:aspect-auto">
        <img
          src={POSTER_SRC}
          srcSet={POSTER_SRCSET}
          sizes="100vw"
          alt={useVideo ? "" : ALT}
          aria-hidden={useVideo ? true : undefined}
          width={1344}
          height={756}
          // React 18 passes the lowercase attribute straight through to the <img>
          {...{ fetchpriority: "high" }}
          className="absolute inset-0 h-full w-full object-cover object-[100%_50%]"
        />
        {useVideo && (
          <video
            ref={videoRef}
            className={`hero-video absolute inset-0 h-full w-full object-cover object-[100%_50%] ${playing ? "is-playing" : ""}`}
            autoPlay
            muted
            loop
            playsInline
            preload="auto"
            disablePictureInPicture
            controls={false}
            poster={POSTER_SRC}
            onPlaying={() => setPlaying(true)}
            aria-label={ALT}
          >
            <source src="/videos/kulfi-hero-960.mp4" type="video/mp4" media="(max-width: 767px)" />
            <source src="/videos/kulfi-hero.mp4" type="video/mp4" />
          </video>
        )}

        {/* xl+: soft brand-brown gradient behind the copy only, plus a light shade
            under the transparent navbar. The kulfi itself is left untouched. */}
        <div
          aria-hidden="true"
          className="absolute inset-0 hidden xl:block"
          style={{
            background:
              "linear-gradient(90deg, hsl(25 40% 8% / 0.72) 0%, hsl(25 40% 8% / 0.5) 20%, hsl(25 40% 8% / 0.16) 34%, transparent 44%), linear-gradient(180deg, hsl(25 40% 8% / 0.45) 0%, transparent 9rem)",
          }}
        />
        {/* Below xl: the video melts into the copy panel */}
        <div
          aria-hidden="true"
          className="absolute inset-x-0 bottom-0 h-1/3 xl:hidden"
          style={{ background: "linear-gradient(180deg, transparent, hsl(25 12% 15%))" }}
        />
      </div>

      {/* Copy */}
      <div className="relative px-5 pb-14 pt-2 sm:px-8 sm:pb-16 xl:flex xl:h-[clamp(620px,min(100svh,52vw),1040px)] xl:items-center xl:px-0 xl:pb-0 xl:pt-16">
        <div className="xl:ml-[4.5vw] xl:w-[min(30rem,23vw)]">
          <span
            className="hero-rise inline-flex items-center gap-2 rounded-full border border-primary/40 bg-kulfi-brown/40 px-4 py-1.5 font-body text-sm font-bold text-kulfi-cream backdrop-blur-sm"
            style={{ animationDelay: "150ms" }}
          >
            {user ? `👋 Hi, ${firstName || "User"} — welcome back!` : "🍦 Handcrafted Since 1965"}
          </span>

          <h1
            className="hero-rise mt-5 font-heading text-[2.6rem] font-extrabold leading-[1.05] text-kulfi-cream sm:text-6xl xl:text-[clamp(2.6rem,3.5vw,4.2rem)]"
            style={{ animationDelay: "300ms" }}
          >
            The Taste of <span className="gradient-hero bg-clip-text text-transparent">Tradition</span>
          </h1>

          <p
            className="hero-rise mt-5 max-w-md font-body text-lg leading-relaxed text-kulfi-cream/85 xl:text-base 2xl:text-lg"
            style={{ animationDelay: "480ms" }}
          >
            Authentic Indian kulfi made with pure milk, saffron, and love. Every bite takes you back to the streets of Old Delhi.
          </p>

          <div className="hero-rise mt-9 flex flex-wrap gap-3 xl:mt-8 2xl:gap-4" style={{ animationDelay: "640ms" }}>
            <Link
              to="/menu"
              className="hero-cta group inline-flex items-center gap-2 rounded-full bg-primary px-7 py-3.5 font-body text-lg font-bold text-primary-foreground shadow-warm xl:px-6 xl:py-3 xl:text-base 2xl:px-7 2xl:py-3.5 2xl:text-lg"
            >
              Order Now
              <ArrowRight className="h-5 w-5 transition-transform duration-300 group-hover:translate-x-1" aria-hidden="true" />
            </Link>
            <Link
              to="/stores"
              className="hero-cta hero-cta-ghost inline-flex items-center gap-2 rounded-full border-2 border-kulfi-cream/50 px-7 py-3.5 font-body text-lg font-bold text-kulfi-cream xl:px-6 xl:py-3 xl:text-base 2xl:px-7 2xl:py-3.5 2xl:text-lg"
            >
              Find a Store
            </Link>
          </div>
        </div>
      </div>
    </section>
  );
};

export default HeroSection;
