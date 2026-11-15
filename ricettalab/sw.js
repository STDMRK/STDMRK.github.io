// RicettaLab, versione a file unico: l'app si apre anche senza connessione.
// Le ricette non passano di qui: stanno nell'archivio del browser (IndexedDB).
const CACHE = 'ricettalab-450273a5b897';
const FILE = ['./', './index.html', './manifest.webmanifest', './icona-192.png', './icona-512.png'];

self.addEventListener('install', (e) => {
  e.waitUntil(caches.open(CACHE).then((c) => c.addAll(FILE)).then(() => self.skipWaiting()));
});

self.addEventListener('activate', (e) => {
  e.waitUntil(caches.keys().then((k) => Promise.all(k.filter((n) => n !== CACHE && n !== 'ricettalab-font').map((n) => caches.delete(n)))).then(() => self.clients.claim()));
});

self.addEventListener('fetch', (e) => {
  const r = e.request;
  if (r.method !== 'GET') return;
  const url = new URL(r.url);
  // caratteri tipografici: dalla cache, aggiornati in background
  if (/^fonts\.(googleapis|gstatic)\.com$/.test(url.hostname)) {
    e.respondWith(caches.open('ricettalab-font').then(async (c) => {
      const inCache = await c.match(r);
      const rete = fetch(r).then((x) => { if (x.ok || x.type === 'opaque') c.put(r, x.clone()); return x; }).catch(() => inCache);
      return inCache || rete;
    }));
    return;
  }
  if (url.origin !== location.origin) return;
  // l'app: prima la rete (per gli aggiornamenti), senza connessione la copia salvata
  if (r.mode === 'navigate') {
    e.respondWith(fetch(r).then((x) => { const copia = x.clone(); caches.open(CACHE).then((c) => c.put('./index.html', copia)); return x; })
      .catch(() => caches.match('./index.html')));
    return;
  }
  e.respondWith(caches.match(r).then((x) => x || fetch(r)));
});
