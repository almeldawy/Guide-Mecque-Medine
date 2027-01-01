/* Guide de La Mecque et Médine. Les textes sont dans data/, les horaires dans prieres.js. */
{
const RACINE = "";
const L = window.LIEUX, C = window.CATS, V = window.VILLES, PH = window.PHOTOS || {}, P = window.PARCOURS;
const parId = Object.fromEntries(L.map(l => [l.id, l]));
const $ = s => document.querySelector(s), $$ = s => [...document.querySelectorAll(s)];
const esc = s => String(s ?? "").replace(/[&<>"']/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c])).replace(/ ?ﷺ/g, m => (m[0] === " " ? "\u00a0" : "") + '<span class="saw">ﷺ</span>').replace(/« /g, "«\u00a0").replace(/ (?=[»;:!?])/g, "\u00a0");
const att = s => String(s ?? "").replace(/[&<>"']/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
const sans = s => String(s).normalize("NFD").replace(/[\u0300-\u036f\u02bf\u02be’'ʿʾ]/g, "").toLowerCase();
const HARAM = { mecque: [21.42251, 39.82616, "de la Kaaba"], medine: [24.46723, 39.61112, "de la Mosquée du Prophète ﷺ"] };
const COUL = { mecque: "#b8442c", medine: "#1d4e6b", excursion: "#5a2a5e" };
const COURT = { sacre: "Lieux saints", mosquee: "Mosquées", hajj: "Pèlerinage", montagne: "Montagnes", histoire: "Histoire", bataille: "Batailles", cimetiere: "Cimetières", musee: "Musées", moderne: "Moderne" };
const arabe = l => l.ar.split(" – ")[0];

/* ---------- mémoire du téléphone (mêmes clés que l'ancienne version) ---------- */
const lire = (k, d) => { try { return JSON.parse(localStorage.getItem(k)) ?? d; } catch (e) { return d; } };
const ecrire = (k, v) => { try { localStorage.setItem(k, JSON.stringify(v)); } catch (e) {} };
const favs = new Set(lire("mm-favs", [])), vus = new Set(lire("mm-vus", []));
const toast = t => { const e = $("#toast"); e.textContent = t; e.classList.add("on"); clearTimeout(toast.t); toast.t = setTimeout(() => e.classList.remove("on"), 2200); };
const basculer = (s, cle, id) => { s.has(id) ? s.delete(id) : s.add(id); ecrire(cle, [...s]); return s.has(id); };

/* ---------- outils ---------- */
function dist(a, b, c, d) {
  const r = x => x * Math.PI / 180, h = Math.sin(r(c - a) / 2) ** 2 + Math.cos(r(a)) * Math.cos(r(c)) * Math.sin(r(d - b) / 2) ** 2;
  return 12742 * Math.asin(Math.sqrt(h));
}
const entre = (x, y) => dist(x.lat, x.lng, y.lat, y.lng);
const fmtKm = k => k < 1 ? Math.round(k * 100) * 10 + " m" : (k < 10 ? k.toFixed(1).replace(".", ",") : Math.round(k)) + " km";
function distHaram(l) {
  const h = HARAM[l.ville]; if (!h) return "";
  const k = dist(l.lat, l.lng, h[0], h[1]);
  return k < 0.2 ? "Dans la mosquée" : "À " + fmtKm(k) + " " + h[2];
}
const itin = l => `https://www.google.com/maps/dir/?api=1&destination=${l.lat},${l.lng}`;
function credit(p) {
  const lic = p.licence_url ? `<a href="${att(p.licence_url)}" target="_blank" rel="noopener">${esc(p.licence)}</a>` : esc(p.licence);
  return `Photo : ${esc(p.auteur || "auteur inconnu")}, ${lic}, <a href="${att(p.page)}" target="_blank" rel="noopener">Wikimedia Commons</a>`;
}

/* ---------- dessins : un décor par catégorie, quelques lieux ont le leur ---------- */
const PAL = { /* ciel, astre, lointain, sujet, ombre, sol */
  montagne: ["#f6b53c", "#fff0c4", "#e07a35", "#b8442c", "#8a2c2f", "#3a1020"], sacre: ["#f9d58a", "#fff6dc", "#eaa24a", "#fff3da", "#d98a3d", "#5a2a5e"],
  mosquee: ["#a9d8cf", "#fff6dc", "#6fb3a6", "#fffaf0", "#2f7d6b", "#173f39"], hajj: ["#f7c9a3", "#e4572e", "#e58f63", "#fffaf0", "#c9b7a4", "#6b2a20"],
  histoire: ["#9fcbe0", "#fff6dc", "#6f9fc0", "#f0d3a0", "#b98848", "#1d3a57"], bataille: ["#f0a987", "#fff0c4", "#d9694a", "#a5371b", "#7a2415", "#33110d"],
  cimetiere: ["#e6ddcf", "#ffffff", "#cdbfa9", "#b7a68c", "#9c8a70", "#5a4b3a"], musee: ["#cdb8e2", "#fff6dc", "#a487c6", "#fbf4ff", "#7a55a0", "#3b2357"],
  moderne: ["#a8dbe6", "#ffffff", "#6fb8c9", "#f4fbfd", "#2f7f93", "#123c4a"] };
const poly = (d, c) => `<path d="${d}" fill="${c}"/>`;
const SUJET = {
  montagne: p => poly("M20 240 96 110 124 58 146 24 172 6 202 2 226 20 240 52 262 68 286 60 310 76 336 126 392 240Z", p[3]) + poly("M202 2 226 20 240 52 262 68 252 132 280 186 258 240H392L336 126 310 76 286 60 262 68 250 116 214 90Z", p[4]),
  uhud: p => poly("M0 240V150L34 96 70 118 104 62 146 92 186 44 232 78 272 40 316 86 356 64 400 118V240Z", p[3]) + poly("M0 240V196L50 158 90 178 136 128 180 162 236 112 284 158 330 130 400 180V240Z", p[4]),
  arafat: p => poly("M60 240 110 168 146 138 170 112 196 98 224 96 248 114 270 146 310 178 352 240Z", p[3]) + poly("M202 98V44H214V98Z", "#fffaf0") + poly("M224 96 248 114 270 146 310 178 352 240H250L236 180Z", p[4]),
  sacre: p => poly("M20 110H400V240H20Z", p[3]) + poly("M20 98H400V112H20Z", p[4]) + [0, 1, 2, 3, 4].map(i => { const x = 36 + i * 74; return poly(`M${x} 240V172a26 30 0 0 1 52 0V240Z`, p[4]); }).join(""),
  kaaba: p => poly("M110 70 210 26 310 70V206L210 250 110 206Z", "#17120f") + poly("M210 114 310 70V206L210 250Z", "#0b0908") + poly("M110 70 210 26 310 70 210 114Z", "#cfd3d3") + poly("M110 98 210 142 310 98V112L210 156 110 112Z", "#dba436") + poly("M230 178 258 166V216L230 228Z", "#dba436"),
  mosquee: p => poly("M60 150H330V240H60Z", p[3]) + poly("M140 150a56 58 0 0 1 112 0Z", p[4]) + poly("M194 76H198V98H194Z", p[4]) + poly("M348 60H372V240H348ZM344 116H376V126H344Z", p[3]) + poly("M348 60 360 26 372 60Z", p[4]) + [0, 1, 2, 3].map(i => poly(`M${82 + i * 62} 240V200a16 20 0 0 1 32 0V240Z`, p[4])).join(""),
  hajj: p => [[10, 0], [140, 0], [270, 0], [70, 40], [206, 40]].map(([x, y]) => poly(`M${x} ${220 + y}L${x + 62} ${130 + y} ${x + 124} ${220 + y}V${260 + y}H${x}Z`, p[3]) + poly(`M${x + 62} ${130 + y} ${x + 124} ${220 + y}V${260 + y}H${x + 76}Z`, p[4])).join(""),
  histoire: p => poly("M60 130H170V240H60ZM182 92H290V240H182ZM302 146H390V240H302Z", p[3]) + poly("M60 122H170V132H60ZM182 82H290V94H182ZM302 138H390V148H302Z", p[4]) + [[80, 160], [122, 160], [202, 122], [246, 122], [202, 176], [246, 176], [324, 176]].map(([x, y]) => poly(`M${x} ${y}h26v34h-26Z`, p[4])).join(""),
  bataille: p => poly("M0 240 60 160 110 178 170 122 220 158 276 130 340 176 400 150V240Z", p[3]) + poly("M0 240 90 200 160 216 240 180 320 214 400 196V240Z", p[4]),
  cimetiere: p => poly("M0 240V190C80 150 150 176 220 164S340 140 400 168V240Z", p[3]) + poly("M0 240V214C90 190 170 212 250 202S350 190 400 204V240Z", p[4]),
  musee: p => poly("M50 120H370V240H50Z", p[3]) + poly("M40 104H380V122H40Z", p[4]) + [0, 1, 2, 3, 4].map(i => poly(`M${74 + i * 58} 146h30v94h-30Z`, p[4])).join(""),
  moderne: p => poly("M70 150H160V240H70ZM250 126H350V240H250Z", p[3]) + poly("M170 50H240V240H170ZM194 18H216V50H194Z", p[4]) + poly("M182 70h46v14h-46ZM182 96h46v14h-46ZM182 122h46v14h-46Z", p[3])
};
const PROPRE = { uhud: ["uhud", "montagne"], arafat: ["arafat", "hajj"], kaaba: ["kaaba", "sacre"] };
const sujetDe = l => PROPRE[l.id] || (/^(jabal|thaniyyat)/.test(l.id) ? ["montagne", "montagne"] : [l.cat, l.cat]);
function affiche(l) {
  const [s, c] = sujetDe(l), p = PAL[c], pe = matchMedia("(max-width:759px)").matches;
  return `<svg class="ds" viewBox="0 0 390 120" preserveAspectRatio="none" style="top:auto;bottom:0;height:42%" aria-hidden="true">${poly("M0 50 70 18 150 34 240 4 330 30 390 14V120H0Z", p[2])}</svg>
  <svg class="ds" viewBox="0 -14 410 262" preserveAspectRatio="${pe ? "xMidYMax" : "xMaxYMax"} meet" style="${pe ? "top:auto;bottom:0;height:210px" : "left:auto;right:3%;top:auto;bottom:0;width:58%;height:88%"}" aria-hidden="true"><circle cx="${s === "kaaba" ? 366 : 344}" cy="22" r="30" fill="${p[1]}"/>${SUJET[s](p)}</svg>
  <svg class="ds" viewBox="0 0 390 60" preserveAspectRatio="none" style="top:auto;bottom:-1px;height:13%" aria-hidden="true">${poly("M0 26 90 4 200 24 300 2 390 20V60H0Z", p[5])}</svg>`;
}
function vignette(l) {
  if (PH[l.id]) return `<img src="${RACINE}photos/p/${l.id}.webp" alt="" loading="lazy" decoding="async">`;
  return dessin(l);
}
function dessin(l) {
  const [s, c] = sujetDe(l), p = PAL[c];
  return `<svg viewBox="0 -70 410 330" preserveAspectRatio="xMidYMax slice" aria-hidden="true" style="background:${p[0]}"><circle cx="330" cy="0" r="34" fill="${p[1]}"/>${poly("M0 170 80 130 180 150 280 110 410 140V260H0Z", p[2])}${SUJET[s](p)}${poly("M0 236 110 224 230 238 410 226V262H0Z", p[5])}</svg>`;
}

/* ---------- listes ---------- */
const ligne = l => `<li><a href="#lieu-${l.id}"><span class="vig">${vignette(l)}</span><span><b>${esc(l.nom)}</b><span lang="ar" dir="rtl" class="am">${esc(arabe(l))}</span><small><i class="pico" style="background:${C[l.cat].coul}">${PICTO[l.cat]}</i>${esc(COURT[l.cat])}${distHaram(l) ? ". " + esc(distHaram(l)) : ""}${favs.has(l.id) ? ". Enregistré" : ""}${vus.has(l.id) ? ". Visité" : ""}</small></span></a></li>`;
const aLaUne = l => `<a class="une-l" href="#lieu-${l.id}"><span class="im">${PH[l.id] ? `<img src="${RACINE}photos/${l.id}.webp" srcset="${RACINE}photos/p/${l.id}.webp 480w, ${RACINE}photos/${l.id}.webp 900w" sizes="(min-width:1100px) 560px, 100vw" alt="" loading="lazy" decoding="async">` : dessin(l)}</span><span class="tx"><span class="k"><i class="pico" style="background:${C[l.cat].coul}">${PICTO[l.cat]}</i>${esc(COURT[l.cat])}${distHaram(l) ? " · " + esc(distHaram(l)) : ""}</span><b>${esc(l.nom)}</b><span lang="ar" dir="rtl" class="am">${esc(arabe(l))}</span><span class="r">${esc(l.resume)}</span></span></a>`;
function correspond(l, q) {
  if (!q) return true;
  l._t = l._t || sans([l.nom, l.translit, l.resume, ...(l.histoire || []), ...(l.anecdotes || []), C[l.cat].nom, V[l.ville].nom].join(" "));
  return sans(q).split(/\s+/).every(m => l._t.includes(m)) || l.ar.includes(q);
}
const texteHTML = t => `<div class="tex"><p class="in">${esc(t.intro)}</p><p class="bar" lang="ar" dir="rtl">${att(t.ar)}</p><p>${esc(t.fr)}</p><p class="rf">${esc(t.ref)}</p></div>`;

const vue = {};
const page = h => { $("#vue").innerHTML = h; };
const PIED = () => `<footer>${$("#pied").innerHTML}</footer>`;

/* ---------- accueil ---------- */
const MOMENTS = [
  { n: "Aube", t: "L’aube, l’heure de monter", g: "linear-gradient(180deg,#4a2a5c 0%,#b8566a 38%,#f6b53c 72%)", c: "#fff", x: 22, y: 48, r: 70, s: "#ffe9bd", m1: "#8a2c2f", m2: "#3a1020", id: "jabal-nour-hira", nom: "Jabal an-Nûr", ar: "جبل النور", d: "Montez à l’aube, jamais aux heures chaudes ; prenez de l’eau et de bonnes chaussures." },
  { n: "Matin", t: "Le matin, partir loin", g: "linear-gradient(180deg,#79c3d4 0%,#fbe6b4 66%)", c: "#3a1020", x: 34, y: 38, r: 64, s: "#fff", m1: "#e07a35", m2: "#5e1c2a", id: "badr", nom: "Badr", ar: "بدر", d: "Le site est en plein désert : partez tôt, avec de l’eau." },
  { n: "Midi", t: "Midi, rester à l’ombre", g: "linear-gradient(180deg,#4fa9c4 0%,#dcf0ee 66%)", c: "#23202f", x: 66, y: 32, r: 66, s: "#fff", m1: "#d99a4e", m2: "#6b2a20", id: "hira-culturel", nom: "Quartier culturel de Hirâ’", ar: "حي حراء", d: "L’Exposition de la Révélation et le Musée du Saint Coran, au pied de la montagne." },
  { n: "Fin de journée", t: "Fin de journée, marcher", g: "linear-gradient(180deg,#f6b53c 0%,#f08a3c 66%)", c: "#3a1020", x: 80, y: 42, r: 88, s: "#fff0c4", m1: "#b8442c", m2: "#3a1020", id: "djeddah-balad", nom: "Djeddah historique", ar: "جدة التاريخية", d: "Une visite à pied, entre les maisons de pierre corallienne et leurs moucharabiehs de bois." },
  { n: "Nuit", t: "La nuit, s’approcher", g: "linear-gradient(180deg,#120a24 0%,#40245a 70%)", c: "#fff", x: 76, y: 36, r: 40, s: "#fff0c4", m1: "#2b1638", m2: "#150a1c", id: "multazam", nom: "Le Multazam", ar: "الملتزم", d: "L’accès au mur est presque impossible aux heures de pointe : tentez tard la nuit." }];
const NOMS_P = [["fajr", "Fajr", "الفجر"], ["lever", "Lever du soleil", "الشروق"], ["dhuhr", "Dhuhr", "الظهر"], ["asr", "ʿAsr", "العصر"], ["maghrib", "Maghrib", "المغرب"], ["isha", "ʿIchâ’", "العشاء"]];
function momentActuel() {
  const Q = window.PRIERES, n = Q.maintenant(), t = Q.calc("mecque", n.date);
  return n.min < t.fajr - 40 || n.min >= t.maghrib + 25 ? 4 : n.min < t.lever + 45 ? 0 : n.min < t.dhuhr - 75 ? 1 : n.min < t.asr ? 2 : 3;
}
function prochaine(v) {
  const Q = window.PRIERES, n = Q.maintenant(), t = Q.calc(v, n.date);
  let p = NOMS_P.find(x => x[0] !== "lever" && t[x[0]] > n.min), m;
  if (p) m = t[p[0]] - n.min; else { const d = new Date(n.date); d.setDate(d.getDate() + 1); p = NOMS_P[0]; m = Q.calc(v, d).fajr + 1440 - n.min; }
  m = Math.max(1, Math.round(m));
  return { cle: p[0], nom: p[1], dans: (m >= 60 ? Math.floor(m / 60) + " h " : "") + (m % 60 || m < 60 ? m % 60 + " min" : "") };
}
/* ciel de l'heure : étoiles la nuit, bandeau des pages Guide et Parcours */
const etoiles = n => `<svg class="etoiles" aria-hidden="true" viewBox="0 0 100 60" preserveAspectRatio="none">${[...Array(n)].map((_, k) => { const x = (k * 37.7) % 100, y = (k * 23.3) % 55, r = k % 5 ? .28 : .5; return `<circle cx="${x.toFixed(1)}" cy="${y.toFixed(1)}" r="${r}" style="animation-delay:${(k % 7) * .6}s"/>`; }).join("")}</svg>`;
function ciel(titre) {
  const i = momentActuel(), h = MOMENTS[i];
  return `<div class="ciel" style="background:${h.g};color:${h.c}">${i === 4 ? etoiles(38) : ""}<span class="soleil" aria-hidden="true" style="left:${h.x}%;width:${Math.round(h.r * .6)}px;height:${Math.round(h.r * .6)}px;background:${h.s}"></span><h1>${titre}</h1><svg class="crete" aria-hidden="true" viewBox="0 0 390 30" preserveAspectRatio="none">${poly("M0 22 60 8 130 18 210 2 290 16 390 6V30H0Z", "var(--fond)")}</svg></div>`;
}
/* écran vide animé (palmier au vent, soleil qui respire) */
const vide = (titre, texte) => `<div class="vide"><svg viewBox="0 0 200 120" aria-hidden="true"><circle class="v-sol" cx="150" cy="38" r="16" fill="#f6b53c"/><path d="M0 104 50 92 110 100 200 88V120H0Z" fill="#e7c48f"/><g class="v-palme"><path d="M78 102c2-22 3-40 0-60" stroke="#8a6d4f" stroke-width="5" fill="none" stroke-linecap="round"/><path d="M78 42c-14-8-30-6-40 4 12-3 26-2 40-4zM78 42c10-12 26-16 40-10-12 1-26 5-40 10zM78 42c-6-14-2-28 8-36-3 12-5 24-8 36zM78 42c-16 2-28 12-32 26 8-10 20-18 32-26zM78 42c14 2 26 12 30 26-8-10-18-18-30-26z" fill="#2f8f6b"/></g></svg><p class="t">${titre}</p>${texte ? `<p>${texte}</p>` : ""}</div>`;
const ANEC = L.flatMap(l => (l.anecdotes || []).map((x, k) => ({ l, x, k })));
let mom = null;
vue.accueil = () => {
  const i = mom ?? momentActuel(), h = MOMENTS[i], p = prochaine("mecque"), a = ANEC[Math.floor(Math.random() * ANEC.length)];
  page(`<div class="une"><section class="sc" style="background:${h.g};color:${h.c}">
    ${i === 4 ? etoiles(60) : ""}<div class="soleil" aria-hidden="true" style="left:${h.x}%;top:${h.y}%;width:${h.r}px;height:${h.r}px;background:${h.s}"></div>
    <svg aria-hidden="true" viewBox="0 400 390 200" preserveAspectRatio="none">${poly("M0 500 40 476 84 484 118 440 142 414 166 404 190 412 206 436 232 446 262 434 288 456 326 480 390 462V600H0Z", h.m1)}</svg>
    <div class="h"><h1>${h.t}</h1><p class="pr">${esc(p.nom)} dans ${p.dans} à La Mecque</p></div>
    <div class="bm" style="background:${h.m2}"><svg aria-hidden="true" viewBox="0 0 390 36" preserveAspectRatio="none">${poly("M0 26 90 4 180 22 270 0 390 22V36H0Z", h.m2)}</svg>
      <div class="prop"><div style="display:flex;justify-content:space-between;align-items:baseline;flex-wrap:wrap;gap:0 14px"><h2 style="font-size:31px">${esc(h.nom)}</h2><p class="ar" lang="ar" dir="rtl" style="font-size:27px">${h.ar}</p></div>
      <p style="margin-top:4px;line-height:1.35">${esc(h.d)}</p><a href="#lieu-${h.id}" style="display:inline-flex;align-items:center;min-height:44px;color:#ffd98a;font-weight:800">Découvrir le lieu</a></div>
      <div class="mo" role="group" aria-label="Moment de la journée">${MOMENTS.map((m, k) => `<button data-m="${k}" aria-pressed="${k === i}">${m.n}</button>`).join("")}</div></div></section>
    <nav class="q4" aria-label="Commencer"><a href="#carte" style="background:var(--or);color:var(--encre)"><span class="t">Explorer la carte</span><small>${L.length} lieux à La Mecque, à Médine et autour</small></a><a href="#parcours" style="background:var(--violet)"><span class="t">Suivre un parcours</span><small>${P.length} itinéraires, étape par étape</small></a><a href="#umra" style="background:var(--rouge)"><span class="t">Faire ma ʿumra</span><small>Sept étapes, avec un compteur de tours</small></a><a href="#hajj" style="background:var(--bleu)"><span class="t">Suivre le Hajj</span><small>Jour par jour, du 8 au 13 Dhû al-Hijja</small></a></nav></div>
  <section class="sec"><h2>À ne pas manquer</h2><ul class="lg">${["kaaba", "zamzam", "jabal-nour-hira", "arafat", "masjid-nabawi", "quba", "uhud", "khandaq-fath", "baqi"].map(x => ligne(parId[x])).join("")}</ul></section>
  <section class="sec" style="padding-bottom:40px"><h2>Le saviez-vous ?</h2><p style="font-size:22px;line-height:1.4;max-width:40em">${esc(a.x)}</p><p style="margin-top:10px;display:flex;gap:10px;flex-wrap:wrap"><a class="b encre" href="#lieu-${a.l.id}">${esc(a.l.nom)}</a><a class="b trait" href="#anecdotes">Toutes les anecdotes</a></p></section>${PIED()}`);
  $(".mo").onclick = e => { const b = e.target.closest("button"); if (!b) return; mom = +b.dataset.m; vue.accueil(); const f = $(`.mo [data-m="${mom}"]`); if (f) f.focus({ preventScroll: true }); };
};

/* ---------- tous les lieux ---------- */
const fl = { q: "", v: "", c: "" };
const puce = (a, k, v, t, i) => `<button data-${a}="${k}" aria-pressed="${k === v}">${i || ""}${t}</button>`;
vue.lieux = arg => {
  if (arg !== undefined && arg !== "") fl.v = V[arg] ? arg : "";
  page(`<section class="lt"><h1>Tous les lieux</h1><input id="q" type="search" value="${att(fl.q)}" placeholder="Un lieu, un Compagnon, un événement" aria-label="Rechercher"><div class="puces" id="fv" role="group" aria-label="Ville"></div><div class="puces" id="fc" role="group" aria-label="Catégorie"></div></section><div class="lxm"><div class="pad"><p id="nb" role="status" style="font-weight:800"></p><div id="li"></div></div><div class="lm" aria-hidden="true"><div id="lmap"></div></div></div>${PIED()}`);
  let lcarte = null; const large = matchMedia("(min-width:1100px)").matches;
  const maj = () => { if (!$("#li")) return;
    const r = L.filter(l => (!fl.v || l.ville === fl.v) && (!fl.c || l.cat === fl.c) && correspond(l, fl.q.trim()));
    if ($("#nb")) $("#nb").textContent = r.length ? r.length + (r.length > 1 ? " lieux" : " lieu") : "";
    // mise en page « magazine » : un lieu à la une par ville, puis des lignes compactes
    const groupes = fl.v || fl.q.trim() || r.length < 6 ? [["", r]] : Object.keys(V).map(v => [v, r.filter(l => l.ville === v)]).filter(g => g[1].length);
    if (!r.length) { $("#li").innerHTML = vide("Aucun lieu ne correspond", "Essayez un autre mot ou enlevez un filtre."); if (lcarte) lcarte.poser([], false); return; }
    $("#li").innerHTML = groupes.map(([v, R]) => {
      const une = !fl.q.trim() && R.length > 3 ? (R.find(l => PH[l.id]) || R[0]) : null, reste = R.filter(l => l !== une);
      return `${v ? `<h2 class="lv" style="color:var(--t-${{ mecque: "rouge", medine: "bleu", excursion: "violet" }[v]})">${esc(V[v].nom)}<small>${R.length} lieux</small></h2>` : ""}${une ? aLaUne(une) : ""}<ul class="lg">${reste.map(ligne).join("")}</ul>`;
    }).join("");
    if (large) {
      const pts = r.map(l => ({ id: l.id, lat: l.lat, lng: l.lng, html: `<div class="pin" style="background:${C[l.cat].coul}" title="${att(l.nom)}"><b>${PICTO[l.cat]}</b></div>`, clic: () => { location.hash = "#lieu-" + l.id; }, survol: (p, on) => { const a = $(`#li a[href="#lieu-${l.id}"]`); if (a) a.classList.toggle("hl", on); } }));
      if (lcarte) lcarte.poser(pts, true, true);
      else miniCarte("lmap", { points: pts, zoomMax: 14, marge: 50, boutons: true, pret: x => { lcarte = x; } });
    }
    const sv = $("#fv").scrollLeft, sc = $("#fc").scrollLeft;
    $("#fv").innerHTML = puce("v", "", fl.v, "Toutes") + Object.keys(V).map(k => puce("v", k, fl.v, esc(V[k].nom))).join("");
    $("#fc").innerHTML = puce("c", "", fl.c, "Tout") + Object.keys(C).map(k => puce("c", k, fl.c, COURT[k], `<i style="background:${C[k].coul}"></i>`)).join("");
    $("#fv").scrollLeft = sv; $("#fc").scrollLeft = sc;
  };
  $("#q").oninput = e => { fl.q = e.target.value; clearTimeout(maj.t); maj.t = setTimeout(maj, 180); };
  if (large) {
    const sel = (id, on) => { const m = lcarte && lcarte.marqueurs[id]; if (!m) return; const e = m.getElement(); e.querySelector(".pin").classList.toggle("sel", on); e.style.zIndex = on ? 5 : ""; if (on) { const c = lcarte.carte; if (!c.getBounds().contains(m.getLngLat())) c.easeTo({ center: m.getLngLat(), duration: 400 }); } };
    $("#li").addEventListener("mouseover", e => { const a = e.target.closest("a[href^='#lieu-']"); if (a) sel(a.getAttribute("href").slice(6), true); });
    $("#li").addEventListener("mouseout", e => { const a = e.target.closest("a[href^='#lieu-']"); if (a) sel(a.getAttribute("href").slice(6), false); });
  }
  $("#fv").onclick = e => { const b = e.target.closest("button"); if (b) { fl.v = b.dataset.v; maj(); } };
  $("#fc").onclick = e => { const b = e.target.closest("button"); if (b) { fl.c = b.dataset.c; maj(); } };
  maj();
};

/* ---------- carte ( fonds, repères, catégories, hors connexion) ---------- */
const L_ = window.L, ESRI = "https://server.arcgisonline.com/ArcGIS/rest/services/", CR = "Tuiles © Esri — sources : Esri, HERE, Garmin, OpenStreetMap";
let map, marqueurs = {}, mVille = "mecque", mCat = "", posMarq, fondOk = false, choisi = null, anneaux, anneauxOn = lire("mm-n-distances", false), restoCouche, restoOn = false;
/* pictogrammes des catégories (épingles de la carte, listes, fiches) */
const PICTO = {
  sacre: `<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 4 20 8 12 12 4 8z" fill="#fff"/><path d="M4 8 12 12v8L4 16z" fill="#fff" opacity=".82"/><path d="M20 8v8l-8 4v-8z" fill="#fff" opacity=".64"/><path d="M4 10.3 12 14.3 20 10.3v1.7L12 16 4 12z" fill="rgba(0,0,0,.32)"/></svg>`,
  mosquee: `<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M4 20v-5.5a5 5 0 0 1 10 0V20z" fill="#fff"/><path d="M9 7.2a1.6 1.6 0 1 0 1 2.8 2 2 0 1 1-1-2.8z" fill="#fff"/><path d="M16 20V8.5h3.4V20zM16 8.5 17.7 4l1.7 4.5z" fill="#fff"/><path d="M2.5 20.2h19" stroke="#fff" stroke-width="1.6" stroke-linecap="round"/></svg>`,
  hajj: `<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 4 21.5 19.5h-19z" fill="#fff"/><path d="M12 11.5 15.2 19.5H8.8z" fill="rgba(0,0,0,.32)"/></svg>`,
  montagne: `<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M1.8 20 9 7.5l3.8 6.2 2.7-3.7L22.2 20z" fill="#fff"/><path d="M9 7.5 7 11l2 1.2 1.6-1.6z" fill="rgba(0,0,0,.25)"/></svg>`,
  histoire: `<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M4.5 20.5V11a7.5 7.5 0 0 1 15 0v9.5z" fill="#fff"/><path d="M9 20.5v-7a3 3 0 0 1 6 0v7z" fill="rgba(0,0,0,.32)"/></svg>`,
  bataille: `<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 2.8 20 5.8v6.1c0 4.8-3.4 8-8 9.3-4.6-1.3-8-4.5-8-9.3V5.8z" fill="#fff"/><path d="M12 6v12.6" stroke="rgba(0,0,0,.32)" stroke-width="1.6"/><path d="M8 10.5h8" stroke="rgba(0,0,0,.32)" stroke-width="1.6"/></svg>`,
  cimetiere: `<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M5.5 19.5v-7.2a3.2 3.2 0 0 1 6.4 0v7.2zM13.6 19.5v-5a2.6 2.6 0 0 1 5.2 0v5z" fill="#fff"/><path d="M2.5 20h19" stroke="#fff" stroke-width="1.8" stroke-linecap="round"/></svg>`,
  musee: `<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M2.5 9 12 3.8 21.5 9z" fill="#fff"/><path d="M4.6 10.4h2.6v7.4H4.6zM10.7 10.4h2.6v7.4h-2.6zM16.8 10.4h2.6v7.4h-2.6z" fill="#fff"/><path d="M2.5 18.8h19v2.2h-19z" fill="#fff"/></svg>`,
  moderne: `<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M10 21V7.2L12 3l2 4.2V21zM4.6 21v-8h4.2v8zM15.2 21v-10.5h4.2V21z" fill="#fff"/><circle cx="12" cy="9.6" r="1.5" fill="rgba(0,0,0,.32)"/></svg>`
};
const INIT = PICTO;
const icone = (l, sel) => L_.divIcon({ className: "", iconSize: [30, 30], iconAnchor: [15, 30], html: `<div class="pin${sel ? " sel" : ""}" style="background:${C[l.cat].coul}"><b>${INIT[l.cat] || "•"}</b></div>` });
const STYLE_HL = { r1: [5.5, "#e9a53f"], r2: [4.5, "#f3c66a"], r3: [3.6, "#ffffff"], r4: [3, "#ffffff"], r5: [2.2, "#ffffff"], r6: [1.2, "#fbfaf6"], fer: [2, "#8b8b8b"], eau: [2, "#9ccbe8"] };
const REMP_HL = { bat: ["#dcd6ca", "#cfc8ba"], mosquee: ["#e7d29a", "#c9a14a"], vert: ["#cfe5c3", "#b5d3a5"], cim: ["#dfe0d4", "#c9cab9"], eau: ["#a9d3ee", "#8fc2e3"] };
function coucheHorsLigne() {
  const grp = L_.layerGroup(), rendu = L_.canvas({ padding: 0.3 });
  grp.charger = () => {
    if (grp.ok) return; grp.ok = true;
    ["mecque", "medine"].forEach(v => fetch(RACINE + "fonds/fond-" + v + ".json").then(r => r.json()).then(F => {
      const ordre = ["vert", "cim", "eau", "bat", "mosquee", "r6", "r5", "fer", "r4", "r3", "r2", "r1"];
      F.sort((a, b) => ordre.indexOf(a.c) - ordre.indexOf(b.c));
      F.forEach(f => {
        const ll = f.g.map(p => [p[1], p[0]]);
        if (f.p && REMP_HL[f.c]) L_.polygon(ll, { renderer: rendu, stroke: true, weight: 0.6, color: REMP_HL[f.c][1], fillColor: REMP_HL[f.c][0], fillOpacity: 1, interactive: false }).addTo(grp);
        else if (STYLE_HL[f.c]) { const s = STYLE_HL[f.c]; L_.polyline(ll, { renderer: rendu, weight: s[0], color: s[1], opacity: 1, interactive: false, dashArray: f.c === "fer" ? "6 4" : null }).addTo(grp); }
      });
    }).catch(() => { grp.ok = false; }));
  };
  grp.on("add", () => { grp.charger(); $("#map").classList.add("hl"); $("#note-carte").style.display = "none"; });
  grp.on("remove", () => $("#map").classList.remove("hl"));
  return grp;
}
const TYR = { restaurant: "Restaurant", fast_food: "Restauration rapide", cafe: "Café" };
const iconeResto = () => L_.divIcon({ className: "", iconSize: [24, 24], iconAnchor: [12, 12], popupAnchor: [0, -10], html: '<div class="pin-r"><svg viewBox="0 0 24 24" fill="none" stroke="#fff" stroke-width="2.2" stroke-linecap="round"><path d="M7 3v8M5 3v5a2 2 0 0 0 4 0V3M7 11v10M16 3c-1.5 1-2.5 3-2.5 6s1 4 2.5 4v8"/></svg></div>' });
function initRestos() {
  if (restoCouche) return;
  restoCouche = L_.layerGroup();
  (window.RESTOS || []).forEach(r => { r.m = L_.marker([r.lat, r.lng], { icon: iconeResto(), title: r.nom }).bindPopup(`<h4>${esc(r.nom)}</h4>${r.ar && r.ar !== r.nom ? `<div dir="rtl" class="am">${esc(r.ar)}</div>` : ""}<p>${esc(TYR[r.type] || "")}${r.cuisine ? ", " + esc(r.cuisine) : ""}${r.horaires ? "<br>" + esc(r.horaires) : ""}</p><a class="b or" style="color:#3a1020;min-height:44px" href="${itin(r)}" target="_blank" rel="noopener">Itinéraire</a>`, { maxWidth: 250 }).addTo(restoCouche); });
}
function initCarte() {
  if (map) return;
  map = L_.map("map", { zoomControl: false, maxZoom: 19 }).setView(V.mecque.centre, V.mecque.zoom);
  L_.control.zoom({ position: "bottomleft", zoomInTitle: "Agrandir", zoomOutTitle: "Réduire" }).addTo(map);
  const plan = L_.tileLayer(ESRI + "World_Street_Map/MapServer/tile/{z}/{y}/{x}", { maxZoom: 19, attribution: CR }), sat = L_.tileLayer(ESRI + "World_Imagery/MapServer/tile/{z}/{y}/{x}", { maxZoom: 19, attribution: "Imagerie © Esri, Maxar, Earthstar Geographics" });
  [plan, sat].forEach(t => t.on("tileload", () => { fondOk = true; $("#note-carte").style.display = "none"; }));
  const f = { "Plan": plan, "Satellite": sat, "Plan hors connexion": coucheHorsLigne() };
  (navigator.onLine === false ? f["Plan hors connexion"] : plan).addTo(map);
  L_.control.layers(f, null, { position: "topright" }).addTo(map);
  map.attributionControl.addAttribution("Hors ligne © OpenStreetMap");
  setTimeout(() => { if (!fondOk && map.hasLayer(plan)) { map.removeLayer(plan); f["Plan hors connexion"].addTo(map); if (vueActive === "carte") toast("Pas de connexion : plan hors connexion affiché"); } }, 6000);
  anneaux = L_.layerGroup();
  Object.values(HARAM).forEach(h => [2, 5, 10, 15].forEach(k => {
    L_.circle([h[0], h[1]], { radius: k * 1000, fill: false, color: "#3a1020", weight: 1.6, interactive: false }).addTo(anneaux);
    L_.marker([h[0] - k / 111.2, h[1]], { interactive: false, keyboard: false, icon: L_.divIcon({ className: "", iconSize: [0, 0], html: `<div class="km">${k} km</div>` }) }).addTo(anneaux);
  }));
  if (anneauxOn) anneaux.addTo(map);
  L.forEach(l => { marqueurs[l.id] = L_.marker([l.lat, l.lng], { icon: icone(l), title: l.nom, alt: l.nom }).on("click", () => choisir(l.id)); });
  majCarte(true);
  $("#c-ville").onclick = e => { const b = e.target.closest("button"); if (!b) return; mVille = b.dataset.v; choisir(null); majCarte(true); };
  $("#c-cats").onclick = e => { const b = e.target.closest("button"); if (!b) return; if (b.dataset.r) { initRestos(); restoOn = !restoOn; restoOn ? restoCouche.addTo(map) : restoCouche.remove(); } else mCat = b.dataset.c; majCarte(); };
  $("#c-dist").onclick = () => { anneauxOn = !anneauxOn; ecrire("mm-n-distances", anneauxOn); anneauxOn ? anneaux.addTo(map) : anneaux.remove(); majCarte(); };
  $("#c-pos").onclick = localiser;
  $("#c-centre").onclick = () => majCarte(true);
}
function choisir(id) {
  if (choisi && marqueurs[choisi]) { marqueurs[choisi].setIcon(icone(parId[choisi])); marqueurs[choisi].setZIndexOffset(0); }
  choisi = id; const p = $("#pan"), l = parId[id];
  $("#v-carte").classList.toggle("avec-pan", !!l); p.hidden = !l;
  if (l) {
    marqueurs[id].setIcon(icone(l, true)); marqueurs[id].setZIndexOffset(1000);
    p.innerHTML = `<button class="x" aria-label="Fermer">×</button><div class="tt"><h2>${esc(l.nom)}</h2><p class="ar" lang="ar" dir="rtl">${esc(arabe(l))}</p></div><div class="c"><span class="im">${vignette(l)}</span><div>${distHaram(l) ? `<p class="k">${esc(distHaram(l))}</p>` : ""}<p class="r">${esc(l.resume)}</p></div></div><div class="bs"><a class="b rouge" href="#lieu-${id}">Découvrir le lieu</a><a class="b trait" href="${itin(l)}" target="_blank" rel="noopener">Itinéraire</a></div>`;
    p.scrollTop = 0; p.querySelector(".x").onclick = () => choisir(null);
  }
  map.invalidateSize();
  if (l && matchMedia("(max-width:999px)").matches) { const pt = map.latLngToContainerPoint([l.lat, l.lng]), h = $("#map").clientHeight - p.offsetHeight; if (pt.y > h - 30) map.panBy([0, pt.y - h * .62], { animate: !matchMedia("(prefers-reduced-motion:reduce)").matches }); }
}
function majCarte(recentrer) {
  $$("#c-ville button").forEach(b => b.setAttribute("aria-pressed", b.dataset.v === mVille));
  const c = $("#c-cats"), s = c.scrollLeft;
  c.innerHTML = puce("c", "", mCat, "Tout") + Object.keys(C).map(k => puce("c", k, mCat, COURT[k], `<i style="background:${C[k].coul}"></i>`)).join("") + `<button data-r="1" aria-pressed="${restoOn}"><i style="background:#c0392b"></i>Restaurants</button>`;
  c.scrollLeft = s; $("#c-dist").setAttribute("aria-pressed", anneauxOn);
  const vis = [];
  L.forEach(l => { const m = marqueurs[l.id]; if (!mCat || l.cat === mCat) { m.addTo(map); if (l.ville === mVille) vis.push([l.lat, l.lng]); } else m.remove(); });
  if (recentrer) vis.length > 1 ? map.fitBounds(vis, { paddingTopLeft: [40, 130], paddingBottomRight: [40, 80], maxZoom: 15 }) : map.setView(V[mVille].centre, V[mVille].zoom);
}
function localiser() {
  if (!navigator.geolocation) return toast("Localisation indisponible");
  toast("Recherche de votre position…");
  navigator.geolocation.getCurrentPosition(p => {
    const ll = [p.coords.latitude, p.coords.longitude];
    if (posMarq) posMarq.remove();
    posMarq = L_.circleMarker(ll, { radius: 9, color: "#fff", weight: 3, fillColor: "#2b7de9", fillOpacity: 1 }).addTo(map).bindPopup("Vous êtes ici");
    map.setView(ll, 15);
    const q = L.map(l => [l, dist(ll[0], ll[1], l.lat, l.lng)]).sort((a, b) => a[1] - b[1])[0];
    toast("Lieu le plus proche : " + q[0].nom + " (" + fmtKm(q[1]) + ")");
  }, () => toast("Position refusée ou introuvable"), { enableHighAccuracy: true, timeout: 12000 });
}
/* Carte vectorielle (MapLibre) chargée à la première ouverture ; sans WebGL, l'ancienne carte Leaflet ci-dessus */
let aFaire = null, cgl = null, glP = null;
const script = src => new Promise((ok, ko) => { const s = document.createElement("script"); s.src = RACINE + src; s.onload = ok; s.onerror = ko; document.head.appendChild(s); });
const chargerGL = () => glP || (glP = (async () => {
  try {
    if (!document.querySelector('link[href$="maplibre-gl.css"]')) { const k = document.createElement("link"); k.rel = "stylesheet"; k.href = RACINE + "lib/maplibre-gl.css"; document.head.appendChild(k); }
    await script("lib/maplibre-gl.js"); await script("lib/carte-outils.js");
    await Promise.all(["data/poi.js", "data/haram-limites.js", "data/routes-hist.js", "carte-gl.js"].filter(f => !document.querySelector(`script[src$="${f}"]`)).map(script));
    if (!window.carteGLPossible()) return null;
    return cgl = window.creerCarteGL({ L, C, V, parId, esc, att, toast, lire, ecrire, dist, fmtKm, itin, HARAM, INIT, COURT, puce, RACINE, arabe, vignette, distHaram });
  } catch (e) { console.warn("Carte vectorielle indisponible", e); return null; }
})());
const carteLeaflet = () => { $("#v-carte").classList.add("lf"); initCarte(); setTimeout(() => { map.invalidateSize(); if (aFaire) { const f = aFaire; aFaire = null; f(); } }, 60); };
vue.carte = () => { chargerGL().then(g => { if (vueActive !== "carte") return; if (!g) return carteLeaflet(); g.vue(); if (aFaire) { const f = aFaire; aFaire = null; f(g); } }); };
const voirSurCarte = l => { aFaire = g => g ? g.voirLieu(l) : (mVille = l.ville, mCat = "", majCarte(), map.setView([l.lat, l.lng], l.ville === "excursion" ? 13 : 17, { animate: false }), choisir(l.id)); location.hash = "#carte"; };
const voirResto = r => { aFaire = g => g ? g.voirResto(r) : (initRestos(), restoOn = true, restoCouche.addTo(map), choisir(null), majCarte(), map.setView([r.lat, r.lng], 18, { animate: false }), r.m.openPopup()); location.hash = "#carte"; };

/* ---------- fiche d'un lieu ---------- */
let petites = [];
/* petite carte : plan vectoriel hors connexion si possible, sinon Leaflet (repli) */
const miniCarte = (id, o, repli) => setTimeout(() => chargerGL().then(g => { const el = $("#" + id); if (!el || !el.isConnected) return; if (g) { const x = g.mini(el, o); petites.push(x); if (o.pret) o.pret(x); } else if (repli) repli(); }), 40);
const petiteCarte = (id, opt, f) => setTimeout(() => { if (!$("#" + id)) return; const m = L_.map(id, opt); petites.push(m); L_.tileLayer(ESRI + "World_Street_Map/MapServer/tile/{z}/{y}/{x}", { maxZoom: 19, attribution: CR }).addTo(m); f(m); }, 40);
vue.lieu = id => {
  const l = parId[id]; if (!l) { location.replace("#lieux"); return; }
  const meme = L.filter(x => x.ville === l.ville), i = meme.indexOf(l), prec = meme[(i - 1 + meme.length) % meme.length], suiv = meme[(i + 1) % meme.length];
  const proches = L.filter(x => x !== l).map(x => [x, entre(l, x)]).sort((a, b) => a[1] - b[1]).slice(0, 5), ph = PH[id], pal = PAL[sujetDe(l)[1]];
  const ok = x => x && x !== "—", f = (k, v) => ok(v) ? `<div><dt>${k}</dt><dd>${esc(v)}</dd></div>` : "";
  page(`<article><header class="aff" style="background:${pal[0]}">${affiche(l)}<div class="tx"><a class="rt" href="#lieux-${l.ville}">${esc(V[l.ville].nom)}, tous les lieux</a><h1>${esc(l.nom)}</h1><p class="ar" lang="ar" dir="rtl">${esc(l.ar)}</p>${l.translit && sans(l.translit) !== sans(l.nom) ? `<p style="font-weight:700;margin-top:4px">${esc(l.translit)}</p>` : ""}<p class="cat"><i class="pico" style="background:${C[l.cat].coul}">${PICTO[l.cat]}</i>${esc(C[l.cat].nom)}</p></div></header>
  <div class="act"><button class="b rouge" id="a-carte">Voir sur la carte</button><a class="b trait" href="${itin(l)}" target="_blank" rel="noopener">Itinéraire</a><button class="b trait" id="a-fav"></button><button class="b trait" id="a-vu"></button><button class="b trait" id="a-part">Copier</button></div>
  <div class="fi"><div class="col">
    <p class="chapo">${esc(l.resume)}</p>
    ${ph ? `<figure><img src="${RACINE}photos/${id}.webp" srcset="${RACINE}photos/p/${id}.webp 480w, ${RACINE}photos/${id}.webp 900w" sizes="(min-width:1000px) 640px, 100vw" alt="${att(ph.legende || l.nom)}" width="${ph.w || 900}" height="${ph.h || 600}"><figcaption>${ph.legende ? esc(ph.legende) + ". " : ""}${credit(ph)}</figcaption></figure>` : ""}
    <section><h2>Histoire</h2>${l.histoire.map(x => `<p>${esc(x)}</p>`).join("")}</section>
    ${(l.textes || []).length ? `<section><h2>Dans les textes</h2>${l.textes.map(texteHTML).join("")}</section>` : ""}
    ${(l.anecdotes || []).length ? `<section><h2>Anecdotes et curiosités</h2><ul class="puc">${l.anecdotes.map(a => `<li>${esc(a)}</li>`).join("")}</ul></section>` : ""}
    <section><h2>Sources</h2><ul class="puc" style="gap:4px;font-size:18px">${(l.sources || []).map(s => `<li>${esc(s)}</li>`).join("")}</ul></section></div>
  <div class="col"><dl class="faits">${f("Distance", distHaram(l))}${f("Époque", l.epoque)}${f("Durée", l.duree)}${f("Accès", l.acces)}${(l.chiffres || []).map(([k, v]) => f(esc(k), v)).join("")}</dl>
    <section class="sav"><h2>Ce qu’en disent les savants</h2><p>${esc(l.statut)}</p></section>
    <section><h2>Conseils de visite</h2><p>${esc(l.pratique)}</p></section>
    <section><h2>Situation</h2><div class="mini" id="mini"></div>${l.approx ? `<p style="margin-top:6px;font-size:16px;color:var(--doux)">Position indicative : l’emplacement exact peut différer de quelques centaines de mètres.</p>` : ""}</section>
    <section class="pro"><h2>À proximité</h2>${proches.map(([x, d]) => `<a href="#lieu-${x.id}"><span>${esc(x.nom)}</span><small>${fmtKm(d)}</small></a>`).join("")}</section>
    <div class="pn"><a class="b trait" href="#lieu-${prec.id}">Lieu précédent</a><a class="b encre" href="#lieu-${suiv.id}">Lieu suivant</a></div></div></div></article>${PIED()}`);
  const maj = () => { const a = favs.has(id), v = vus.has(id), x = $("#a-fav"), y = $("#a-vu"); x.textContent = a ? "Enregistré" : "Enregistrer"; y.textContent = v ? "Visité" : "Marquer visité"; x.classList.toggle("on", a); y.classList.toggle("on", v); x.setAttribute("aria-pressed", a); y.setAttribute("aria-pressed", v); };
  maj();
  $("#a-carte").onclick = () => voirSurCarte(l);
  $("#a-fav").onclick = () => { toast(basculer(favs, "mm-favs", id) ? "Ajouté à vos lieux" : "Retiré de vos lieux"); maj(); };
  $("#a-vu").onclick = () => { basculer(vus, "mm-vus", id); maj(); };
  $("#a-part").onclick = () => copier(`${l.nom} (${l.ar})\n${l.resume}\nhttps://www.google.com/maps?q=${l.lat},${l.lng}`, "Fiche copiée");
  miniCarte("mini", { centre: [l.lat, l.lng], zoom: l.ville === "excursion" ? 11 : 15.5, cooperatif: true, boutons: true, points: [{ lat: l.lat, lng: l.lng, html: `<div class="pin sel" style="background:${C[l.cat].coul}"><b>${PICTO[l.cat]}</b></div>` }] },
    () => petiteCarte("mini", { zoomControl: false, dragging: !L_.Browser.mobile, scrollWheelZoom: false, center: [l.lat, l.lng], zoom: l.ville === "excursion" ? 12 : 16 }, m => L_.marker([l.lat, l.lng], { icon: icone(l, true) }).addTo(m)));
};
async function copier(t, ok) { try { await navigator.clipboard.writeText(t); toast(ok); } catch (e) { toast("Copie impossible"); } }

/* ---------- parcours ---------- */
vue.parcours = id => {
  const p = P.find(x => x.id === id) || P[0], c = COUL[p.ville], et = p.etapes.map(i => parId[i]);
  let total = 0; for (let k = 1; k < et.length; k++) total += entre(et[k - 1], et[k]);
  page(`<div class="duo${id ? " ouvert" : ""}"><section class="g pl">${ciel("Les parcours")}${Object.keys(V).map(v => `<h2 style="color:var(--t-${{ mecque: "rouge", medine: "bleu", excursion: "violet" }[v]})">${esc(V[v].nom)}</h2>${P.filter(x => x.ville === v).map(x => { const n = x.etapes.filter(e => vus.has(e)).length; return `<a href="#parcours-${x.id}" style="--c:${COUL[v]}"${x === p ? ' aria-current="page"' : ""}><b>${esc(x.titre)}</b><small>${esc(x.duree)}, ${x.etapes.length} étapes${n ? `, ${n} visitée${n > 1 ? "s" : ""}` : ""}</small></a>`; }).join("")}`).join("")}<div style="height:24px"></div></section>
  <section class="d" style="--c:${c}"><div class="pt" style="background:${c}"><a class="retour" href="#parcours">Tous les parcours</a><h2${id ? ' role="heading" aria-level="1"' : ""}>${esc(p.titre)}</h2><p style="margin-top:10px;font-size:20px;line-height:1.4;max-width:36em">${esc(p.intro)}</p><p style="margin-top:12px;font-weight:800">${esc(p.duree)}. ${esc(p.mode)}. Environ ${fmtKm(total)} à vol d’oiseau.</p><div class="br" aria-hidden="true"></div><p id="cpt" role="status" style="margin-top:8px;font-size:18px;font-weight:700"></p></div>
  <div class="pmap" id="pmap"></div><p style="padding:14px 20px 0;font-size:18px;color:var(--doux)">Touchez un numéro pour marquer l’étape comme visitée.</p><ol class="pe">${et.map((l, k) => { const d = k < et.length - 1 ? entre(l, et[k + 1]) : null; return `<li data-id="${l.id}"><button class="n" aria-label="Étape ${k + 1}, ${att(l.nom)}, visitée">${k + 1}</button><a href="#lieu-${l.id}"><span><b>${esc(l.nom)}</b><span class="am" lang="ar" dir="rtl">${esc(arabe(l))}</span></span><p>${esc(l.resume.length > 130 ? l.resume.slice(0, l.resume.lastIndexOf(" ", 127)) + "…" : l.resume)}</p><small>${d === null ? "Fin du parcours" : d < .12 ? "Étape suivante juste à côté" : "Étape suivante à " + fmtKm(d)}</small></a></li>`; }).join("")}</ol></section></div>`);
  const maj = () => { const n = et.filter(l => vus.has(l.id)).length; $(".pt .br").innerHTML = et.map(l => `<i class="${vus.has(l.id) ? "f" : ""}"></i>`).join(""); $("#cpt").textContent = `${n} ${n > 1 ? "étapes visitées" : "étape visitée"} sur ${et.length}`; $$(".pe li").forEach(x => { const o = vus.has(x.dataset.id); x.classList.toggle("f", o); x.firstChild.setAttribute("aria-pressed", o); }); };
  maj();
  $(".pe").onclick = e => { const b = e.target.closest(".n"); if (b) { basculer(vus, "mm-vus", b.parentNode.dataset.id); maj(); } };
  if (id || matchMedia("(min-width:760px)").matches) miniCarte("pmap", { ligne: true, couleur: c, cooperatif: true, boutons: true, marge: 36, points: et.map((l, k) => ({ id: l.id, lat: l.lat, lng: l.lng, ancre: "center", html: `<div class="num" style="background:${c}" title="${att(l.nom)}">${k + 1}</div>`, clic: () => { location.hash = "#lieu-" + l.id; } })) }, () => petiteCarte("pmap", { scrollWheelZoom: false }, m => {
    const pts = et.map(l => [l.lat, l.lng]);
    L_.polyline(pts, { color: c, weight: 4, dashArray: "6 8" }).addTo(m);
    et.forEach((l, k) => L_.marker(pts[k], { title: l.nom, icon: L_.divIcon({ className: "", iconSize: [30, 30], iconAnchor: [15, 15], html: `<div class="num" style="background:${c}">${k + 1}</div>` }) }).addTo(m).bindPopup(`<b>${k + 1}. ${esc(l.nom)}</b><br><a href="#lieu-${l.id}" style="color:#9c3520">Lire la fiche</a>`));
    m.fitBounds(pts, { padding: [30, 30], maxZoom: 15 });
  }));
};

/* ---------- anecdotes ---------- */
const TONS = [["#f6b53c", "#3a1020"], ["#1d4e6b", "#fff"], ["#b8442c", "#fff"], ["#79c3d4", "#3a1020"], ["#5a2a5e", "#fff"], ["#f9ead0", "#3a1020"]];
const an = { v: "", i: 0, ordre: ANEC.map((_, i) => i) };
for (let i = an.ordre.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [an.ordre[i], an.ordre[j]] = [an.ordre[j], an.ordre[i]]; }
vue.anecdotes = () => {
  const R = an.ordre.map(i => ANEC[i]).filter(a => !an.v || a.l.ville === an.v), n = R.length, i = ((an.i % n) + n) % n, a = R[i], t = TONS[((an.i % 6) + 6) % 6], ph = PH[a.l.id];
  page(`<div class="an"><div class="vf"><div class="puces" role="group" aria-label="Ville">${puce("v", "", an.v, "Toutes")}${Object.keys(V).map(k => puce("v", k, an.v, esc(V[k].nom))).join("")}</div></div><article style="background:${t[0]};color:${t[1]}"><div class="im">${ph ? `<img src="${RACINE}photos/${a.l.id}.webp" alt="${att(ph.legende || a.l.nom)}"><span class="cr">${esc(ph.auteur || "")}, ${esc(ph.licence)}</span>` : dessin(a.l)}</div>
  <div class="x"><h1>Le saviez-vous ?</h1><div style="display:flex;justify-content:space-between;align-items:baseline;flex-wrap:wrap;gap:0 16px"><h2><a href="#lieu-${a.l.id}">${esc(a.l.nom)}</a></h2><p class="ar" lang="ar" dir="rtl">${esc(arabe(a.l))}</p></div><blockquote class="${a.x.length > 260 ? "long" : ""}" aria-live="polite">${esc(a.x)}</blockquote><p style="font-weight:700">Anecdote ${i + 1} sur ${n}</p>
  <div class="bt"><button class="b g" id="n-suiv" style="background:${t[1]};color:${t[0]}">Une autre</button><button class="b" id="n-prec" style="box-shadow:inset 0 0 0 2px">Précédente</button><a class="b" href="#lieu-${a.l.id}" style="box-shadow:inset 0 0 0 2px;color:inherit">Voir le lieu</a></div></div></article></div>`);
  const aller = (d, f) => { an.i += d; vue.anecdotes(); $(f).focus({ preventScroll: true }); };
  $("#n-suiv").onclick = () => aller(1, "#n-suiv"); $("#n-prec").onclick = () => aller(-1, "#n-prec");
  $(".an .puces").onclick = e => { const b = e.target.closest("button"); if (b) { an.v = b.dataset.v; an.i = 0; vue.anecdotes(); } };
};

/* ---------- guide ---------- */
const RUB = [["prieres", "Horaires des prières", "À La Mecque et à Médine", "#1d4e6b"], ["regles", "Règles du pèlerinage", "Ihrâm, interdits, piliers, erreurs", "#b8442c"], ["prepa", "Préparatifs", "Démarches et bagages à cocher", "#5a2a5e"], ["pratique", "Conseils pratiques", "Climat, transports, bienséances", "#8a4b12"], ["restos", "Restaurants", "Autour des deux mosquées", "#7a2230"], ["chrono", "Chronologie", "De 570 à nos jours", "#2a5a45"], ["lexique", "Lexique", "Les mots à connaître", "#3a1020"], ["favoris", "Mes lieux", "Enregistrés et visités", "#4a4168"]];
let tic;
vue.guide = arg => {
  arg = arg || "";
  if (arg === "rites-umra") return location.replace("#umra");
  if (arg === "rites" || arg === "rites-hajj") return location.replace("#hajj");
  let sous = ""; const m = /^(rites|regles|restos)-(.+)/.exec(arg); if (m) { sous = m[2]; arg = m[1] === "rites" ? "regles" : m[1]; }
  const r = RUB.find(x => x[0] === arg) || RUB[0];
  page(`<div class="duo${arg ? " ouvert" : ""}"><section class="g gl">${ciel("Le guide")}<div class="g3"><a class="t" href="#umra" style="background:var(--rouge)">Ma ʿumra</a><a class="t" href="#hajj" style="background:var(--bleu)">Le Hajj</a><a class="t" href="#kaaba" style="background:var(--ciel);color:var(--encre)">La Kaaba</a></div><nav class="gn" aria-label="Rubriques">${RUB.map(x => `<a href="#guide-${x[0]}" style="--c:${x[3]}"${x === r ? ' aria-current="page"' : ""}><b>${x[1]}</b><small>${x[2]}</small></a>`).join("")}</nav></section><section class="d gd"><a class="retour" href="#guide">Tout le guide</a><h2${arg ? ' role="heading" aria-level="1"' : ""}>${r[1]}</h2><div id="gc"></div></section></div>`);
  G[r[0]]($("#gc"), sous);
  if (r[0] === "prieres") tic = setInterval(() => { if (!pDate && $("#gc") && document.activeElement?.type !== "date") G.prieres($("#gc")); }, 300000);
};
const SRC_RITES = `<p style="margin-top:22px;font-size:17px;line-height:1.4;color:var(--doux)">Sources : le long hadith de Jâbir sur le pèlerinage d’adieu (Sahîh Muslim n° 1218), Ibn Bâz (at-Tahqîq wal-Îdâh li-kathîr min masâ’il al-hajj wal-ʿumra), Sâlih Al-Fawzân (al-Mulakhkhas al-Fiqhî, livre du Hajj). Textes arabes vérifiés sur les recueils de hadiths.</p>`;
function bloc(b) {
  if (b.t === "p") return `<p style="margin:12px 0">${esc(b.x)}</p>`;
  if (b.t === "h") return `<h4>${esc(b.x)}</h4>`;
  if (b.t === "note") return `<div class="rn">${esc(b.x)}</div>`;
  if (b.t === "texte") return texteHTML(b);
  if (b.t === "liste") return `<ul class="puc">${b.items.map(x => `<li>${esc(x)}</li>`).join("")}</ul>`;
  if (b.t === "cartes") return `<div class="rc">${b.items.map(([k, v]) => `<div><b>${esc(k)}</b><p>${esc(v)}</p></div>`).join("")}</div>`;
  if (b.t === "etapes") return `<ol class="re">${b.items.map(([k, v]) => `<li><b>${esc(k)}</b><p>${esc(v)}</p></li>`).join("")}</ol>`;
  if (b.t === "tableau") return `<div class="tab"><table class="rt3"><thead><tr>${b.entetes.map(x => `<th>${esc(x)}</th>`).join("")}</tr></thead><tbody>${b.lignes.map(l => `<tr>${l.map((x, k) => `<td data-l="${att(b.entetes[k])}">${esc(x)}</td>`).join("")}</tr>`).join("")}</tbody></table></div>`;
  return "";
}
/* compte à rebours jusqu'à la prochaine prière, chiffres qui défilent */
let cdTic, anV = "mecque", ech = null;
function chiffres(el, txt) {
  if (el.dataset.t === txt) return; el.dataset.t = txt;
  if (el.children.length !== txt.length) el.innerHTML = [...txt].map(c => /\d/.test(c) ? `<span class="rl"><span>${[...Array(10)].map((_, k) => `<i>${k}</i>`).join("")}</span></span>` : `<span class="sp">${c}</span>`).join("");
  [...txt].forEach((c, k) => { if (/\d/.test(c)) el.children[k].firstChild.style.transform = `translateY(-${+c * 10}%)`; });
}
function rebours() {
  clearInterval(cdTic);
  const maj = () => {
    const E = $$(".cd"); if (!E.length) return clearInterval(cdTic);
    const Q = window.PRIERES, n = Q.maintenant();
    E.forEach(el => {
      const v = el.dataset.v, t = Q.calc(v, n.date), p = NOMS_P.find(x => x[0] !== "lever" && t[x[0]] > n.min);
      let r = p ? t[p[0]] - n.min : (() => { const d = new Date(n.date); d.setDate(d.getDate() + 1); return Q.calc(v, d).fajr + 1440 - n.min; })();
      const s = Math.max(0, Math.round(r * 60)), hh = Math.floor(s / 3600), mm = Math.floor(s % 3600 / 60), ss = s % 60;
      chiffres(el, `${hh}:${String(mm).padStart(2, "0")}:${String(ss).padStart(2, "0")}`);
    });
  };
  maj(); cdTic = setInterval(maj, 1000);
}
/* courbe des prières sur l'année (ECharts, chargé à la demande) */
async function courbeAnnee(d) {
  const el = $("#annee"); if (!el) return;
  try { if (!window.echarts) await script("lib/echarts-guide.js"); } catch (e) { el.innerHTML = '<p style="color:var(--doux)">Courbe indisponible.</p>'; return; }
  if (!$("#annee")) return;
  const Q = window.PRIERES, an = d.getFullYear(), jours = [];
  for (let x = new Date(an, 0, 1, 12); x.getFullYear() === an; x.setDate(x.getDate() + 1)) jours.push(new Date(x));
  const T = jours.map(x => Q.calc(anV, x)), sombre = getComputedStyle(document.documentElement).colorScheme === "dark";
  const coul = { fajr: "#5a2a5e", lever: "#e0a32e", dhuhr: "#b8442c", asr: "#d9733b", maghrib: "#1d4e6b", isha: "#2a5a45" };
  const txt = sombre ? "#fbeedd" : "#3a1020", grille = sombre ? "#53303d" : "#e8dcc6";
  const auj = jours.findIndex(x => x.toDateString() === d.toDateString());
  if (ech) { try { ech.dispose(); } catch (e) {} }
  ech = window.echarts.init(el, null, { renderer: "svg" });
  ech.setOption({
    animationDuration: doux() ? 700 : 0, textStyle: { fontFamily: getComputedStyle(document.body).fontFamily, color: txt },
    grid: { left: 44, right: 12, top: 56, bottom: 30 },
    legend: { top: 0, textStyle: { color: txt, fontSize: 14 }, itemWidth: 14, itemHeight: 8, icon: "roundRect" },
    tooltip: { trigger: "axis", valueFormatter: v => Q.hm(v * 60), backgroundColor: sombre ? "#2c131e" : "#fff", borderColor: grille, textStyle: { color: txt } },
    xAxis: { type: "category", data: jours.map(x => x.toLocaleDateString("fr-FR", { day: "numeric", month: "short" })), axisLabel: { color: txt, interval: k => jours[k].getDate() === 1, formatter: (v, k) => jours[k].toLocaleDateString("fr-FR", { month: "short" }) }, axisTick: { show: false }, axisLine: { lineStyle: { color: grille } } },
    yAxis: { type: "value", min: 4, max: 21, interval: 2, axisLabel: { color: txt, formatter: v => v + " h" }, splitLine: { lineStyle: { color: grille } } },
    series: NOMS_P.map(([k, n]) => ({ name: n === "Lever du soleil" ? "Lever" : n, type: "line", showSymbol: false, smooth: true, lineStyle: { width: 2.4, color: coul[k] }, itemStyle: { color: coul[k] }, data: T.map(t => +(t[k] / 60).toFixed(3)),
      markLine: k === "fajr" && auj >= 0 ? { silent: true, symbol: "none", label: { show: false }, lineStyle: { color: txt, type: "dashed" }, data: [{ xAxis: auj }] } : undefined }))
  });
  addEventListener("resize", () => ech && ech.resize(), { once: true });
}
let pDate = null, coches = new Set(lire("mm-prepa", [])), profil = lire("mm-profil", ""), rVille = "mecque", rType = "";
const G = {
  prieres(e) {
    const Q = window.PRIERES, now = Q.maintenant(), d = pDate || now.date, auj = !pDate, decal = Math.round((-new Date().getTimezoneOffset() / 60 - 3) * 60);
    const iso = d.getFullYear() + "-" + String(d.getMonth() + 1).padStart(2, "0") + "-" + String(d.getDate()).padStart(2, "0");
    const carte = v => { const t = Q.calc(v, d), p = auj ? prochaine(v) : null, auj2 = p && t[p.cle] > now.min;
      return `<div class="ho"><h3>${esc(Q.VILLES_P[v].nom)}</h3><p class="pc">${p ? `<span>${esc(p.nom)} dans</span> <span class="cd" data-v="${v}" aria-label="${att(p.dans)}"></span>` : ""}</p><ul>${NOMS_P.map(([k, f, a]) => `<li class="${auj2 && p.cle === k ? "p" : ""}"><span>${f}</span><span class="am" lang="ar" dir="rtl" style="font-weight:400">${a}</span><span class="t">${Q.hm(t[k])}${decal ? `<small>${Q.hm(t[k] + decal)} ici</small>` : ""}</span></li>`).join("")}</ul></div>`; };
    const sem = [...Array(7)].map((_, i) => { const x = new Date(d); x.setDate(x.getDate() + i); return x; });
    e.innerHTML = `<p style="font-size:20px;font-weight:700">${d.toLocaleDateString("fr-FR", { weekday: "long", day: "numeric", month: "long", year: "numeric" }).replace(/^./, c => c.toUpperCase())}${Q.hijri(d) ? ", " + esc(Q.hijri(d)) : ""}</p>${auj ? `<p>Il est ${Q.hm(now.min)} en Arabie saoudite.</p>` : ""}
    <div class="jr"><button id="p-prec" aria-label="Jour précédent">‹</button><input type="date" id="p-date" value="${iso}" aria-label="Choisir un jour"><button id="p-suiv" aria-label="Jour suivant">›</button></div>${auj ? "" : `<p style="margin:-6px 0 16px"><button class="b trait" id="p-auj">Revenir à aujourd’hui</button></p>`}
    <div class="cx">${carte("mecque")}${carte("medine")}</div>
    ${["mecque", "medine"].map(v => `<h4>${esc(Q.VILLES_P[v].nom)}, sept jours</h4><div class="tab"><table><thead><tr><th>Jour</th>${NOMS_P.map(n => `<th>${n[1] === "Lever du soleil" ? "Lever" : n[1]}</th>`).join("")}</tr></thead><tbody>${sem.map(x => { const t = Q.calc(v, x); return `<tr><td style="white-space:nowrap">${x.toLocaleDateString("fr-FR", { weekday: "short", day: "numeric", month: "short" })}</td>${NOMS_P.map(n => `<td>${Q.hm(t[n[0]])}</td>`).join("")}</tr>`; }).join("")}</tbody></table></div>`).join("")}
    <h4>Sur toute l’année</h4><div class="seg deux" id="an-v" role="group" aria-label="Ville" style="margin-bottom:8px">${["mecque", "medine"].map(k => `<button data-av="${k}" aria-pressed="${k === anV}">${esc(Q.VILLES_P[k].nom)}</button>`).join("")}</div><div id="annee" class="annee" role="img" aria-label="Courbe des heures de prière sur l’année"></div><p style="font-size:16px;color:var(--doux);margin:0">Heures d’Arabie saoudite. Le trait pointillé marque la date choisie.</p>
    <p style="margin-top:16px;font-size:17px;line-height:1.4;color:var(--doux)">Calcul hors connexion selon la méthode Umm al-Qura (calendrier officiel saoudien) : fajr à 18,5°, ʿichâ’ 90 minutes après le maghrib (120 minutes en Ramadan). Les heures de l’adhân dans les deux mosquées peuvent différer de quelques minutes : suivez l’adhân sur place.</p>`;
    const aller = n => { const x = new Date(d); x.setDate(x.getDate() + n); pDate = x; G.prieres(e); };
    $("#p-prec").onclick = () => aller(-1); $("#p-suiv").onclick = () => aller(1);
    $("#p-date").onchange = x => { if (x.target.value) { pDate = new Date(x.target.value + "T12:00:00"); G.prieres(e); } };
    if ($("#p-auj")) $("#p-auj").onclick = () => { pDate = null; G.prieres(e); };
    $("#an-v").onclick = x => { const b = x.target.closest("button"); if (!b) return; anV = b.dataset.av; $$("#an-v button").forEach(y => y.setAttribute("aria-pressed", y === b)); courbeAnnee(d); };
    courbeAnnee(d); rebours();
  },
  regles(e, s) { e.innerHTML = window.RITES.filter(r => r.id !== "umra" && r.id !== "hajj").map((r, i) => `<details${(s ? r.id === s : !i) ? " open" : ""}><summary>${esc(r.titre)}</summary><div><p style="font-weight:700">${esc(r.sous)}</p>${r.blocs.map(bloc).join("")}</div></details>`).join("") + SRC_RITES; },
  prepa(e) {
    const Z = window.PREPARATIFS, vis = i => !i[2] || !profil || i[2] === profil, tous = Z.flatMap(g => g.items.filter(vis)), n = tous.filter(i => coches.has(i[0])).length;
    e.innerHTML = `<p>Vos cases restent enregistrées sur ce téléphone.</p><div class="seg" role="group" aria-label="Profil" style="max-width:480px">${[["", "Tout"], ["h", "Homme"], ["f", "Femme"]].map(([k, t]) => `<button data-p="${k}" aria-pressed="${k === profil}">${t}</button>`).join("")}</div><p class="t" role="status" style="font-size:25px;margin-top:20px">${n} sur ${tous.length} prêts</p><div class="pb" aria-hidden="true"><i style="width:${(n / tous.length * 100).toFixed(1)}%"></i></div>${Z.map(g => `<h4>${esc(g.titre)}</h4>${g.items.filter(vis).map(([id, t]) => `<label class="co"><input type="checkbox" data-id="${id}"${coches.has(id) ? " checked" : ""}><span>${esc(t)}</span></label>`).join("")}`).join("")}<p style="margin-top:22px;display:flex;gap:8px;flex-wrap:wrap"><button class="b trait" id="p-raz">Tout décocher</button><a class="b rouge" href="#guide-regles">Revoir les règles</a></p>`;
    e.onchange = x => { const c = x.target; if (!c.dataset.id) return; basculer(coches, "mm-prepa", c.dataset.id); const y = scrollY; G.prepa(e); scrollTo(0, y); const f = e.querySelector(`[data-id="${c.dataset.id}"]`); if (f) f.focus({ preventScroll: true }); };
    e.querySelector(".seg").onclick = x => { const b = x.target.closest("button"); if (b) { profil = b.dataset.p; ecrire("mm-profil", profil); G.prepa(e); } };
    $("#p-raz").onclick = x => { if (x.target.dataset.ok) { coches.clear(); ecrire("mm-prepa", []); G.prepa(e); } else { x.target.dataset.ok = 1; x.target.textContent = "Confirmer : tout décocher"; } };
  },
  pratique(e) { e.innerHTML = window.PRATIQUE.map((s, i) => `<details${i ? "" : " open"}><summary>${esc(s.titre)}</summary><div><ul class="puc">${s.points.map(p => `<li>${esc(p)}</li>`).join("")}</ul></div></details>`).join(""); },
  restos(e, v) {
    if (HARAM[v]) rVille = v;
    const h = HARAM[rVille], R = (window.RESTOS || []).filter(r => r.ville === rVille && (!rType || r.type === rType)).map(r => [r, dist(h[0], h[1], r.lat, r.lng)]).sort((a, b) => a[1] - b[1]);
    e.innerHTML = `<div class="seg deux" role="group" aria-label="Ville">${["mecque", "medine"].map(k => `<button data-v="${k}" aria-pressed="${k === rVille}">${esc(V[k].nom)}</button>`).join("")}</div><div class="seg" role="group" aria-label="Type" style="grid-template-columns:repeat(4,minmax(0,1fr));max-width:620px">${[["", "Tout"], ["restaurant", "Restau­rants"], ["fast_food", "Rapide"], ["cafe", "Cafés"]].map(([k, t]) => `<button data-t="${k}" aria-pressed="${k === rType}" style="font-size:16px">${t}</button>`).join("")}</div><p role="status" style="margin:16px 0 4px;font-weight:800">${R.length} adresses, de la plus proche à la plus éloignée</p><div class="cx" style="gap:0 36px">${R.map(([r, d]) => `<button class="rs" data-id="${att(r.id)}"><span><b>${esc(r.nom)}</b><small>${esc(TYR[r.type] || "")}${r.cuisine ? ", " + esc(r.cuisine) : ""}${r.horaires ? ". " + esc(r.horaires) : ""}</small></span><span>${fmtKm(d)}</span></button>`).join("")}</div><p style="margin-top:16px;font-size:17px;line-height:1.4;color:var(--doux)">Données issues d’OpenStreetMap (© contributeurs OpenStreetMap, licence ODbL), relevées en ${esc(window.RESTOS_DATE || "décembre 2026")}. Les établissements ouvrent et ferment souvent : vérifiez sur place.</p>`;
    e.onclick = x => { const b = x.target.closest("button"); if (!b) return; if (b.dataset.id) return voirResto(window.RESTOS.find(r => r.id === b.dataset.id)); if (b.dataset.v) rVille = b.dataset.v; else if (b.dataset.t !== undefined) rType = b.dataset.t; G.restos(e); };
  },
  chrono(e) {
    // frise par grandes époques (année de l'Hégire, négative avant)
    const an = x => { const n = parseInt(x.h, 10) || 0; return /av/.test(x.h) ? -n : n; };
    const ERES = [["À La Mecque, avant l’Hégire", "#b8442c", -1e4, 0], ["À Médine, au temps du Prophète ﷺ", "#1d4e6b", 1, 11], ["Les califes bien guidés", "#5a2a5e", 11.5, 40], ["Les siècles suivants", "#8a4b12", 41, 1343], ["Le royaume saoudien", "#2a5a45", 1344, 1e4]];
    e.innerHTML = `<div class="fr">${ERES.map(([t, c, a, b]) => { const X = window.CHRONO.filter(x => { const n = an(x); return n >= a && n <= b; }); return X.length ? `<section class="ere" style="--c:${c}"><h3>${esc(t)}</h3><ol>${X.map(x => `<li><a href="#lieu-${x.lieu}"><span class="d"><b>${esc(x.an)}</b><small>${esc(x.h)}</small></span><span class="x">${esc(x.t)}<small><i class="pico" style="background:${C[parId[x.lieu].cat].coul}">${PICTO[parId[x.lieu].cat]}</i><span>${esc(parId[x.lieu].nom)}</span></small></span></a></li>`).join("")}</ol></section>` : ""; }).join("")}</div>`;
  },
  lexique(e) { e.innerHTML = `<dl class="lx">${window.LEXIQUE.map(([f, a, d]) => `<div><dt><span>${esc(f)}</span><span class="am" lang="ar" dir="rtl">${esc(a)}</span></dt><dd>${esc(d)}</dd></div>`).join("")}</dl>`; },
  favoris(e) {
    const f = L.filter(l => favs.has(l.id)), v = L.filter(l => vus.has(l.id));
    e.innerHTML = `<p class="t" style="font-size:31px">${v.length} ${v.length > 1 ? "lieux visités" : "lieu visité"} sur ${L.length}</p><div class="pb" aria-hidden="true"><i style="width:${v.length / L.length * 100}%"></i></div><h4>Enregistrés</h4>${f.length ? `<ul class="lg" style="grid-template-columns:minmax(0,1fr)">${f.map(ligne).join("")}</ul>` : vide("Aucun lieu enregistré pour l’instant", "Touchez « Enregistrer » sur une fiche pour la retrouver ici, même hors connexion.")}${v.length ? `<h4>Visités</h4><ul class="lg" style="grid-template-columns:minmax(0,1fr)">${v.map(ligne).join("")}</ul>` : ""}<p style="margin-top:20px"><a class="b or" href="#lieux">Voir tous les lieux</a></p>`;
  }
};

/* ---------- ʿumra : sept étapes, deux compteurs, tout est gardé si l'appli se ferme ---------- */
const U = window.RITES.find(r => r.id === "umra"), US = U.blocs.find(b => b.t === "etapes").items, UT = U.blocs.filter(b => b.t === "texte");
const UTEX = { 0: [0], 2: [1], 4: [2, 3], 6: [4] }, UREST = [...UT.filter((_, i) => !Object.values(UTEX).flat().includes(i)), ...U.blocs.filter(b => b.t === "note")];
let um = lire("mm-n-umra", { e: 0, c: {} });
vue.umra = () => {
  const e = um.e, [t, x] = US[e], k = um.c[e] || 0, cpt = e === 2 || e === 5, pt = a => `${(-84 * Math.sin(a)).toFixed(1)} ${(-84 * Math.cos(a)).toFixed(1)}`, p = Math.PI * 2 / 7, garder = () => ecrire("mm-n-umra", um);
  page(`<div class="um"><ol>${US.map((s, i) => `<li><button data-e="${i}"${i === e ? ' aria-current="step"' : ""}><span class="t">${i + 1}</span>${esc(s[0])}</button></li>`).join("")}</ol><section class="e"><p style="font-size:20px;font-weight:700">Étape ${e + 1} sur 7</p><div class="pg" aria-hidden="true">${US.map((_, i) => `<i class="${i <= e ? "f" : ""}"></i>`).join("")}</div><h1>${esc(t)}</h1>
  ${cpt ? `<div class="kp"><div class="an7"><svg viewBox="-100 -100 200 200" aria-hidden="true">${US.map((_, i) => `<path d="M${pt(i * p + .06)}A84 84 0 0 0 ${pt((i + 1) * p - .06)}" fill="none" stroke="${i < k ? "#f6b53c" : "rgba(58,16,32,.45)"}" stroke-width="18"/>`).join("")}</svg><p class="t" role="status" aria-label="${k} ${e === 2 ? "tours" : "trajets"} sur 7">${k}</p></div><div class="bb"><button class="b or plus" id="u-plus"${k === 7 ? " disabled" : ""}>${k === 7 ? "Les sept sont faits" : e === 2 ? "Tour terminé" : "Trajet terminé"}</button><button class="b bl" id="u-moins"${k ? "" : " disabled"}>Enlever un</button></div></div>${e === 5 && k < 7 ? `<p style="margin-top:12px;font-weight:700">${k % 2 ? "Maintenant : de Marwa vers Safâ" : "Maintenant : de Safâ vers Marwa"}</p>` : ""}` : ""}
  <p class="ex">${esc(x)}</p>${(UTEX[e] || []).length ? `<div class="inv">${UTEX[e].map(i => texteHTML(UT[i])).join("")}</div>` : ""}${e === 6 ? `<div class="inv"><h2 style="font-size:27px">À savoir</h2>${UREST.map(bloc).join("").replace(/class="rn"/g, 'style="border-top:1px solid #dcc29c;padding-top:12px"')}</div>` : ""}
  <div class="av"><button class="b bl" id="u-av"${e ? "" : " disabled style=\"opacity:.45\""}>Retour</button><button class="b bn" id="u-ap">${e === 6 ? "Recommencer à zéro" : "Étape suivante"}</button></div></section></div>`);
  const aller = n => { um.e = n; garder(); vue.umra(); scrollTo(0, 0); };
  $(".um ol").onclick = z => { const b = z.target.closest("button"); if (b) aller(+b.dataset.e); };
  $("#u-av").onclick = () => aller(Math.max(0, e - 1));
  $("#u-ap").onclick = z => { if (e < 6) return aller(e + 1); if (z.target.dataset.ok) { um = { e: 0, c: {} }; aller(0); } else { z.target.dataset.ok = 1; z.target.textContent = "Confirmer : tout remettre à zéro"; } };
  const compter = d => { um.c[e] = Math.max(0, Math.min(7, k + d)); garder(); if (reg.vibre && navigator.vibrate) try { navigator.vibrate(um.c[e] === 7 ? [80, 60, 160] : 60); } catch (z) {} const y = scrollY; vue.umra(); scrollTo(0, y); const f = $(d > 0 ? "#u-plus" : "#u-moins"); if (f && !f.disabled) f.focus({ preventScroll: true }); };
  if (cpt) { $("#u-plus").onclick = z => { if (z.timeStamp - (vue.umra.t || 0) < 700) return; vue.umra.t = z.timeStamp; compter(1); }; $("#u-moins").onclick = () => compter(-1); }
};

/* ---------- Hajj ---------- */
const HB = window.RITES.find(r => r.id === "hajj").blocs, HJ = [];
HB.forEach(b => b.t === "jour" ? HJ.push({ ...b, tx: [] }) : HJ[HJ.length - 1].tx.push(b));
const HA = [["8", 1, 34, 0], ["9", 3, 108, 1], ["Nuit", 2, 182, 2], ["10", 1, 256, 3, [0, 1, 2, 4], 1], ["10", 0, 312, 3, [3], 0, "La Mecque, tawâf de l’ifâda"], ["11-13", 1, 376, 4], ["Adieu", 0, 440, 5]].map(([k, c, y, j, it, tx, n]) => { const J = HJ[j]; return { k, x: [52, 147, 242, 337][c], y, j: J.j, n: n || J.n, lieu: n ? "kaaba" : J.lieu, it: it ? J.items.filter((_, i) => it.includes(i)) : J.items, tx: tx === 0 ? [] : J.tx }; });
let hi = 0;
vue.hajj = () => {
  const a = HA[hi];
  page(`<div class="hj"><section class="g1"><h1>Le Hajj, jour par jour</h1><div class="no">${[["La Mecque", "مكة"], ["Minâ", "منى"], ["Muzdalifa", "مزدلفة"], ["ʿArafât", "عرفات"]].map(([f, r]) => `<span>${f}<span class="ar" lang="ar" dir="rtl">${r}</span></span>`).join("")}</div><div class="dia"><svg viewBox="0 0 390 474" fill="none" aria-hidden="true">${[[52, "#f9ead0"], [147, "#fbdca0"], [242, "#f8c9a4"], [337, "#f6b53c"]].map(([x, c]) => `<path d="M${x - 40} 0h80v474h-80z" fill="${c}"/>`).join("")}<path d="M147 34V59Q147 71 159 71H325Q337 71 337 83V133Q337 145 325 145H254Q242 145 242 157V207Q242 219 230 219H159Q147 219 147 231V272Q147 284 135 284H64Q52 284 52 296V332Q52 344 64 344H135Q147 344 147 356V396Q147 408 135 408H64Q52 408 52 420V440" stroke="#b8442c" stroke-width="11"/></svg>${HA.map((s, i) => `<button data-i="${i}" aria-pressed="${i === hi}" aria-label="${att(s.j + ", " + s.n)}" style="left:${s.x / 3.9}%;top:${s.y / 4.74}%">${s.k}</button>`).join("")}</div></section>
  <section class="f" id="hd"><p class="j">${esc(a.j)}</p><h2>${esc(a.n)}</h2><ul class="puc">${a.it.map(x => `<li>${esc(x)}</li>`).join("")}</ul>${a.tx.map(bloc).join("")}<p style="margin-top:14px;display:flex;gap:8px;flex-wrap:wrap"><a class="b" href="#lieu-${a.lieu}" style="background:#fff;color:#1d4e6b">${esc(parId[a.lieu].nom)}</a>${hi < 6 ? `<button class="b or" id="h-suiv">Suite : ${esc(HA[hi + 1].k === "Adieu" ? "l’adieu" : HA[hi + 1].k === "Nuit" ? "la nuit" : "le " + HA[hi + 1].k)}</button>` : `<a class="b or" href="#guide-regles-piliers">Piliers et obligations</a>`}</p>${SRC_RITES.replace("var(--doux)", "#d5e4ec")}</section></div>`);
  const aller = (i, bas) => { hi = i; const y = scrollY; vue.hajj(); scrollTo(0, y); if (bas) $("#hd").scrollIntoView({ block: "start" }); };
  $(".dia").onclick = e => { const b = e.target.closest("button"); if (b) { aller(+b.dataset.i); $(`.dia [data-i="${hi}"]`).focus({ preventScroll: true }); } };
  if ($("#h-suiv")) $("#h-suiv").onclick = () => aller(hi + 1, true);
};

/* ---------- autour de la Kaaba (schéma sans échelle) ---------- */
const KA = [["La Pierre noire", "الحجر الأسود", "Enchâssée dans l’angle est, à environ 1,5 m du sol. Elle marque le début et la fin de chaque tour.", 46.67, 62.61, "hajar-aswad"], ["La porte et le Multazam", "الملتزم", "Le Multazam est la portion de mur comprise entre la Pierre noire et la porte de la Kaaba.", 59.62, 47.26, "multazam"], ["Le Hijr Ismâʿîl", "حجر إسماعيل", "L’espace en demi-cercle, bordé d’un muret : une partie appartient à la Kaaba elle-même.", 79.85, 34.76, "hijr-ismail"], ["Maqâm Ibrâhîm", "مقام إبراهيم", "La pierre sur laquelle Ibrâhîm se tenait pour élever les murs de la Kaaba.", 83.82, 63.11, "maqam-ibrahim"], ["L’angle yéménite", "الركن اليماني", "On le touche de la main durant le tawâf, si possible, sans l’embrasser.", 22.46, 49, "multazam"]];
let ki = 0;
vue.kaaba = () => {
  const c = KA[ki];
  page(`<div class="ka"><section class="g1"><h1>Autour de la Kaaba</h1><p>Schéma, sans échelle exacte. La flèche suit le sens du tawâf.</p><div class="ko"><svg viewBox="0 200 390 380" aria-hidden="true"><path d="M408.7 274.1L384.5 261.5L358.2 250.5L330.0 241.1L300.3 233.5L269.4 227.7L237.5 223.8L205.2 221.8L172.7 221.8L140.3 223.8L108.5 227.7L77.5 233.5L47.8 241.1L19.6 250.5L-6.7 261.5L-30.9 274.1L-52.6 288.1L-71.8 303.3L-88.0 319.5L-101.3 336.7L-111.3 354.6L-118.1 372.9L-121.5 391.6L-121.5 410.4L-118.1 429.1L-111.3 447.5L-101.3 465.3L-88.0 482.5L-71.8 498.7L-52.6 513.9L-30.9 527.9L-6.7 540.5L19.6 551.5L47.8 560.9L77.5 568.5L108.5 574.4L140.3 578.3L172.7 580.2L205.2 580.2L237.5 578.3L269.4 574.4L300.3 568.5L330.0 560.9L358.2 551.5L384.5 540.5L408.7 527.9L430.5 513.9L449.6 498.7L465.9 482.5L479.1 465.3L489.2 447.5L495.9 429.1L499.3 410.4L499.3 391.6L495.9 372.9L489.2 354.6L479.1 336.7L465.9 319.5L449.6 303.3L430.5 288.1Z" fill="#fdf3df" stroke="#dcbf8a" stroke-width="1"></path><path d="M372.1 295.3L351.9 284.8L330.0 275.6L306.5 267.8L281.7 261.4L256.0 256.5L229.4 253.3L202.5 251.7L175.4 251.7L148.4 253.3L121.9 256.5L96.1 261.4L71.3 267.8L47.8 275.6L25.9 284.8L5.8 295.3L-12.4 306.9L-28.3 319.6L-41.9 333.1L-52.9 347.4L-61.3 362.3L-66.9 377.6L-69.8 393.2L-69.8 408.8L-66.9 424.4L-61.3 439.7L-52.9 454.6L-41.9 468.9L-28.3 482.5L-12.4 495.1L5.8 506.8L25.9 517.2L47.8 526.4L71.3 534.3L96.1 540.6L121.9 545.5L148.4 548.7L175.4 550.4L202.5 550.4L229.4 548.7L256.0 545.5L281.7 540.6L306.5 534.3L330.0 526.4L351.9 517.2L372.1 506.8L390.2 495.1L406.2 482.5L419.7 468.9L430.7 454.6L439.1 439.7L444.8 424.4L447.6 408.8L447.6 393.2L444.8 377.6L439.1 362.3L430.7 347.4L419.7 333.1L406.2 319.6L390.2 306.9Z" fill="#f7e2bb" stroke="#dcbf8a" stroke-width="1"></path><path d="M335.4 316.4L319.3 308.0L301.8 300.7L283.0 294.4L263.2 289.3L242.6 285.4L221.3 282.8L199.8 281.5L178.1 281.5L156.5 282.8L135.3 285.4L114.7 289.3L94.8 294.4L76.1 300.7L58.5 308.0L42.4 316.4L27.9 325.7L15.1 335.8L4.3 346.7L-4.5 358.1L-11.2 370.0L-15.8 382.3L-18.0 394.7L-18.0 407.3L-15.8 419.7L-11.2 432.0L-4.5 443.9L4.3 455.3L15.1 466.2L27.9 476.3L42.4 485.6L58.5 494.0L76.1 501.3L94.8 507.6L114.7 512.7L135.3 516.6L156.5 519.2L178.1 520.5L199.8 520.5L221.3 519.2L242.6 516.6L263.2 512.7L283.0 507.6L301.8 501.3L319.3 494.0L335.4 485.6L350.0 476.3L362.7 466.2L373.6 455.3L382.4 443.9L389.1 432.0L393.6 419.7L395.9 407.3L395.9 394.7L393.6 382.3L389.1 370.0L382.4 358.1L373.6 346.7L362.7 335.8L350.0 325.7Z" fill="#fdf3df" stroke="#dcbf8a" stroke-width="1"></path><path d="M308.2 394.2L314.7 389.9L320.3 385.1L324.6 380.0L327.8 374.5L329.8 368.9L330.4 363.2L329.8 357.4L327.8 351.8L324.6 346.4L320.3 341.2L314.7 336.5L308.2 332.1L300.7 328.4L292.4 325.2L283.5 322.6L274.1 320.8L264.4 319.7L254.4 319.3L244.5 319.7L234.8 320.8L225.4 322.6L216.5 325.2L208.2 328.4L200.7 332.1L210.5 322.8L216.6 319.7L223.4 317.0L230.7 315.0L238.4 313.5L246.3 312.5L254.4 312.2L262.6 312.5L270.5 313.5L278.2 315.0L285.5 317.0L292.3 319.7L298.4 322.8L303.8 326.3L308.3 330.2L311.9 334.4L314.5 338.8L316.1 343.4L316.6 348.1L316.1 352.8L314.5 357.4L311.9 361.9L308.3 366.1L303.8 370.0L298.4 373.5Z" fill="#aeb9be"></path><path d="M308.2 379.1L314.7 374.8L320.3 370.1L324.6 364.9L327.8 359.5L329.8 353.9L330.4 348.1L329.8 342.4L327.8 336.8L324.6 331.3L320.3 326.2L314.7 321.4L308.2 317.1L300.7 313.3L292.4 310.1L283.5 307.6L274.1 305.8L264.4 304.6L254.4 304.3L244.5 304.6L234.8 305.8L225.4 307.6L216.5 310.1L208.2 313.3L200.7 317.1L210.5 322.8L216.6 319.7L223.4 317.0L230.7 315.0L238.4 313.5L246.3 312.5L254.4 312.2L262.6 312.5L270.5 313.5L278.2 315.0L285.5 317.0L292.3 319.7L298.4 322.8L303.8 326.3L308.3 330.2L311.9 334.4L314.5 338.8L316.1 343.4L316.6 348.1L316.1 352.8L314.5 357.4L311.9 361.9L308.3 366.1L303.8 370.0L298.4 373.5Z" fill="#ffffff" stroke="#7f8b91" stroke-width="1"></path><path d="M298.4 373.5L303.8 370.0L308.3 366.1L311.9 361.9L314.5 357.4L316.1 352.8L316.6 348.1L316.1 343.4L314.5 338.8L311.9 334.4L308.3 330.2L303.8 326.3L298.4 322.8L298.4 337.8L303.8 341.3L308.3 345.2L311.9 349.4L314.5 353.9L316.1 358.5L316.6 363.2L316.1 367.9L314.5 372.5L311.9 376.9L308.3 381.1L303.8 385.0L298.4 388.6Z" fill="#d3dbde"></path><path d="M182.0 452.0L100.6 405.0L100.6 405.0L182.0 452.0Z" fill="#fff"></path><path d="M182.0 452.0L100.6 405.0L100.6 282.8L182.0 329.8Z" fill="#1b1a1d"></path><path d="M182.0 452.0L277.2 397.0L277.2 274.8L182.0 329.8Z" fill="#0c0b0d"></path><path d="M182.0 329.8L277.2 274.8L195.8 227.8L100.6 282.8Z" fill="#d8dcdd" stroke="#0c0b0d" stroke-width="1.5"></path><path d="M182.0 371.2L100.6 324.2L100.6 313.8L182.0 360.8Z" fill="#dba436"></path><path d="M182.0 452.0L100.6 405.0L100.6 398.4L182.0 445.4Z" fill="#c9d0d3"></path><path d="M182.0 371.2L277.2 316.2L277.2 305.8L182.0 360.8Z" fill="#dba436"></path><path d="M182.0 452.0L277.2 397.0L277.2 390.4L182.0 445.4Z" fill="#c9d0d3"></path><path d="M198.3 423.8L215.4 413.9L215.4 380.1L198.3 390.0Z" fill="#dba436"></path><path d="M206.8 417.0L206.8 386.9Z" stroke="#7a5510" stroke-width="1.2"></path><path d="M287.8 466.1L274.0 458.1L274.0 435.6L287.8 443.5Z" fill="#e3b553"></path><path d="M287.8 466.1L301.7 458.1L301.7 435.6L287.8 443.5Z" fill="#c08a22"></path><path d="M287.8 443.5L301.7 435.6L287.8 420.5Z" fill="#c08a22"></path><path d="M287.8 443.5L274.0 435.6L287.8 420.5Z" fill="#f0cd7c"></path><path d="M114.5 493.2L122.9 495.3L131.6 497.2L140.4 498.8L149.3 500.1L158.3 501.2L167.5 501.9L176.6 502.5L185.8 502.7L195.1 502.6L204.3 502.3L213.4 501.7L222.5 500.8L231.5 499.7L240.4 498.3L249.2 496.6L257.7 494.6L266.1 492.4L274.3 490.0L282.3 487.2L289.9 484.3L297.4 481.1L304.5 477.8L311.3 474.2L317.7 470.4L323.8 466.4L329.6 462.2L334.9 457.9" fill="none" stroke="#b8442c" stroke-width="4" stroke-linecap="round"></path><path d="M344.4 450.6L335.1 466.9L326.3 455.3Z" fill="#b8442c"></path></svg>${KA.map((q, i) => `<button data-i="${i}" aria-pressed="${i === ki}" aria-label="${att(q[0])}" style="left:${q[3]}%;top:${q[4]}%"><span>${i + 1}</span></button>`).join("")}</div></section><section class="f"><div aria-live="polite"><p class="ar" lang="ar" dir="rtl">${c[1]}</p><h2>${c[0]}</h2><p>${esc(c[2])}</p><p><a href="#lieu-${c[5]}" style="display:inline-flex;min-height:44px;align-items:center;font-weight:800">Lire la fiche</a></p></div><ol>${KA.map((q, i) => `<li><button data-i="${i}" aria-pressed="${i === ki}"><span class="t">${i + 1}</span>${q[0]}</button></li>`).join("")}</ol></section></div>`);
  $(".ka").onclick = e => { const b = e.target.closest("[data-i]"); if (!b) return; const dans = b.closest(".ko") ? ".ko" : "ol"; ki = +b.dataset.i; const y = scrollY; vue.kaaba(); scrollTo(0, y); $(`.ka ${dans} [data-i="${ki}"]`).focus({ preventScroll: true }); };
};

/* ---------- réglages ---------- */
const reg = Object.assign({ ar: 1, tx: 0, anim: true, ecran: true, vibre: true }, lire("mm-n-reglages", {}));
/* style de l'interface : Apple (ios), Google (md) ou d'origine */
function styleVoulu() { const y = lire("mm-style", "auto"); return y === "auto" ? (/iPhone|iPad|iPod|Macintosh/.test(navigator.userAgent) ? "ios" : "md") : y; }
function couleurBarre() {
  const m = document.querySelector('meta[name="theme-color"]'); if (!m) return;
  const r = document.documentElement; m.content = r.classList.contains("ad") ? getComputedStyle(document.body).backgroundColor : "#3a1020";
}
function appliquer() {
  const t = lire("mm-theme", "auto"), r = document.documentElement, y = styleVoulu();
  r.classList.toggle("ad", y === "ios" || y === "md"); r.classList.toggle("ios", y === "ios"); r.classList.toggle("md", y === "md");
  requestAnimationFrame(couleurBarre);
  t === "light" || t === "dark" ? r.dataset.theme = t : delete r.dataset.theme;
  r.style.setProperty("--ar", [27, 32, 41][reg.ar] + "px");
  r.style.setProperty("--zoom", [1, 1.12, 1.25][reg.tx] || 1);
  r.classList.toggle("sans-anim", reg.anim === false);
}
appliquer();
vue.reglages = () => {
  const v = window.APP_VERSION, t = lire("mm-theme", "auto"), ids = Object.keys(PH).filter(i => parId[i]);
  const seg = (a, x, L) => `<div class="seg" role="group">${L.map(([k, n]) => `<button data-${a}="${k}" aria-pressed="${String(k) === String(x)}">${n}</button>`).join("")}</div>`, sw = (k, n, d) => `<div class="sw"><span><b>${n}</b><span class="a">${d}</span></span><button role="switch" data-s="${k}" aria-checked="${reg[k]}" aria-label="${att(n)}"></button></div>`;
  page(`<div class="re0"><h1>Réglages</h1><div class="rg"><section><h2>Apparence</h2><p class="a">« Auto » suit le réglage clair ou sombre du téléphone.</p>${seg("t", t, [["light", "Clair"], ["dark", "Sombre"], ["auto", "Auto"]])}</section>
  <section><h2>Style de l’interface</h2><p class="a">« Auto » prend le style Apple sur iPhone, iPad et Mac, et le style Google (Material) ailleurs.</p><div class="seg quatre" role="group">${[["auto", "Auto"], ["ios", "Apple"], ["md", "Google"], ["origine", "D’origine"]].map(([k, n]) => `<button data-y="${k}" aria-pressed="${k === lire("mm-style", "auto")}">${n}</button>`).join("")}</div></section>
  <section><h2>Texte arabe</h2><p class="a">La taille des versets, des hadiths et des invocations.</p>${seg("a", reg.ar, [[0, "Normale"], [1, "Grande"], [2, "Très grande"]])}<p lang="ar" dir="rtl" class="am" style="margin-top:14px;font-size:var(--ar);line-height:1.9">اللَّهُمَّ افْتَحْ لِي أَبْوَابَ رَحْمَتِكَ</p></section>
  <section><h2>Taille du texte</h2><p class="a">Agrandit les textes et les boutons des pages (la carte garde sa taille).</p>${seg("x", reg.tx, [[0, "Normale"], [1, "Grande"], [2, "Très grande"]])}</section>
  <section><h2 style="margin-bottom:10px">Pendant l’utilisation</h2>${sw("anim", "Animations", "Transitions entre les pages, ciel animé, petits effets. Désactivées aussi si le téléphone demande moins d’animations.")}${sw("ecran", "Garder l’écran allumé", "Pendant la lecture, les parcours et les rites.")}${sw("vibre", "Vibrer à chaque tour", "Une courte vibration du compteur, si le téléphone le permet.")}</section>
  <section><h2>Application</h2>${v ? `<p>Version installée : 1.${v}.</p><p style="margin-top:12px"><button class="b or" id="r-maj">Rechercher une mise à jour</button></p><p id="r-etat" role="status" style="margin-top:8px"></p>` : `<p>Vous utilisez la version web : elle se met à jour toute seule. L’application Android se télécharge depuis la page d’accueil des livres (APK Store).</p>`}</section>
  <section><h2>Crédits des photos</h2><p>${ids.length} photos libres de droits, issues de Wikimedia Commons, redimensionnées et gardées sur l’appareil pour l’affichage hors connexion.</p><details><summary>Voir les auteurs et les licences</summary><ul class="cred">${ids.map(i => `<li><b>${esc(parId[i].nom)}</b>. ${credit(PH[i])}</li>`).join("")}</ul></details></section></div></div>${PIED()}`);
  $(".rg").onclick = async e => {
    const b = e.target.closest("button"); if (!b) return; const d = b.dataset;
    if (d.t) ecrire("mm-theme", d.t); else if (d.y) ecrire("mm-style", d.y); else if (d.a) reg.ar = +d.a; else if (d.x) reg.tx = +d.x; else if (d.s) reg[d.s] = !reg[d.s];
    else { b.disabled = true; $("#r-etat").textContent = "Recherche en cours…"; const r = await verifierMaj(true); b.disabled = false; $("#r-etat").textContent = { maj: "Une nouvelle version est disponible.", ajour: "Votre application est à jour.", horsligne: "Pas de connexion internet : réessayez une fois connecté.", erreur: "La vérification n’a pas abouti. Réessayez dans un moment." }[r] || ""; return; }
    ecrire("mm-n-reglages", reg); appliquer(); veille(); const y = scrollY, s = d.y ? `[data-y="${d.y}"]` : d.t ? `[data-t="${d.t}"]` : d.a ? `[data-a="${d.a}"]` : d.x ? `[data-x="${d.x}"]` : `[data-s="${d.s}"]`; vue.reglages(); scrollTo(0, y); $(".rg " + s).focus({ preventScroll: true });
  };
};
/* écran allumé pendant la lecture et les rites */
let verrou = null, vueActive = "";
async function veille() {
  const veut = reg.ecran && ["lieu", "umra", "hajj", "kaaba", "anecdotes", "parcours", "guide", "carte"].includes(vueActive) && !document.hidden;
  if (window.AndroidGuide) { try { AndroidGuide.ecran(!!veut); } catch (e) {} return; }
  try { if (veut && !verrou && navigator.wakeLock) { verrou = await navigator.wakeLock.request("screen"); verrou.addEventListener("release", () => { verrou = null; }); } else if (!veut && verrou) { await verrou.release(); verrou = null; } } catch (e) { verrou = null; }
}
document.addEventListener("visibilitychange", veille);

/* ---------- navigation ---------- */
const TITRES = { accueil: "", carte: "La carte", lieux: "Tous les lieux", parcours: "Les parcours", anecdotes: "Les anecdotes", guide: "Le guide", umra: "Ma ʿumra", hajj: "Le Hajj, jour par jour", kaaba: "Autour de la Kaaba", reglages: "Réglages" };
const ONGLET = { lieu: "carte", lieux: "carte", umra: "guide", hajj: "guide", kaaba: "guide" };
const memoire = {}; let avant = "", parLien = true;
if ("scrollRestoration" in history) history.scrollRestoration = "manual";
document.addEventListener("click", e => { const a = e.target.closest('a[href^="#"]'); if (a) { parLien = true; if (a.getAttribute("href") === location.hash) scrollTo(0, 0); } }, true);
/* barre de progression de lecture (fiches, rites) et légère profondeur de l'affiche sur ordinateur */
const prog = document.createElement("div"); prog.id = "prog"; prog.hidden = true; prog.setAttribute("aria-hidden", "true"); document.body.appendChild(prog);
let rafP = 0;
const lecture = () => {
  rafP = 0;
  const lit = ["lieu", "umra", "hajj"].includes(vueActive), H = document.documentElement.scrollHeight - innerHeight;
  prog.hidden = !lit || H < 400; if (!prog.hidden) prog.style.transform = `scaleX(${Math.min(1, scrollY / H).toFixed(4)})`;
  if (vueActive === "lieu" && doux() && matchMedia("(min-width:1000px)").matches) { const g = $(".aff .ds:nth-of-type(2)"); if (g && scrollY < 700) g.style.transform = `translateY(${(scrollY * .18).toFixed(1)}px)`; }
};
let posY = 0; window.addEventListener("scroll", () => { posY = scrollY; if (avant) memoire[avant] = posY; if (!rafP) rafP = requestAnimationFrame(lecture); }, { passive: true });
function route() {
  const h = decodeURIComponent(location.hash.slice(1)) || "accueil", m = /^(lieu|lieux|parcours|guide)-(.+)$/.exec(h);
  let v = m ? m[1] : h, arg = m ? m[2] : ""; if (!vue[v]) { v = "accueil"; arg = ""; }
  clearInterval(tic); clearInterval(cdTic); if (ech) { try { ech.dispose(); } catch (e) {} ech = null; } petites.forEach(x => x.remove()); petites = [];
  const carte = v === "carte", retour = !parLien; parLien = false; avant = "";
  $("#v-carte").hidden = !carte; $("#vue").hidden = carte;
  if (carte) $("#vue").innerHTML = "";
  vueActive = v; vue[v](arg);
  $$(".haut nav a,.bas a,.haut .ic").forEach(a => { const c = a.getAttribute("href").slice(1); (v === "lieux" ? c === "lieux" || c === "carte" : c === (ONGLET[v] || v)) ? a.setAttribute("aria-current", "page") : a.removeAttribute("aria-current"); });
  document.title = (v === "lieu" && parId[arg] ? parId[arg].nom + " – " : TITRES[v] ? TITRES[v] + " – " : "") + "Guide de La Mecque et Médine";
  scrollTo(0, retour ? memoire[h] || 0 : 0); avant = h; veille(); lecture(); grandTitre();
}
/* titre de la page qui passe dans la barre du haut quand il sort de l'écran (Apple et Google) */
let obsTitre = null;
function grandTitre() {
  const r = document.documentElement; r.classList.remove("titre-haut"); if (obsTitre) { obsTitre.disconnect(); obsTitre = null; }
  const h = [...$$("#vue h1, #vue [aria-level='1']")].find(x => x.offsetParent !== null && !x.closest(".vh"));
  $(".haut .tt2").textContent = h ? h.textContent.trim() : "";
  if (!h || !("IntersectionObserver" in window)) return;
  obsTitre = new IntersectionObserver(([e]) => r.classList.toggle("titre-haut", !e.isIntersecting && e.boundingClientRect.top < 80), { rootMargin: "-" + (parseInt(getComputedStyle(r).getPropertyValue("--haut")) || 50) + "px 0px 0px 0px" });
  obsTitre.observe(h);
}
/* barre du haut teintée quand la page défile (Material) */
addEventListener("scroll", () => document.documentElement.classList.toggle("defile", scrollY > 4), { passive: true });
/* pictogrammes de la barre d'onglets */
const ICO_ONGLETS = { accueil: '<path d="M3.5 10.5 12 3.5l8.5 7V20a1 1 0 0 1-1 1H15v-6h-6v6H4.5a1 1 0 0 1-1-1z"/>', carte: '<path d="M9 4.5 3.5 6.5v13l5.5-2 6 2 5.5-2v-13l-5.5 2z"/><path d="M9 4.5v13M15 6.5v13"/>', parcours: '<circle cx="6" cy="18" r="2.2"/><circle cx="18" cy="6" r="2.2"/><path d="M8.2 18H15a3.5 3.5 0 0 0 0-7H9a3.5 3.5 0 0 1 0-7h6.8"/>', anecdotes: '<path d="M4 5.5A1.5 1.5 0 0 1 5.5 4h13A1.5 1.5 0 0 1 20 5.5v9a1.5 1.5 0 0 1-1.5 1.5H10l-4.5 4v-4h0A1.5 1.5 0 0 1 4 14.5z"/><path d="M8.5 8.5h7M8.5 11.5h4.5"/>', guide: '<path d="M12 6.5C10.5 5 8 4.5 4 4.5v14c4 0 6.5.5 8 2 1.5-1.5 4-2 8-2v-14c-4 0-6.5.5-8 2z"/><path d="M12 6.5v14"/>' };
$$(".bas a").forEach(a => { const k = a.getAttribute("href").slice(1); if (ICO_ONGLETS[k]) a.innerHTML = `<span class="i" aria-hidden="true"><svg viewBox="0 0 24 24">${ICO_ONGLETS[k]}</svg></span><span class="l">${a.textContent}</span>`; });
/* effet d'onde au toucher (style Google) */
document.addEventListener("pointerdown", e => {
  if (!document.documentElement.classList.contains("md") || !doux()) return;
  const el = e.target.closest(".b,.seg button,.puces button,.gn a,.pl a,.lg a,.mo2 button,.mo2 a,.q4 a,.g3 a,.jr button,.outils .ob,.bas a,.haut .ic,.haut nav a"); if (!el) return;
  const c = el.matches(".bas a") ? el.querySelector(".i") || el : el, r = c.getBoundingClientRect(), d = Math.hypot(r.width, r.height) * 2;
  const o = document.createElement("span"); o.className = "onde"; o.style.cssText = `width:${d}px;height:${d}px;left:${e.clientX - r.left - d / 2}px;top:${e.clientY - r.top - d / 2}px`;
  c.appendChild(o); setTimeout(() => o.remove(), 550);
}, { passive: true });
matchMedia("(prefers-color-scheme: dark)").addEventListener?.("change", () => requestAnimationFrame(couleurBarre));
/* transition douce entre les pages (navigateurs récents) ; rien si le téléphone demande moins d'animations */
const doux = () => !matchMedia("(prefers-reduced-motion: reduce)").matches && reg.anim !== false;
window.addEventListener("hashchange", () => {
  const versCarte = /^#carte/.test(location.hash), depuisCarte = !$("#v-carte").hidden;
  if (document.startViewTransition && doux() && !versCarte && !depuisCarte) { try { document.startViewTransition(route); return; } catch (e) {} }
  route();
});
route();

/* ---------- mise à jour de l'application Android ---------- */
const DEPOT = "almeldawy/Guide-Mecque-Medine", URL_APK = "https://github.com/" + DEPOT + "/releases/latest/download/Guide-Mecque-Medine.apk";
async function verifierMaj(manuel, auRetour) {
  const v = window.APP_VERSION; if (!v) return "";
  if (navigator.onLine === false) return "horsligne";
  if (auRetour && Date.now() - lire("mm-maj-verif", 0) < 18e5) return "";
  try {
    const r = await fetch("https://api.github.com/repos/" + DEPOT + "/releases/latest?t=" + Date.now(), { cache: "no-store", headers: { Accept: "application/vnd.github+json" } });
    if (!r.ok) return "erreur";
    const rel = await r.json(), m = /version 1\.(\d+)/.exec(rel.name || ""), n = m ? +m[1] : 0; ecrire("mm-maj-verif", Date.now());
    if (n > v && (manuel || lire("mm-maj-ignoree", 0) !== n)) { proposerMaj(n, rel.published_at); return "maj"; }
    return "ajour";
  } catch (e) { return navigator.onLine === false ? "horsligne" : "erreur"; }
}
window.verifierMaj = verifierMaj;
function proposerMaj(n, date) {
  if ($("#maj")) return;
  if (window.PUB_OUVERTE) return window.addEventListener("pub-fermee", () => proposerMaj(n, date), { once: true });
  const d = date ? new Date(date).toLocaleDateString("fr-FR", { day: "numeric", month: "long", year: "numeric" }) : "";
  document.body.insertAdjacentHTML("beforeend", `<div class="maj-fond" id="maj" role="dialog" aria-modal="true" aria-labelledby="maj-t"><div class="maj-boite"><h3 id="maj-t">Mise à jour disponible</h3><p>La version 1.${n}${d ? " du " + esc(d) : ""} est disponible (vous avez la version 1.${window.APP_VERSION}). Voulez-vous la télécharger ?</p><p>Ouvrez ensuite le fichier pour l’installer par-dessus l’ancienne version : vos lieux enregistrés et vos cases cochées sont conservés.</p><div class="maj-btns"><button class="b trait" id="maj-non">Plus tard</button><a class="b rouge" id="maj-oui" href="${URL_APK}" target="_blank" rel="noopener">Télécharger</a></div><button class="maj-ignorer" id="maj-ign">Ne plus proposer cette version</button></div></div>`);
  const f = () => $("#maj").remove(); $("#maj-non").onclick = f; $("#maj-oui").onclick = () => setTimeout(f, 300); $("#maj-ign").onclick = () => { ecrire("mm-maj-ignoree", n); f(); }; $("#maj-non").focus();
}
window.addEventListener("online", () => verifierMaj(false, true)); setTimeout(() => verifierMaj(false), 3000);

/* ---------- hors connexion ---------- */
if ("serviceWorker" in navigator && (location.protocol === "https:" || window.TEST_SW)) {
  const avait = !!navigator.serviceWorker.controller; let fait = false;
  navigator.serviceWorker.addEventListener("controllerchange", () => { if (avait && !fait) { fait = true; location.reload(); } });
  navigator.serviceWorker.register("sw.js", { updateViaCache: "none" }).catch(() => {});
}
}
