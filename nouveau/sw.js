/* Hors connexion pour la nouvelle version. Ne touche qu'à ses propres caches :
   tous les sites almeldawy.github.io partagent le même espace. */
const V = "mmn-guide-v1", TUILES = "mm-tuiles-v1", PHC = "mm-photos-v1", MAX_TUILES = 1500;
const P = n => "polices/" + n + "-normal.woff2", A = n => "../fonts/amiri-arabic-" + n + "-normal.woff2";
const COEUR = ["./", "index.html", "style.css", "appli.js", "manifest.json", ...["lalezar-latin-400", "lalezar-latin-ext-400", "lalezar-arabic-400"].map(P), ...[400, 500, 700, 800].flatMap(w => [P("alegreya-sans-latin-" + w), P("alegreya-sans-latin-ext-" + w)]), A(400), A(700),
  ...["mecque", "medine", "extras", "rites", "plus", "plus2", "photos", "preparatifs", "restaurants"].map(n => "../data/" + n + ".js"), "../prieres.js", "../pub.js", "../fonds/fond-mecque.json", "../fonds/fond-medine.json",
  "../lib/leaflet.js", "../lib/leaflet.css", "../lib/images/layers.png", "../lib/images/layers-2x.png", "../icons/icon-192.png", "../icons/icon-512.png"];
self.window = self;
try { importScripts("../data/photos.js"); } catch (e) {}
const PHOTOS = Object.keys(self.PHOTOS || {}).flatMap(i => ["../photos/" + i + ".webp", "../photos/p/" + i + ".webp"]);
const remplir = () => caches.open(PHC).then(c => Promise.all(PHOTOS.map(u => c.match(u).then(m => m || fetch(u, { cache: "reload" }).then(r => { if (r.ok) return c.put(u, r); }).catch(() => {})))));
self.addEventListener("install", e => e.waitUntil(caches.open(V).then(c => c.addAll(COEUR.map(u => new Request(u, { cache: "reload" })))).then(() => self.skipWaiting())));
self.addEventListener("activate", e => e.waitUntil(caches.keys().then(k => Promise.all(k.filter(n => n.startsWith("mmn-guide-") && n !== V).map(n => caches.delete(n)))).then(() => self.clients.claim()).then(() => { remplir(); })));
async function rogner(c) { const k = await c.keys(); for (let i = 0; i < k.length - MAX_TUILES; i++) await c.delete(k[i]); }
self.addEventListener("fetch", e => {
  const u = new URL(e.request.url);
  if (e.request.method !== "GET") return;
  if (/arcgisonline\.com$/.test(u.hostname)) {
    e.respondWith(caches.open(TUILES).then(async c => {
      const m = await c.match(e.request); if (m) return m;
      try { const r = await fetch(e.request); if (r.ok || r.type === "opaque") { c.put(e.request, r.clone()); rogner(c); } return r; } catch (x) { return new Response("", { status: 504 }); }
    }));
    return;
  }
  if (u.origin !== location.origin || /\/(pub\.json|pubs\/)/.test(u.pathname)) return;
  if (e.request.mode === "navigate") { e.waitUntil(remplir()); e.respondWith(fetch(e.request, { cache: "no-cache" }).catch(() => caches.open(V).then(c => c.match("index.html")))); return; }
  e.respondWith((async () => {
    const photo = /\/photos\/.*\.webp$/.test(u.pathname), c = await caches.open(photo ? PHC : V), m = await c.match(e.request, { ignoreSearch: true });
    if (m) return m;
    const r = await fetch(e.request); if (r.ok) c.put(e.request, r.clone()); return r;
  })());
});
