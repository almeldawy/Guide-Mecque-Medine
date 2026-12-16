/* Service worker : application disponible hors connexion, tuiles de carte consultées gardées en cache */
const V = "mm-guide-v12";
const COEUR = ["./", "index.html", "app.css", "app.js", "manifest.json", "data/mecque.js", "data/medine.js", "data/extras.js", "data/rites.js", "data/plus.js", "data/preparatifs.js", "data/restaurants.js", "prieres.js", "pub.js", "fonds/fond-mecque.json", "fonds/fond-medine.json",
  "lib/leaflet.js", "lib/leaflet.css", "lib/images/layers.png", "lib/images/layers-2x.png", "icons/icon-192.png", "icons/icon-512.png",
  "fonts/figtree-latin-400-normal.woff2", "fonts/figtree-latin-600-normal.woff2", "fonts/figtree-latin-700-normal.woff2",
  "fonts/figtree-latin-ext-400-normal.woff2", "fonts/figtree-latin-ext-600-normal.woff2", "fonts/figtree-latin-ext-700-normal.woff2",
  "fonts/marcellus-latin-400-normal.woff2", "fonts/marcellus-latin-ext-400-normal.woff2",
  "fonts/amiri-arabic-400-normal.woff2", "fonts/amiri-arabic-700-normal.woff2", "fonts/amiri-latin-400-normal.woff2", "fonts/amiri-latin-700-normal.woff2"];
const TUILES = "mm-tuiles-v1", MAX_TUILES = 1500;
self.addEventListener("install", e => { e.waitUntil(caches.open(V).then(c => c.addAll(COEUR.map(u => new Request(u, { cache: "reload" })))).then(() => self.skipWaiting())); });
self.addEventListener("activate", e => { e.waitUntil(caches.keys().then(k => Promise.all(k.filter(n => n !== V && n !== TUILES).map(n => caches.delete(n)))).then(() => self.clients.claim())); });
async function rogner(c) { const k = await c.keys(); for (let i = 0; i < k.length - MAX_TUILES; i++) await c.delete(k[i]); }
self.addEventListener("fetch", e => {
  const u = new URL(e.request.url);
  if (e.request.method !== "GET") return;
  if (/arcgisonline\.com/.test(u.hostname)) {
    e.respondWith(caches.open(TUILES).then(async c => {
      const m = await c.match(e.request); if (m) return m;
      try { const r = await fetch(e.request); if (r.ok || r.type === "opaque") { c.put(e.request, r.clone()); rogner(c); } return r; }
      catch (err) { return new Response("", { status: 504 }); }
    }));
    return;
  }
  /* Publicité : toujours lue sur le réseau (pub.js garde lui-même la dernière version) */
  if (u.origin === location.origin && /\/(pub\.json|pubs\/)/.test(u.pathname)) return;
  if (u.origin === location.origin) {
    e.respondWith(caches.match(e.request, { ignoreSearch: true }).then(m => m || fetch(e.request).then(r => { const cl = r.clone(); caches.open(V).then(c => c.put(e.request, cl)); return r; }).catch(() => caches.match("index.html"))));
  }
});
