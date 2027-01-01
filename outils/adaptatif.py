"""Génère adaptatif.css : style Apple (html.ios) et style Google Material 3 (html.md).
Palette Material calculée avec material-color-utilities à partir de l'or #f6b53c."""
import pathlib
ICI = pathlib.Path(__file__).resolve().parent.parent
POLICES = (ICI / "outils/adaptatif-polices.css").read_text()

def sombre(sel, corps):
    """Même bloc pour le thème sombre forcé et pour le thème automatique sombre."""
    return (f"html{sel}[data-theme=dark]{{{corps}}}\n"
            f"@media (prefers-color-scheme:dark){{html{sel}:not([data-theme=light]){{{corps}}}}}\n")

M_CLAIR = "--m-primary:#7c580d;--m-on-primary:#ffffff;--m-primary-container:#ffdeac;--m-on-primary-container:#604100;--m-secondary-container:#f8dfbb;--m-on-secondary-container:#55442a;--m-tertiary:#4e6542;--m-tertiary-container:#d0eabf;--m-on-tertiary-container:#374c2c;--m-surface:#fff8f3;--m-surface-container-lowest:#ffffff;--m-surface-container-low:#fef2e5;--m-surface-container:#f8ecdf;--m-surface-container-high:#f2e6d9;--m-surface-container-highest:#ece1d4;--m-on-surface:#201b13;--m-on-surface-variant:#4e4539;--m-outline:#807567;--m-outline-variant:#d2c4b4;--m-inverse-surface:#362f27;--m-inverse-on-surface:#fbefe2;--m-inverse-primary:#f0bf6d"
M_SOMBRE = "--m-primary:#f0bf6d;--m-on-primary:#432c00;--m-primary-container:#604100;--m-on-primary-container:#ffdeac;--m-secondary-container:#55442a;--m-on-secondary-container:#f8dfbb;--m-tertiary:#b5cea4;--m-tertiary-container:#374c2c;--m-on-tertiary-container:#d0eabf;--m-surface:#17130b;--m-surface-container-lowest:#120d07;--m-surface-container-low:#201b13;--m-surface-container:#241f17;--m-surface-container-high:#2f2921;--m-surface-container-highest:#3a342b;--m-on-surface:#ece1d4;--m-on-surface-variant:#d2c4b4;--m-outline:#9b8f80;--m-outline-variant:#4e4539;--m-inverse-surface:#ece1d4;--m-inverse-on-surface:#362f27;--m-inverse-primary:#7c580d"

# variables communes reprises par app.css
IOS_CLAIR = ("color-scheme:light;--police:'Inter G','Alegreya Sans',system-ui,sans-serif;"
  "--fond:#fff;--texte:#000;--doux:#6c6c70;--ligne:#c6c6c8;--creme:#f2f2f7;--cel:#fff;--gris:rgba(118,118,128,.12);--champ:#fff;"
  "--lien:#9a6200;--teinte:#b57a0e;--sur-or:#1c1400;--encre:#1c1c1e;--t-rouge:#c4362b;--t-bleu:#0060c7;--t-violet:#8a3fb0;"
  "--verre:rgba(249,249,249,.8);--sep:rgba(60,60,67,.29);--ombre:0 4px 24px rgba(0,0,0,.12)")
IOS_SOMBRE = ("color-scheme:dark;--fond:#000;--texte:#fff;--doux:#98989f;--ligne:#38383a;--creme:#1c1c1e;--cel:#1c1c1e;--gris:rgba(118,118,128,.24);--champ:#1c1c1e;"
  "--lien:#f6b53c;--teinte:#f6b53c;--encre:#2c2c2e;--t-rouge:#ff6b5e;--t-bleu:#5eaeff;--t-violet:#d08cf0;"
  "--verre:rgba(22,22,23,.78);--sep:rgba(84,84,88,.6);--ombre:0 4px 24px rgba(0,0,0,.5)")
