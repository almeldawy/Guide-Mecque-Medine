{
const L = window.LIEUX, C = window.CATS, V = window.VILLES;
const parId = Object.fromEntries(L.map(l => [l.id, l]));
const $ = s => document.querySelector(s);
const esc = s => String(s ?? "").replace(/[&<>"']/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c])).replace(/ﷺ/g, '<span class="saw">ﷺ</span>');
const sans = s => String(s).normalize("NFD").replace(/[̀-ͯʿʾ’'ʿ]/g, "").toLowerCase();
const HARAM = { mecque: [21.42251, 39.82616, "de la Kaaba"], medine: [24.46723, 39.61112, "de la Mosquée du Prophète"] };

/* ---------- stockage local (favoris, visités) ---------- */
const lire = (k, d) => { try { return JSON.parse(localStorage.getItem(k)) ?? d; } catch (e) { return d; } };
const ecrire = (k, v) => { try { localStorage.setItem(k, JSON.stringify(v)); } catch (e) {} };
let favs = new Set(lire("mm-favs", [])), vus = new Set(lire("mm-vus", []));
const toast = t => { const e = $("#toast"); e.textContent = t; e.classList.add("on"); clearTimeout(toast.t); toast.t = setTimeout(() => e.classList.remove("on"), 1800); };

/* ---------- photos (Wikimedia Commons, gardées hors connexion) ---------- */
const PH = window.PHOTOS || {};
function credit(p) {
  const aut = esc(p.auteur || "Auteur inconnu");
  const lic = p.licence_url ? `<a href="${esc(p.licence_url)}" target="_blank" rel="noopener">${esc(p.licence)}</a>` : esc(p.licence);
  return `Photo : ${aut} — ${lic} — <a href="${esc(p.page)}" target="_blank" rel="noopener">Wikimedia Commons</a>`;
}
function figurePhoto(l) {
  const p = PH[l.id]; if (!p) return "";
  return `<figure class="photo"><img src="photos/${l.id}.webp" alt="${esc(p.legende || l.nom)}" loading="lazy" decoding="async" width="${p.w || 900}" height="${p.h || 600}">
    <figcaption>${p.legende ? esc(p.legende) + " · " : ""}${credit(p)}</figcaption></figure>`;
}

/* ---------- outils ---------- */
function dist(a, b, c, d) {
  const R = 6371, r = x => x * Math.PI / 180, dl = r(c - a), dg = r(d - b);
  const h = Math.sin(dl / 2) ** 2 + Math.cos(r(a)) * Math.cos(r(c)) * Math.sin(dg / 2) ** 2;
  return 2 * R * Math.asin(Math.sqrt(h));
}
const fmtKm = k => k < 1 ? Math.round(k * 1000 / 10) * 10 + " m" : (k < 10 ? k.toFixed(1).replace(".", ",") : Math.round(k)) + " km";
function distHaram(l) {
  const h = HARAM[l.ville]; if (!h) return "";
  const k = dist(l.lat, l.lng, h[0], h[1]);
  return k < 0.15 ? "Dans la mosquée" : fmtKm(k) + " " + h[2];
}
const sombre = h => "#" + [1, 3, 5].map(i => Math.round(parseInt(h.slice(i, i + 2), 16) * .55).toString(16).padStart(2, "0")).join("");
const grad = cat => { const c = C[cat].coul; return `linear-gradient(135deg,${c},${sombre(c)})`; };
const initiale = cat => ({ sacre: "★", mosquee: "M", hajj: "H", montagne: "▲", histoire: "i", bataille: "⚔", cimetiere: "†", musee: "◆", moderne: "▣" })[cat] || "•";
const ic = {
  carte: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M9 4 3 6v14l6-2 6 2 6-2V4l-6 2z"/></svg>',
  route: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M12 21s-7-6.5-7-12a7 7 0 0 1 14 0c0 5.5-7 12-7 12z"/><circle cx="12" cy="9" r="2.5"/></svg>',
  coeur: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M12 20s-7-4.5-9-9a5 5 0 0 1 9-3 5 5 0 0 1 9 3c-2 4.5-9 9-9 9z"/></svg>',
  ok: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4"><path d="m5 12 5 5 9-10"/></svg>',
  part: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><circle cx="18" cy="5" r="2.5"/><circle cx="6" cy="12" r="2.5"/><circle cx="18" cy="19" r="2.5"/><path d="m8.2 10.8 7.6-4.4M8.2 13.2l7.6 4.4"/></svg>'
};

/* ---------- cartes de lieux ---------- */
function carteLieu(l) {
  return `<a class="carte-l" href="#lieu-${l.id}">
    <div class="bandeau${PH[l.id] ? " a-photo" : ""}" style="background:${grad(l.cat)}">${PH[l.id] ? `<img src="photos/p/${l.id}.webp" alt="" loading="lazy" decoding="async">` : ""}<small>${esc(C[l.cat].nom)}</small><span dir="rtl" class="ar">${esc(l.ar)}</span></div>
    <div class="corps"><h3>${esc(l.nom)}</h3><p>${esc(l.resume)}</p>
    <div class="meta"><span>${esc(V[l.ville].nom)}</span>${distHaram(l) ? `<span><b>${esc(distHaram(l))}</b></span>` : ""}${favs.has(l.id) ? '<span class="fav-on">♥ Enregistré</span>' : ""}${vus.has(l.id) ? "<span>✓ Visité</span>" : ""}</div></div></a>`;
}

/* ---------- accueil ---------- */
function accueil() {
  const nb = v => L.filter(l => l.ville === v).length;
  const nTextes = L.reduce((s, l) => s + (l.textes || []).length, 0);
  const nAnec = L.reduce((s, l) => s + (l.anecdotes || []).length, 0);
  $("#stats").innerHTML = [[L.length, "lieux documentés"], [nTextes, "versets et hadiths"], [nAnec, "anecdotes"], [window.PARCOURS.length, "parcours"]]
    .map(([n, t]) => `<div><b>${n}</b><span>${t}</span></div>`).join("");
  $("#n-mecque").textContent = nb("mecque") + " lieux";
  $("#n-medine").textContent = nb("medine") + " lieux";
  $("#incontournables").innerHTML = ["kaaba", "zamzam", "jabal-nour-hira", "arafat", "masjid-nabawi", "quba", "uhud", "khandaq-fath"].map(i => carteLieu(parId[i])).join("");
  const tout = L.flatMap(l => (l.anecdotes || []).map(a => [l, a]));
  const [l, a] = tout[Math.floor(Math.random() * tout.length)];
  $("#savez").innerHTML = `<p style="margin:0 0 10px;font-size:18px">${esc(a)}</p><a href="#lieu-${l.id}">${esc(l.nom)} →</a>`;
}

/* ---------- liste ---------- */
let fVille = "", fCat = "";
function chipsCats(el, actif, on) {
  el.innerHTML = `<button class="chip" data-c="" aria-pressed="${!actif}">Tout</button>` +
    Object.entries(C).map(([k, c]) => `<button class="chip" data-c="${k}" aria-pressed="${actif === k}"><i style="background:${c.coul}"></i>${esc(c.nom)}</button>`).join("");
  el.onclick = e => { const b = e.target.closest("button"); if (b) on(b.dataset.c); };
}
function correspond(l, q) {
  if (!q) return true;
  const t = sans([l.nom, l.translit, l.resume, ...(l.histoire || []), ...(l.anecdotes || []), C[l.cat].nom, V[l.ville].nom].join(" "));
  return sans(q).split(/\s+/).every(m => t.includes(m)) || l.ar.includes(q);
}
function liste() {
  const q = $("#q-lieux").value.trim();
  const r = L.filter(l => (!fVille || l.ville === fVille) && (!fCat || l.cat === fCat) && correspond(l, q));
  $("#liste").innerHTML = r.length ? r.map(carteLieu).join("") : `<div class="vide">Aucun lieu ne correspond à cette recherche.</div>`;
  chipsCats($("#f-cats"), fCat, c => { fCat = c; liste(); });
  document.querySelectorAll("#f-ville button").forEach(b => b.setAttribute("aria-pressed", b.dataset.v === fVille));
}
$("#f-ville").onclick = e => { const b = e.target.closest("button"); if (b) { fVille = b.dataset.v; liste(); } };
$("#q-lieux").oninput = liste;

/* ---------- carte ---------- */
let map, couches = {}, marqueurs = {}, mVille = "mecque", mCat = "", posMarq, fondOk = false;
function fonds() {
  const plan = L_.tileLayer("https://server.arcgisonline.com/ArcGIS/rest/services/World_Street_Map/MapServer/tile/{z}/{y}/{x}", { maxZoom: 19, attribution: "Tuiles © Esri — sources : Esri, HERE, Garmin, OpenStreetMap" });
  const sat = L_.tileLayer("https://server.arcgisonline.com/ArcGIS/rest/services/World_Imagery/MapServer/tile/{z}/{y}/{x}", { maxZoom: 19, attribution: "Imagerie © Esri, Maxar, Earthstar Geographics" });
  plan.on("tileload", () => { fondOk = true; $("#map-note").style.display = "none"; });
  sat.on("tileload", () => { fondOk = true; $("#map-note").style.display = "none"; });
  return { "Plan": plan, "Satellite": sat };
}
const L_ = window.L;
function icone(l, sel) {
  return L_.divIcon({ className: "", iconSize: [30, 30], iconAnchor: [15, 30], popupAnchor: [0, -28],
    html: `<div class="pin${sel ? " sel" : ""}" style="background:${C[l.cat].coul}"><b>${initiale(l.cat)}</b></div>` });
}
function popup(l) {
  return `<h4>${esc(l.nom)}</h4><div dir="rtl" class="ar">${esc(l.ar)}</div><p>${esc(l.resume.length > 150 ? l.resume.slice(0, 147) + "…" : l.resume)}</p><a class="btn" href="#lieu-${l.id}">Lire la fiche</a>`;
}
/* fond de carte vectoriel embarqué (OpenStreetMap), utilisable sans connexion */
const STYLE_HL = { r1: [5.5, "#e9a53f"], r2: [4.5, "#f3c66a"], r3: [3.6, "#ffffff"], r4: [3, "#ffffff"], r5: [2.2, "#ffffff"], r6: [1.2, "#fbfaf6"], fer: [2, "#8b8b8b"], eau: [2, "#9ccbe8"] };
const REMP_HL = { bat: ["#dcd6ca", "#cfc8ba"], mosquee: ["#e7d29a", "#c9a14a"], vert: ["#cfe5c3", "#b5d3a5"], cim: ["#dfe0d4", "#c9cab9"], eau: ["#a9d3ee", "#8fc2e3"] };
function coucheHorsLigne() {
  const grp = L_.layerGroup(), rendu = L_.canvas({ padding: 0.3 });
  grp.charger = () => {
    if (grp.ok) return; grp.ok = true;
    ["mecque", "medine"].forEach(v => fetch("fonds/fond-" + v + ".json").then(r => r.json()).then(F => {
      const ordre = ["vert", "cim", "eau", "bat", "mosquee", "r6", "r5", "fer", "r4", "r3", "r2", "r1"];
      F.sort((a, b) => ordre.indexOf(a.c) - ordre.indexOf(b.c));
      F.forEach(f => {
        const ll = f.g.map(p => [p[1], p[0]]);
        if (f.p && REMP_HL[f.c]) L_.polygon(ll, { renderer: rendu, stroke: true, weight: 0.6, color: REMP_HL[f.c][1], fillColor: REMP_HL[f.c][0], fillOpacity: 1, interactive: false }).addTo(grp);
        else if (STYLE_HL[f.c] || f.c === "eau") { const s = STYLE_HL[f.c] || STYLE_HL.eau; L_.polyline(ll, { renderer: rendu, weight: s[0], color: s[1], opacity: 1, interactive: false, dashArray: f.c === "fer" ? "6 4" : null }).addTo(grp); }
      });
    }).catch(() => {}));
  };
  grp.on("add", () => { grp.charger(); $("#map").classList.add("hl"); $("#map-note").style.display = "none"; });
  grp.on("remove", () => $("#map").classList.remove("hl"));
  return grp;
}
let restoCouche, restoOn = false;
const iconeResto = sel => L_.divIcon({ className: "", iconSize: [24, 24], iconAnchor: [12, 12], popupAnchor: [0, -10],
  html: `<div class="pin-r${sel ? " sel" : ""}"><svg viewBox="0 0 24 24" fill="none" stroke="#fff" stroke-width="2.2" stroke-linecap="round"><path d="M7 3v8M5 3v5a2 2 0 0 0 4 0V3M7 11v10M16 3c-1.5 1-2.5 3-2.5 6s1 4 2.5 4v8"/></svg></div>` });
function initRestos() {
  if (restoCouche) return;
  restoCouche = L_.layerGroup();
  (window.RESTOS || []).forEach(r => { r.m = L_.marker([r.lat, r.lng], { icon: iconeResto(), title: r.nom }).bindPopup(`<h4>${esc(r.nom)}</h4>${r.ar && r.ar !== r.nom ? `<div dir="rtl" class="ar">${esc(r.ar)}</div>` : ""}<p>${esc({ restaurant: "Restaurant", fast_food: "Restauration rapide", cafe: "Café" }[r.type] || "")}${r.cuisine ? " · " + esc(r.cuisine) : ""}${r.horaires ? "<br>" + esc(r.horaires) : ""}</p><a class="btn" href="https://www.google.com/maps/dir/?api=1&destination=${r.lat},${r.lng}" target="_blank" rel="noopener">Itinéraire</a>`, { maxWidth: 240 }).addTo(restoCouche); });
}
function voirResto(id) {
  const r = (window.RESTOS || []).find(x => x.id === id); if (!r) return;
  location.hash = "#carte";
  setTimeout(() => { initRestos(); restoOn = true; restoCouche.addTo(map); majCarte(); map.setView([r.lat, r.lng], 18, { animate: false }); r.m.openPopup(); }, 400);
}
function initCarte() {
  if (map) return;
  map = L_.map("map", { zoomControl: false, maxZoom: 19 }).setView(V.mecque.centre, V.mecque.zoom);
  L_.control.zoom({ position: "bottomleft" }).addTo(map);
  const f = fonds(); f["Plan hors connexion"] = coucheHorsLigne();
  (navigator.onLine === false ? f["Plan hors connexion"] : f.Plan).addTo(map);
  L_.control.layers(f, null, { position: "topright" }).addTo(map);
  map.attributionControl.addAttribution("Hors ligne © OpenStreetMap");
  setTimeout(() => { if (!fondOk && map.hasLayer(f.Plan)) { map.removeLayer(f.Plan); f["Plan hors connexion"].addTo(map); toast("Pas de connexion : plan hors connexion affiché"); } }, 6000);
  L.forEach(l => { marqueurs[l.id] = L_.marker([l.lat, l.lng], { icon: icone(l), title: l.nom }).bindPopup(popup(l), { maxWidth: 260 }); });
  majCarte(true);
  $("#map-ville").onclick = e => { const b = e.target.closest("button"); if (!b) return; mVille = b.dataset.v; majCarte(true); };
  $("#btn-centre").onclick = () => majCarte(true);
  $("#btn-pos").onclick = localiser;
}
function majCarte(recentrer) {
  document.querySelectorAll("#map-ville button").forEach(b => b.setAttribute("aria-pressed", b.dataset.v === mVille));
  chipsCats($("#map-cats"), mCat, c => { mCat = c; majCarte(); });
  $("#map-cats").insertAdjacentHTML("beforeend", `<button class="chip" data-r="1" aria-pressed="${restoOn}"><i style="background:#c0392b"></i>Restaurants</button>`);
  const oc = $("#map-cats").onclick;
  $("#map-cats").onclick = e => { const b = e.target.closest("button"); if (b && b.dataset.r) { initRestos(); restoOn = !restoOn; restoOn ? restoCouche.addTo(map) : restoCouche.remove(); majCarte(); return; } oc(e); };
  const vis = [];
  L.forEach(l => { const m = marqueurs[l.id], ok = (!mCat || l.cat === mCat); if (ok) { m.addTo(map); if (l.ville === mVille) vis.push([l.lat, l.lng]); } else m.remove(); });
  if (recentrer) {
    if (vis.length > 1) map.fitBounds(vis, { padding: [60, 60], maxZoom: 15 });
    else map.setView(V[mVille].centre, V[mVille].zoom);
  }
}
function localiser() {
  if (!navigator.geolocation) return toast("Localisation indisponible");
  toast("Recherche de votre position…");
  navigator.geolocation.getCurrentPosition(p => {
    const ll = [p.coords.latitude, p.coords.longitude];
    if (posMarq) posMarq.remove();
    posMarq = L_.circleMarker(ll, { radius: 9, color: "#fff", weight: 3, fillColor: "#2b7de9", fillOpacity: 1 }).addTo(map).bindPopup("Vous êtes ici");
    map.setView(ll, 15);
    const p2 = L.map(l => [l, dist(ll[0], ll[1], l.lat, l.lng)]).sort((a, b) => a[1] - b[1])[0];
    toast("Lieu le plus proche : " + p2[0].nom + " (" + fmtKm(p2[1]) + ")");
  }, () => toast("Position refusée ou introuvable"), { enableHighAccuracy: true, timeout: 12000 });
}
function voirSurCarte(id) {
  const l = parId[id]; mVille = l.ville; mCat = "";
  location.hash = "#carte";
  setTimeout(() => { majCarte(); map.setView([l.lat, l.lng], l.ville === "excursion" ? 13 : 17, { animate: false }); marqueurs[id].openPopup(); }, 400);
}

/* ---------- fiche ---------- */
let miniMap;
function fiche(id) {
  const l = parId[id]; if (!l) { location.hash = "#lieux"; return; }
  const meme = L.filter(x => x.ville === l.ville), i = meme.indexOf(l);
  const prec = meme[(i - 1 + meme.length) % meme.length], suiv = meme[(i + 1) % meme.length];
  const proches = L.filter(x => x.id !== l.id).map(x => [x, dist(l.lat, l.lng, x.lat, x.lng)]).sort((a, b) => a[1] - b[1]).slice(0, 5);
  const gmaps = `https://www.google.com/maps/dir/?api=1&destination=${l.lat},${l.lng}`;
  $("#v-fiche").innerHTML = `
  <div class="fiche-tete" style="background:${grad(l.cat)}"><div class="wrap">
    <a class="ret" href="#lieux-${l.ville}">← ${esc(V[l.ville].nom)}</a>
    <h1>${esc(l.nom)}</h1><div dir="rtl" class="ar">${esc(l.ar)}</div>${l.translit && sans(l.translit) !== sans(l.nom) ? `<div class="tl">${esc(l.translit)}</div>` : ""}
    <div class="tags"><span>${esc(C[l.cat].nom)}</span>${distHaram(l) ? `<span>${esc(distHaram(l))}</span>` : ""}${l.epoque && l.epoque !== "—" ? `<span>${esc(l.epoque)}</span>` : ""}</div>
  </div></div>
  <div class="wrap">
    <div class="actions" style="margin-top:14px">
      <button class="btn vert" id="a-carte">${ic.carte}Voir sur la carte</button>
      <a class="btn" href="${gmaps}" target="_blank" rel="noopener">${ic.route}Itinéraire</a>
      <button class="btn${favs.has(l.id) ? " or" : ""}" id="a-fav" aria-pressed="${favs.has(l.id)}">${ic.coeur}${favs.has(l.id) ? "Enregistré" : "Enregistrer"}</button>
      <button class="btn${vus.has(l.id) ? " or" : ""}" id="a-vu" aria-pressed="${vus.has(l.id)}">${ic.ok}${vus.has(l.id) ? "Visité" : "Marquer visité"}</button>
      <button class="btn" id="a-part">${ic.part}Copier</button>
    </div>
    <div class="fiche">
      <article>
        ${figurePhoto(l)}
        <p class="resume">${esc(l.resume)}</p>
        <section class="histoire"><h3>Histoire</h3>${l.histoire.map(p => `<p>${esc(p)}</p>`).join("")}</section>
        ${(l.textes || []).length ? `<section><h3>Dans les textes</h3>${l.textes.map(t => `<div class="texte">
          <p class="intro">${esc(t.intro)}</p>
          <div class="bloc-ar" lang="ar">${esc(t.ar)}</div>
          <p class="bloc-fr">${esc(t.fr)}</p>
          <p class="ref">${esc(t.ref)}</p></div>`).join("")}</section>` : ""}
        ${(l.anecdotes || []).length ? `<section><h3>Anecdotes et curiosités</h3><ul class="anec">${l.anecdotes.map(a => `<li>${esc(a)}</li>`).join("")}</ul></section>` : ""}
        <section><h3>Ce qu’en disent les savants</h3><div class="statut">${esc(l.statut)}</div></section>
        <section><h3>Conseils de visite</h3><p style="margin:0;max-width:70ch">${esc(l.pratique)}</p></section>
        <section><h3>Sources</h3><ul class="sources">${(l.sources || []).map(s => `<li>${esc(s)}</li>`).join("")}</ul></section>
        <div class="nav-fiche"><a class="btn" href="#lieu-${prec.id}">← ${esc(prec.nom)}</a><a class="btn" href="#lieu-${suiv.id}">${esc(suiv.nom)} →</a></div>
      </article>
      <aside class="aside">
        <div class="bloc"><h4>En bref</h4><dl class="faits">
          <div><dt>Ville</dt><dd>${esc(V[l.ville].nom)}</dd></div>
          ${l.epoque && l.epoque !== "—" ? `<div><dt>Époque</dt><dd>${esc(l.epoque)}</dd></div>` : ""}
          ${l.duree && l.duree !== "—" ? `<div><dt>Durée</dt><dd>${esc(l.duree)}</dd></div>` : ""}
          ${l.acces ? `<div><dt>Accès</dt><dd>${esc(l.acces)}</dd></div>` : ""}
        </dl></div>
        ${(l.chiffres || []).length ? `<div class="bloc"><h4>Chiffres clés</h4><div class="chiffres">${l.chiffres.map(([k, v]) => `<div><b>${esc(v)}</b><span>${esc(k)}</span></div>`).join("")}</div></div>` : ""}
        <div class="bloc"><h4>Situation</h4><div class="mini-map" id="mini"></div>${l.approx ? `<p class="approx">Position indicative : l’emplacement exact peut différer de quelques centaines de mètres.</p>` : ""}</div>
        <div class="bloc proches"><h4>À proximité</h4>${proches.map(([x, d]) => `<a href="#lieu-${x.id}"><span>${esc(x.nom)}</span><small>${fmtKm(d)}</small></a>`).join("")}</div>
      </aside>
    </div>
  </div>`;
  $("#a-carte").onclick = () => voirSurCarte(l.id);
  $("#a-fav").onclick = () => { favs.has(l.id) ? favs.delete(l.id) : favs.add(l.id); ecrire("mm-favs", [...favs]); toast(favs.has(l.id) ? "Ajouté à vos lieux" : "Retiré de vos lieux"); fiche(id); };
  $("#a-vu").onclick = () => { vus.has(l.id) ? vus.delete(l.id) : vus.add(l.id); ecrire("mm-vus", [...vus]); fiche(id); };
  $("#a-part").onclick = async () => {
    const t = `${l.nom} (${l.ar})\n${l.resume}\nhttps://www.google.com/maps?q=${l.lat},${l.lng}`;
    try { await navigator.clipboard.writeText(t); toast("Fiche copiée"); } catch (e) { toast("Copie impossible"); }
  };
  if (miniMap) { miniMap.remove(); miniMap = null; }
  setTimeout(() => {
    miniMap = L_.map("mini", { zoomControl: false, attributionControl: false, dragging: !L_.Browser.mobile, scrollWheelZoom: false }).setView([l.lat, l.lng], l.ville === "excursion" ? 12 : 16);
    L_.tileLayer("https://server.arcgisonline.com/ArcGIS/rest/services/World_Street_Map/MapServer/tile/{z}/{y}/{x}", { maxZoom: 19 }).addTo(miniMap);
    L_.marker([l.lat, l.lng], { icon: icone(l, true) }).addTo(miniMap);
  }, 30);
}

/* ---------- parcours ---------- */
let pMap;
function parcours(id) {
  const P = window.PARCOURS, c = $("#parcours-c");
  if (pMap) { pMap.remove(); pMap = null; }
  if (!id) {
    c.innerHTML = `<h2>Parcours</h2><p class="sous" style="color:var(--mut)">Des itinéraires prêts à suivre, avec l’ordre des étapes et la carte.</p>
    ${["mecque", "medine", "excursion"].map(v => `<h3 style="margin:22px 0 12px">${V[v].nom}</h3><div class="parc-liste">${P.filter(p => p.ville === v).map(p => `
      <a class="parc" href="#parcours-${p.id}"><span class="lbl">${esc(p.duree)} · ${esc(p.mode)}</span><h3>${esc(p.titre)}</h3><p>${esc(p.intro)}</p><div class="pts">${p.etapes.map(() => "<i></i>").join("")}</div><small style="color:var(--mut)">${p.etapes.length} étapes</small></a>`).join("")}</div>`).join("")}`;
    return;
  }
  const p = P.find(x => x.id === id); if (!p) { location.hash = "#parcours"; return; }
  const et = p.etapes.map(i => parId[i]);
  let total = 0; for (let k = 1; k < et.length; k++) total += dist(et[k - 1].lat, et[k - 1].lng, et[k].lat, et[k].lng);
  c.innerHTML = `<a class="ret" href="#parcours" style="display:inline-flex;min-height:44px;align-items:center;text-decoration:none;font-weight:600">← Tous les parcours</a>
    <h2>${esc(p.titre)}</h2><p class="sous" style="color:var(--mut);margin-top:8px">${esc(p.intro)}</p>
    <div class="chips"><span class="chip">${esc(p.duree)}</span><span class="chip">${esc(p.mode)}</span><span class="chip">${et.length} étapes</span><span class="chip">≈ ${fmtKm(total)} à vol d’oiseau</span></div>
    <div class="parc-map" id="pmap"></div>
    <ol class="etapes">${et.map((l, k) => `<li><a href="#lieu-${l.id}"><h4>${esc(l.nom)}</h4><p>${esc(l.resume)}</p>${k ? `<p style="color:var(--vert);font-weight:600;margin-top:4px">${fmtKm(dist(et[k - 1].lat, et[k - 1].lng, l.lat, l.lng))} depuis l’étape précédente</p>` : ""}</a></li>`).join("")}</ol>`;
  setTimeout(() => {
    pMap = L_.map("pmap", { scrollWheelZoom: false });
    L_.tileLayer("https://server.arcgisonline.com/ArcGIS/rest/services/World_Street_Map/MapServer/tile/{z}/{y}/{x}", { maxZoom: 19, attribution: "Tuiles © Esri — sources : Esri, HERE, Garmin, OpenStreetMap" }).addTo(pMap);
    const pts = et.map(l => [l.lat, l.lng]);
    L_.polyline(pts, { color: "#c9a14a", weight: 4, dashArray: "6 8" }).addTo(pMap);
    et.forEach((l, k) => L_.marker([l.lat, l.lng], { icon: L_.divIcon({ className: "", iconSize: [28, 28], iconAnchor: [14, 14], html: `<div style="width:28px;height:28px;border-radius:50%;background:#1d6b50;color:#fff;display:grid;place-items:center;font:700 13px Figtree,sans-serif;border:2px solid #fff;box-shadow:0 1px 4px rgba(0,0,0,.4)">${k + 1}</div>` }) }).addTo(pMap).bindPopup(`<b>${k + 1}. ${esc(l.nom)}</b><br><a href="#lieu-${l.id}">Lire la fiche</a>`));
    pMap.fitBounds(pts, { padding: [30, 30], maxZoom: 15 });
  }, 30);
}

/* ---------- guide ---------- */
function texteHTML(t) {
  return `<div class="texte"><p class="intro">${esc(t.intro)}</p><div class="bloc-ar" lang="ar">${esc(t.ar)}</div><p class="bloc-fr">${esc(t.fr)}</p><p class="ref">${esc(t.ref)}</p></div>`;
}
function bloc(b) {
  if (b.t === "p") return `<p>${esc(b.x)}</p>`;
  if (b.t === "h") return `<h4 class="r-h">${esc(b.x)}</h4>`;
  if (b.t === "note") return `<div class="r-note">${esc(b.x)}</div>`;
  if (b.t === "texte") return texteHTML(b);
  if (b.t === "liste") return `<ul class="r-liste">${b.items.map(x => `<li>${esc(x)}</li>`).join("")}</ul>`;
  if (b.t === "cartes") return `<div class="r-cartes">${b.items.map(([k, v]) => `<div><b>${esc(k)}</b><p>${esc(v)}</p></div>`).join("")}</div>`;
  if (b.t === "etapes") return `<ol class="etapes">${b.items.map(([k, v]) => `<li><h4>${esc(k)}</h4><p>${esc(v)}</p></li>`).join("")}</ol>`;
  if (b.t === "jour") return `<div class="r-jour"><header><b>${esc(b.j)}</b><span>${esc(b.n)}</span>${b.lieu && parId[b.lieu] ? `<a href="#lieu-${b.lieu}">${esc(parId[b.lieu].nom)} →</a>` : ""}</header><ul>${b.items.map(x => `<li>${esc(x)}</li>`).join("")}</ul></div>`;
  if (b.t === "tableau") return `<div class="scroll"><table class="r-tab"><thead><tr>${b.entetes.map(x => `<th>${esc(x)}</th>`).join("")}</tr></thead><tbody>${b.lignes.map(l => `<tr>${l.map((x, k) => `<td data-l="${esc(b.entetes[k])}">${esc(x)}</td>`).join("")}</tr>`).join("")}</tbody></table></div>`;
  return "";
}
function rites(sid) {
  const R = window.RITES, s = R.find(x => x.id === sid) || R[0], i = R.indexOf(s);
  $("#g-rites").innerHTML = `<div class="r-tabs">${R.map(x => `<a class="chip" href="#guide-rites-${x.id}" aria-pressed="${x === s}" style="text-decoration:none;color:inherit">${esc(x.titre)}</a>`).join("")}</div>
  <div class="r-sec"><h3 class="r-t">${esc(s.titre)}</h3><p class="r-s">${esc(s.sous)}</p>${s.blocs.map(bloc).join("")}
  <div class="r-nav">${i > 0 ? `<a class="btn" href="#guide-rites-${R[i - 1].id}">← ${esc(R[i - 1].titre)}</a>` : "<span></span>"}${i < R.length - 1 ? `<a class="btn vert" href="#guide-rites-${R[i + 1].id}">${esc(R[i + 1].titre)} →</a>` : ""}</div>
  <p class="ref">Sources : le long hadith de Jâbir sur le pèlerinage d’adieu (Sahîh Muslim n° 1218), Ibn Bâz (at-Tahqîq wal-Îdâh li-kathîr min masâ’il al-hajj wal-ʿumra), Sâlih Al-Fawzân (al-Mulakhkhas al-Fiqhî, livre du Hajj). Textes arabes vérifiés sur les recueils de hadiths.</p></div>`;
}
/* ---------- horaires des prières ---------- */
const NOMS_P = [["fajr", "Fajr", "الفجر"], ["lever", "Lever du soleil", "الشروق"], ["dhuhr", "Dhuhr", "الظهر"], ["asr", "ʿAsr", "العصر"], ["maghrib", "Maghrib", "المغرب"], ["isha", "ʿIchâ’", "العشاء"]];
let pDate = null;
function prieresVue() {
  const P = window.PRIERES, now = P.maintenant(), d = pDate || now.date, auj = !pDate;
  const decal = Math.round((-new Date().getTimezoneOffset() / 60 - 3) * 60);
  const carte = v => {
    const t = P.calc(v, d); let proch = null;
    if (auj) proch = NOMS_P.filter(n => n[0] !== "lever").find(n => t[n[0]] > now.min);
    const reste = proch ? Math.round(t[proch[0]] - now.min) : 0;
    return `<div class="p-ville"><header><h3>${P.VILLES_P[v].nom}</h3>${proch ? `<span>${esc(proch[1])} dans ${reste >= 60 ? Math.floor(reste / 60) + " h " : ""}${reste % 60} min</span>` : ""}</header>
      <ul>${NOMS_P.map(([k, f, a]) => `<li class="${proch && proch[0] === k ? "proch" : ""}${k === "lever" ? " lev" : ""}"><span>${f} <i dir="rtl" class="ar">${a}</i></span><b>${P.hm(t[k])}</b>${decal ? `<small>${P.hm(t[k] + decal)} chez vous</small>` : ""}</li>`).join("")}</ul></div>`;
  };
  const sem = [...Array(7)].map((_, i) => { const x = new Date(d); x.setDate(x.getDate() + i); return x; });
  $("#g-prieres").innerHTML = `<div class="p-tete"><div><h3 class="r-t">Horaires des prières</h3>
    <p class="r-s">${d.toLocaleDateString("fr-FR", { weekday: "long", day: "numeric", month: "long", year: "numeric" })} · ${esc(P.hijri(d))}${auj ? ` · il est ${P.hm(now.min)} en Arabie saoudite` : ""}</p></div>
    <div class="p-nav"><button class="btn" id="p-prec" aria-label="Jour précédent">←</button><input type="date" id="p-date" value="${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(d.getDate()).padStart(2, "0")}" aria-label="Choisir une date"><button class="btn" id="p-suiv" aria-label="Jour suivant">→</button>${auj ? "" : `<button class="btn vert" id="p-auj">Aujourd’hui</button>`}</div></div>
    <div class="p-villes">${carte("mecque")}${carte("medine")}</div>
    <h4 class="r-h">Les 7 jours suivants</h4>
    ${["mecque", "medine"].map(v => `<p style="font-weight:700;margin:14px 0 6px">${P.VILLES_P[v].nom}</p><div class="scroll"><table class="p-tab"><thead><tr><th>Date</th>${NOMS_P.map(n => `<th>${n[1]}</th>`).join("")}</tr></thead><tbody>${sem.map(x => { const t = P.calc(v, x); return `<tr><td>${x.toLocaleDateString("fr-FR", { weekday: "short", day: "numeric", month: "short" })}</td>${NOMS_P.map(n => `<td>${P.hm(t[n[0]])}</td>`).join("")}</tr>`; }).join("")}</tbody></table></div>`).join("")}
    <div class="r-note">Calcul hors connexion selon la méthode Umm al-Qura (calendrier officiel saoudien) : fajr à 18,5°, ʿichâ’ 90 minutes après le maghrib (120 minutes en Ramadan). Les heures de l’adhân dans les deux mosquées peuvent différer d’une à deux minutes ; l’iqâma suit l’adhân d’environ 10 à 25 minutes selon la prière. Heures exprimées à l’heure saoudienne (UTC+3)${decal ? ", avec l’équivalent à l’heure de votre téléphone" : ""}.</div>`;
  const aller = x => { pDate = x; prieresVue(); };
  $("#p-prec").onclick = () => { const x = new Date(d); x.setDate(x.getDate() - 1); aller(x); };
  $("#p-suiv").onclick = () => { const x = new Date(d); x.setDate(x.getDate() + 1); aller(x); };
  $("#p-date").onchange = e => { if (e.target.value) aller(new Date(e.target.value + "T12:00:00")); };
  if ($("#p-auj")) $("#p-auj").onclick = () => aller(null);
}

/* ---------- préparatifs à cocher ---------- */
let coches = new Set(lire("mm-prepa", [])), profil = lire("mm-profil", "");
function prepaVue() {
  const G = window.PREPARATIFS, vis = it => !it[2] || !profil || it[2] === profil;
  const tous = G.flatMap(g => g.items.filter(vis)), faits = tous.filter(i => coches.has(i[0])).length;
  $("#g-prepa").innerHTML = `<h3 class="r-t">Démarches et bagages</h3><p class="r-s">Cochez au fur et à mesure : vos cases restent enregistrées sur ce téléphone.</p>
    <div class="seg" id="pr-profil" role="group" aria-label="Profil" style="margin-bottom:14px"><button data-p="" aria-pressed="${!profil}">Tout afficher</button><button data-p="h" aria-pressed="${profil === "h"}">Homme</button><button data-p="f" aria-pressed="${profil === "f"}">Femme</button></div>
    <div class="bloc" style="margin-bottom:18px"><b>${faits} / ${tous.length}</b> éléments prêts<div class="barre"><i style="width:${(faits / tous.length * 100).toFixed(1)}%"></i></div></div>
    ${G.map(g => `<h4 class="r-h">${esc(g.titre)}</h4><ul class="coche">${g.items.filter(vis).map(([id, t]) => `<li><label><input type="checkbox" data-id="${id}"${coches.has(id) ? " checked" : ""}><span>${esc(t)}</span></label></li>`).join("")}</ul>`).join("")}
    <div class="r-nav"><button class="btn" id="pr-raz">Tout décocher</button><a class="btn vert" href="#guide-rites-bases">Revoir les rites</a></div>`;
  $("#g-prepa").onchange = e => { const c = e.target.closest("input[data-id]"); if (!c) return; c.checked ? coches.add(c.dataset.id) : coches.delete(c.dataset.id); ecrire("mm-prepa", [...coches]); prepaVue(); };
  $("#pr-profil").onclick = e => { const b = e.target.closest("button"); if (!b) return; profil = b.dataset.p; ecrire("mm-profil", profil); prepaVue(); };
  $("#pr-raz").onclick = () => { if ($("#pr-raz").dataset.ok) { coches = new Set(); ecrire("mm-prepa", []); prepaVue(); } else { $("#pr-raz").dataset.ok = 1; $("#pr-raz").textContent = "Confirmer : tout décocher"; } };
}

/* ---------- restaurants ---------- */
let rVille = "mecque", rType = "";
function restosVue(v) {
  if (v && V[v]) rVille = v;
  const R = (window.RESTOS || []).filter(r => r.ville === rVille && (!rType || r.type === rType));
  const h = HARAM[rVille];
  R.forEach(r => r.d = dist(h[0], h[1], r.lat, r.lng)); R.sort((a, b) => a.d - b.d);
  const TY = { restaurant: "Restaurants", fast_food: "Restauration rapide", cafe: "Cafés" };
  $("#g-restos").innerHTML = `<h3 class="r-t">Où manger ?</h3><p class="r-s">Restaurants, restauration rapide et cafés autour des deux mosquées, triés par distance.</p>
    <div class="outils" style="margin-top:0"><div class="seg" id="rs-ville"><button data-v="mecque" aria-pressed="${rVille === "mecque"}">La Mecque</button><button data-v="medine" aria-pressed="${rVille === "medine"}">Médine</button></div>
    <div class="chips" id="rs-type"><button class="chip" data-t="" aria-pressed="${!rType}">Tout</button>${Object.entries(TY).map(([k, n]) => `<button class="chip" data-t="${k}" aria-pressed="${rType === k}">${n}</button>`).join("")}</div></div>
    <div class="resto-liste">${R.map(r => `<a class="resto" href="#" data-id="${esc(r.id)}"><div><b>${esc(r.nom)}</b>${r.ar && r.ar !== r.nom ? ` <span dir="rtl" class="ar">${esc(r.ar)}</span>` : ""}<small>${esc(TY[r.type] || "")}${r.cuisine ? " · " + esc(r.cuisine) : ""}${r.horaires ? " · " + esc(r.horaires) : ""}</small></div><span class="km">${fmtKm(r.d)}</span></a>`).join("") || `<div class="vide">Aucun établissement.</div>`}</div>
    <div class="r-note">Données issues d’OpenStreetMap (© contributeurs OpenStreetMap, licence ODbL), relevées en ${esc(window.RESTOS_DATE || "décembre 2026")}. Les établissements ouvrent et ferment souvent : vérifiez sur place. Toute la nourriture vendue dans le pays est halal ; aux heures de prière, les commerces ferment temporairement.</div>`;
  $("#rs-ville").onclick = e => { const b = e.target.closest("button"); if (b) { rVille = b.dataset.v; restosVue(); } };
  $("#rs-type").onclick = e => { const b = e.target.closest("button"); if (b) { rType = b.dataset.t; restosVue(); } };
  $("#g-restos .resto-liste").onclick = e => { const a = e.target.closest("a.resto"); if (!a) return; e.preventDefault(); voirResto(a.dataset.id); };
}

function guide(t) {
  t = t || "rites";
  let sous = "";
  if (t.startsWith("rites-")) { sous = t.slice(6); t = "rites"; }
  if (t.startsWith("restos-")) { sous = t.slice(7); t = "restos"; }
  document.querySelectorAll("#g-tabs button").forEach(b => b.setAttribute("aria-pressed", b.dataset.t === t));
  ["rites", "prieres", "prepa", "restos", "chrono", "pratique", "lexique", "favoris"].forEach(k => $("#g-" + k).hidden = k !== t);
  clearInterval(guide.tic);
  if (t === "prieres") { prieresVue(); guide.tic = setInterval(prieresVue, 30000); }
  if (t === "prepa") prepaVue();
  if (t === "restos") restosVue(sous);
  if (t === "rites") { rites(sous); const p = document.querySelector('.r-tabs [aria-pressed="true"]'); if (p) p.parentNode.scrollLeft = p.offsetLeft - 16; }
  if (t === "chrono") $("#chrono").innerHTML = window.CHRONO.map(e => `<li><div class="an">${esc(e.an)}<small>${esc(e.h)}</small></div><a href="#lieu-${e.lieu}">${esc(e.t)}<span>${esc(parId[e.lieu].nom)} →</span></a></li>`).join("");
  if (t === "pratique") $("#g-pratique").innerHTML = window.PRATIQUE.map((s, i) => `<details class="acc"${i ? "" : " open"}><summary>${esc(s.titre)}</summary><ul>${s.points.map(p => `<li>${esc(p)}</li>`).join("")}</ul></details>`).join("");
  if (t === "lexique") $("#lex").innerHTML = window.LEXIQUE.map(([f, a, d]) => `<tr><td>${esc(f)}</td><td dir="rtl" class="ar" lang="ar">${esc(a)}</td><td>${esc(d)}</td></tr>`).join("");
  if (t === "favoris") {
    const f = L.filter(l => favs.has(l.id)), nv = L.filter(l => vus.has(l.id)).length;
    $("#g-favoris").innerHTML = `<div class="bloc" style="margin-bottom:18px"><h4>Votre progression</h4><p style="margin:0">${nv} lieu${nv > 1 ? "x" : ""} visité${nv > 1 ? "s" : ""} sur ${L.length}.</p><div style="height:10px;background:var(--bg2);border-radius:5px;margin-top:10px;overflow:hidden"><div style="height:100%;width:${(nv / L.length * 100).toFixed(1)}%;background:var(--vert)"></div></div></div>
      ${f.length ? `<div class="grille">${f.map(carteLieu).join("")}</div>` : `<div class="vide">Aucun lieu enregistré pour l’instant. Touchez « Enregistrer » sur une fiche pour la retrouver ici, même hors connexion.</div>`}`;
  }
}
$("#g-tabs").onclick = e => { const b = e.target.closest("button"); if (b) location.hash = "#guide-" + b.dataset.t; };

/* ---------- recherche plein écran ---------- */
function ovRech() {
  const q = $("#q-ov").value.trim();
  const r = q ? L.filter(l => correspond(l, q)).slice(0, 30) : L.slice(0, 12);
  $("#ov-res").innerHTML = r.length ? r.map(l => `<a href="#lieu-${l.id}">${esc(l.nom)} <span dir="rtl" class="ar" style="font-size:17px">${esc(l.ar)}</span><small>${esc(V[l.ville].nom)} · ${esc(C[l.cat].nom)}</small></a>`).join("") : `<div class="vide">Aucun résultat.</div>`;
}
$("#btn-srch").onclick = () => { $("#ov").classList.add("on"); ovRech(); setTimeout(() => $("#q-ov").focus(), 50); };
$("#ov-x").onclick = () => $("#ov").classList.remove("on");
$("#q-ov").oninput = ovRech;
$("#ov-res").onclick = e => { if (e.target.closest("a")) $("#ov").classList.remove("on"); };
document.addEventListener("keydown", e => { if (e.key === "Escape") $("#ov").classList.remove("on"); });

/* ---------- routeur ---------- */
function route() {
  const h = location.hash.slice(1) || "accueil";
  let vue = h, arg = "";
  if (h.startsWith("lieu-")) { vue = "fiche"; arg = h.slice(5); }
  else if (h.startsWith("lieux-")) { vue = "lieux"; arg = h.slice(6); }
  else if (h.startsWith("parcours-")) { vue = "parcours"; arg = h.slice(9); }
  else if (h.startsWith("guide-")) { vue = "guide"; arg = h.slice(6); }
  if (!["accueil", "carte", "lieux", "fiche", "parcours", "guide", "reglages"].includes(vue)) vue = "accueil";
  document.querySelectorAll(".vue").forEach(v => v.classList.toggle("on", v.id === "v-" + vue));
  const onglet = vue === "fiche" ? "lieux" : vue;
  document.querySelectorAll(".top nav a, .bot a").forEach(a => a.removeAttribute("aria-current"));
  document.querySelectorAll(".top nav a, .bot a").forEach(a => { if (a.getAttribute("href") === "#" + onglet) a.setAttribute("aria-current", "page"); });
  document.querySelector("footer").style.display = vue === "carte" ? "none" : "";
  if (vue === "accueil") accueil();
  if (vue === "lieux") { if (arg) { fVille = V[arg] ? arg : ""; } liste(); }
  if (vue === "fiche") fiche(arg);
  if (vue === "parcours") parcours(arg);
  if (vue === "guide") guide(arg);
  if (vue === "reglages") reglages();
  if (vue === "carte") { initCarte(); setTimeout(() => map.invalidateSize(), 50); }
  if (vue !== "carte") window.scrollTo(0, 0);
  const l = parId[arg];
  document.title = vue === "fiche" && l ? l.nom + " – Guide de La Mecque et Médine" : vue === "reglages" ? "Réglages – Guide de La Mecque et Médine" : "Guide de La Mecque et Médine";
  const br = $("#btn-regl"); if (br) br.setAttribute("aria-current", vue === "reglages" ? "page" : "false");
}
window.addEventListener("hashchange", route);
route();

/* ---------- mise à jour de l'application Android ----------
   Dans l'APK, window.APP_VERSION est inscrit à la construction. Une fois connecté, on interroge la dernière
   publication GitHub ; si elle est plus récente, on propose de la télécharger. */
const DEPOT = "almeldawy/Guide-Mecque-Medine";
const URL_APK = "https://github.com/" + DEPOT + "/releases/latest/download/Guide-Mecque-Medine.apk";
/* Vérification à chaque lancement de l'appli (et au retour du réseau, au plus toutes les 30 min).
   manuel = true (bouton des réglages) : on propose même une version mise de côté.
   Renvoie : "maj" (nouvelle version proposée), "ajour", "horsligne", "erreur" ou "" (pas dans l'APK). */
async function verifierMaj(manuel, auRetourReseau) {
  const v = window.APP_VERSION;
  if (!v) return "";
  if (navigator.onLine === false) return "horsligne";
  if (auRetourReseau && Date.now() - lire("mm-maj-verif", 0) < 30 * 60 * 1000) return "";
  try {
    const r = await fetch("https://api.github.com/repos/" + DEPOT + "/releases/latest?t=" + Date.now(), { cache: "no-store", headers: { Accept: "application/vnd.github+json" } });
    if (!r.ok) return "erreur";
    const rel = await r.json();
    ecrire("mm-maj-verif", Date.now());
    const m = /version 1\.(\d+)/.exec(rel.name || "");
    const n = m ? parseInt(m[1], 10) : 0;
    if (n > v && (manuel || lire("mm-maj-ignoree", 0) !== n)) { proposerMaj(n, rel.published_at); return "maj"; }
    return "ajour";
  } catch (e) { return navigator.onLine === false ? "horsligne" : "erreur"; }
}
window.verifierMaj = verifierMaj;
function proposerMaj(n, date) {
  if ($("#maj")) return;
  /* une annonce d'ouverture est affichée : proposer la mise à jour juste après */
  if (window.PUB_OUVERTE) { window.addEventListener("pub-fermee", () => proposerMaj(n, date), { once: true }); return; }
  const d = date ? new Date(date).toLocaleDateString("fr-FR", { day: "numeric", month: "long", year: "numeric" }) : "";
  document.body.insertAdjacentHTML("beforeend", `<div class="ov on maj-fond" id="maj" role="dialog" aria-modal="true" aria-labelledby="maj-t">
    <div class="maj-boite"><h3 id="maj-t">Mise à jour disponible</h3>
    <p>La version 1.${n}${d ? " du " + esc(d) : ""} de l’application est disponible (vous avez la version 1.${window.APP_VERSION}). Voulez-vous la télécharger ?</p>
    <p class="maj-aide">Après le téléchargement, ouvrez le fichier pour l’installer par-dessus l’ancienne version : vos lieux enregistrés et vos cases cochées sont conservés.</p>
    <div class="maj-btns"><button class="btn" id="maj-non">Plus tard</button><a class="btn vert" id="maj-oui" href="${URL_APK}" target="_blank" rel="noopener">Télécharger</a></div>
    <button class="maj-ignorer" id="maj-ign">Ne plus proposer cette version</button></div></div>`);
  const fermer = () => $("#maj").remove();
  $("#maj-non").onclick = fermer;
  $("#maj-oui").onclick = () => setTimeout(fermer, 300);
  $("#maj-ign").onclick = () => { ecrire("mm-maj-ignoree", n); fermer(); };
}
window.addEventListener("online", () => verifierMaj(false, true));
setTimeout(() => verifierMaj(false), 3000);

/* ---------- réglages : thème clair / sombre / auto, version ---------- */
function appliquerTheme(t) {
  if (t === "light" || t === "dark") document.documentElement.dataset.theme = t;
  else delete document.documentElement.dataset.theme;
  document.querySelectorAll("#r-theme button").forEach(b => b.setAttribute("aria-pressed", b.dataset.v === (t === "light" || t === "dark" ? t : "auto")));
}
appliquerTheme(lire("mm-theme", "auto"));
$("#r-theme").onclick = e => {
  const b = e.target.closest("button"); if (!b) return;
  ecrire("mm-theme", b.dataset.v); appliquerTheme(b.dataset.v);
  toast(b.dataset.v === "auto" ? "Thème automatique" : b.dataset.v === "dark" ? "Thème sombre" : "Thème clair");
};
function reglages() {
  appliquerTheme(lire("mm-theme", "auto"));
  const v = window.APP_VERSION;
  $("#r-version").textContent = v ? "Version installée : 1." + v + "." : "Vous utilisez la version web : elle se met à jour toute seule. L’application Android se télécharge depuis la page d’accueil des livres (APK Store).";
  $("#r-maj-zone").hidden = !v;
  $("#r-maj-etat").textContent = "";
  const ids = Object.keys(PH);
  $("#r-credits").innerHTML = ids.length ? `<p class="regl-aide">${ids.length} photos libres de droits, issues de Wikimedia Commons, redimensionnées pour l’application et gardées sur l’appareil pour l’affichage hors connexion.</p>
    <details><summary>Voir la liste des auteurs et des licences</summary><ul class="credits">${ids.map(i => parId[i] ? `<li><b>${esc(parId[i].nom)}</b> — ${credit(PH[i])}</li>` : "").join("")}</ul></details>` : "";
}
$("#r-maj").onclick = async () => {
  const b = $("#r-maj"), e = $("#r-maj-etat");
  b.disabled = true; e.textContent = "Recherche en cours…";
  const r = await verifierMaj(true);
  b.disabled = false;
  e.textContent = { maj: "Une nouvelle version est disponible.", ajour: "Votre application est à jour.", horsligne: "Pas de connexion internet : réessayez une fois connecté.", erreur: "La vérification n’a pas abouti. Réessayez dans un moment." }[r] || "";
};

/* ---------- hors connexion ---------- */
if ("serviceWorker" in navigator && location.protocol === "https:") {
  try {
    /* nouvelle version du site installée : on recharge une fois pour l'afficher tout de suite */
    const avait = !!navigator.serviceWorker.controller;
    let recharge = false;
    navigator.serviceWorker.addEventListener("controllerchange", () => { if (avait && !recharge) { recharge = true; location.reload(); } });
    navigator.serviceWorker.register("sw.js", { updateViaCache: "none" }).catch(() => {});
  } catch (e) {}
}
}
