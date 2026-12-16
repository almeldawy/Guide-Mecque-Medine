/* ==========================================================================
   Emplacement publicitaire d'ouverture.
   Tout se règle dans le fichier pub.json du site (adresse donnée par
   l'attribut data-pub de la balise <script>), sans toucher à ce code :
     - "active": false  → aucune pub ne s'affiche ;
     - chaque pub : image et/ou titre + texte, lien, durée, bouton « Passer »,
       dates de début et de fin, fréquence.
   La dernière version reçue (et ses images) est gardée sur l'appareil :
   la pub s'affiche aussi hors connexion. Si rien ne convient, rien ne
   s'affiche et l'appli s'ouvre normalement.
   Aperçu sans tenir compte des dates ni de la fréquence : ajouter ?pub=apercu
   à l'adresse du site.
   ========================================================================== */
(function () {
  "use strict";
  var script = document.currentScript;
  var URL_PUB = script && script.getAttribute("data-pub");
  if (!URL_PUB) return;
  var ACCUEIL = (script.getAttribute("data-accueil") || "").split(",");
  var BASE = URL_PUB.replace(/[^\/]*$/, "");
  var K_CFG = "pub-config", K_VUES = "pub-vues", K_IMG = "pub-img:";
  var APERCU = /[?&]pub=apercu\b/.test(location.search);
  var debut = Date.now();

  /* --- stockage (jamais bloquant) --- */
  function lire(k) { try { return JSON.parse(localStorage.getItem(k)); } catch (e) { return null; } }
  function ecrire(k, v) { try { localStorage.setItem(k, typeof v == "string" ? v : JSON.stringify(v)); return true; } catch (e) { return false; } }
  function effacer(k) { try { localStorage.removeItem(k); } catch (e) {} }

  /* --- règles --- */
  function auj() { var d = new Date(); return d.getFullYear() + "-" + ("0" + (d.getMonth() + 1)).slice(-2) + "-" + ("0" + d.getDate()).slice(-2); }
  function adresse(u) { return /^https?:\/\//.test(u) ? u : BASE + String(u).replace(/^\.?\//, ""); }
  function lienSur(u) { return typeof u == "string" && /^https?:\/\//.test(u) ? u : ""; }
  function nombre(v, def, min, max) { v = Number(v); return isFinite(v) ? Math.min(max, Math.max(min, v)) : def; }

  function dejaVue(p, freq, vues) {
    var t = vues[p.id];
    if (!t || freq === "chaque") return false;
    if (freq === "semaine") return Date.now() - t < 7 * 864e5;
    var d = new Date(t); /* "jour" (par défaut) : une fois par jour calendaire */
    return d.toDateString() === new Date().toDateString();
  }

  function choisir(cfg) {
    if (!cfg || !Array.isArray(cfg.pubs)) return null;
    if (cfg.active === false && !APERCU) return null;
    var j = auj(), vues = lire(K_VUES) || {};
    var ok = cfg.pubs.filter(function (p) {
      if (!p || !p.id || (!p.image && !p.titre && !p.texte)) return false;
      if (APERCU) return true;
      if (p.active === false) return false;
      if (p.debut && j < p.debut) return false;
      if (p.fin && j > p.fin) return false;
      return !dejaVue(p, p.frequence || cfg.frequence || "jour", vues);
    });
    /* rotation : celle qui n'a jamais été vue, sinon la plus anciennement vue */
    ok.sort(function (a, b) { return (vues[a.id] || 0) - (vues[b.id] || 0); });
    return ok[0] || null;
  }

  /* --- images gardées sur l'appareil (pour l'affichage hors connexion) --- */
  function imageLocale(p) { return p.image ? lire(K_IMG + p.image) : null; }
  function garderImage(src) {
    if (lire(K_IMG + src)) return Promise.resolve();
    return fetch(adresse(src), { cache: "no-store" }).then(function (r) {
      if (!r.ok) throw 0;
      return r.blob();
    }).then(function (b) {
      if (b.size > 1200000) return; /* trop lourde : affichée seulement en ligne */
      return new Promise(function (ok) {
        var fr = new FileReader();
        fr.onload = function () { ecrire(K_IMG + src, JSON.stringify(fr.result)); ok(); };
        fr.onerror = function () { ok(); };
        fr.readAsDataURL(b);
      });
    }).catch(function () {});
  }
  function nettoyer(cfg) {
    var garder = {};
    (cfg.pubs || []).forEach(function (p) { if (p && p.image) garder[K_IMG + p.image] = 1; });
    try {
      for (var i = localStorage.length - 1; i >= 0; i--) {
        var k = localStorage.key(i);
        if (k && k.indexOf(K_IMG) === 0 && !garder[k]) localStorage.removeItem(k);
      }
    } catch (e) {}
  }

  /* --- mise à jour du réglage depuis le site --- */
  function actualiser() {
    var ctrl = typeof AbortController == "function" ? new AbortController() : null;
    var minuterie = setTimeout(function () { if (ctrl) ctrl.abort(); }, 8000);
    return fetch(URL_PUB + (URL_PUB.indexOf("?") < 0 ? "?" : "&") + "t=" + Date.now(),
      { cache: "no-store", signal: ctrl ? ctrl.signal : undefined })
      .then(function (r) { if (!r.ok) throw 0; return r.json(); })
      .then(function (cfg) {
        clearTimeout(minuterie);
        if (!cfg || !Array.isArray(cfg.pubs)) throw 0;
        ecrire(K_CFG, cfg);
        nettoyer(cfg);
        var j = auj();
        cfg.pubs.forEach(function (p) {
          if (p && p.image && p.active !== false && (!p.fin || j <= p.fin)) garderImage(p.image);
        });
        return cfg;
      })
      .catch(function () { clearTimeout(minuterie); return null; });
  }

  /* --- affichage --- */
  var CSS = "#pub-fond{position:fixed;inset:0;z-index:2147483000;display:flex;align-items:center;justify-content:center;padding:max(16px,env(safe-area-inset-top)) 16px max(16px,env(safe-area-inset-bottom));background:rgba(8,12,10,.72);opacity:0;transition:opacity .3s}" +
    "#pub-fond.vu{opacity:1}" +
    "#pub-boite{--pf:#fff;--pt:#1d1d1b;--pm:#6b6b66;--pl:#e4e1d8;--pa:#1d6b50;position:relative;width:min(440px,100%);max-height:100%;overflow:auto;background:var(--pf);color:var(--pt);border-radius:18px;box-shadow:0 20px 60px rgba(0,0,0,.45);font:15px/1.45 system-ui,-apple-system,'Segoe UI',Roboto,sans-serif;transform:scale(.96);transition:transform .3s}" +
    "#pub-fond.vu #pub-boite{transform:none}" +
    "@media(prefers-color-scheme:dark){:root:not([data-theme=light]) #pub-boite{--pf:#1b2421;--pt:#f1ede3;--pm:#a9b3ad;--pl:#2e3b36;--pa:#4fb38b}}" +
    ":root[data-theme=dark] #pub-boite{--pf:#1b2421;--pt:#f1ede3;--pm:#a9b3ad;--pl:#2e3b36;--pa:#4fb38b}" +
    "#pub-boite .pub-tag{position:absolute;top:10px;left:10px;z-index:1;background:rgba(0,0,0,.55);color:#fff;font-size:11px;letter-spacing:.04em;padding:2px 8px;border-radius:99px}" +
    "#pub-boite a.pub-lien{display:block;color:inherit;text-decoration:none}" +
    "#pub-boite img{display:block;width:100%;max-height:62vh;object-fit:contain;background:#000;border-radius:18px 18px 0 0}" +
    "#pub-boite .pub-txt{padding:14px 18px 4px}" +
    "#pub-boite h2{margin:0 0 6px;font-size:18px;line-height:1.3}" +
    "#pub-boite p{margin:0;color:var(--pm)}" +
    "#pub-boite .pub-action{display:inline-block;margin-top:10px;color:var(--pa);font-weight:600}" +
    "#pub-boite .pub-bas{display:flex;align-items:center;gap:12px;padding:12px 18px 16px}" +
    "#pub-boite .pub-barre{flex:1;height:4px;background:var(--pl);border-radius:4px;overflow:hidden}" +
    "#pub-boite .pub-barre i{display:block;height:100%;width:100%;background:var(--pa);transform-origin:left;transition:transform 1s linear}" +
    "#pub-boite .pub-cpt{font-size:13px;color:var(--pm);min-width:2.5em;text-align:right}" +
    "#pub-boite button{font:inherit;font-weight:600;border:1px solid var(--pl);background:transparent;color:var(--pt);border-radius:99px;padding:6px 16px;cursor:pointer;visibility:hidden}" +
    "#pub-boite button.vu{visibility:visible}" +
    "@media(prefers-reduced-motion:reduce){#pub-fond,#pub-boite,#pub-boite .pub-barre i{transition:none}}";

  function esc(s) { return String(s == null ? "" : s).replace(/[&<>"']/g, function (c) { return "&#" + c.charCodeAt(0) + ";"; }); }

  function afficher(p, src) {
    var duree = nombre(p.duree, 5, 2, 60), passer = nombre(p.passer_apres, 2, 0, duree);
    var lien = lienSur(p.lien);
    var st = document.createElement("style"); st.id = "pub-style"; st.textContent = CSS;
    document.head.appendChild(st);
    var fond = document.createElement("div");
    fond.id = "pub-fond";
    var corps = (src ? '<img src="' + esc(src) + '" alt="' + esc(p.titre || "Annonce") + '">' : "") +
      (p.titre || p.texte || (lien && p.action) ? '<div class="pub-txt">' +
        (p.titre ? "<h2>" + esc(p.titre) + "</h2>" : "") +
        (p.texte ? "<p>" + esc(p.texte) + "</p>" : "") +
        (lien && p.action ? '<span class="pub-action">' + esc(p.action) + " ›</span>" : "") + "</div>" : "");
    fond.innerHTML = '<div id="pub-boite" role="dialog" aria-modal="true" aria-label="Annonce">' +
      '<span class="pub-tag">Annonce</span>' +
      (lien ? '<a class="pub-lien" href="' + esc(lien) + '" target="_blank" rel="noopener">' + corps + "</a>" : corps) +
      '<div class="pub-bas"><div class="pub-barre"><i></i></div><span class="pub-cpt"></span>' +
      '<button type="button">Passer</button></div></div>';
    document.body.appendChild(fond);
    window.PUB_OUVERTE = true;

    var barre = fond.querySelector(".pub-barre i"), cpt = fond.querySelector(".pub-cpt"),
        bouton = fond.querySelector("button"), reste = duree, fini = false;
    function maj() {
      barre.style.transform = "scaleX(" + Math.max(0, reste - 1) / duree + ")";
      cpt.textContent = reste + " s";
      if (duree - reste >= passer) bouton.classList.add("vu");
    }
    function fermer() {
      if (fini) return; fini = true;
      clearInterval(tic);
      document.removeEventListener("keydown", clavier);
      fond.classList.remove("vu");
      setTimeout(function () {
        fond.remove(); st.remove();
        window.PUB_OUVERTE = false;
        try { window.dispatchEvent(new Event("pub-fermee")); } catch (e) {}
      }, 300);
    }
    function clavier(e) { if (e.key === "Escape" && bouton.classList.contains("vu")) fermer(); }
    var tic = setInterval(function () {
      if (document.hidden) return; /* le temps ne s'écoule que si l'appli est à l'écran */
      reste--;
      if (reste <= 0) return fermer();
      maj();
    }, 1000);
    bouton.addEventListener("click", fermer);
    document.addEventListener("keydown", clavier);
    var a = fond.querySelector("a.pub-lien");
    if (a) a.addEventListener("click", function () { setTimeout(fermer, 50); });
    barre.style.transition = "none"; barre.style.transform = "scaleX(1)";
    requestAnimationFrame(function () {
      fond.classList.add("vu");
      requestAnimationFrame(function () { barre.style.transition = ""; maj(); });
    });

    if (!APERCU) { var vues = lire(K_VUES) || {}; vues[p.id] = Date.now(); ecrire(K_VUES, vues); }
  }

  function montrer(cfg) {
    var p = choisir(cfg);
    if (!p) return false;
    var src = p.image ? (imageLocale(p) || adresse(p.image)) : "";
    if (!src) { afficher(p, ""); return true; }
    var img = new Image();
    img.onload = function () { afficher(p, src); };
    img.onerror = function () { if (p.titre || p.texte) afficher(p, ""); };
    img.src = src;
    return true;
  }

  function lancer() {
    /* ouverture sur une page précise (lien direct) : pas d'interruption */
    var h = location.hash;
    var direct = h && h !== "#" && ACCUEIL.indexOf(h) < 0 && !APERCU;
    var cfg = lire(K_CFG);
    if (cfg && !direct && !APERCU) { montrer(cfg); actualiser(); return; }
    /* premier lancement (ou aperçu) : on attend le réglage au plus 3 s */
    actualiser().then(function (frais) {
      if (direct) return;
      if (APERCU || Date.now() - debut < 3500) montrer(frais || cfg);
    });
  }

  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", lancer);
  else lancer();
})();
