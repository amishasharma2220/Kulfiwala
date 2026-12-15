/**
 * The small part of the tasting room that the rest of the site needs
 * (the menu links into the rooms), kept apart from rooms.json so the room
 * data only loads with the tasting-room page.
 */

/**
 * The approved compositions are validated for desktop viewports from
 * 1152 x 720 up (layout scale of at least 0.8). Smaller or shorter windows
 * get the simple fallback instead of a scaled-down room.
 */
export const ROOM_MEDIA = "(min-width: 1152px) and (min-height: 720px)";
export const roomSupported = () => typeof window !== "undefined" && window.matchMedia(ROOM_MEDIA).matches;

/** catalogue product id -> room key (index.ts checks this against rooms.json) */
export const ROOM_KEYS: Record<string, string> = {
  "1": "pista",
  "2": "kesar",
  "6": "malai",
  "10": "elaichi",
  "12": "badam",
  "19": "kesar-pista",
  "17": "rabri",
  "4": "mango",
  "9": "strawberry",
  "13": "litchi",
  "15": "sitaphal",
  "18": "coconut",
  "3": "rose",
  "7": "gulkand",
  "5": "chocolate",
  "16": "butterscotch",
  "8": "paan",
  "14": "anjeer",
  "11": "dryfruit",
};

export const roomPath = (key: string) => `/tasting-room/${key}`;
export const roomPathForProduct = (productId: string) => {
  const key = ROOM_KEYS[productId];
  return key ? roomPath(key) : undefined;
};
