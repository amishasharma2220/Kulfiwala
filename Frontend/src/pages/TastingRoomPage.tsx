import { useCallback, useEffect, useState } from "react";
import { Navigate, useNavigate, useParams } from "react-router-dom";
import { useCart } from "@/context/CartContext";
import TastingRoom from "@/components/tasting-room/TastingRoom";
import TastingRoomFallback from "@/components/tasting-room/TastingRoomFallback";
import { useRoomSupported } from "@/hooks/use-tasting-room";
import {
  DESIGN,
  ROOMS,
  displayName,
  firstRoomOf,
  productFor,
  roomAt,
  roomImages,
  roomIndex,
  roomPath,
} from "@/data/tastingRoom";
import "@/components/tasting-room/tastingRoom.css";

/** genuine Playfair Display 400 italic, loaded only while a tasting room is open */
const ITALIC_HREF = "https://fonts.googleapis.com/css2?family=Playfair+Display:ital,wght@1,400&display=swap";

const useRoomItalic = () => {
  useEffect(() => {
    const link = document.createElement("link");
    link.rel = "stylesheet";
    link.href = ITALIC_HREF;
    link.dataset.tastingRoom = "";
    document.head.appendChild(link);
    return () => link.remove();
  }, []);
};

const useViewport = () => {
  const read = () => ({ w: window.innerWidth, h: window.innerHeight });
  const [v, setV] = useState(read);
  useEffect(() => {
    const on = () => setV(read());
    window.addEventListener("resize", on);
    return () => window.removeEventListener("resize", on);
  }, []);
  return v;
};

const preloaded = new Set<string>();
const preload = (srcs: string[]) => {
  for (const s of srcs) {
    if (preloaded.has(s)) continue;
    preloaded.add(s);
    const img = new Image();
    img.decoding = "async";
    img.src = s;
  }
};

const TastingRoomPage = () => {
  const { flavour = "" } = useParams();
  const navigate = useNavigate();
  const { isCartOpen } = useCart();
  const supported = useRoomSupported();
  const { w, h } = useViewport();
  useRoomItalic();

  const index = roomIndex(flavour);
  const room = index >= 0 ? roomAt(index) : undefined;
  const prev = roomAt(index - 1);
  const next = roomAt(index + 1);

  const go = useCallback((key: string) => navigate(roomPath(key)), [navigate]);
  const goCollection = useCallback(
    (category: string) => {
      const r = firstRoomOf(category);
      if (r && r.key !== flavour) go(r.key);
    },
    [flavour, go]
  );

  // title and scroll position for each flavour
  useEffect(() => {
    if (!room) return;
    const before = document.title;
    document.title = `${displayName(productFor(room))} Kulfi | Private Tasting Room | Kulfiwala`;
    return () => {
      document.title = before;
    };
  }, [room]);
  useEffect(() => {
    window.scrollTo(0, 0);
  }, [flavour]);

  // the neighbouring rooms load quietly once this one has had its turn
  useEffect(() => {
    if (!room || !supported) return;
    const run = () => preload([...roomImages(next), ...roomImages(prev), roomAt(index + 2).preview]);
    if (typeof window.requestIdleCallback === "function") {
      const id = window.requestIdleCallback(run, { timeout: 2500 });
      return () => window.cancelIdleCallback(id);
    }
    const id = setTimeout(run, 1200);
    return () => clearTimeout(id);
  }, [room, next, prev, index, supported]);

  // ← and → move between flavours (not while typing or while the bag is open)
  useEffect(() => {
    if (!room || !supported) return;
    const onKey = (e: KeyboardEvent) => {
      if (isCartOpen || e.altKey || e.ctrlKey || e.metaKey || e.shiftKey || e.defaultPrevented) return;
      const t = e.target as HTMLElement | null;
      if (t && (t.isContentEditable || /^(INPUT|TEXTAREA|SELECT)$/.test(t.tagName))) return;
      if (e.key === "ArrowRight") {
        e.preventDefault();
        go(next.key);
      } else if (e.key === "ArrowLeft") {
        e.preventDefault();
        go(prev.key);
      }
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [room, supported, isCartOpen, next, prev, go]);

  if (!room) return <Navigate to="/menu" replace />;

  if (!supported) return <TastingRoomFallback room={room} prev={prev} next={next} />;

  const scale = Math.min(w / DESIGN.width, h / DESIGN.height);
  return (
    <>
      <p className="sr-only" aria-live="polite">
        {displayName(productFor(room))}, flavour {index + 1} of {ROOMS.length}
      </p>
      <TastingRoom room={room} index={index} prev={prev} next={next} scale={scale} viewportH={h} onGo={go} onCollection={goCollection} />
    </>
  );
};

export default TastingRoomPage;
