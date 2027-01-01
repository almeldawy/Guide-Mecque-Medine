/* Application disponible hors connexion. Ne touche qu'à ses propres caches :
   tous les sites almeldawy.github.io partagent le même espace. */
const V = "mm-guide-v19", TUILES = "mm-tuiles-v1", PHC = "mm-photos-v1", CARTE = "mm-carte-v1", MAX_TUILES = 1500;
const P = n => "polices/" + n + "-normal.woff2", A = n => "fonts/amiri-arabic-" + n + "-normal.woff2";
const COEUR = ["./", "index.html", "app.css", "adaptatif.css", "polices/inter-latin-wght-normal.woff2", "polices/inter-latin-ext-wght-normal.woff2", "polices/roboto-flex-latin-wght-normal.woff2", "polices/roboto-flex-latin-ext-wght-normal.woff2", "app.js", "manifest.json", ...["lalezar-latin-400", "lalezar-latin-ext-400", "lalezar-arabic-400"].map(P), ...[400, 500, 700, 800].flatMap(w => [P("alegreya-sans-latin-" + w), P("alegreya-sans-latin-ext-" + w)]), A(400), A(700),
  ...["mecque", "medine", "extras", "rites", "plus", "plus2", "photos", "preparatifs", "restaurants"].map(n => "data/" + n + ".js"), "prieres.js", "pub.js", "fonds/fond-mecque.json", "fonds/fond-medine.json",
  "lib/leaflet.js", "lib/leaflet.css", "lib/maplibre-gl.js", "lib/maplibre-gl.css", "lib/carte-outils.js", "lib/mapbox-gl-rtl-text.js", "lib/echarts-guide.js", "carte-gl.js", "data/poi.js", "data/haram-limites.js", "data/routes-hist.js", "lib/images/layers.png", "lib/images/layers-2x.png", "icons/icon-192.png", "icons/icon-512.png"];
self.window = self;
try { importScripts("data/photos.js"); } catch (e) {}
const PHOTOS = Object.keys(self.PHOTOS || {}).flatMap(i => ["photos/" + i + ".webp", "photos/p/" + i + ".webp"]);
/* plan hors connexion, polices et icônes de la carte, réseau piéton (changer CARTE si ces fichiers changent) */
const CARTE_F = ["carte/graphe-mecque.json", "carte/graphe-medine.json", "carte/fonts/Noto Sans Medium/0-255.pbf", "carte/fonts/Noto Sans Medium/1024-1279.pbf", "carte/fonts/Noto Sans Medium/1536-1791.pbf", "carte/fonts/Noto Sans Medium/1792-2047.pbf", "carte/fonts/Noto Sans Medium/2048-2303.pbf", "carte/fonts/Noto Sans Medium/256-511.pbf", "carte/fonts/Noto Sans Medium/512-767.pbf", "carte/fonts/Noto Sans Medium/64256-64511.pbf", "carte/fonts/Noto Sans Medium/64512-64767.pbf", "carte/fonts/Noto Sans Medium/64768-65023.pbf", "carte/fonts/Noto Sans Medium/65024-65279.pbf", "carte/fonts/Noto Sans Medium/65280-65535.pbf", "carte/fonts/Noto Sans Medium/768-1023.pbf", "carte/fonts/Noto Sans Medium/8192-8447.pbf", "carte/fonts/Noto Sans Medium/8448-8703.pbf", "carte/fonts/Noto Sans Regular/0-255.pbf", "carte/fonts/Noto Sans Regular/1024-1279.pbf", "carte/fonts/Noto Sans Regular/1536-1791.pbf", "carte/fonts/Noto Sans Regular/1792-2047.pbf", "carte/fonts/Noto Sans Regular/2048-2303.pbf", "carte/fonts/Noto Sans Regular/256-511.pbf", "carte/fonts/Noto Sans Regular/512-767.pbf", "carte/fonts/Noto Sans Regular/64256-64511.pbf", "carte/fonts/Noto Sans Regular/64512-64767.pbf", "carte/fonts/Noto Sans Regular/64768-65023.pbf", "carte/fonts/Noto Sans Regular/65024-65279.pbf", "carte/fonts/Noto Sans Regular/65280-65535.pbf", "carte/fonts/Noto Sans Regular/768-1023.pbf", "carte/fonts/Noto Sans Regular/8192-8447.pbf", "carte/fonts/Noto Sans Regular/8448-8703.pbf", "carte/fonts/Noto Sans Italic/0-255.pbf", "carte/fonts/Noto Sans Italic/1024-1279.pbf", "carte/fonts/Noto Sans Italic/1536-1791.pbf", "carte/fonts/Noto Sans Italic/1792-2047.pbf", "carte/fonts/Noto Sans Italic/2048-2303.pbf", "carte/fonts/Noto Sans Italic/256-511.pbf", "carte/fonts/Noto Sans Italic/512-767.pbf", "carte/fonts/Noto Sans Italic/64256-64511.pbf", "carte/fonts/Noto Sans Italic/64512-64767.pbf", "carte/fonts/Noto Sans Italic/64768-65023.pbf", "carte/fonts/Noto Sans Italic/65024-65279.pbf", "carte/fonts/Noto Sans Italic/65280-65535.pbf", "carte/fonts/Noto Sans Italic/768-1023.pbf", "carte/fonts/Noto Sans Italic/8192-8447.pbf", "carte/fonts/Noto Sans Italic/8448-8703.pbf", "carte/sprites/v4/light.json", "carte/sprites/v4/light.png", "carte/sprites/v4/light@2x.json", "carte/sprites/v4/light@2x.png", "tuiles/mecque.pmtiles", "tuiles/medine.pmtiles", "tuiles/region.pmtiles"];
const remplirCarte = () => caches.open(CARTE).then(c => Promise.all(CARTE_F.map(u => encodeURI(u)).map(u => c.match(u).then(m => m || fetch(u, { cache: "reload" }).then(r => { if (r.ok) return c.put(u, r); }).catch(() => {})))));
const remplir = () => caches.open(PHC).then(c => Promise.all(PHOTOS.map(u => c.match(u).then(m => m || fetch(u, { cache: "reload" }).then(r => { if (r.ok) return c.put(u, r); }).catch(() => {})))));
self.addEventListener("install", e => e.waitUntil(caches.open(V).then(c => c.addAll(COEUR.map(u => new Request(u, { cache: "reload" })))).then(() => self.skipWaiting())));
self.addEventListener("activate", e => e.waitUntil(caches.keys().then(k => Promise.all(k.filter(n => (n.startsWith("mm-guide-") || n.startsWith("mmn-guide-")) && n !== V).map(n => caches.delete(n)))).then(() => self.clients.claim()).then(() => { remplir(); remplirCarte(); })));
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
  if (e.request.mode === "navigate") { e.waitUntil(Promise.all([remplir(), remplirCarte()])); e.respondWith(fetch(e.request, { cache: "no-cache" }).catch(() => caches.open(V).then(c => c.match("index.html")))); return; }
  e.respondWith((async () => {
    const photo = /\/photos\/.*\.webp$/.test(u.pathname), carte = /\/(carte|tuiles)\//.test(u.pathname), c = await caches.open(photo ? PHC : carte ? CARTE : V), m = await c.match(e.request, { ignoreSearch: true });
    if (m) return m;
    const r = await fetch(e.request); if (r.ok) c.put(e.request, r.clone()); return r;
  })());
});
