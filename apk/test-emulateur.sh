#!/bin/bash
# Test automatique de l'APK sur un émulateur Android (lancé par GitHub Actions).
# Vérifie : installation, démarrage, chargement des données, navigation (carte, fiche, parcours, guide), absence de plantage.
set -u
PKG=fr.almeldawy.guidemecquemedine
APK=${1:-Guide-Mecque-Medine.apk}
OUT=resultats-test
mkdir -p $OUT
ok=0; ko=0
res() { if [ "$2" = 0 ]; then echo "OK    $1"; ok=$((ok+1)); else echo "ÉCHEC $1"; ko=$((ko+1)); fi; echo "$1 : $([ "$2" = 0 ] && echo OK || echo ÉCHEC)" >> $OUT/rapport.txt; }
shot() { adb exec-out screencap -p > $OUT/$1.png; }
ui() { python3 apk/cdp.py "$1"; }
# Le système Android de l'émulateur redémarre parfois les services Google Play juste après le démarrage,
# ce qui ferme aussi les applications qui s'en servent (WebView). Dans ce cas, on relance l'application.
assure() { local P; P=$(adb shell pidof $PKG | tr -d '\r'); if [ -z "$P" ]; then echo "Application relancée après une fermeture par le système" >> $OUT/relances.txt; adb shell am start -W -n $PKG/.MainActivity >/dev/null; sleep 9; P=$(adb shell pidof $PKG | tr -d '\r'); fi; if [ -n "$P" ] && [ "$P" != "$PID" ]; then PID=$P; adb forward tcp:9222 localabstract:webview_devtools_remote_$PID >/dev/null; fi; }
aller() { assure; ui "location.hash='$1';'ok'" >/dev/null; sleep 4; }

adb logcat -c
adb install -r "$APK"; res "Installation de l'APK" $?
adb shell settings put secure immersive_mode_confirmations confirmed
adb shell pm grant $PKG android.permission.ACCESS_FINE_LOCATION 2>/dev/null
sleep 45
adb shell am start -W -n $PKG/.MainActivity >/dev/null; sleep 12
shot 1-accueil
PID=$(adb shell pidof $PKG | tr -d '\r'); [ -n "$PID" ]; res "L'application démarre" $?
adb forward tcp:9222 localabstract:webview_devtools_remote_$PID >/dev/null
ui "window.LIEUX.length" | tee $OUT/lieux.txt | grep -qE "^[1-9][0-9]+$"; res "Les fiches sont chargées ($(cat $OUT/lieux.txt) lieux)" $?
ui "document.querySelectorAll('.q4 a').length + '-' + document.querySelectorAll('.sec .lg li').length" | grep -q "4-9"; res "Accueil : entrées et lieux à ne pas manquer" $?
ui "document.documentElement.classList.contains('md') && getComputedStyle(document.querySelector('h1')).fontFamily" | grep -q "Roboto Flex G"; res "Style Google (Material) et polices locales appliqués" $?
ui "window.APP_VERSION" | grep -qE "^[0-9]+$"; res "Numéro de version inscrit (détection des mises à jour)" $?
ui "window.verifierMaj && (window.APP_VERSION = 1, localStorage.removeItem('mm-maj-ignoree'), verifierMaj(true), 'lancé')" >/dev/null; sleep 8; shot 1b-mise-a-jour
if ! ui "!!document.querySelector('#maj')" | grep -q true; then
  ui "fetch('https://api.github.com/repos/almeldawy/Guide-Mecque-Medine/releases/latest?t='+Date.now(),{cache:'no-store'}).then(r=>{window.__st=r.status+' '+r.headers.get('x-ratelimit-remaining')}).catch(e=>{window.__st='erreur '+e}); 'ok'" >/dev/null; sleep 6
  ui "String(window.__st)" > $OUT/api-github.txt
  ui "window.verifierMaj(true); 'ok'" >/dev/null; sleep 12
