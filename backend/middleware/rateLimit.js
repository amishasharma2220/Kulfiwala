import net from "node:net";

// Works out which visitor a request came from.
//
// On Render every request passes Cloudflare and then Render's own proxy:
//   visitor -> Cloudflare -> Render proxy -> this app
// Cloudflare sets CF-Connecting-IP to the address that connected to it, replacing any value
// the visitor sent, so it is the only header trusted for the visitor's address.
// True-Client-IP and X-Forwarded-For are never trusted: a visitor can send them, Render keeps
// whatever X-Forwarded-For the visitor sent and only appends to it, and on Cloudflare plans
// below Enterprise True-Client-IP is not set by Cloudflare.
// Without CF-Connecting-IP (local development, or traffic that did not pass Cloudflare) the
// socket address is used. Behind Render's proxy that address is shared, so such requests share
// one bucket: the limit becomes stricter, never looser.
const CLIENT_HEADERS = ["cf-connecting-ip"];

// IPv6 visitors usually control a whole /64, so they are grouped by it.
const normalise = (ip) => {
  let a = String(ip).trim();
  if (a.startsWith("::ffff:") && net.isIPv4(a.slice(7))) a = a.slice(7);
  if (net.isIPv4(a)) return a;
  if (!net.isIPv6(a)) return null;
  const [head, tail = ""] = a.split("::");
  const h = head ? head.split(":") : [];
  const t = tail ? tail.split(":") : [];
  const groups = a.includes("::") ? [...h, ...Array(8 - h.length - t.length).fill("0"), ...t] : h;
  return groups.slice(0, 4).map((g) => parseInt(g || "0", 16).toString(16)).join(":") + "::/64";
};

export const clientKey = (req) => {
  for (const name of CLIENT_HEADERS) {
    const value = req.headers[name];
    if (typeof value === "string" && !value.includes(",")) {
      const ip = normalise(value);
      if (ip) return ip;
    }
  }
  return normalise(req.socket?.remoteAddress || "") || "unknown";
};

// Fixed-size, self-cleaning limiter kept in memory. It resets when the
// server restarts, and each server instance counts on its own.
export const createRateLimiter = ({ windowMs, max, maxKeys = 10000 }) => {
  const hits = new Map(); // key -> timestamps inside the window (at most max + 1)

  const sweep = (now) => {
    for (const [key, times] of hits) {
      if (now - times[times.length - 1] >= windowMs) hits.delete(key);
    }
  };
  // Drop idle visitors once per window; unref() lets the process exit.
  const timer = setInterval(() => sweep(Date.now()), windowMs);
  timer.unref?.();

  const hit = (req) => {
    const now = Date.now();
    let key = clientKey(req);
    if (!hits.has(key) && hits.size >= maxKeys) {
      sweep(now);
      // Still full: an unusual flood from many addresses. New addresses then
      // share one bucket instead of growing the map.
      if (hits.size >= maxKeys) key = "overflow";
    }
    const times = (hits.get(key) || []).filter((t) => now - t < windowMs);
    times.push(now);
    if (times.length > max + 1) times.splice(0, times.length - (max + 1));
    hits.set(key, times);
    return times.length > max;
  };

  return { hit, size: () => hits.size, sweep, stop: () => clearInterval(timer) };
};
