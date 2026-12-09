import { Link } from "react-router-dom";
import { ArrowRight } from "lucide-react";
import { useAuth } from "@/context/AuthContext";

/**
 * Homepage hero.
 *
 * Desktop (lg+): the kulfi photo fills the section; it is anchored to the right so
 * the plate always stays in view, and the copy sits in the dark negative space on
 * the left, over a soft brand-brown gradient.
 *
 * Tablet / mobile: an overlay would have to sit on the kulfi, so the photo is shown
 * whole (16:9, uncropped) and fades into a dark panel that holds the copy.
 *
 * The image lives in /public/images so its URL is stable and it can be preloaded
 * from index.html for a fast first paint.
 */
const HERO_SRC = "/images/hero-kulfi.webp";
const HERO_SRCSET = "/images/hero-kulfi-900.webp 900w, /images/hero-kulfi.webp 1344w";
const HERO_ALT =
  "Three kulfis on wooden sticks resting on crushed ice in a brass plate, garnished with pistachio and saffron";

const HeroSection = () => {
  const { user } = useAuth();
  const firstName = user?.name?.split(" ")[0];

  return (
    <section className="hero relative isolate overflow-hidden bg-[hsl(25_12%_15%)] lg:bg-transparent">
      {/* Photo */}
      <div className="relative aspect-[16/9] w-full overflow-hidden lg:absolute lg:inset-0 lg:aspect-auto">
        <img
          src={HERO_SRC}
          srcSet={HERO_SRCSET}
          sizes="100vw"
          alt={HERO_ALT}
          width={1344}
          height={756}
          // React 18 passes the lowercase attribute straight through to the <img>
          {...{ fetchpriority: "high" }}
          className="hero-bg h-full w-full object-cover object-center lg:object-[100%_50%]"
        />
        {/* Desktop: soft brand-brown gradient behind the copy only; the kulfi stays untouched */}
        <div
          aria-hidden="true"
          className="absolute inset-0 hidden lg:block"
          style={{
            background:
              "linear-gradient(90deg, hsl(25 40% 8% / 0.78) 0%, hsl(25 40% 8% / 0.6) 24%, hsl(25 40% 8% / 0.22) 42%, transparent 56%)",
          }}
        />
        {/* Tablet / mobile: photo melts into the copy panel below */}
        <div
          aria-hidden="true"
          className="absolute inset-x-0 bottom-0 h-1/3 lg:hidden"
          style={{ background: "linear-gradient(180deg, transparent, hsl(25 12% 15%))" }}
        />
      </div>

      {/* Copy */}
      <div className="relative px-5 pb-14 pt-2 sm:px-8 sm:pb-16 lg:flex lg:min-h-[max(540px,min(calc(100svh-4rem),880px,56.25vw))] lg:items-center lg:px-0 lg:py-20">
        <div className="lg:ml-[clamp(2rem,5vw,7rem)] lg:w-[min(30rem,27.5vw)]">
          <span
            className="hero-rise inline-flex items-center gap-2 rounded-full border border-primary/40 bg-kulfi-brown/40 px-4 py-1.5 font-body text-sm font-bold text-kulfi-cream backdrop-blur-sm"
            style={{ animationDelay: "120ms" }}
          >
            {user ? `👋 Hi, ${firstName || "User"} — welcome back!` : "🍦 Handcrafted Since 1965"}
          </span>

          <h1
            className="hero-rise mt-5 font-heading text-[2.6rem] font-extrabold leading-[1.05] text-kulfi-cream sm:text-6xl lg:text-[clamp(2.6rem,3.9vw,4.25rem)]"
            style={{ animationDelay: "240ms" }}
          >
            The Taste of <span className="gradient-hero bg-clip-text text-transparent">Tradition</span>
          </h1>

          <p
            className="hero-rise mt-5 max-w-md font-body text-lg leading-relaxed text-kulfi-cream/85 lg:text-base xl:text-lg"
            style={{ animationDelay: "380ms" }}
          >
            Authentic Indian kulfi made with pure milk, saffron, and love. Every bite takes you back to the streets of Old Delhi.
          </p>

          <div className="hero-rise mt-9 flex flex-wrap gap-3 lg:mt-8 xl:mt-9 xl:gap-4" style={{ animationDelay: "520ms" }}>
            <Link
              to="/menu"
              className="hero-cta group inline-flex items-center gap-2 rounded-full bg-primary px-7 py-3.5 lg:px-6 lg:py-3 xl:px-7 xl:py-3.5 font-body text-lg lg:text-base xl:text-lg font-bold text-primary-foreground shadow-warm"
            >
              Order Now
              <ArrowRight className="h-5 w-5 transition-transform duration-300 group-hover:translate-x-1" aria-hidden="true" />
            </Link>
            <Link
              to="/stores"
              className="hero-cta hero-cta-ghost inline-flex items-center gap-2 rounded-full border-2 border-kulfi-cream/50 px-7 py-3.5 lg:px-6 lg:py-3 xl:px-7 xl:py-3.5 font-body text-lg lg:text-base xl:text-lg font-bold text-kulfi-cream"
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