fi
ui "!!document.querySelector('#maj')" | grep -q true; res "Mise à jour : la fenêtre de proposition s'affiche (connexion à GitHub)" $?
ui "document.querySelector('#maj') && document.querySelector('#maj').remove(); 'ok'" >/dev/null
ui "[...document.querySelectorAll('.haut a:not(nav a),.bas a')].every(a => a.getBoundingClientRect().right <= innerWidth && a.getBoundingClientRect().height >= 44) && document.documentElement.scrollWidth <= innerWidth" | grep -q true; res "En-tête et menu entiers, rien ne déborde" $?
adb shell dumpsys window | grep -E "mCurrentFocus|InsetsSource|statusBars|navigationBars" > $OUT/barres.txt
ui "Math.abs(screen.height - innerHeight) <= 60" | grep -q true; res "Plein écran : barres du téléphone masquées" $?
aller reglages
ui "document.querySelector('.rg [data-t=dark]').click(); document.documentElement.dataset.theme" | grep -q dark; res "Réglages : thème sombre appliqué" $?
shot 1c-reglages-sombre
ui "document.querySelector('.rg [data-t=auto]').click(); document.documentElement.dataset.theme || 'auto'" | grep -q auto; res "Réglages : retour au thème automatique" $?
aller carte; sleep 8; shot 2-carte
ui "!!document.querySelector('.maplibregl-canvas')" | grep -q true; res "Carte vectorielle (MapLibre, WebGL) affichée" $?
ui "document.querySelectorAll('.mk').length" | grep -qE "^[1-9][0-9]*$"; res "Carte : repères et regroupements affichés" $?
ui "window.__carteGL && __carteGL.queryRenderedFeatures().length" | tee $OUT/entites.txt; grep -qE "^[1-9][0-9]*$" $OUT/entites.txt; res "Carte : plan hors connexion dessiné (PMTiles intégrés)" $?
ui "(() => { const r = s => [...document.querySelectorAll(s)].map(e => e.getBoundingClientRect()).filter(x => x.width), T = [...r('.vi'), ...r('.maplibregl-ctrl-bottom-left .maplibregl-ctrl'), ...r('.maplibregl-ctrl-attrib'), ...r('.mo2 button,.mo2 a')]; return T.every((a, i) => T.every((b, j) => i === j || a.right <= b.left + 1 || b.right <= a.left + 1 || a.bottom <= b.top + 1 || b.bottom <= a.top + 1)); })()" | grep -q true; res "Carte : aucun bouton n'en recouvre un autre" $?
ui "document.querySelector('#c-outils').click(); document.querySelector('[data-a=pied]').click(); const d = document.querySelector('#p-dep'), a = document.querySelector('#p-arr'); d.value = 'masjid-al-haram'; d.dispatchEvent(new Event('change')); a.value = 'maktaba-mawlid'; a.dispatchEvent(new Event('change')); document.querySelector('[data-a=calc]').click(); 'ok'" >/dev/null; sleep 10; shot 2b-itineraire
ui "document.querySelector('#p-res').textContent" | tee $OUT/itineraire.txt | grep -q "min"; res "Carte : itinéraire à pied calculé sans connexion" $?
ui "__carteGL.getZoom() > 13.5" | grep -q true; res "Carte : la vue se cadre sur l'itinéraire" $?
ui "document.querySelector('[data-a=menu]').click(); document.querySelector('[data-a=hist]').click(); document.querySelector('[data-a=h-hijra]').click(); 'ok'" >/dev/null; sleep 9; shot 2c-hegire
ui "document.querySelectorAll('.et-m').length" | grep -qE "^(9|10|11)$"; res "Carte : route de l'Hégire animée" $?
ui "document.querySelector('#outils .x').click(); 'ok'" >/dev/null
aller lieu-kaaba; shot 3-fiche-kaaba
ui "document.querySelectorAll('.fi .bar').length" | grep -qE "^[1-9]$"; res "Fiche : textes arabes en blocs séparés" $?
ui "(document.querySelector('.fi figure img')||{}).naturalWidth || 0" | grep -qE "^[1-9][0-9]+$"; res "Fiche : photo affichée (depuis l'APK)" $?
ui "document.querySelector('.fi figcaption').textContent" | grep -q "Wikimedia Commons"; res "Fiche : auteur et licence de la photo indiqués" $?
adb shell dumpsys window | grep -q "KEEP_SCREEN_ON"; res "Écran maintenu allumé pendant la lecture" $?
aller parcours-ziyara; shot 4-parcours
ui "document.querySelectorAll('.pe li').length" | grep -q "^6$"; res "Parcours : étapes affichées" $?
aller anecdotes; shot 4b-anecdotes
ui "document.querySelector('.an').textContent.includes('sur 180')" | grep -q true; res "Anecdotes : les 180 sont là" $?
aller guide-chrono; shot 5-chronologie
ui "document.querySelectorAll('.ere li').length" | grep -qE "^[1-9][0-9]+$"; res "Guide : chronologie affichée" $?
aller guide-prieres; shot 5b-prieres
ui "[...document.querySelectorAll('.ho .t')].length" | grep -q "^14$\|^12$"; res "Guide : horaires des prières affichés" $?
sleep 3; ui "!!document.querySelector('#annee svg path') && /\\d:\\d\\d:\\d\\d/.test(document.querySelector('.cd').dataset.t)" | grep -q true; res "Prières : compte à rebours et courbe de l'année" $?
ui "/^\\d+ \\S.* 1[45]\\d\\d H$/.test(PRIERES.hijri(new Date())) && !/juillet|J\\.-C/.test(document.querySelector('#gc').textContent)" | grep -q true; res "Date hégirienne correcte" $?
aller umra; ui "document.querySelector('.um [data-e=\"2\"]').click(); 'ok'" >/dev/null; sleep 1; ui "document.querySelector('#u-plus').click(); 'ok'" >/dev/null; sleep 1; shot 6-umra
ui "document.querySelector('.an7 p').textContent" | grep -q 1; res "ʿUmra : le compteur avance" $?
aller kaaba; shot 7-kaaba
adb shell am force-stop $PKG; sleep 2; adb shell am start -W -n $PKG/.MainActivity >/dev/null; sleep 9
PID=$(adb shell pidof $PKG | tr -d '\r'); adb forward tcp:9222 localabstract:webview_devtools_remote_$PID >/dev/null
aller umra; ui "document.querySelector('.an7 p').textContent" | grep -q 1; res "ʿUmra : compteur gardé après fermeture de l'application" $?
adb logcat -d > $OUT/logcat.txt
grep -E "FATAL EXCEPTION|AndroidRuntime: .*$PKG" $OUT/logcat.txt > $OUT/plantages.txt
[ ! -s $OUT/plantages.txt ]; res "Aucun plantage dans le journal Android" $?
grep -E "Capacitor/Console" $OUT/logcat.txt | tail -60 > $OUT/console.txt
echo; echo "Résultat : $ok réussis, $ko échecs" | tee -a $OUT/rapport.txt
[ $ko = 0 ]
