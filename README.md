# Guide de La Mecque et Médine

Guide touristique et historique des curiosités de La Mecque et de Médine : 91 lieux documentés (histoire, versets et hadiths en arabe avec traduction, anecdotes, chiffres clés, avis des savants, conseils de visite), carte interactive (plan, satellite et plan hors connexion), parcours, guide des rites (ʿumra et Hajj), horaires des prières (méthode Umm al-Qura, calcul hors ligne), démarches et bagages à cocher, 200 restaurants et cafés, chronologie, guide pratique et lexique. Fonctionne entièrement hors connexion.

Données cartographiques, positions et restaurants : © contributeurs OpenStreetMap (ODbL), récupérées par `outils/osm.py` (workflow « Données OpenStreetMap », branche `donnees-osm`).

- Site : https://almeldawy.github.io/Guide-Mecque-Medine/
- Application Android : https://github.com/almeldawy/Guide-Mecque-Medine/releases/latest/download/Guide-Mecque-Medine.apk

L'APK est reconstruit, testé sur émulateur et republié automatiquement à chaque modification du site (dossier `apk/`, workflow `.github/workflows/apk.yml`).

Conçu par Abdelmalik Al-Meldawy.

Le site : `index.html`, `app.css`, `app.js`, `sw.js` ; les textes dans `data/`. Polices Lalezar et Alegreya Sans (licence OFL, `polices/`) et Amiri. La version d’avant le nouveau design est gardée dans `outils/original/avant-nouveau-design/`.

## Publicité à l'ouverture (fichier `pub.json`)

L'appli peut afficher une annonce à l'ouverture : elle apparaît, un compte à rebours défile, le bouton « Passer » apparaît après quelques secondes, puis l'annonce disparaît d'elle-même. Tout se règle dans **`pub.json`**, à la racine du dépôt, sans toucher au code ni refaire l'APK : l'appli lit ce fichier sur le site à chaque ouverture avec réseau, et garde la dernière version (et ses images) pour l'afficher aussi hors connexion.

**Pour activer une annonce :**
1. Déposer l'image dans le dossier `pubs/` (JPG ou PNG, idéalement moins de 1 Mo, format portrait ou carré).
2. Dans `pub.json`, remplir une entrée de `pubs` et mettre `"active": true` en haut du fichier.

| Champ | Rôle |
|---|---|
| `active` (en haut) | `false` coupe toutes les annonces d'un coup |
| `frequence` | `"chaque"` (à chaque ouverture), `"jour"` (une fois par jour) ou `"semaine"` ; peut aussi être mis dans une annonce |
| `id` | nom unique de l'annonce (sert à savoir si elle a déjà été vue) |
| `active` (dans l'annonce) | `false` met cette annonce de côté |
| `image` | chemin de l'image, par ex. `pubs/mon-annonce.jpg` |
| `titre`, `texte` | texte sous l'image (facultatif ; une annonce peut n'être que du texte) |
| `action`, `lien` | texte du bouton et adresse ouverte quand on touche l'annonce (doit commencer par `https://`) |
| `duree` | secondes avant la fermeture automatique (2 à 60, 5 par défaut) |
| `passer_apres` | secondes avant l'apparition du bouton « Passer » (2 par défaut) |
| `debut`, `fin` | dates au format `AAAA-MM-JJ` entre lesquelles l'annonce s'affiche |

S'il y a plusieurs annonces valides, elles tournent : celle qui n'a jamais été vue passe en premier.

**Aperçu :** ouvrir le site avec `?pub=apercu` à la fin de l'adresse affiche l'annonce tout de suite, même si `active` vaut `false`, sans tenir compte des dates ni de la fréquence.

Le code se trouve dans ``pub.js`` ; les fichiers d'avant cet ajout sont conservés dans `outils/original/`.

## Carte vectorielle (janvier 2027)

La carte utilise **MapLibre GL** avec un plan **Protomaps (PMTiles)** intégré à l’application (`tuiles/`) : elle fonctionne entièrement hors connexion, s’incline et affiche les bâtiments en 3D. Sans WebGL (vieux téléphones), l’ancienne carte Leaflet reste utilisée.

- Regroupement des repères : **Supercluster** ; calculs de distance, cercles et zones : **Turf** ; itinéraire à pied sans réseau : **ngraph.path** sur le réseau piéton OpenStreetMap (`carte/graphe-*.json`) ; dessin d’une zone : **Terra Draw**.
- Limites du Haram : bornes officielles relevées dans OpenStreetMap (La Mecque), tracé approximatif (Médine) — `data/haram-limites.js`.
- Routes historiques animées (Hégire, Badr, Hunayn, Tabûk) : `data/routes-hist.js`, tracés approximatifs.
- Points pratiques (santé, banques, hôtels, commerces, transports, police, mosquées) : **Overture Maps Foundation** — `data/poi.js`.
- Mise à jour des données : workflow « Données de la carte » (`.github/workflows/carte-donnees.yml`, outil `outils/carte_donnees.py`), résultat dans la branche `donnees-carte`.
- Bibliothèques regroupées dans `lib/carte-outils.js` (esbuild) ; fichiers d’avant ce changement dans `outils/original/`.

Sources : © les contributeurs d’OpenStreetMap (ODbL), Protomaps, Overture Maps Foundation (CDLA Permissive 2.0).

## Design (janvier 2027)

- Pictogrammes propres à chaque catégorie de lieu (liste, carte, fiches, chronologie).
- Liste des lieux en « magazine » (un lieu à la une, puis lignes compactes) avec carte à côté sur grand écran.
- Chronologie en frise par époques ; bandeau de ciel (étoilé la nuit) sur le guide et les parcours.
- Transitions entre pages, barre de lecture, états vides animés, taille du texte et animations réglables.
- Horaires des prières : compte à rebours à la seconde et courbe de l'année (ECharts, `lib/echarts-guide.js`, chargé à la demande).
- Garde-fou visuel : `.github/workflows/captures.yml` photographie les pages principales (390 et 1366 px, clair et sombre) et signale les pixels changés ; références dans la branche `captures`.
- Fichiers d'origine conservés dans `outils/original/*-avant-design.*`.

## Style adaptatif Apple / Google (janvier 2027)

- `adaptatif.css` (généré par `outils/adaptatif.py`) : style Apple (`html.ios`) et style Google Material 3 (`html.md`), clair et sombre.
- « Auto » (par défaut) : Apple sur iPhone, iPad et Mac ; Google ailleurs, donc dans l'APK Android. Réglages › Style de l'interface : Auto, Apple, Google ou D'origine (l'ancien design).
- Polices hors ligne : Inter (Apple) et Roboto Flex (Google), Amiri pour l'arabe. La police SF Pro d'Apple ne peut pas être intégrée (licence).
- Palette Material calculée avec material-color-utilities à partir de l'or #f6b53c.
- Barre d'onglets avec pictogrammes, titre qui passe dans la barre du haut en défilant, verre flouté (Apple), onde au toucher et pastille d'onglet (Google).
- Fichiers d'origine : `outils/original/*-avant-adaptatif.*`.
