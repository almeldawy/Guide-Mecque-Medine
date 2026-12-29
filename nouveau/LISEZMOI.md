# Nouvelle version du guide (à tester)

Adresse : https://almeldawy.github.io/Guide-Mecque-Medine/nouveau/

- `index.html`, `style.css`, `appli.js`, `sw.js` : le nouveau site.
- Les textes, photos, cartes et horaires viennent du site actuel (`../data`, `../photos`, `../fonds`, `../prieres.js`) : une correction dans `data/` profite aux deux versions.
- Lieux enregistrés, lieux visités et cases cochées sont partagés avec la version actuelle.
- Polices : Lalezar et Alegreya Sans (licence OFL, dans `polices/`), Amiri.

Pour remplacer le site actuel plus tard : garder une copie dans `outils/original/`, déplacer ces fichiers à la racine, mettre `RACINE = ""` dans `appli.js`, enlever les `../`, retirer `noindex`, puis adapter `apk.yml` (numéro de version inscrit devant `app.js`) et le test de l'APK.
