// Service worker de l'app admin Auraly / Arencia (GitHub Pages).
// Garde seulement la coquille de l'admin. Les appels au serveur (Google Apps Script / Nawris) ne passent jamais par le cache.
const CACHE = "arencia-admin-v8";
const BASE = new URL("./", self.location).pathname;
const SHELL = ["admin.html", "config.js", "manifest.webmanifest", "icons/icon-192.png", "icons/icon-512.png", "icons/icon-maskable-512.png", "icons/apple-touch-icon.png"].map((f) => BASE + f);

self.addEventListener("install", (e) => {
  e.waitUntil(caches.open(CACHE).then((c) => c.addAll(SHELL)).then(() => self.skipWaiting()));
});

self.addEventListener("activate", (e) => {
  e.waitUntil(
    caches
      .keys()
      .then((ks) => Promise.all(ks.filter((k) => k.startsWith("arencia-admin-") && k !== CACHE).map((k) => caches.delete(k))))
      .then(() => self.clients.claim())
  );
});

self.addEventListener("fetch", (e) => {
  const req = e.request;
  if (req.method !== "GET") return;
  const url = new URL(req.url);
  if (url.origin !== location.origin) return; // Apps Script, Facebook, Nawris… : toujours le réseau
  if (!SHELL.includes(url.pathname)) return;   // la boutique n'est pas concernée

  if (url.pathname === BASE + "admin.html" || url.pathname === BASE + "config.js") {
    e.respondWith(
      fetch(req, { cache: "no-store" })
        .then((res) => {
          if (res.ok) {
            const copy = res.clone();
            caches.open(CACHE).then((c) => c.put(url.pathname, copy));
          }
          return res;
        })
        .catch(() => caches.match(url.pathname))
    );
    return;
  }

  e.respondWith(
    caches.match(req).then((hit) => {
      const net = fetch(req)
        .then((res) => {
          if (res.ok) {
            const copy = res.clone();
            caches.open(CACHE).then((c) => c.put(req, copy));
          }
          return res;
        })
        .catch(() => hit);
      return hit || net;
    })
  );
});

self.addEventListener("notificationclick", (e) => {
  e.notification.close();
  const targetTab = (e.notification.data && e.notification.data.tab) || "orders";
  e.waitUntil(
    self.clients.matchAll({ type: "window", includeUncontrolled: true }).then((list) => {
      for (const c of list) {
        if (c.url.includes("admin.html")) {
          c.postMessage({ type: "OPEN_TAB", tab: targetTab });
          return c.focus();
        }
      }
      return self.clients.openWindow(BASE + "admin.html");
    })
  );
});
