import { Award, Heart, Users, Leaf } from "lucide-react";

const AboutPage = () => (
  <div className="container mx-auto px-4 py-12">
    <div className="text-center mb-12">
      <h1 className="font-heading text-4xl font-bold">About <span className="text-primary">Kulfiwala</span></h1>
      <p className="text-muted-foreground font-body mt-2 max-w-xl mx-auto">
        A celebration of Indian kulfi, from timeless classics to modern favourites.
      </p>
    </div>

    {/* Story */}
    <div className="max-w-3xl mx-auto mb-16">
      <div className="bg-card rounded-2xl p-8 shadow-card">
        <h2 className="font-heading text-2xl font-bold mb-4">Our Story</h2>
        <div className="space-y-4 font-body text-muted-foreground text-sm leading-relaxed">
          <p>
            Kulfi is one of India's best-loved desserts: dense, creamy and slowly set rather than churned, 
            enjoyed from street carts and sweet shops across the country on long summer evenings.
          </p>
          <p>
            Kulfiwala brings that dessert online, with flavours that range from saffron, pistachio and cardamom 
            to fruity, floral, modern and fusion recipes. Every flavour has its own private tasting room, 
            so you can explore it before you choose.
          </p>
          <p>
            Kulfiwala is a concept brand: <strong className="text-foreground">the store locations shown on this site 
            are illustrative and not operational</strong>. What it shares is a love for kulfi, and we would love to hear 
            your own kulfi memory.
          </p>
        </div>
      </div>
    </div>

    {/* Values */}
    <div className="max-w-4xl mx-auto">
      <h2 className="font-heading text-2xl font-bold text-center mb-8">What We Stand For</h2>
      <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-6">
        {[
          { icon: Heart, title: "Made with Love", desc: "Every flavour is presented with care and attention." },
          { icon: Leaf, title: "Classic Roots", desc: "Inspired by the kulfi of Indian streets and sweet shops." },
          { icon: Award, title: "Six Collections", desc: "From classic to fusion, a flavour for every mood." },
          { icon: Users, title: "Shared Memories", desc: "Every kulfi lover has a story. Tell us yours." },
        ].map((v, i) => (
          <div key={i} className="bg-card rounded-xl p-6 shadow-card text-center">
            <div className="inline-flex items-center justify-center h-12 w-12 rounded-full bg-primary/10 text-primary mb-3">
              <v.icon className="h-6 w-6" />
            </div>
            <h3 className="font-heading font-bold text-sm mb-1">{v.title}</h3>
            <p className="text-xs text-muted-foreground font-body">{v.desc}</p>
          </div>
        ))}
      </div>
    </div>

    {/* Numbers */}
    <div className="max-w-3xl mx-auto mt-16 gradient-warm rounded-2xl p-8">
      <div className="grid grid-cols-2 md:grid-cols-4 gap-6 text-center">
        {[
          { num: "19", label: "Flavours" },
          { num: "6", label: "Collections" },
          { num: "19", label: "Tasting Rooms" },
          { num: "3", label: "Sweet Memories" },
        ].map((s, i) => (
          <div key={i}>
            <p className="font-heading text-3xl font-extrabold text-primary">{s.num}</p>
            <p className="text-xs text-muted-foreground font-body mt-1">{s.label}</p>
          </div>
        ))}
      </div>
    </div>
  </div>
);

export default AboutPage;