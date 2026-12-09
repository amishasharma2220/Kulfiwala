import { Link, useLocation } from "react-router-dom";
import { ShoppingCart, User, Menu, X, LogIn } from "lucide-react";
import { useCart } from "@/context/CartContext";
import { useAuth } from "@/context/AuthContext";
import { useEffect, useState } from "react";
import logo from "@/assets/logo.png";

const Navbar = () => {
  const { totalItems, setIsCartOpen } = useCart();
  const { isLoggedIn, user } = useAuth();
  const location = useLocation();
  const [mobileOpen, setMobileOpen] = useState(false);

  const links = [
    { to: "/", label: "Home" },
    { to: "/menu", label: "Menu" },
    { to: "/stores", label: "Stores" },
    { to: "/about", label: "About Us" },
    { to: "/contact", label: "Contact" },
  ];

  const isActive = (path: string) => location.pathname === path;

  // On the homepage the bar floats transparently over the hero video until the
  // visitor scrolls (or opens the mobile menu); everywhere else it is unchanged.
  const [scrolled, setScrolled] = useState(false);
  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 24);
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);
  const overHero = location.pathname === "/" && !scrolled && !mobileOpen;

  return (
    <nav
      className={`sticky top-0 z-50 border-b transition-colors duration-300 ${
        overHero ? "border-transparent bg-transparent" : "bg-background/90 backdrop-blur-md border-border"
      }`}
    >
      <div className="container mx-auto px-4 flex items-center justify-between h-16">
        <Link to="/" className="flex items-center gap-2">
          <img src={logo} alt="Kulfiwala" className="h-10 w-10 object-contain" />
          <span className={`font-heading text-xl font-bold transition-colors duration-300 ${overHero ? "text-kulfi-cream" : "text-foreground"}`}>Kulfiwala</span>
        </Link>

        <div className="hidden md:flex items-center gap-8">
          {links.map((l) => (
            <Link
              key={l.to}
              to={l.to}
              aria-current={isActive(l.to) ? "page" : undefined}
              className={`text-sm font-semibold transition-colors hover:text-primary ${
                isActive(l.to) ? "text-primary" : overHero ? "text-kulfi-cream/85" : "text-muted-foreground"
              }`}
            >
              {l.label}
            </Link>
          ))}
        </div>

        <div className="flex items-center gap-3">
          <button
            onClick={() => setIsCartOpen(true)}
            aria-label={`Open cart${totalItems > 0 ? `, ${totalItems} item${totalItems === 1 ? "" : "s"}` : ""}`}
            className={`relative p-2 rounded-full transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring ${
              overHero ? "hover:bg-kulfi-cream/10" : "hover:bg-muted"
            }`}
          >
            <ShoppingCart className={`h-5 w-5 transition-colors duration-300 ${overHero ? "text-kulfi-cream" : "text-foreground"}`} aria-hidden="true" />
            {totalItems > 0 && (
              <span className="absolute -top-1 -right-1 bg-primary text-primary-foreground text-xs font-bold rounded-full h-5 w-5 flex items-center justify-center animate-scale-in motion-reduce:animate-none">
                {totalItems}
              </span>
            )}
          </button>
          {isLoggedIn ? (
            <Link
              to="/profile"
              className={`flex items-center gap-2 px-3 py-1.5 rounded-full transition-colors ${overHero ? "bg-kulfi-brown/50 backdrop-blur-sm hover:bg-kulfi-brown/70" : "bg-primary/10 hover:bg-muted"}`}
            >
              <User className="h-5 w-5 text-primary" aria-hidden="true" />
              <span className="hidden sm:inline text-sm font-semibold text-primary max-w-[100px] truncate">{user?.name?.split(" ")[0]}</span>
            </Link>
          ) : (
            <Link to="/login" className="flex items-center gap-1.5 px-4 py-2 rounded-full bg-primary text-primary-foreground font-body font-bold text-sm hover:bg-primary/90 transition-colors">
              <LogIn className="h-4 w-4" aria-hidden="true" /> Login
            </Link>
          )}
          <button
            className={`md:hidden p-2 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring rounded-full transition-colors ${overHero ? "text-kulfi-cream" : ""}`}
            onClick={() => setMobileOpen(!mobileOpen)}
            aria-label={mobileOpen ? "Close menu" : "Open menu"}
            aria-expanded={mobileOpen}
          >
            {mobileOpen ? <X className="h-5 w-5" aria-hidden="true" /> : <Menu className="h-5 w-5" aria-hidden="true" />}
          </button>
        </div>
      </div>

      {mobileOpen && (
        <div className="md:hidden border-t border-border bg-background px-4 pb-4 animate-fade-up motion-reduce:animate-none">
          {links.map((l) => (
            <Link
              key={l.to}
              to={l.to}
              onClick={() => setMobileOpen(false)}
              className={`block py-3 text-sm font-semibold border-b border-border/50 ${isActive(l.to) ? "text-primary" : "text-muted-foreground"}`}
            >
              {l.label}
            </Link>
          ))}
          {!isLoggedIn && (
            <Link to="/signup" onClick={() => setMobileOpen(false)} className="block py-3 text-sm font-semibold text-primary">
              Sign Up
            </Link>
          )}
        </div>
      )}
    </nav>
  );
};

export default Navbar;

