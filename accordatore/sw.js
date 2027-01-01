// Prima la rete, per avere subito gli aggiornamenti; senza connessione la copia salvata.
const CACHE = "accordatore";
const FILES = ["./", "manifest.webmanifest", "icona-192.png", "icona-512.png"];

self.addEventListener("install", e => {
  e.waitUntil(caches.open(CACHE).then(c => c.addAll(FILES)).then(() => self.skipWaiting()));
});
self.addEventListener("activate", e => e.waitUntil(self.clients.claim()));

self.addEventListener("fetch", e => {
  const r = e.request;
  if (r.method !== "GET" || new URL(r.url).origin !== location.origin) return;
  e.respondWith((async () => {
    const cache = await caches.open(CACHE);
    try {
      const res = await fetch(r);
      if (res.ok) e.waitUntil(cache.put(r, res.clone()));
      return res;
    } catch (err) {
      const saved = await cache.match(r, { ignoreSearch: true }) || (r.mode === "navigate" && await cache.match("./"));
      if (saved) return saved;
      throw err;
    }
  })());
});
