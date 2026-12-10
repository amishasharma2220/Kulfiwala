import { Link } from "react-router-dom";
import { ArrowRight, Truck, Award, Clock, Heart, Leaf, Star } from "lucide-react";
import { products } from "@/data/products";
import ProductCard from "@/components/ProductCard";
import ArtOfKulfiMaking from "@/components/craft/ArtOfKulfiMaking";
import Testimonials from "@/components/Testimonials";
import HeroSection from "@/components/HeroSection";
import KulfiStory from "@/components/KulfiStory";
import FlavourSlider from "@/components/flavours/FlavourSlider";
import SignatureSix from "@/components/signature/SignatureSix";

const Index = () => {
  const badged = products.filter((p) => p.badge);
  const featured = (badged.length >= 4 ? badged : products).slice(0, 6);

  return (
    <div>
      <HeroSection />

      {/* Scroll-driven kulfi story */}
      <KulfiStory />

      {/* Find your flavour — horizontal flavour scenes */}
      <FlavourSlider />

      {/* The Signature Six — the collection opens into a fan */}
      <SignatureSix />

      {/* Features */}
      <section className="py-16 bg-card">
        <div className="container mx-auto px-4">
          <div className="grid grid-cols-2 md:grid-cols-4 gap-6">
            {[
              { icon: Award, label: "100% Natural", desc: "No preservatives" },
              { icon: Star, label: "Premium Quality", desc: "Finest ingredients" },
              { icon: Truck, label: "Fast Delivery", desc: "Within 30 mins" },
              { icon: Clock, label: "Fresh Daily", desc: "Made every morning" },
            ].map((f, i) => (
              <div key={i} className="text-center p-4">
                <div className="inline-flex items-center justify-center h-12 w-12 rounded-full bg-primary/10 text-primary mb-3">
                  <f.icon className="h-6 w-6" />
                </div>
                <h3 className="font-heading font-bold text-sm">{f.label}</h3>
                <p className="text-xs text-muted-foreground font-body mt-1">{f.desc}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* The Art of Kulfi Making — four chapters, pinned on wide screens */}
      <ArtOfKulfiMaking />

      {/* Featured Products */}
      <section id="bestsellers" className="py-16 scroll-mt-16">
        <div className="container mx-auto px-4">
          <div className="text-center mb-10">
            <h2 className="font-heading text-3xl md:text-4xl font-bold">Our <span className="text-primary">Bestsellers</span></h2>
            <p className="text-muted-foreground font-body mt-2">Customer favourites from our menu</p>
          </div>
          <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 sm:gap-6 max-w-5xl mx-auto">
            {featured.map((p) => (
              <ProductCard key={p.id} product={p} />
            ))}
          </div>
          <div className="text-center mt-10">
            <Link
              to="/menu"
              className="inline-flex items-center gap-2 text-primary font-body font-bold hover:underline"
            >
              View Full Menu <ArrowRight className="h-4 w-4" aria-hidden="true" />
            </Link>
          </div>
        </div>
      </section>

      {/* Testimonials */}
      <section className="py-16 gradient-warm">
        <div className="container mx-auto px-4">
          <h2 className="font-heading text-3xl font-bold text-center mb-10">What Our <span className="text-primary">Customers</span> Say</h2>
          <Testimonials count={3} />
        </div>
      </section>

      {/* About Us Preview */}
      <section className="py-16">
        <div className="container mx-auto px-4">
          <div className="max-w-3xl mx-auto text-center">
            <h2 className="font-heading text-3xl md:text-4xl font-bold mb-4">Our <span className="text-primary">Story</span></h2>
            <p className="text-muted-foreground font-body leading-relaxed">
              Since 1965, Kulfiwala has been crafting authentic Indian kulfi from the heart of Old Delhi. 
              Three generations of passion, 100% natural ingredients, and the same time-honoured recipes 
              that have won the hearts of millions.
            </p>
            <div className="flex justify-center gap-8 mt-8">
              {[
                { icon: Heart, label: "Made with Love" },
                { icon: Leaf, label: "All Natural" },
                { icon: Award, label: "Premium Quality" },
              ].map((v, i) => (
                <div key={i} className="text-center">
                  <div className="inline-flex items-center justify-center h-10 w-10 rounded-full bg-primary/10 text-primary mb-2">
                    <v.icon className="h-5 w-5" />
                  </div>
                  <p className="text-xs font-body font-semibold">{v.label}</p>
                </div>
              ))}
            </div>
            <Link to="/about" className="inline-flex items-center gap-2 text-primary font-body font-bold hover:underline mt-6">
              Learn More About Us <ArrowRight className="h-4 w-4" />
            </Link>
          </div>
        </div>
      </section>


      <section className="py-20 gradient-hero text-center">
        <div className="container mx-auto px-4">
          <h2 className="font-heading text-3xl md:text-4xl font-bold text-primary-foreground">Ready to Taste the Magic?</h2>
          <p className="text-primary-foreground/80 font-body mt-3 text-lg">Order now and get free delivery on your first order!</p>
          <Link
            to="/menu"
            className="inline-flex items-center gap-2 bg-kulfi-brown text-kulfi-cream px-8 py-3 rounded-full font-body font-bold text-lg mt-8 hover:bg-kulfi-brown/90 transition-colors"
          >
            Explore Menu <ArrowRight className="h-5 w-5" />
          </Link>
        </div>
      </section>
    </div>
  );
};

export default Index;