MD_COMMUN = ("--police:'Roboto Flex G','Inter G','Alegreya Sans',system-ui,sans-serif;--fond:var(--m-surface);--texte:var(--m-on-surface);--doux:var(--m-on-surface-variant);"
  "--ligne:var(--m-outline-variant);--creme:var(--m-surface-container);--cel:var(--m-surface-container-low);--gris:var(--m-surface-container-high);--champ:var(--m-surface-container-highest);"
  "--lien:var(--m-primary);--teinte:var(--m-primary);--sur-or:var(--m-on-primary-container);--encre:#201b13;"
  "--ombre:0 1px 3px rgba(0,0,0,.18),0 4px 8px 3px rgba(0,0,0,.1)")
MD_CLAIR = "color-scheme:light;" + M_CLAIR + ";" + MD_COMMUN + ";--t-rouge:#a6382a;--t-bleu:#19628a;--t-violet:#7a4180"
MD_SOMBRE = "color-scheme:dark;" + M_SOMBRE + ";" + MD_COMMUN + ";--t-rouge:#ffb4a5;--t-bleu:#8fcdf0;--t-violet:#f0b2f3"

css = ["/* Style adaptatif : Apple (html.ios) et Google Material 3 (html.md). Généré par outils/adaptatif.py */", POLICES]
css.append(f"html.ios{{{IOS_CLAIR};--haut:44px;--nav:50px}}")
css.append(sombre(".ios", IOS_SOMBRE))
css.append(f"html.md{{{MD_CLAIR};--haut:64px;--nav:80px}}")
css.append(sombre(".md", MD_SOMBRE))
css.append("@media(min-width:760px){html.ios{--haut:52px}html.md{--haut:64px}}")

