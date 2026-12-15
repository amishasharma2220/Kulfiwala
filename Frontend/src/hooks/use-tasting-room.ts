import { useEffect, useState } from "react";
import { useLocation } from "react-router-dom";
import { ROOM_MEDIA } from "@/data/tastingRoom/media";

/** true while the window is large enough for the full tasting room */
export const useRoomSupported = () => {
  const [ok, setOk] = useState(() => typeof window !== "undefined" && window.matchMedia(ROOM_MEDIA).matches);
  useEffect(() => {
    const mq = window.matchMedia(ROOM_MEDIA);
    const on = () => setOk(mq.matches);
    on();
    mq.addEventListener("change", on);
    return () => mq.removeEventListener("change", on);
  }, []);
  return ok;
};

/** the full-screen room replaces the site header and footer; the fallback keeps them */
export const useRoomChromeHidden = () => {
  const { pathname } = useLocation();
  const supported = useRoomSupported();
  return supported && pathname.startsWith("/tasting-room/");
};
