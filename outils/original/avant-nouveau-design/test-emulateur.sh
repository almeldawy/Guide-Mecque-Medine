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
aller() { ui "location.hash='$1';'ok'" >/dev/null; sleep 4; }

adb logcat -c
adb install -r "$APK"; res "Installation de l'APK" $?
adb shell pm grant $PKG android.permission.ACCESS_FINE_LOCATION 2>/dev/null
adb shell am start -W -n $PKG/.MainActivity >/dev/null; sleep 12
shot 1-accueil
PID=$(adb shell pidof $PKG | tr -d '\r'); [ -n "$PID" ]; res "L'application démarre" $?
adb forward tcp:9222 localabstract:webview_devtools_remote_$PID >/dev/null
ui "window.LIEUX.length" | tee $OUT/lieux.txt | grep -qE "^[1-9][0-9]+$"; res "Les fiches sont chargées ($(cat $OUT/lieux.txt) lieux)" $?
ui "document.querySelectorAll('#incontournables .carte-l').length" | grep -q "^8$"; res "Accueil : lieux incontournables affichés" $?
ui "getComputedStyle(document.querySelector('h1')).fontFamily" | grep -q Marcellus; res "Polices locales appliquées" $?
ui "window.APP_VERSION" | grep -qE "^[0-9]+$"; res "Numéro de version inscrit (détection des mises à jour)" $?
ui "window.verifierMaj && (window.APP_VERSION = 1, localStorage.removeItem('mm-maj-ignoree'), verifierMaj(true), 'lancé')" >/dev/null; sleep 8; shot 1b-mise-a-jour
ui "!!document.querySelector('#maj')" | grep -q true; res "Mise à jour : la fenêtre de proposition s'affiche (connexion à GitHub)" $?
ui "document.querySelector('#maj') && document.querySelector('#maj').remove(); 'ok'" >/dev/null
ui "document.querySelector('#btn-srch').getBoundingClientRect().right <= innerWidth && document.querySelector('#btn-regl').getBoundingClientRect().right <= innerWidth" | grep -q true; res "En-tête : boutons Réglages et Recherche visibles en entier" $?
aller reglages
ui "document.querySelector('#r-theme [data-v=dark]').click(); document.documentElement.dataset.theme" | grep -q dark; res "Réglages : thème sombre appliqué" $?
shot 1c-reglages-sombre
ui "document.querySelector('#r-theme [data-v=auto]').click(); document.documentElement.dataset.theme || 'auto'" | grep -q auto; res "Réglages : retour au thème automatique" $?
aller carte; shot 2-carte
ui "document.querySelectorAll('.leaflet-marker-icon').length" | grep -qE "^[1-9][0-9]+$"; res "Carte : marqueurs affichés" $?
ui "document.querySelectorAll('.leaflet-tile-loaded').length" | tee $OUT/tuiles.txt; grep -qE "^[1-9][0-9]*$" $OUT/tuiles.txt; res "Carte : fond de carte chargé (internet)" $?
aller lieu-kaaba; shot 3-fiche-kaaba
ui "document.querySelectorAll('#v-fiche .bloc-ar').length" | grep -qE "^[1-9]$"; res "Fiche : textes arabes en blocs séparés" $?
ui "(document.querySelector('#v-fiche figure.photo img')||{}).naturalWidth || 0" | grep -qE "^[1-9][0-9]+$"; res "Fiche : photo affichée (hors connexion, depuis l'APK)" $?
ui "document.querySelector('#v-fiche figure.photo figcaption').textContent" | grep -q "Wikimedia Commons"; res "Fiche : auteur et licence de la photo indiqués" $?
aller parcours-ziyara; shot 4-parcours
ui "document.querySelectorAll('.etapes li').length" | grep -q "^6$"; res "Parcours : étapes affichées" $?
aller guide-chrono; shot 5-chronologie
ui "document.querySelectorAll('#chrono li').length" | grep -qE "^[1-9][0-9]+$"; res "Guide : chronologie affichée" $?
adb logcat -d > $OUT/logcat.txt
grep -E "FATAL EXCEPTION|AndroidRuntime: .*$PKG" $OUT/logcat.txt > $OUT/plantages.txt
[ ! -s $OUT/plantages.txt ]; res "Aucun plantage dans le journal Android" $?
grep -E "Capacitor/Console" $OUT/logcat.txt | tail -60 > $OUT/console.txt
echo; echo "Résultat : $ok réussis, $ko échecs" | tee -a $OUT/rapport.txt
[ $ko = 0 ]