css.append(r"""
/* ===== commun aux deux styles ===== */
html.ad body{font-family:var(--police);background:var(--fond);color:var(--texte);-webkit-font-smoothing:antialiased}
html.ad :is(h1,h2,h3,h4,.t,.une-l b,.gd h4){font-family:var(--police);letter-spacing:-.015em}
html.ad :is(.ho .t small,.lv small,.grp,.pin b,.km,.num,.et-m,.pin-p,.leaflet-container,.maplibregl-map){font-family:var(--police)}
html.ad .ar{font-family:Amiri,serif;font-weight:700;line-height:1.5}
html.ad .haut{background:var(--verre,var(--fond));color:var(--texte)}
html.ad .haut .marque{color:var(--texte);font-size:17px;font-weight:600;letter-spacing:-.01em;transition:opacity .2s}
html.ad .haut .ic{color:var(--teinte)}
html.ad .haut .tt2{position:absolute;left:64px;right:110px;text-align:center;font-weight:600;font-size:17px;white-space:nowrap;overflow:hidden;text-overflow:ellipsis;opacity:0;transform:translateY(6px);transition:opacity .2s,transform .2s;pointer-events:none}
html.ad.titre-haut .haut .tt2{opacity:1;transform:none}
@media(max-width:759px){html.ad.titre-haut .haut .marque{opacity:0}}
@media(min-width:760px){html.ad .haut .tt2{display:none}}
html.ad .bas{display:grid;grid-template-columns:repeat(5,minmax(0,1fr))}
@media(min-width:760px){html.ad .bas{display:none}}
html.ad .bas a{display:flex;flex-direction:column;align-items:center;justify-content:center;gap:2px;color:var(--doux);background:none}
html.ad .bas .i{display:grid;place-items:center}
html.ad .bas .i svg{width:24px;height:24px;fill:none;stroke:currentColor;stroke-width:1.9;stroke-linecap:round;stroke-linejoin:round}
html:not(.ad) .bas .i{display:none}
html.ad :focus-visible{outline:3px solid var(--teinte);outline-offset:2px}
html.ad .b.or,html.ad .b.rouge{background:var(--or);color:var(--sur-or)}
html.ad .duo .g{background:var(--fond)}
html.ad .lt{background:var(--fond);color:var(--texte)}
html.ad .lt input{border:0;background:var(--gris) url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 24 24' fill='none' stroke='%238e8e93' stroke-width='2.4' stroke-linecap='round'%3E%3Ccircle cx='10.5' cy='10.5' r='6.5'/%3E%3Cpath d='M15.5 15.5 21 21'/%3E%3C/svg%3E") no-repeat 12px 50%/18px;padding-left:40px;color:var(--texte)}
html.ad .lt input::placeholder{color:var(--doux)}
html.ad .puces button{background:var(--gris);color:var(--texte)}
html.ad .puces button[aria-pressed=true]{background:var(--or);color:var(--sur-or)}
html.ad .mb .puces button{background:var(--verre,var(--m-surface-container-low));-webkit-backdrop-filter:blur(16px);backdrop-filter:blur(16px)}
html.ad .mb .puces button[aria-pressed=true]{background:var(--or);color:var(--sur-or)}
html.ad .an .vf{background:var(--fond)}html.ad .an .vf .puces button{background:var(--gris);color:var(--texte)}html.ad .an .vf .puces button[aria-pressed=true]{background:var(--or);color:var(--sur-or)}
html.ad .sav{background:var(--creme);color:var(--texte)}
html.ad .faits{border-top:1px solid var(--ligne)}
html.ad .faits dd{font-weight:600}
html.ad .pan{background:var(--cel);border-top:0;box-shadow:0 -2px 24px rgba(0,0,0,.16);padding-top:22px}
html.ad .pan::before{content:"";position:absolute;left:50%;top:7px;width:36px;height:5px;margin-left:-18px;border-radius:3px;background:var(--ligne)}
@media(min-width:1000px){html.ad .pan{border-left:1px solid var(--ligne);box-shadow:none}html.ad .pan::before{display:none}}
html.ad .pan .k{color:var(--lien)}
html.ad .outils .ob{background:var(--creme);color:var(--texte)}
html.ad .outils .ob[aria-pressed=true]{background:var(--or);color:var(--sur-or);border-color:transparent}html.ad .outils .ob[aria-pressed=true] small{color:var(--sur-or)}html.ad .outils .ob[aria-pressed=true] b::after{color:var(--sur-or)}
html.ad .outils select{border:1px solid var(--ligne)}
html.ad .grp{background:var(--encre)}
html.ad .ho{background:var(--creme);color:var(--texte)}
html.ad .ho .pc{color:var(--lien)}
html.ad .ho li{border-top-color:var(--ligne);font-weight:500}
html.ad .ho .t{font-weight:600;font-variant-numeric:tabular-nums}
html.ad .ho li.p{background:var(--or);color:var(--sur-or)}
html.ad .jr button{background:var(--gris);color:var(--texte)}
html.ad .jr input{border:0;background:var(--gris)}
html.ad .pb i,html.ad #prog{background:var(--teinte)}
html.ad .co input{accent-color:var(--teinte)}
html.ad .rn{background:var(--creme)}
html.ad .gd summary::after{color:var(--teinte)}
html.ad .gd summary{font-weight:600}
html.ad .um{background:var(--fond);color:var(--texte)}
html.ad .um .pg i{background:var(--gris)}html.ad .um .pg i.f{background:var(--or)}
html.ad .um .inv{background:var(--creme);color:var(--texte)}html.ad .um .inv .tex{border-color:var(--ligne)}html.ad .um .inv .rf{color:var(--doux)}
html.ad .um ol [aria-current=step]{background:var(--or);color:var(--sur-or)}
html.ad .um .bl{box-shadow:none;background:var(--gris);color:var(--texte)}html.ad .um .bn{background:var(--gris);color:var(--lien)}
html.ad .kp path[stroke^="rgba"]{stroke:var(--gris)}
html.ad .hj .f{background:var(--creme);color:var(--texte)}html.ad .hj .f .j,html.ad .hj .f a{color:var(--lien)}html.ad .hj .f .rf{color:var(--doux)}html.ad .hj .f .tex{border-color:var(--ligne)}
html.ad .pe li:not(:last-child)::before{width:2px;left:22px}
html.ad .sc .mo button{font-weight:600}
html.ad .g3 a{font-weight:700}
html.ad .q4 .t,html.ad .g3 a{letter-spacing:-.02em}
html.ad .une-l{background:var(--creme)}
html.ad .lg a.hl{background:var(--creme);box-shadow:-10px 0 0 var(--creme),10px 0 0 var(--creme)}
html.ad .lm{border-left:1px solid var(--ligne)}
html.ad .toast{font-weight:600}
html.ad .maj-fond{background:rgba(0,0,0,.42)}
html.ad .mini,html.ad .pmap{border-radius:14px}
html.ad .note-carte{background:var(--cel);color:var(--texte)}
html.ad .dia button{font-weight:600}
html.ad .ere .d b,html.ad .lg b,html.ad .pl a b,html.ad .gn b,html.ad .rs b,html.ad .lx dt,html.ad .sw b,html.ad .pe b,html.ad .rc b,html.ad .re b{font-weight:600}

/* ===== Apple ===== */
html.ios body{font-size:17px;line-height:1.47}
html.ios :is(h1,h2,h3,.t){font-weight:700}
html.ios .haut{-webkit-backdrop-filter:saturate(180%) blur(20px);backdrop-filter:saturate(180%) blur(20px);box-shadow:0 .5px 0 var(--sep)}
html.ios .haut .ic[aria-current=page]{background:none;color:var(--teinte)}
html.ios .haut .ic[aria-current=page] svg{stroke-width:3}
html.ios .haut nav a{color:var(--texte);font-size:15px;font-weight:500}
html.ios .haut nav a[aria-current=page]{background:none;color:var(--lien);font-weight:700}
html.ios .bas{background:var(--verre);-webkit-backdrop-filter:saturate(180%) blur(20px);backdrop-filter:saturate(180%) blur(20px);box-shadow:0 -.5px 0 var(--sep)}
html.ios .bas a{font-size:10.5px;font-weight:500;color:#8e8e93;padding-top:4px;justify-content:flex-start}
html.ios .bas a[aria-current=page]{background:none;color:var(--teinte)}
html.ios .bas a[aria-current=page] .i svg{fill:currentColor;fill-opacity:.18;stroke-width:2.2}
html.ios .b{border-radius:12px;font-size:17px;font-weight:600;min-height:50px;letter-spacing:-.01em}
html.ios .b.encre{background:var(--gris);color:var(--texte);box-shadow:none}
html.ios .b.trait{box-shadow:none;background:var(--gris);color:var(--lien)}
html.ios .b:active{opacity:.7}
html.ios .seg{gap:2px;padding:2px;border-radius:10px;background:var(--gris)}
html.ios .seg button{min-height:40px;border-radius:8px;box-shadow:none;font-size:15px;font-weight:600}
html.ios .seg button[aria-pressed=true]{background:var(--cel);color:var(--texte);box-shadow:0 3px 8px rgba(0,0,0,.12),0 3px 1px rgba(0,0,0,.04)}
html.ios[data-theme=dark] .seg button[aria-pressed=true]{background:#636366}
@media (prefers-color-scheme:dark){html.ios:not([data-theme=light]) .seg button[aria-pressed=true]{background:#636366}}
html.ios .outils .seg{display:grid;grid-auto-flow:column;grid-auto-columns:1fr}
html.ios .outils .seg button{box-shadow:none;color:var(--texte);min-height:36px;padding:0 6px}
html.ios .outils .seg button[aria-pressed=true]{background:var(--cel);color:var(--texte);box-shadow:0 3px 8px rgba(0,0,0,.12)}
html.ios .puces button{border-radius:18px;min-height:38px;font-size:15px;font-weight:500;padding:0 14px}
html.ios .sw button{width:51px;height:31px;border-radius:16px;background:var(--gris)}
html.ios .sw button::after{top:2px;left:2px;width:27px;height:27px;box-shadow:0 3px 8px rgba(0,0,0,.15),0 3px 1px rgba(0,0,0,.06);transition:transform .25s cubic-bezier(.3,1.4,.5,1)}
html.ios .sw button[aria-checked=true]{background:#34c759}
html.ios .sw button[aria-checked=true]::after{transform:translateX(20px)}
html.ios .lt h1,html.ios .gl h1,html.ios .pl h1,html.ios .re0 h1,html.ios .gd>h2,html.ios .ciel h1{font-size:34px;letter-spacing:-.025em}
html.ios .lt input{min-height:40px;border-radius:10px;font-size:17px}
html.ios .lt{padding:12px 16px 12px;gap:10px}
html.ios .duo .g,html.ios .re0{background:var(--creme)}
html.ios .gn{margin:0 0 20px;background:var(--cel);border-radius:12px;overflow:hidden}
html.ios .gn a{position:relative;border-top:0;padding:11px 36px 11px 16px;min-height:60px}
html.ios .gn a+a::before{content:"";position:absolute;left:16px;right:0;top:0;height:.5px;background:var(--sep)}
html.ios .gn a::after,html.ios .pl a::after{content:"";position:absolute;right:16px;top:50%;width:8px;height:8px;margin-top:-5px;border:solid #c4c4c7;border-width:2px 2px 0 0;transform:rotate(45deg)}
html.ios .gn b,html.ios .pl a b{font-size:17px}html.ios .gn small,html.ios .pl a small{font-size:14px;color:var(--doux)}
html.ios .gn a[aria-current=page]{background:var(--or);color:var(--sur-or)}html.ios .gn a[aria-current=page] small{color:var(--sur-or)}
html.ios .pl h2{font-size:13px;font-weight:600;text-transform:uppercase;letter-spacing:.02em;color:var(--doux)!important;padding:22px 32px 7px}
html.ios .pl a{position:relative;background:var(--cel);margin:0 16px;padding:11px 36px 11px 16px;min-height:60px}
html.ios .pl h2+a{border-radius:12px 12px 0 0}
html.ios .pl a:has(+h2),html.ios .pl a:last-of-type{border-radius:0 0 12px 12px}
html.ios .pl h2+a:has(+h2){border-radius:12px}
html.ios .pl a+a::before{content:"";position:absolute;left:16px;right:0;top:0;height:.5px;background:var(--sep)}
html.ios .pl a[aria-current=page]{background:var(--or);color:var(--sur-or)}
html.ios .pl{padding-bottom:24px}
@media(min-width:1000px){html.ios .pl h2{padding-left:48px}html.ios .pl a{margin:0 32px;padding-left:16px}}
html.ios .re0 section{background:var(--cel);border-radius:14px;padding:16px}
html.ios .re0 h2{font-size:20px}
html.ios .rg{gap:20px}
html.ios .lg li{border-bottom:.5px solid var(--sep)}
html.ios .lg b{font-size:17px}html.ios .lg small{font-size:14px}
html.ios .vig{border-radius:10px}
html.ios .une-l{border-radius:16px}
html.ios .une-l b{font-weight:700;font-size:24px}
html.ios .lv{font-size:22px;font-weight:700}
html.ios .fi section>h2{font-size:22px}
html.ios .chapo{font-size:20px;font-weight:400}
html.ios .aff h1{font-weight:800;letter-spacing:-.03em}
html.ios .sav{border-radius:16px}
html.ios .ho{border-radius:18px}html.ios .ho h3{font-size:24px}html.ios .ho li.p{border-radius:10px}html.ios .ho .t{font-size:22px}
html.ios .q4{gap:10px;padding:10px}html.ios .q4 a{border-radius:18px}
@media(min-width:1000px){html.ios .q4{padding:12px 12px 12px 0}}
html.ios .g3 a{border-radius:16px}
html.ios .sc .mo button{border-radius:10px}
html.ios .pan{border-radius:14px 14px 0 0}
@media(min-width:1000px){html.ios .pan{border-radius:0}}
html.ios .mo2 button,html.ios .mo2 a,html.ios .mb .vi{background:var(--verre);color:var(--lien);-webkit-backdrop-filter:blur(20px) saturate(180%);backdrop-filter:blur(20px) saturate(180%);box-shadow:0 2px 12px rgba(0,0,0,.16);border-radius:14px}
html.ios .mo2 [aria-pressed=true],html.ios .mo2 .o,html.ios .mo2 a{background:var(--or);color:var(--sur-or)}
html.ios .mb .vi{padding:2px}html.ios .mb .vi button{color:var(--texte);border-radius:12px;min-height:40px;font-size:15px;font-weight:600}
html.ios .mb .vi button[aria-pressed=true]{background:var(--cel);color:var(--texte);box-shadow:0 3px 8px rgba(0,0,0,.12)}
html.ios .toast{background:rgba(30,30,30,.86);color:#fff;border-radius:22px;-webkit-backdrop-filter:blur(20px);backdrop-filter:blur(20px);font-size:15px}
html.ios .maj-boite{border-radius:16px;background:var(--cel);text-align:center}
html.ios .maj-boite h3{font-size:20px}
html.ios .gd summary{font-size:18px}
html.ios .gd h4{font-size:20px;font-weight:700}
html.ios .tab table{font-size:15px}
html.ios .um ol [aria-current=step]{border-radius:0}
html.ios footer{font-size:13px}

/* ===== Google Material 3 ===== */
html.md body{font-size:16px;line-height:1.5;letter-spacing:.01em}
html.md :is(h1,h2,h3,.t){font-weight:500;letter-spacing:0}
html.md .haut{background:var(--m-surface);transition:background-color .25s}
html.md.defile .haut{background:var(--m-surface-container)}
html.md .haut .marque{font-size:22px;font-weight:400}
html.md .haut .tt2{font-size:20px;font-weight:400;text-align:left;left:18px}
html.md .haut .ic{color:var(--m-on-surface-variant);border-radius:50%;width:48px;height:48px;margin:0 2px}
html.md .haut .ic[aria-current=page]{background:var(--m-secondary-container);color:var(--m-on-secondary-container)}
html.md .haut nav{align-items:center;gap:4px;margin-right:8px}
html.md .haut nav a{height:40px;padding:0 16px;border-radius:20px;color:var(--m-on-surface-variant);font-size:14px;font-weight:500;letter-spacing:.01em}
html.md .haut nav a[aria-current=page]{background:var(--m-secondary-container);color:var(--m-on-secondary-container)}
html.md .bas{background:var(--m-surface-container)}
html.md .bas a{font-size:12px;font-weight:500;color:var(--m-on-surface-variant);gap:4px;letter-spacing:.03em}
html.md .bas .i{width:64px;height:32px;border-radius:16px;transition:background-color .2s}
html.md .bas a[aria-current=page]{background:none;color:var(--m-on-surface);font-weight:700}
html.md .bas a[aria-current=page] .i{background:var(--m-secondary-container);color:var(--m-on-secondary-container)}
html.md .bas a[aria-current=page] .i svg{fill:currentColor;fill-opacity:.25}
html.md .b{border-radius:24px;font-size:15px;font-weight:500;letter-spacing:.01em;min-height:48px;padding:8px 24px}
html.md .b.or,html.md .b.rouge{background:var(--m-primary);color:var(--m-on-primary)}
html.md .b.encre{background:var(--m-secondary-container);color:var(--m-on-secondary-container);box-shadow:none}
html.md .b.trait{box-shadow:inset 0 0 0 1px var(--m-outline);color:var(--m-primary)}
html.md .b:hover{filter:brightness(1.04)}
html.md .seg{gap:0;border-radius:24px;box-shadow:inset 0 0 0 1px var(--m-outline);overflow:hidden}
html.md .seg button{border-radius:0;box-shadow:inset 1px 0 0 var(--m-outline);font-size:14px;font-weight:500;min-height:48px}
html.md .seg button:first-child{box-shadow:none}
html.md .seg button[aria-pressed=true]{background:var(--m-secondary-container);color:var(--m-on-secondary-container);box-shadow:inset 1px 0 0 var(--m-outline)}
html.md .seg button[aria-pressed=true]:first-child{box-shadow:none}
html.md .seg button[aria-pressed=true]::before{content:"";display:inline-block;width:10px;height:5px;margin:0 7px 3px 0;border:solid currentColor;border-width:0 0 2px 2px;transform:rotate(-45deg);vertical-align:middle}
html.md .outils .seg{display:grid;grid-auto-flow:column;grid-auto-columns:1fr;gap:0}
html.md .outils .seg button{border-radius:0;color:var(--texte);box-shadow:inset 1px 0 0 var(--m-outline)}
html.md .outils .seg button[aria-pressed=true]{background:var(--m-secondary-container);color:var(--m-on-secondary-container)}
html.md .puces button{border-radius:8px;min-height:40px;font-size:14px;font-weight:500;padding:0 16px;background:none;box-shadow:inset 0 0 0 1px var(--m-outline);color:var(--m-on-surface-variant)}
html.md .puces button[aria-pressed=true]{background:var(--m-secondary-container);color:var(--m-on-secondary-container);box-shadow:none}
html.md .mb .puces button{background:var(--m-surface-container-low);box-shadow:var(--ombre)}
html.md .mb .puces button[aria-pressed=true]{background:var(--m-secondary-container);color:var(--m-on-secondary-container)}
html.md .an .vf .puces button{background:none;box-shadow:inset 0 0 0 1px var(--m-outline);color:var(--m-on-surface-variant)}
html.md .an .vf .puces button[aria-pressed=true]{background:var(--m-secondary-container);color:var(--m-on-secondary-container);box-shadow:none}
html.md .sw button{width:52px;height:32px;border-radius:16px;background:var(--m-surface-container-highest);box-shadow:inset 0 0 0 2px var(--m-outline)}
html.md .sw button::after{top:8px;left:8px;width:16px;height:16px;background:var(--m-outline);transition:transform .2s cubic-bezier(.2,0,0,1),width .2s,height .2s,top .2s,left .2s}
html.md .sw button[aria-checked=true]{background:var(--m-primary);box-shadow:none}
html.md .sw button[aria-checked=true]::after{top:4px;left:4px;width:24px;height:24px;background:var(--m-on-primary);transform:translateX(20px)}
html.md .lt h1,html.md .gl h1,html.md .pl h1,html.md .re0 h1,html.md .gd>h2,html.md .ciel h1{font-size:32px;font-weight:400}
html.md .lt input{min-height:56px;border-radius:28px;background-color:var(--m-surface-container-high);padding-left:52px;background-position:18px 50%;font-size:16px}
html.md .lt{padding:12px 16px}
html.md .gn a{border-top:0;border-radius:28px;padding:10px 20px;min-height:56px}
html.md .gn b,html.md .pl a b{font-size:16px;font-weight:500}html.md .gn small,html.md .pl a small{font-size:14px;color:var(--doux)}
html.md .gn a[aria-current=page],html.md .pl a[aria-current=page]{background:var(--m-secondary-container);color:var(--m-on-secondary-container)}
html.md .pl h2{font-size:14px;font-weight:500;color:var(--m-primary)!important;letter-spacing:.01em}
html.md .pl a{border-radius:28px;margin:0 8px;padding:10px 20px}
html.md .re0 section{background:var(--m-surface-container-low);border-radius:16px;padding:18px}
html.md .re0 h2{font-size:22px;font-weight:400}
html.md .rg{gap:16px}
html.md .lg li{border-bottom:1px solid var(--m-outline-variant)}
html.md .lg b{font-size:16px;font-weight:500}html.md .lg small{font-size:14px}
html.md .vig{border-radius:12px}
html.md .une-l{border-radius:16px;background:var(--m-surface-container-low);box-shadow:0 1px 2px rgba(0,0,0,.2),0 1px 3px 1px rgba(0,0,0,.1)}
html.md .une-l b{font-weight:400;font-size:24px}
html.md .lv{font-size:22px;font-weight:400}
html.md .fi section>h2{font-size:24px;font-weight:400}
html.md .chapo{font-size:18px;font-weight:400}
html.md .aff h1{font-weight:500}
html.md .sav{border-radius:16px;background:var(--m-tertiary-container);color:var(--m-on-tertiary-container)}
html.md .ho{border-radius:16px;background:var(--m-surface-container-high)}html.md .ho h3{font-size:22px;font-weight:400}html.md .ho li.p{background:var(--m-primary-container);color:var(--m-on-primary-container);border-radius:12px}html.md .ho .t{font-size:22px;font-weight:500}
html.md .q4{gap:8px;padding:8px}html.md .q4 a{border-radius:16px}
@media(min-width:1000px){html.md .q4{padding:12px 12px 12px 0}}
html.md .g3 a{border-radius:16px;font-weight:500}
html.md .sc .mo button{border-radius:20px}
html.md .pan{border-radius:28px 28px 0 0;background:var(--m-surface-container-low)}
@media(min-width:1000px){html.md .pan{border-radius:0}}
html.md .pan::before{width:32px;height:4px;margin-left:-16px;background:var(--m-outline-variant);top:10px}
html.md .mo2 button,html.md .mo2 a{background:var(--m-surface-container-high);color:var(--m-primary);border-radius:16px;box-shadow:var(--ombre);font-size:14px;font-weight:500;min-height:48px;padding:0 16px}
html.md .mo2 #c-pos{background:var(--m-primary-container);color:var(--m-on-primary-container);min-height:56px;padding:0 20px;font-size:15px}
html.md .mo2 [aria-pressed=true],html.md .mo2 .o{background:var(--m-secondary-container);color:var(--m-on-secondary-container)}
html.md .mo2 a{background:var(--m-tertiary-container);color:var(--m-on-tertiary-container)}
html.md .mo2{align-items:flex-end}
html.md .mb .vi{background:var(--m-surface-container-low);border-radius:20px;box-shadow:var(--ombre)}
html.md .mb .vi button{color:var(--m-on-surface-variant);font-size:14px;font-weight:500;min-height:44px}
html.md .mb .vi button[aria-pressed=true]{background:var(--m-secondary-container);color:var(--m-on-secondary-container)}
html.md .toast{left:16px;right:16px;transform:translateY(20px);max-width:560px;margin:0 auto;background:var(--m-inverse-surface);color:var(--m-inverse-on-surface);border-radius:4px;font-size:14px;font-weight:400;text-align:left;padding:14px 16px;box-shadow:var(--ombre)}
html.md .toast.on{transform:none}
html.md .maj-boite{border-radius:28px;background:var(--m-surface-container-high);padding:24px}
html.md .maj-boite h3{font-size:24px;font-weight:400}
html.md .gd summary{font-size:16px;font-weight:500}
html.md .gd h4{font-size:22px;font-weight:400}
html.md .jr button,html.md .jr input{border-radius:12px}
html.md .tab table{font-size:14px}
html.md footer{font-size:12px}

html.ad .an article{background:var(--fond)!important;color:var(--texte)!important}
html.ad .an .x h1{font-size:15px;font-weight:600;color:var(--lien);letter-spacing:0}
html.ad .an .bt .b{box-shadow:none!important;background:var(--gris)!important;color:var(--lien)!important}
html.ad .an .bt .b.g{background:var(--or)!important;color:var(--sur-or)!important}
html.md .an .bt .b{background:none!important;box-shadow:inset 0 0 0 1px var(--m-outline)!important;color:var(--m-primary)!important}
html.md .an .bt .b.g{background:var(--m-primary)!important;color:var(--m-on-primary)!important;box-shadow:none!important}
html.ios .an .x h2{font-size:28px}html.md .an .x h2{font-size:28px;font-weight:400}
html.ad .an blockquote{font-weight:400}
@media(max-width:759px){html.ad .gn a[aria-current=page],html.ad .pl a[aria-current=page]{background:var(--cel)!important;color:inherit!important}html.md .gn a[aria-current=page],html.md .pl a[aria-current=page]{background:none!important}html.ad .gn a[aria-current=page] small{color:var(--doux)!important}}

/* accueil : titre plus compact et ligne de la prochaine prière toujours lisible au-dessus des montagnes */
html.ad .sc .h{z-index:2;padding-top:18px}
html.ad .sc .h h1{font-size:clamp(34px,9.6vw,46px);line-height:1.06}
html.ad .sc .pr{display:inline-block;margin-top:10px;padding:5px 12px;border-radius:14px;font-size:15px;font-weight:600;background:rgba(255,255,255,.72);color:#1c1c1e;-webkit-backdrop-filter:blur(12px);backdrop-filter:blur(12px)}
html.ad .nuit .pr,html.ad .sc.nuit .pr{background:rgba(0,0,0,.45);color:#fff}
@media(min-width:760px){html.ad .sc .h h1{font-size:72px}html.ad .sc .pr{font-size:17px}}
/* effet d'onde au toucher (Material) */
html.md :is(.b,.seg button,.puces button,.gn a,.pl a,.lg a,.mo2 button,.mo2 a,.q4 a,.g3 a,.jr button,.outils .ob,.bas .i,.haut .ic,.haut nav a){position:relative;overflow:hidden}
.onde{position:absolute;border-radius:50%;background:currentColor;opacity:.14;transform:scale(0);animation:onde .5s cubic-bezier(.2,0,0,1) forwards;pointer-events:none}
@keyframes onde{to{transform:scale(1);opacity:0}}
html.md :is(.b,.seg button,.puces button,.mo2 button,.mo2 a):active{transform:none}
""")
(ICI / "adaptatif.css").write_text("\n".join(css))
print("adaptatif.css", len("\n".join(css)), "octets")
