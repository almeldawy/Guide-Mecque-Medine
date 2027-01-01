/* Guide de La Mecque et Médine — carte vectorielle (MapLibre GL + PMTiles Protomaps).
   Plan hors connexion complet, bâtiments en 3D, regroupement des points (Supercluster), « Autour de moi »,
   limites du Haram, itinéraire à pied sans réseau (ngraph.path), routes historiques animées,
   points pratiques (Overture Maps) et sélection d'une zone dessinée (Terra Draw).
   Sans WebGL, app.js garde l'ancienne carte (Leaflet). */
window.creerCarteGL = function (X) {
  "use strict";
  const { L, C, V, parId, esc, att, toast, lire, ecrire, dist, fmtKm, itin, HARAM, INIT, COURT, puce, RACINE, arabe, vignette, distHaram } = X;
  const O = window.CarteOutils, gl = window.maplibregl, T = O.turf;
  const $ = s => document.querySelector(s), $$ = s => [...document.querySelectorAll(s)];
  const ESRI = "https://server.arcgisonline.com/ArcGIS/rest/services/World_Imagery/MapServer/tile/{z}/{y}/{x}";
  const MARCHE = 4.5; // km/h, allure de marche prudente (chaleur, foule)
  let map, pret = false, aFaire = [], mVille = "mecque", mCat = "", choisi = null, troisD = lire("mm-carte-3d", false), sat = false;
  let anneauxOn = lire("mm-n-distances", false), restoOn = false, haramOn = lire("mm-carte-haram", false);
  const poiOn = new Set(lire("mm-carte-poi", []));
  const elems = {}; // marqueurs affichés, par clé

  /* ---------- source PMTiles chargée en mémoire (fonctionne hors connexion et dans l'APK) ---------- */
  class SourceMemoire {
    constructor(url) { this.url = url; this.p = null; }
    getKey() { return this.url; }
    async getBytes(o, n) {
      if (!this.p) this.p = fetch(this.url).then(r => { if (!r.ok) throw new Error(r.status); return r.arrayBuffer(); });
      const b = await this.p; return { data: b.slice(o, o + n) };
    }
  }
  const proto = new O.Protocol();
  gl.addProtocol("pmtiles", proto.tile);
  ["region", "mecque", "medine"].forEach(n => proto.add(new O.PMTiles(new SourceMemoire(RACINE + "tuiles/" + n + ".pmtiles"))));
  try { if (gl.getRTLTextPluginStatus() === "unavailable") gl.setRTLTextPlugin(RACINE + "lib/mapbox-gl-rtl-text.js", true); } catch (e) {}

  function style() {
    const fl = O.namedFlavor("light");
    const couches = [];
    const lot = (src, ids, filtre) => O.layers(src, fl, { lang: "fr" }).filter(filtre).map(c => ({ ...c, id: src + "-" + c.id, ...ids }));
    // région (jusqu'au zoom 10) puis les deux villes en détail
    couches.push(...lot("region", { maxzoom: 10.5 }, c => c.type !== "symbol" || /places|roads_labels_major|water_label/.test(c.id)));
    ["mecque", "medine"].forEach(v => couches.push(...lot(v, { minzoom: 9 }, c => c.id !== "background")));
    const fond = couches.find(c => c.type === "background") || { id: "fond", type: "background", paint: { "background-color": "#e2dfda" } };
    const reste = couches.filter(c => c.type !== "background");
    const sources = {
      region: { type: "vector", url: "pmtiles://" + RACINE + "tuiles/region.pmtiles", attribution: "© OpenStreetMap, Protomaps" },
      mecque: { type: "vector", url: "pmtiles://" + RACINE + "tuiles/mecque.pmtiles" },
      medine: { type: "vector", url: "pmtiles://" + RACINE + "tuiles/medine.pmtiles" },
      satellite: { type: "raster", tiles: [ESRI], tileSize: 256, maxzoom: 19, attribution: "Imagerie © Esri, Maxar, Earthstar Geographics" }
    };
    return {
      version: 8, sources, glyphs: RACINE + "carte/fonts/{fontstack}/{range}.pbf", sprite: new URL(RACINE + "carte/sprites/v4/light", location.href).href,
      layers: [fond, ...reste]
    };
  }

  /* ---------- création ---------- */
  function init() {
    if (map) return;
    map = new gl.Map({
      container: "map", style: style(), center: [V.mecque.centre[1], V.mecque.centre[0]], zoom: V.mecque.zoom,
      canvasContextAttributes: { preserveDrawingBuffer: /[?&]test\b/.test(location.search) }, maxZoom: 19, minZoom: 4, attributionControl: { compact: true }, dragRotate: true, pitchWithRotate: true, cooperativeGestures: false, locale: LOC
    });
    map.addControl(new gl.NavigationControl({ visualizePitch: true }), "bottom-left");
    window.__carteGL = map;
    map.on("load", () => {
      // bâtiments en 3D (hauteur OpenStreetMap, sinon 9 m)
      const premierTexte = (map.getStyle().layers.find(c => c.type === "symbol" && c.id.startsWith("mecque")) || {}).id;
      map.addLayer({ id: "satellite", type: "raster", source: "satellite", layout: { visibility: "none" } }, map.getStyle().layers.find(c => /roads/.test(c.id) && c.id.startsWith("region")).id);
      ["mecque", "medine"].forEach(v => map.addLayer({
        id: v + "-b3d", type: "fill-extrusion", source: v, "source-layer": "buildings", minzoom: 14.5,
        layout: { visibility: troisD ? "visible" : "none" },
        paint: { "fill-extrusion-color": ["case", ["==", ["get", "kind"], "place_of_worship"], "#e2c98e", "#d8d2c6"],
          "fill-extrusion-height": ["coalesce", ["get", "height"], ["*", ["coalesce", ["get", "building:levels"], 3], 3.2]],
          "fill-extrusion-base": ["coalesce", ["get", "min_height"], 0], "fill-extrusion-opacity": 0.88 }
      }, premierTexte));
      // couches de dessin
      const vide = { type: "FeatureCollection", features: [] };
      ["haram", "anneaux", "route", "hist", "zone", "autour"].forEach(s => map.addSource(s, { type: "geojson", data: vide }));
      map.addLayer({ id: "haram-f", type: "fill", source: "haram", paint: { "fill-color": "#1d6b50", "fill-opacity": 0.10 } });
      map.addLayer({ id: "haram-l", type: "line", source: "haram", paint: { "line-color": "#1d6b50", "line-width": 2.5, "line-dasharray": [3, 2] } });
      map.addLayer({ id: "haram-t", type: "symbol", source: "haram", layout: { "symbol-placement": "line", "text-field": ["get", "nom"], "text-font": ["Noto Sans Medium"], "text-size": 13, "symbol-spacing": 400 }, paint: { "text-color": "#1d6b50", "text-halo-color": "#fff", "text-halo-width": 2 } });
      map.addLayer({ id: "anneaux-l", type: "line", source: "anneaux", paint: { "line-color": "#3a1020", "line-width": 1.5 } });
      map.addLayer({ id: "anneaux-t", type: "symbol", source: "anneaux", layout: { "symbol-placement": "line", "text-field": ["get", "t"], "text-font": ["Noto Sans Medium"], "text-size": 13, "symbol-spacing": 500 }, paint: { "text-color": "#3a1020", "text-halo-color": "#fff8df", "text-halo-width": 2 } });
      map.addLayer({ id: "autour-f", type: "fill", source: "autour", paint: { "fill-color": "#2b7de9", "fill-opacity": 0.08 } });
      map.addLayer({ id: "autour-l", type: "line", source: "autour", paint: { "line-color": "#2b7de9", "line-width": 2 } });
      map.addLayer({ id: "zone-f", type: "fill", source: "zone", paint: { "fill-color": "#c9a14a", "fill-opacity": 0.15 } });
      map.addLayer({ id: "zone-l", type: "line", source: "zone", paint: { "line-color": "#a47d2a", "line-width": 2.5 } });
      map.addLayer({ id: "hist-l0", type: "line", source: "hist", layout: { "line-cap": "round", "line-join": "round" }, paint: { "line-color": "#fff", "line-width": 8, "line-opacity": 0.85 } });
      map.addLayer({ id: "hist-l", type: "line", source: "hist", layout: { "line-cap": "round", "line-join": "round" }, paint: { "line-color": "#8a2f1d", "line-width": 4.5 } });
      map.addLayer({ id: "route-l0", type: "line", source: "route", layout: { "line-cap": "round", "line-join": "round" }, paint: { "line-color": "#fff", "line-width": 9 } });
      map.addLayer({ id: "route-l", type: "line", source: "route", layout: { "line-cap": "round", "line-join": "round" }, paint: { "line-color": "#2b7de9", "line-width": 5.5 } });
      pret = true;
      appliquer3D(false); dessinerAnneaux(); dessinerHaram();
      aFaire.splice(0).forEach(f => f());
    });
    map.on("moveend", rendre);
    map.on("error", e => { if (e && e.error && /Failed to fetch|NetworkError|Load failed/.test(String(e.error.message)) && sat) { toast("Satellite indisponible hors connexion : retour au plan"); fond(false); } });
    majCommandes(true);
    branche();
  }
  const LOC = { "NavigationControl.ZoomIn": "Agrandir", "NavigationControl.ZoomOut": "Réduire", "NavigationControl.ResetBearing": "Remettre le nord en haut", "AttributionControl.ToggleAttribution": "Sources de la carte", "ScrollZoomBlocker.CtrlMessage": "Ctrl + molette pour zoomer", "TouchPanBlocker.Message": "Deux doigts pour déplacer la carte" };
  const quand = f => pret ? f() : aFaire.push(f);
  function marge() {
    if (!map) return;
    const p = [$("#pan"), $("#outils")].find(e => e && !e.hidden), mob = matchMedia("(max-width:999px)").matches;
    map.setPadding({ top: mob ? 105 : 120, left: 0, right: 0, bottom: p && mob ? Math.min(p.offsetHeight, $("#map").clientHeight * 0.55) : 0 });
  }

  /* ---------- regroupement des points (Supercluster) ---------- */
  const IDX = {};
  function index(nom, pts, mz) { const s = new O.Supercluster({ radius: 56, maxZoom: mz || 16 }); s.load(pts); IDX[nom] = s; }
  function indexLieux() {
    index("lieux", L.filter(l => !mCat || l.cat === mCat).map(l => ({ type: "Feature", properties: { id: l.id }, geometry: { type: "Point", coordinates: [l.lng, l.lat] } })), 18);
  }
  const RESTOS = () => window.RESTOS || [];
  const POI = () => window.POI || [];
  const GROUPES = window.POI_GROUPES || {};
  function marqueur(cle, ll, html, clic, z) {
    let m = elems[cle];
    if (!m) {
      const d = document.createElement("div"); d.className = "mk"; d.innerHTML = html;
      d.addEventListener("click", ev => { ev.stopPropagation(); clic(); });
      m = elems[cle] = new gl.Marker({ element: d, anchor: z || "bottom" }).setLngLat(ll).addTo(map);
    } else if (m._html !== html) { m.getElement().innerHTML = html; }
    m._html = html; m._vu = true;
    return m;
  }
  function rendre() {
    if (!map) return;
    Object.values(elems).forEach(m => m._vu = false);
    const b = map.getBounds(), bb = [b.getWest() - 0.02, b.getSouth() - 0.02, b.getEast() + 0.02, b.getNorth() + 0.02], z = Math.round(map.getZoom());
    const groupe = (nom, f) => (IDX[nom] ? IDX[nom].getClusters(bb, z) : []).forEach(f);
    groupe("lieux", c => {
      const [lng, lat] = c.geometry.coordinates, p = c.properties;
      if (p.cluster) return marqueur("cl-" + p.cluster_id, [lng, lat], `<div class="grp">${p.point_count}</div>`, () => {
        const zz = IDX.lieux.getClusterExpansionZoom(p.cluster_id);
        if (zz <= 18 && map.getZoom() < 17.5) return map.easeTo({ center: [lng, lat], zoom: zz });
        // lieux très proches (dans la mosquée) : on les liste
        const f = IDX.lieux.getLeaves(p.cluster_id, 50).map(x => parId[x.properties.id]);
        ouvrirOutils(`<ol class="ol">${f.map(l => `<li><button data-a="go-${l.id}"><span>${esc(l.nom)}</span><small>${esc(COURT[l.cat])}</small></button></li>`).join("")}</ol>`, f.length + " lieux à cet endroit");
      }, "center");
      const l = parId[p.id];
      marqueur("l-" + l.id, [lng, lat], `<div class="pin${choisi === l.id ? " sel" : ""}" style="background:${C[l.cat].coul}" title="${att(l.nom)}"><b>${INIT[l.cat] || "•"}</b></div>`, () => choisir(l.id));
    });
    if (restoOn) groupe("restos", c => {
      const [lng, lat] = c.geometry.coordinates, p = c.properties;
      if (p.cluster) return marqueur("rc-" + p.cluster_id, [lng, lat], `<div class="grp r">${p.point_count}</div>`, () => map.easeTo({ center: [lng, lat], zoom: Math.min(IDX.restos.getClusterExpansionZoom(p.cluster_id), 18) }), "center");
      const r = RESTOS()[p.i];
      marqueur("r-" + p.i, [lng, lat], '<div class="pin-r"><svg viewBox="0 0 24 24" fill="none" stroke="#fff" stroke-width="2.2" stroke-linecap="round"><path d="M7 3v8M5 3v5a2 2 0 0 0 4 0V3M7 11v10M16 3c-1.5 1-2.5 3-2.5 6s1 4 2.5 4v8"/></svg></div>', () => bulle([lng, lat], htmlResto(r)), "center");
    });
    if (poiOn.size) groupe("poi", c => {
      const [lng, lat] = c.geometry.coordinates, p = c.properties;
      if (p.cluster) return marqueur("pc-" + p.cluster_id, [lng, lat], `<div class="grp p">${p.point_count}</div>`, () => map.easeTo({ center: [lng, lat], zoom: Math.min(IDX.poi.getClusterExpansionZoom(p.cluster_id), 18) }), "center");
      const x = POI()[p.i], G = GROUPES[x.g];
      marqueur("p-" + p.i, [lng, lat], `<div class="pin-p" style="background:${G.coul}" title="${att(x.nom)}">${G.ic}</div>`, () => bulle([lng, lat], htmlPoi(x)), "center");
    });
    Object.keys(elems).forEach(k => { if (!elems[k]._vu) { elems[k].remove(); delete elems[k]; } });
  }
  let pop;
  function bulle(ll, html) { if (pop) pop.remove(); pop = new gl.Popup({ maxWidth: "260px", offset: 14 }).setLngLat(ll).setHTML(html).addTo(map); branchePop(pop); }
  const TYR = { restaurant: "Restaurant", fast_food: "Restauration rapide", cafe: "Café" };
  const htmlResto = r => `<h4>${esc(r.nom)}</h4>${r.ar && r.ar !== r.nom ? `<div dir="rtl" class="am">${esc(r.ar)}</div>` : ""}<p>${esc(TYR[r.type] || "")}${r.cuisine ? ", " + esc(r.cuisine) : ""}${r.horaires ? "<br>" + esc(r.horaires) : ""}</p>${boutonsPop(r)}`;
  const htmlPoi = x => `<h4>${esc(x.nom || GROUPES[x.g].nom)}</h4>${x.ar && x.ar !== x.nom ? `<div dir="rtl" class="am">${esc(x.ar)}</div>` : ""}<p>${esc(x.type || GROUPES[x.g].nom)}</p>${boutonsPop(x)}<p class="src">Donnée Overture Maps : à vérifier sur place.</p>`;
  const boutonsPop = x => `<div class="pb"><button class="b trait" data-pied="${x.lat},${x.lng}">À pied</button><a class="b trait" href="${itin(x)}" target="_blank" rel="noopener">Google Maps</a></div>`;
  function branchePop(p) { const e = p.getElement(); e.querySelectorAll("[data-pied]").forEach(b => b.onclick = () => { const [a, c] = b.dataset.pied.split(",").map(Number); p.remove(); itineraireVers({ lat: a, lng: c, nom: "ce point" }); }); }

  /* ---------- lieu choisi ---------- */
  function choisir(id) {
    choisi = id; const p = $("#pan"), l = parId[id];
    fermerOutils();
    $("#v-carte").classList.toggle("avec-pan", !!l); p.hidden = !l;
    if (l) {
      p.innerHTML = `<button class="x" aria-label="Fermer">×</button><div class="tt"><h2>${esc(l.nom)}</h2><p class="ar" lang="ar" dir="rtl">${esc(arabe(l))}</p></div><div class="c"><span class="im">${vignette(l)}</span><div>${distHaram(l) ? `<p class="k">${esc(distHaram(l))}</p>` : ""}${l.approx ? '<p class="ap">Position approximative</p>' : ""}<p class="r">${esc(l.resume)}</p></div></div><div class="bs trois"><a class="b rouge" href="#lieu-${id}">Découvrir</a><button class="b trait" id="p-pied">À pied</button><a class="b trait" href="${itin(l)}" target="_blank" rel="noopener">Google Maps</a></div>`;
      p.scrollTop = 0; p.querySelector(".x").onclick = () => choisir(null);
      $("#p-pied").onclick = () => itineraireVers(l);
    }
    setTimeout(() => { map.resize(); marge(); if (l) map.easeTo({ center: [l.lng, l.lat], duration: 400 }); }, 30);
    rendre();
  }

  /* ---------- commandes ---------- */
  function majCommandes(recentrer) {
    $$("#c-ville button").forEach(b => b.setAttribute("aria-pressed", b.dataset.v === mVille));
    const c = $("#c-cats"), s = c.scrollLeft;
    c.innerHTML = puce("c", "", mCat, "Tout") + Object.keys(C).map(k => puce("c", k, mCat, COURT[k], `<i style="background:${C[k].coul}"></i>`)).join("")
      + `<button data-r="1" aria-pressed="${restoOn}"><i style="background:#c0392b"></i>Restaurants</button>`
      + Object.keys(GROUPES).map(g => `<button data-p="${g}" aria-pressed="${poiOn.has(g)}"><i style="background:${GROUPES[g].coul}"></i>${GROUPES[g].nom}</button>`).join("");
    c.scrollLeft = s; $("#c-dist").setAttribute("aria-pressed", anneauxOn);
    indexLieux();
    if (recentrer) quand(recentrerVille); else rendre();
  }
  function recentrerVille() {
    const vis = L.filter(l => l.ville === mVille && (!mCat || l.cat === mCat));
    if (vis.length > 1) { const b = new gl.LngLatBounds(); vis.forEach(l => b.extend([l.lng, l.lat])); map.fitBounds(b, { padding: { top: 30, bottom: 90, left: 40, right: 40 }, maxZoom: 15, duration: 600 }); }
    else map.easeTo({ center: [V[mVille].centre[1], V[mVille].centre[0]], zoom: V[mVille].zoom });
  }
  function branche() {
    $("#c-ville").onclick = e => { const b = e.target.closest("button"); if (!b) return; mVille = b.dataset.v; choisir(null); majCommandes(true); };
    $("#c-cats").onclick = e => {
      const b = e.target.closest("button"); if (!b) return;
      if (b.dataset.r) { restoOn = !restoOn; if (restoOn && !IDX.restos) index("restos", RESTOS().map((r, i) => ({ type: "Feature", properties: { i }, geometry: { type: "Point", coordinates: [r.lng, r.lat] } }))); }
      else if (b.dataset.p) { const g = b.dataset.p; poiOn.has(g) ? poiOn.delete(g) : poiOn.add(g); ecrire("mm-carte-poi", [...poiOn]); indexPoi(); }
      else mCat = b.dataset.c;
      majCommandes(false);
    };
    $("#c-dist").onclick = () => { anneauxOn = !anneauxOn; ecrire("mm-n-distances", anneauxOn); dessinerAnneaux(); majCommandes(false); };
    $("#c-pos").onclick = () => autourDeMoi(1);
    $("#c-centre").onclick = () => recentrerVille();
    $("#c-outils").onclick = () => $("#outils").hidden ? ouvrirOutils() : fermerOutils();
    indexPoi();
  }
  function indexPoi() { if (poiOn.size) index("poi", POI().map((x, i) => [x, i]).filter(([x]) => poiOn.has(x.g)).map(([x, i]) => ({ type: "Feature", properties: { i }, geometry: { type: "Point", coordinates: [x.lng, x.lat] } }))); else delete IDX.poi; }

  /* ---------- 3D, satellite ---------- */
  function appliquer3D(anim) {
    ["mecque-b3d", "medine-b3d"].forEach(id => map.getLayer(id) && map.setLayoutProperty(id, "visibility", troisD ? "visible" : "none"));
    if (anim !== false) map.easeTo({ pitch: troisD ? 58 : 0, bearing: troisD ? map.getBearing() || -20 : 0, zoom: troisD ? Math.max(map.getZoom(), 16) : map.getZoom(), duration: 900 });
  }
  function fond(s) { sat = s; map.setLayoutProperty("satellite", "visibility", s ? "visible" : "none"); if (s && navigator.onLine === false) toast("Le satellite demande une connexion"); }

  /* ---------- anneaux de distance (Turf) ---------- */
  function dessinerAnneaux() {
    quand(() => {
      const F = [];
      if (anneauxOn) Object.values(HARAM).forEach(h => [1, 2, 5, 10, 15].forEach(k => { const c = T.circle([h[1], h[0]], k, { steps: 96, units: "kilometers" }); c.geometry = { type: "LineString", coordinates: c.geometry.coordinates[0] }; c.properties = { t: k + " km" }; F.push(c); }));
      map.getSource("anneaux").setData({ type: "FeatureCollection", features: F });
    });
  }

  /* ---------- limites du Haram ---------- */
  function dessinerHaram() {
    quand(() => {
      const H = window.HARAM_LIMITES || {};
      map.getSource("haram").setData({ type: "FeatureCollection", features: haramOn ? Object.values(H).map(h => ({ type: "Feature", properties: { nom: h.nom }, geometry: { type: "Polygon", coordinates: [h.points.map(p => [p[1], p[0]]).concat([[h.points[0][1], h.points[0][0]]])] } })) : [] });
    });
  }
  function dansHaram(lat, lng) {
    const H = window.HARAM_LIMITES || {};
    for (const k in H) { const poly = T.polygon([H[k].points.map(p => [p[1], p[0]]).concat([[H[k].points[0][1], H[k].points[0][0]]])]); if (T.booleanPointInPolygon(T.point([lng, lat]), poly)) return k; }
    return "";
  }

  /* ---------- position ---------- */
  let posM, posLL;
  function position() {
    return new Promise((ok, ko) => {
      if (!navigator.geolocation) return ko(new Error("indispo"));
      navigator.geolocation.getCurrentPosition(p => {
        posLL = [p.coords.latitude, p.coords.longitude];
        if (!posM) { const d = document.createElement("div"); d.className = "moi"; posM = new gl.Marker({ element: d }).setLngLat([posLL[1], posLL[0]]).addTo(map); }
        else posM.setLngLat([posLL[1], posLL[0]]);
        ok(posLL);
      }, ko, { enableHighAccuracy: true, timeout: 15000, maximumAge: 20000 });
    });
  }

  /* ---------- panneau des outils ---------- */
  function ouvrirOutils(html, titre) {
    const o = $("#outils");
    if (!html) html = menuOutils();
    o.innerHTML = `<button class="x" aria-label="Fermer">×</button><h2>${titre || "Outils de la carte"}</h2>${html}`;
    o.hidden = false; $("#pan").hidden = true; choisi = null; $("#v-carte").classList.add("avec-pan");
    o.querySelector(".x").onclick = fermerOutils;
    marge();
    o.onclick = actionOutils;
    setTimeout(() => { map.resize(); marge(); }, 30);
  }
  function fermerOutils() { const o = $("#outils"); if (o && !o.hidden) { o.hidden = true; $("#v-carte").classList.remove("avec-pan"); arreterDessin(true); setTimeout(() => { if (map) { map.resize(); marge(); } }, 30); } }
  const bt = (a, t, d, on) => `<button class="ob" data-a="${a}"${on !== undefined ? ` aria-pressed="${on}"` : ""}><b>${t}</b><small>${d}</small></button>`;
  let trace = false;
  function effacer() {
    cancelAnimationFrame(anim); etapesM.forEach(m => m.remove()); etapesM = [];
    ["route", "hist", "zone", "autour"].forEach(s => map.getSource(s) && map.getSource(s).setData({ type: "FeatureCollection", features: [] }));
    trace = false;
  }
  function menuOutils() {
    return `<div class="og">${trace ? bt("eff", "Effacer les tracés", "Retirer l’itinéraire, la route ou la zone de la carte") : ""}
      ${bt("autour", "Autour de moi", "Les lieux proches de vous, avec le temps de marche")}
      ${bt("pied", "Itinéraire à pied", "Calculé sur le téléphone, sans connexion")}
      ${bt("hist", "Routes historiques", "L’Hégire, Badr, Hunayn, Tabûk : le trajet animé")}
      ${bt("zone", "Dessiner une zone", "Entourez un quartier pour voir ce qu’il contient")}
      ${bt("haram", "Limites du Haram", "Le territoire sacré de La Mecque et de Médine", haramOn)}
      ${bt("3d", "Vue en 3D", "Incliner la carte et afficher les bâtiments", troisD)}
      ${bt("sat", "Satellite", "Photos aériennes (connexion nécessaire)", sat)}
    </div><p class="on">Plan : © les contributeurs d’OpenStreetMap, Protomaps. Points pratiques : Overture Maps Foundation. Regroupement : Supercluster ; calculs : Turf ; itinéraires : ngraph.path ; dessin : Terra Draw.</p>`;
  }
  function actionOutils(e) {
    const b = e.target.closest("[data-a]"); if (!b) return;
    const a = b.dataset.a;
    if (a === "menu") return ouvrirOutils();
    if (a === "eff") { effacer(); return ouvrirOutils(); }
    if (a === "autour") return autourDeMoi(1);
    if (a.startsWith("ray-")) return autourDeMoi(Number(a.slice(4)));
    if (a === "pied") return menuPied();
    if (a === "hist") return menuHist();
    if (a.startsWith("h-")) return animerRoute(a.slice(2));
    if (a === "zone") return menuZone();
    if (a.startsWith("dz-")) return dessiner(a.slice(3));
    if (a === "haram") { haramOn = !haramOn; ecrire("mm-carte-haram", haramOn); dessinerHaram(); b.setAttribute("aria-pressed", haramOn); if (haramOn) { toast("Tracé approximatif des limites du Haram"); map.fitBounds(bbHaram(mVille === "medine" ? "medine" : "mecque"), { padding: 24 }); } return; }
    if (a === "3d") { troisD = !troisD; ecrire("mm-carte-3d", troisD); appliquer3D(); b.setAttribute("aria-pressed", troisD); return; }
    if (a === "sat") { fond(!sat); b.setAttribute("aria-pressed", sat); return; }
    if (a.startsWith("go-")) { const l = parId[a.slice(3)]; if (l) { fermerOutils(); map.easeTo({ center: [l.lng, l.lat], zoom: Math.max(map.getZoom(), 16) }); choisir(l.id); } return; }
    if (a === "calc") return calculerPied();
  }
  function bbHaram(k) { const h = (window.HARAM_LIMITES || {})[k]; const b = new gl.LngLatBounds(); (h ? h.points : []).forEach(p => b.extend([p[1], p[0]])); return b; }

  /* ---------- autour de moi (Turf) ---------- */
  async function autourDeMoi(km) {
    ouvrirOutils('<p class="on">Recherche de votre position…</p>', "Autour de moi");
    let ll;
    try { ll = await position(); } catch (e) { return ouvrirOutils('<p class="on">Position refusée ou introuvable. Autorisez la localisation dans les réglages du téléphone.</p><button class="b trait" data-a="menu">Retour aux outils</button>', "Autour de moi"); }
    const ici = T.point([ll[1], ll[0]]);
    const d = x => T.distance(ici, T.point([x.lng, x.lat]), { units: "kilometers" });
    const lieux = L.map(l => [l, d(l)]).sort((a, b) => a[1] - b[1]);
    const dedans = lieux.filter(x => x[1] <= km);
    const cercle = T.circle([ll[1], ll[0]], km, { steps: 80, units: "kilometers" });
    effacer(); map.getSource("autour").setData({ type: "FeatureCollection", features: [cercle] }); trace = true;
    const b = new gl.LngLatBounds(); cercle.geometry.coordinates[0].forEach(p => b.extend(p));
    const zone = dansHaram(ll[0], ll[1]);
    const compte = f => f.filter(x => d(x) <= km).length;
    const ray = [0.5, 1, 2, 5].map(r => `<button data-a="ray-${r}" aria-pressed="${r === km}">${fmtKm(r)}</button>`).join("");
    const min = k => Math.max(1, Math.round(k / MARCHE * 60));
    ouvrirOutils(`${zone ? `<p class="zh">Vous êtes dans le Haram ${zone === "medine" ? "de Médine" : "de La Mecque"} (tracé approximatif).</p>` : ""}
      <div class="seg" role="group" aria-label="Rayon">${ray}</div>
      <p class="on">${dedans.length} lieu${dedans.length > 1 ? "x" : ""} à moins de ${fmtKm(km)}${restoOn || RESTOS().length ? `, ${compte(RESTOS())} restaurant${compte(RESTOS()) > 1 ? "s" : ""}` : ""}${POI().length ? `, ${compte(POI())} point${compte(POI()) > 1 ? "s" : ""} pratique${compte(POI()) > 1 ? "s" : ""}` : ""}.</p>
      <ol class="ol">${(dedans.length ? dedans : lieux.slice(0, 5)).slice(0, 25).map(([l, k]) => `<li><button data-a="go-${l.id}"><span>${esc(l.nom)}</span><small>${fmtKm(k)} · ${min(k)} min à pied</small></button></li>`).join("")}</ol>
      ${dedans.length ? "" : '<p class="on">Aucun lieu du guide dans ce rayon : voici les plus proches.</p>'}
      <p class="on">Temps de marche estimé à ${String(MARCHE).replace(".", ",")} km/h, à vol d’oiseau. Pour le vrai chemin, utilisez « À pied ».</p>
      <button class="b trait" data-a="menu">Retour aux outils</button>`, "Autour de moi");
    map.fitBounds(b, { padding: 20, maxZoom: 17 });
  }

  /* ---------- itinéraire à pied sans réseau (ngraph.path sur le réseau OpenStreetMap) ---------- */
  const GR = {};
  function chargerGraphe(v) {
    if (GR[v]) return GR[v];
    return GR[v] = fetch(RACINE + "carte/graphe-" + v + ".json").then(r => r.json()).then(D => {
      const g = O.createGraph();
      D.n.forEach((p, i) => g.addNode(i, p));
      D.e.forEach(e => { g.addLink(e[0], e[1], { w: e[2], g: e[3] }); });
      // on ne s'accroche qu'au grand réseau connecté (les petits bouts isolés, cours fermées ou passerelles, sont ignorés)
      const comp = new Int32Array(D.n.length).fill(-1), taille = []; let cid = 0;
      for (let i = 0; i < D.n.length; i++) { if (comp[i] >= 0) continue; let pile = [i], c = 0; comp[i] = cid; while (pile.length) { const x = pile.pop(); c++; g.forEachLinkedNode(x, m => { if (comp[m.id] < 0) { comp[m.id] = cid; pile.push(m.id); } }); } taille.push(c); cid++; }
      const principal = taille.indexOf(Math.max(...taille));
      const zone = v === "mecque" ? [21.33, 39.76, 21.48, 39.995] : [24.40, 39.52, 24.55, 39.70];
      const chemin = O.aStar(g, { oriented: false, distance: (a, b, l) => l.data.w, heuristic: (a, b) => dist(a.data[0], a.data[1], b.data[0], b.data[1]) * 1000 });
      return { g, D, zone, chemin, comp, principal };
    });
  }
  function villeDe(lat, lng) { if (lat > 21.33 && lat < 21.48 && lng > 39.76 && lng < 39.995) return "mecque"; if (lat > 24.40 && lat < 24.55 && lng > 39.52 && lng < 39.70) return "medine"; return ""; }
  function plusProche(G, lat, lng) { let m = -1, md = 1e9; G.D.n.forEach((p, i) => { if (G.comp[i] !== G.principal) return; const d = (p[0] - lat) ** 2 + ((p[1] - lng) * Math.cos(lat * Math.PI / 180)) ** 2; if (d < md) { md = d; m = i; } }); return [m, Math.sqrt(md) * 111.2]; }
  let pDep = "moi", pArr = "";
  function menuPied(arr) {
    if (arr) pArr = arr;
    const opt = (sel, moi) => (moi ? `<option value="moi"${sel === "moi" ? " selected" : ""}>Ma position</option>` : '<option value="">Choisir…</option>') + ["mecque", "medine"].map(v => `<optgroup label="${esc(V[v].nom)}">${L.filter(l => l.ville === v).sort((a, b) => a.nom.localeCompare(b.nom, "fr")).map(l => `<option value="${l.id}"${sel === l.id ? " selected" : ""}>${esc(l.nom)}</option>`).join("")}</optgroup>`).join("");
    ouvrirOutils(`<label class="ch">Départ<select id="p-dep">${opt(pDep, true)}</select></label><label class="ch">Arrivée<select id="p-arr">${opt(pArr.startsWith("@") ? "" : pArr, false)}${pArr.startsWith("@") ? `<option value="${pArr}" selected>Point choisi sur la carte</option>` : ""}</select></label>
      <button class="b rouge" data-a="calc">Calculer le chemin</button><div id="p-res"></div>
      <p class="on">Calcul sur le téléphone à partir des rues et chemins d’OpenStreetMap, à La Mecque (jusqu’à ʿArafa) et à Médine. Les accès changent pendant le Hajj et aux heures de prière : suivez toujours les consignes sur place.</p><button class="b trait" data-a="menu">Retour aux outils</button>`, "Itinéraire à pied");
    $("#p-dep").onchange = e => pDep = e.target.value; $("#p-arr").onchange = e => pArr = e.target.value;
  }
  let cible = null;
  function itineraireVers(x) { if (x.id) { pArr = x.id; cible = null; } else { pArr = "@"; cible = x; } menuPied(); calculerPied(); }
  async function calculerPied() {
    const res = $("#p-res"); if (!res) return;
    res.innerHTML = '<p class="on">Calcul en cours…</p>';
    let A, B;
    try { A = pDep === "moi" ? await position() : [parId[pDep].lat, parId[pDep].lng]; } catch (e) { res.innerHTML = '<p class="on">Position introuvable : choisissez un lieu de départ.</p>'; return; }
    if (pArr === "@" && cible) B = [cible.lat, cible.lng]; else if (parId[pArr]) B = [parId[pArr].lat, parId[pArr].lng]; else { res.innerHTML = '<p class="on">Choisissez une arrivée.</p>'; return; }
    const v = villeDe(A[0], A[1]), v2 = villeDe(B[0], B[1]);
    if (!v || v !== v2) { res.innerHTML = `<p class="on">L’itinéraire à pied fonctionne à l’intérieur de La Mecque ou de Médine. Distance à vol d’oiseau : ${fmtKm(dist(A[0], A[1], B[0], B[1]))}.</p>`; return; }
    let G; try { G = await chargerGraphe(v); } catch (e) { res.innerHTML = '<p class="on">Réseau piéton indisponible.</p>'; return; }
    const [a, da] = plusProche(G, A[0], A[1]), [b, db] = plusProche(G, B[0], B[1]);
    const p = G.chemin.find(a, b);
    if (!p || p.length < 2) { res.innerHTML = '<p class="on">Aucun chemin trouvé entre ces deux points.</p>'; return; }
    p.reverse();
    let m = 0;
    for (let i = 0; i < p.length - 1; i++) { const l = G.g.getLink(p[i].id, p[i + 1].id) || G.g.getLink(p[i + 1].id, p[i].id); m += l.data.w; }
    const ligne = ordonner(p, G, A, B);
    const km = (m + (da + db) * 1000) / 1000;
    effacer(); map.getSource("route").setData({ type: "FeatureCollection", features: [T.lineString(ligne)] }); trace = true;
    const bb = new gl.LngLatBounds(); ligne.forEach(c => bb.extend(c)); map.fitBounds(bb, { padding: 24, maxZoom: 17 });
    res.innerHTML = `<p class="rt"><b>${fmtKm(km)}</b> · environ <b>${Math.max(1, Math.round(km / MARCHE * 60))} min</b> à pied</p>`;
  }
  function ordonner(p, G, A, B) {
    const c = [[A[1], A[0]]];
    for (let i = 0; i < p.length; i++) {
      const n = p[i]; c.push([n.data[1], n.data[0]]);
      if (i === p.length - 1) break;
      const s = p[i + 1], l = G.g.getLink(n.id, s.id) || G.g.getLink(s.id, n.id);
      if (l && l.data.g) (l.fromId === n.id ? l.data.g : l.data.g.slice().reverse()).forEach(q => c.push([q[1], q[0]]));
    }
    c.push([B[1], B[0]]);
    return c;
  }

  /* ---------- routes historiques animées ---------- */
  function menuHist() {
    const R = window.ROUTES_HIST || [];
    ouvrirOutils(`<div class="og">${R.map(r => bt("h-" + r.id, r.titre, r.date)).join("")}</div><p class="on">Tracés approximatifs d’après les étapes citées par les livres de sîra : ils donnent une idée du trajet, pas le chemin exact.</p><button class="b trait" data-a="menu">Retour aux outils</button>`, "Routes historiques");
  }
  let anim, etapesM = [];
  function animerRoute(id) {
    const r = (window.ROUTES_HIST || []).find(x => x.id === id); if (!r) return;
    effacer(); trace = true;
    const pts = r.etapes.map(e => [e[2], e[1]]), ligne = T.lineString(pts), tot = T.length(ligne, { units: "kilometers" });
    const bb = new gl.LngLatBounds(); pts.forEach(p => bb.extend(p));
    if (troisD) { troisD = false; appliquer3D(); }
    ouvrirOutils(`<p class="on">${esc(r.intro)}</p><ol class="et">${r.etapes.map((e, k) => `<li data-k="${k}"><b>${esc(e[0])}</b>${e[3] ? `<small>${esc(e[3])}</small>` : ""}${e[4] ? ` <a href="#lieu-${e[4]}">Voir la fiche</a>` : ""}</li>`).join("")}</ol><p class="on">${Math.round(tot)} km environ · tracé approximatif.</p><button class="b trait" data-a="hist">Autres routes</button>`, r.titre);
    map.fitBounds(bb, { padding: 24, duration: 800 });
    const t0 = performance.now(), D = 7000;
    const coupes = r.etapes.map((e, k) => k === 0 ? 0 : T.length(T.lineString(pts.slice(0, k + 1)), { units: "kilometers" }));
    const pas = now => {
      const f = Math.min(1, (now - t0 - 600) / D); if (f < 0) { anim = requestAnimationFrame(pas); return; }
      const k = f * tot, c = [];
      let acc = 0;
      for (let i = 0; i < pts.length - 1; i++) {
        const s = T.distance(pts[i], pts[i + 1], { units: "kilometers" });
        c.push(pts[i]);
        if (acc + s >= k) { const t = (k - acc) / s; c.push([pts[i][0] + (pts[i + 1][0] - pts[i][0]) * t, pts[i][1] + (pts[i + 1][1] - pts[i][1]) * t]); break; }
        acc += s; if (i === pts.length - 2) c.push(pts[i + 1]);
      }
      if (c.length > 1) map.getSource("hist").setData({ type: "FeatureCollection", features: [T.lineString(c)] });
      r.etapes.forEach((e, i) => { if (!etapesM[i] && coupes[i] <= k + 0.01) { const d = document.createElement("div"); d.className = "et-m"; d.textContent = i + 1; d.title = e[0]; etapesM[i] = new gl.Marker({ element: d }).setLngLat([e[2], e[1]]).addTo(map); const li = document.querySelector(`#outils .et li[data-k="${i}"]`); if (li) li.classList.add("on"); } });
      if (f < 1) anim = requestAnimationFrame(pas);
    };
    anim = requestAnimationFrame(pas);
  }

  /* ---------- dessiner une zone (Terra Draw) ---------- */
  let td;
  function menuZone() {
    ouvrirOutils(`<div class="og">${bt("dz-circle", "Cercle", "Touchez le centre, puis écartez")}${bt("dz-freehand", "À main levée", "Entourez la zone du doigt")}${bt("dz-polygon", "Polygone", "Touchez les coins, puis le premier point")}</div><div id="z-res"></div><button class="b trait" data-a="menu">Retour aux outils</button>`, "Dessiner une zone");
  }
  function dessiner(mode) {
    arreterDessin();
    if (troisD) { troisD = false; appliquer3D(); }
    const modes = [new O.TerraDrawCircleMode(), new O.TerraDrawFreehandMode(), new O.TerraDrawPolygonMode()];
    td = new O.TerraDraw({ adapter: new O.TerraDrawMapLibreGLAdapter({ map, lib: gl }), modes });
    td.start(); td.setMode(mode);
    $("#z-res").innerHTML = '<p class="on">Dessinez sur la carte…</p>';
    td.on("finish", id => {
      const f = td.getSnapshot().find(x => x.id === id); if (!f) return;
      effacer(); map.getSource("zone").setData({ type: "FeatureCollection", features: [{ type: "Feature", properties: {}, geometry: f.geometry }] }); trace = true;
      td.clear(); arreterDessin(true);
      const dans = x => T.booleanPointInPolygon(T.point([x.lng, x.lat]), f.geometry);
      const lx = L.filter(dans), rx = RESTOS().filter(dans), px = POI().filter(dans);
      const gp = {}; px.forEach(x => gp[x.g] = (gp[x.g] || 0) + 1);
      $("#z-res").innerHTML = `<p class="on"><b>${lx.length}</b> lieu${lx.length > 1 ? "x" : ""} du guide, <b>${rx.length}</b> restaurant${rx.length > 1 ? "s" : ""}${Object.keys(gp).map(g => `, <b>${gp[g]}</b> ${esc(GROUPES[g].pl)}`).join("")}.</p>
        <ol class="ol">${lx.slice(0, 30).map(l => `<li><button data-a="go-${l.id}"><span>${esc(l.nom)}</span><small>${esc(COURT[l.cat])}</small></button></li>`).join("")}</ol>
        <div class="og">${bt("dz-" + mode, "Dessiner une autre zone", "La zone actuelle sera remplacée")}</div>`;
    });
  }
  function arreterDessin(garder) { if (td) { try { td.stop(); } catch (e) {} td = null; } if (!garder && map && map.getSource("zone")) map.getSource("zone").setData({ type: "FeatureCollection", features: [] }); }

  /* ---------- petites cartes (fiche, parcours, liste des lieux) : même plan hors connexion ---------- */
  function mini(el, o) {
    const m = new gl.Map({ container: el, style: style(), center: o.centre ? [o.centre[1], o.centre[0]] : [39.8262, 21.4225], zoom: o.zoom || 14, attributionControl: { compact: true }, cooperativeGestures: !!o.cooperatif, interactive: o.interactif !== false, dragRotate: false, pitchWithRotate: false, locale: LOC, canvasContextAttributes: { preserveDrawingBuffer: /[?&]test\b/.test(location.search) } });
    if (o.boutons) m.addControl(new gl.NavigationControl({ showCompass: false }), "top-left");
    const mk = {};
    m.on("load", () => {
      if (o.ligne && o.points.length > 1) {
        m.addSource("l", { type: "geojson", data: T.lineString(o.points.map(p => [p.lng, p.lat])) });
        m.addLayer({ id: "l0", type: "line", source: "l", layout: { "line-cap": "round" }, paint: { "line-color": "#fff", "line-width": 7 } });
        m.addLayer({ id: "l", type: "line", source: "l", layout: { "line-cap": "round" }, paint: { "line-color": o.couleur || "#b8442c", "line-width": 4, "line-dasharray": [1.5, 1.6] } });
      }
    });
    const poser = (pts, cadrer, anim) => {
      Object.keys(mk).forEach(k => { mk[k].remove(); delete mk[k]; });
      pts.forEach((p, k) => {
        const d = document.createElement("div"); d.className = "mk"; d.innerHTML = p.html;
        if (p.clic) d.addEventListener("click", ev => { ev.stopPropagation(); p.clic(p, k); });
        if (p.survol) { d.addEventListener("mouseenter", () => p.survol(p, true)); d.addEventListener("mouseleave", () => p.survol(p, false)); }
        mk[p.id || k] = new gl.Marker({ element: d, anchor: p.ancre || "bottom" }).setLngLat([p.lng, p.lat]).addTo(m);
      });
      if (pts.length > 1 && cadrer !== false) { const b = new gl.LngLatBounds(); pts.forEach(p => b.extend([p.lng, p.lat])); m.fitBounds(b, { padding: o.marge || 40, maxZoom: o.zoomMax || 15, duration: anim ? 600 : 0 }); }
      else if (pts.length === 1 && cadrer !== false && anim) m.easeTo({ center: [pts[0].lng, pts[0].lat], zoom: 15 });
    };
    poser(o.points, o.cadrer);
    return { carte: m, marqueurs: mk, poser, remove: () => m.remove() };
  }

  /* ---------- interface publique ---------- */
  return {
    mini,
    vue() { init(); setTimeout(() => map.resize(), 60); },
    voirLieu(l) { init(); quand(() => { mVille = l.ville; mCat = ""; majCommandes(false); map.jumpTo({ center: [l.lng, l.lat], zoom: l.ville === "excursion" ? 12 : 17 }); choisir(l.id); }); },
    voirResto(r) { init(); quand(() => { if (!restoOn) { restoOn = true; index("restos", RESTOS().map((x, i) => ({ type: "Feature", properties: { i }, geometry: { type: "Point", coordinates: [x.lng, x.lat] } }))); majCommandes(false); } choisir(null); map.jumpTo({ center: [r.lng, r.lat], zoom: 18 }); bulle([r.lng, r.lat], htmlResto(r)); }); }
  };
};

/* WebGL disponible ? (sinon app.js garde la carte Leaflet) */
window.carteGLPossible = function () {
  try {
    if (!window.maplibregl || !window.CarteOutils) return false;
    const c = document.createElement("canvas");
    return !!(c.getContext("webgl2") || c.getContext("webgl"));
  } catch (e) { return false; }
};
