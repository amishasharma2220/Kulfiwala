import { lazy, Suspense } from "react";
import { Route, Routes } from "react-router-dom";
import { Toaster } from "@/components/ui/toaster";
import { TooltipProvider } from "@/components/ui/tooltip";
import { CartProvider } from "@/context/CartContext";
import Navbar from "@/components/Navbar";
import CartDrawer from "@/components/CartDrawer";
import Footer from "@/components/Footer";
import Index from "./pages/Index";
import MenuPage from "./pages/MenuPage";
import StoresPage from "./pages/StoresPage";
import AboutPage from "./pages/AboutPage";
import ContactPage from "./pages/ContactPage";
import LoginPage from "./pages/LoginPage";
import SignupPage from "./pages/SignupPage";
import ProfilePage from "./pages/ProfilePage";
import ReviewPage from "./pages/ReviewPage";
import OrdersPage from "./pages/OrdersPage";
import CheckoutPage from "./pages/CheckoutPage";
import PaymentPage from "./pages/PaymentPage";
import NotFound from "./pages/NotFound";
import { useRoomChromeHidden } from "@/hooks/use-tasting-room";

// the tasting room and its room data load only when a room is opened
const TastingRoomPage = lazy(() => import("./pages/TastingRoomPage"));

const Shell = () => {
  // the full-screen tasting room has its own header, so the site header and footer step aside
  const roomOpen = useRoomChromeHidden();
  return (
    <>
      <Toaster />
      <a
        href="#main-content"
        className="sr-only focus:not-sr-only focus:fixed focus:top-2 focus:left-2 focus:z-[100] focus:bg-primary focus:text-primary-foreground focus:px-4 focus:py-2 focus:rounded-full focus:font-body focus:font-bold"
      >
        Skip to content
      </a>
      {!roomOpen && <Navbar />}
      <CartDrawer />
      <main id="main-content" className="min-h-screen">
        <Routes>
          <Route path="/" element={<Index />} />
          <Route path="/menu" element={<MenuPage />} />
          <Route path="/stores" element={<StoresPage />} />
          <Route path="/about" element={<AboutPage />} />
          <Route path="/contact" element={<ContactPage />} />
          <Route path="/login" element={<LoginPage />} />
          <Route path="/signup" element={<SignupPage />} />
          <Route path="/profile" element={<ProfilePage />} />
          <Route path="/orders" element={<OrdersPage />} />
          <Route path="/review" element={<ReviewPage />} />
          <Route path="/checkout" element={<CheckoutPage />} />
          <Route path="/payment" element={<PaymentPage />} />
          <Route
            path="/tasting-room/:flavour"
            element={
              <Suspense fallback={null}>
                <TastingRoomPage />
              </Suspense>
            }
          />
          <Route path="*" element={<NotFound />} />
        </Routes>
      </main>
      {!roomOpen && <Footer />}
    </>
  );
};

const App = () => (
  <TooltipProvider>
    <CartProvider>
      <Shell />
    </CartProvider>
  </TooltipProvider>
);

export default App;
