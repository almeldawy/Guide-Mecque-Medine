/* Catégories, parcours, chronologie, guide pratique et lexique */
window.CATS = {
  sacre:     { nom: "Lieux saints",            coul: "#c9a14a" },
  mosquee:   { nom: "Mosquées",                coul: "#2f8f6b" },
  hajj:      { nom: "Sites du pèlerinage",     coul: "#d9733b" },
  montagne:  { nom: "Montagnes & grottes",     coul: "#8a6d4f" },
  histoire:  { nom: "Sites historiques",       coul: "#5b7fbf" },
  bataille:  { nom: "Batailles",               coul: "#b2453f" },
  cimetiere: { nom: "Cimetières",              coul: "#7d7d86" },
  musee:     { nom: "Musées & culture",        coul: "#8d5fb5" },
  moderne:   { nom: "Architecture moderne",    coul: "#3a9bb5" }
};

window.VILLES = {
  mecque:    { nom: "La Mecque", ar: "مكة المكرمة", centre: [21.4225, 39.8262], zoom: 13 },
  medine:    { nom: "Médine",    ar: "المدينة المنورة", centre: [24.4672, 39.6111], zoom: 13 },
  excursion: { nom: "Excursions", ar: "رحلات", centre: [24.6, 39.0], zoom: 7 }
};

window.PARCOURS = [
  { id: "mecque-essentiel", ville: "mecque", titre: "La Mecque essentielle", duree: "1 journée", mode: "À pied + taxi",
    intro: "Le cœur sacré, puis les lieux qui racontent les débuts de la révélation, en finissant au pied de Jabal an-Nûr en fin d’après-midi.",
    etapes: ["masjid-al-haram", "kaaba", "hajar-aswad", "maqam-ibrahim", "zamzam", "safa-marwa", "maktaba-mawlid", "masjid-jinn", "maala", "hira-culturel", "jabal-nour-hira"] },
  { id: "manasik", ville: "mecque", titre: "Sur le chemin du Hajj", duree: "Hors saison : ½ journée en voiture", mode: "Voiture ou bus",
    intro: "Les sites du pèlerinage dans l’ordre des rites : Minâ le 8, ʿArafât le 9, Muzdalifa la nuit, retour à Minâ pour la lapidation, puis la Kaaba.",
    etapes: ["mina", "masjid-namira", "arafat", "muzdalifa", "wadi-muhassir", "masjid-khayf", "masjid-bayah", "masjid-al-haram"] },
  { id: "mecque-histoire", ville: "mecque", titre: "La Mecque des premiers temps", duree: "1 journée", mode: "Taxi",
    intro: "De la prédication secrète à la conquête : maisons, montagnes et traités qui ont fait l’histoire, avec les musées d’Umm al-Jûd.",
    etapes: ["dar-al-arqam", "jabal-abi-qubays", "jabal-thawr", "bir-tuwa", "masjid-raya", "marr-zahran", "hudaybiyya", "musee-haramayn", "complexe-kiswa", "jirana", "tanim-aicha"] },
  { id: "ziyara", ville: "medine", titre: "La ziyâra selon la Sunna", duree: "½ journée (+ samedi matin pour Qubâ’)", mode: "À pied + bus",
    intro: "Les visites légiférées à Médine : prier dans la Mosquée du Prophète, saluer le Prophète ﷺ et ses deux compagnons, visiter al-Baqîʿ et les martyrs d’Uhud, et prier à Qubâ’.",
    etapes: ["masjid-nabawi", "rawda", "hujra-tombe", "baqi", "quba", "chuhada-uhud"] },
  { id: "sira", ville: "medine", titre: "Sur les pas de la Sîra", duree: "1 journée", mode: "Bus de ziyâra ou taxi",
    intro: "L’histoire de Médine dans l’ordre chronologique : l’arrivée à Qubâ’, la première prière du vendredi, la mosquée, la qibla, puis Uhud et le Khandaq.",
    etapes: ["quba", "masjid-jumua", "bayt-abi-ayyub", "masjid-nabawi", "suffa", "bir-ha", "masjid-suqya", "qiblatayn", "chuhada-uhud", "jabal-rumat", "uhud", "hamra-asad", "khandaq-fath", "jabal-sal", "bir-ruma", "saqifa"] },
  { id: "medine-culture", ville: "medine", titre: "Médine culturelle", duree: "1 journée", mode: "Taxi",
    intro: "Musées, imprimerie du Coran, gare ottomane et palmeraies : la Médine d’aujourd’hui et son patrimoine.",
    etapes: ["musee-sira", "ghamama", "gare-hejaz", "complexe-coran", "wadi-aqiq", "aliya-ajwa", "masjid-ijaba", "dar-madina"] },
  { id: "excursions", ville: "excursion", titre: "Grandes excursions depuis Médine", duree: "1 à 3 journées", mode: "Voiture ou agence",
    intro: "Vers le nord et le désert : la vallée d’al-Baydâ’, les champs de bataille de Badr, l’oasis fortifiée de Khaybar et al-Hijr (Madâ’in Sâlih).",
    etapes: ["dhul-hulayfa", "wadi-jinn", "badr", "khaybar", "hegra"] },
  { id: "excursions-mecque", ville: "excursion", titre: "Autour de La Mecque : mîqât, Djeddah et Tâ’if", duree: "1 à 2 journées", mode: "Voiture",
    intro: "Les mîqât que franchissent les pèlerins, la vieille ville de Djeddah, porte de La Mecque, et Tâ’if, ville d’altitude marquée par la Sîra.",
    etapes: ["terminal-hajj", "djeddah-balad", "juhfa", "qarn-manazil", "taif", "yalamlam"] }
];

window.CHRONO = [
  { an: "≈ 570", h: "53 av. H", t: "Naissance du Prophète ﷺ à La Mecque, l’Année de l’Éléphant.", lieu: "maktaba-mawlid" },
  { an: "≈ 595", h: "28 av. H", t: "Mariage avec Khadîja bint Khuwaylid.", lieu: "maala" },
  { an: "≈ 605", h: "18 av. H", t: "Reconstruction de la Kaaba par Quraysh ; le Prophète ﷺ replace la Pierre noire.", lieu: "kaaba" },
  { an: "610", h: "13 av. H", t: "Première révélation dans la grotte de Hirâ’.", lieu: "jabal-nour-hira" },
  { an: "≈ 613", h: "10 av. H", t: "Appel public du haut de Safâ ; réunions dans la maison d’al-Arqam.", lieu: "safa-marwa" },
  { an: "≈ 616", h: "7 av. H", t: "ʿUmar embrasse l’Islam dans la maison d’al-Arqam.", lieu: "dar-al-arqam" },
  { an: "≈ 619", h: "3 av. H", t: "L’année de la tristesse : mort de Khadîja et d’Abû Tâlib.", lieu: "maala" },
  { an: "≈ 619", h: "3 av. H", t: "Voyage du Prophète ﷺ à Tâ’if : il est chassé à coups de pierres.", lieu: "taif" },
  { an: "621–622", h: "2–1 av. H", t: "Premier et second serments d’al-ʿAqaba avec les gens de Yathrib.", lieu: "masjid-bayah" },
  { an: "622", h: "1 H", t: "L’Hégire : trois nuits dans la grotte de Thawr, arrivée à Qubâ’, première prière du vendredi, fondation de la Mosquée du Prophète.", lieu: "jabal-thawr" },
  { an: "624", h: "2 H", t: "Changement de qibla vers la Kaaba ; victoire de Badr le 17 Ramadan.", lieu: "badr" },
  { an: "625", h: "3 H", t: "Bataille d’Uhud ; martyre de Hamza. Le lendemain, marche vers Hamrâ’ al-Asad.", lieu: "uhud" },
  { an: "627", h: "5 H", t: "Bataille du Fossé (al-Khandaq).", lieu: "khandaq-fath" },
  { an: "628", h: "6 H", t: "Traité de Hudaybiyya et allégeance de l’agrément.", lieu: "hudaybiyya" },
  { an: "628", h: "7 H", t: "Conquête de Khaybar.", lieu: "khaybar" },
  { an: "630", h: "8 H", t: "Conquête de La Mecque ; les idoles autour de la Kaaba sont détruites ; ʿumra d’al-Jiʿrâna.", lieu: "jirana" },
  { an: "630", h: "9 H", t: "Expédition de Tabûk ; passage par al-Hijr, le pays de Thamûd.", lieu: "hegra" },
  { an: "632", h: "10 H", t: "Pèlerinage d’adieu et sermon d’ʿArafât.", lieu: "arafat" },
  { an: "632", h: "11 H", t: "Décès du Prophète ﷺ ; Abû Bakr désigné calife à la Saqîfa.", lieu: "hujra-tombe" },
  { an: "638", h: "17 H", t: "ʿUmar entoure la Kaaba d’une enceinte : naissance de la Mosquée sacrée.", lieu: "masjid-al-haram" },
  { an: "683", h: "64 H", t: "ʿAbdallâh ibn az-Zubayr rebâtit la Kaaba sur les fondations d’Ibrâhîm.", lieu: "kaaba" },
  { an: "707–710", h: "88–91 H", t: "Al-Walîd agrandit la Mosquée du Prophète et y intègre les chambres des épouses.", lieu: "masjid-nabawi" },
  { an: "930", h: "317 H", t: "Les Qarmates emportent la Pierre noire ; elle n’est rendue qu’en 951.", lieu: "hajar-aswad" },
  { an: "1256", h: "654 H", t: "Incendie de la Mosquée du Prophète ; le minbar d’origine est détruit.", lieu: "minbar-colonnes" },
  { an: "1279", h: "678 H", t: "Première coupole au-dessus de la chambre prophétique (sultan Qalâwûn).", lieu: "hujra-tombe" },
  { an: "1590", h: "998 H", t: "Le sultan Murâd III offre le minbar de marbre actuel.", lieu: "minbar-colonnes" },
  { an: "1630", h: "1040 H", t: "Reconstruction de la Kaaba par le sultan Murâd IV après une crue.", lieu: "kaaba" },
  { an: "1837", h: "1253 H", t: "La coupole est peinte en vert pour la première fois.", lieu: "hujra-tombe" },
  { an: "1908", h: "1326 H", t: "Arrivée du chemin de fer du Hedjaz à Médine.", lieu: "gare-hejaz" },
  { an: "1925", h: "1344 H", t: "Les coupoles des tombes d’al-Baqîʿ sont rasées, conformément à la Sunna.", lieu: "baqi" },
  { an: "1927", h: "1346 H", t: "Fondation à La Mecque du premier atelier saoudien de la kiswa.", lieu: "complexe-kiswa" },
  { an: "1955", h: "1375 H", t: "Début de la première grande extension saoudienne de la Mosquée sacrée.", lieu: "masjid-al-haram" },
  { an: "1984", h: "1405 H", t: "Inauguration du Complexe du roi Fahd pour l’impression du Coran.", lieu: "complexe-coran" },
  { an: "1988", h: "1409 H", t: "Extension du roi Fahd à La Mecque ; reconstruction de Qubâ’ (1986).", lieu: "quba" },
  { an: "2010", h: "1431 H", t: "Installation des parasols géants à Médine ; mise en service du métro des Lieux saints.", lieu: "masjid-nabawi" },
  { an: "2012", h: "1433 H", t: "Achèvement de la Tour de l’Horloge (601 m).", lieu: "abraj-al-bait" },
  { an: "2018", h: "1440 H", t: "Mise en service du train à grande vitesse La Mecque–Médine.", lieu: "gare-haramain" },
  { an: "2023", h: "1444 H", t: "Inauguration du quartier culturel de Hirâ’.", lieu: "hira-culturel" }
];

window.PRATIQUE = [
  { titre: "Visiter selon la Sunna", points: [
    "Le voyage dans un but d’adoration lié à un lieu ne se fait que vers trois mosquées : La Mecque, Médine et al-Aqsâ.",
    "À Médine, les visites établies par la Sunna sont : la Mosquée du Prophète (avec la salutation au Prophète ﷺ et à ses deux compagnons), Qubâ’, al-Baqîʿ et les martyrs d’Uhud.",
    "Les autres sites (montagnes, grottes, anciennes mosquées) se visitent pour l’histoire et la méditation, sans y chercher de bénédiction, sans prière ou invocation particulière, sans toucher ni emporter de pierres.",
    "Dans les cimetières : saluer les morts, invoquer pour eux, se rappeler l’au-delà ; ne jamais les invoquer eux ni demander leur intercession.",
    "Ces principes sont exposés notamment par Ibn Taymiyya, Ibn al-Qayyim, le cheikh Ibn Bâz (at-Tahqîq wal-Îdâh) et le Comité permanent des fatwas."
  ]},
  { titre: "Entrer dans les villes saintes", points: [
    "L’accès au territoire sacré de La Mecque est réservé aux musulmans ; à Médine, la zone centrale autour de la Mosquée du Prophète l’est également. Des panneaux et des postes de contrôle l’indiquent.",
    "La ʿumra est possible avec un visa touristique électronique ; le Hajj exige un visa et un permis de Hajj obtenus par les canaux officiels (plateforme Nusuk Hajj ou agences agréées selon les pays).",
    "L’application officielle Nusuk sert à obtenir les permis (ʿumra, Rawda) et à gérer son séjour. Téléchargez-la uniquement depuis les boutiques officielles.",
    "Les règles changent régulièrement : vérifiez toujours sur les sites du ministère du Hajj et de la ʿUmra et sur Nusuk avant le départ."
  ]},
  { titre: "Les mîqât (lieux d’entrée en ihrâm)", points: [
    "Dhû al-Hulayfa (Abyâr ʿAlî) pour ceux qui viennent de Médine.",
    "Al-Juhfa (près de Râbigh) pour ceux qui viennent du nord-ouest : Syrie, Égypte, Maghreb… et la plupart des vols depuis l’Europe.",
    "Qarn al-Manâzil (as-Sayl al-Kabîr) pour ceux qui viennent du Najd et de l’est.",
    "Yalamlam pour ceux qui viennent du Yémen et du sud.",
    "Dhât ʿIrq pour ceux qui viennent d’Irak.",
    "En avion depuis la France vers Djeddah, l’avion survole le mîqât avant d’atterrir : entrez en ihrâm dans l’avion (l’équipage l’annonce souvent), ou revêtez les vêtements avant l’embarquement et formulez l’intention à l’approche."
  ]},
  { titre: "Climat et santé", points: [
    "La Mecque : chaleur forte presque toute l’année (souvent plus de 40 °C de mai à septembre ; 20 à 30 °C en hiver).",
    "Médine : un peu moins chaude, avec des nuits fraîches en hiver (parfois sous 10 °C).",
    "Buvez régulièrement, protégez-vous du soleil (parapluie clair), reposez-vous aux heures chaudes ; les coups de chaleur sont la première cause d’hospitalisation des pèlerins.",
    "Le vaccin contre la méningite (ACYW) est exigé pour la ʿumra et le Hajj ; consultez un centre de vaccinations internationales.",
    "Urgences : 911 (numéro unifié dans les régions de La Mecque et de Médine)."
  ]},
  { titre: "Se déplacer", points: [
    "Train à grande vitesse al-Haramayn entre La Mecque, Djeddah (ville et aéroport) et Médine : réservation en ligne.",
    "La Mecque : réseau de bus urbains et navettes vers le Haram ; métro des Lieux saints pendant le Hajj seulement.",
    "Médine : bus de la ville, dont des lignes directes vers Qubâ’ et Uhud ; bus touristiques de ziyâra ; taxis et applications de VTC.",
    "Comptez 20 à 40 min de taxi pour les sites périphériques (Hudaybiyya, Umm al-Jûd, Dhû al-Hulayfa)."
  ]},
  { titre: "Bienséances", points: [
    "Tenue couvrante et ample pour tous ; les femmes portent le voile et un vêtement ample.",
    "Ne gênez pas les fidèles : pas de photos dans les rangs de prière ni devant la chambre prophétique.",
    "Ne bousculez personne pour toucher la Pierre noire ou entrer dans la Rawda.",
    "Gardez vos chaussures dans un sac et notez le numéro de la porte par laquelle vous êtes entré."
  ]}
];

window.LEXIQUE = [
  ["Adhân", "الأذان", "L’appel à la prière."],
  ["Ansâr", "الأنصار", "« Les Auxiliaires » : les musulmans de Médine qui accueillirent le Prophète ﷺ."],
  ["Bayʿa", "البيعة", "Allégeance, serment de fidélité."],
  ["Hajj", "الحج", "Le grand pèlerinage, cinquième pilier de l’Islam, accompli entre le 8 et le 13 Dhû al-Hijja."],
  ["Haram", "الحرم", "Territoire sacré (La Mecque, Médine) où chasser et couper les arbres est interdit."],
  ["Hégire (Hijra)", "الهجرة", "L’émigration du Prophète ﷺ de La Mecque à Médine en 622, point de départ du calendrier musulman."],
  ["Hill", "الحِلّ", "Ce qui est hors des limites du Haram."],
  ["Hujra", "الحجرة", "La chambre de ʿÂ’icha, où se trouve la tombe du Prophète ﷺ."],
  ["Ihrâm", "الإحرام", "État de sacralisation dans lequel entre le pèlerin, avec ses vêtements et ses interdits."],
  ["Jamarât", "الجمرات", "Les trois stèles de Minâ que l’on lapide durant le Hajj."],
  ["Kiswa", "الكسوة", "L’étoffe de soie noire brodée d’or qui recouvre la Kaaba."],
  ["Mataf", "المطاف", "L’espace autour de la Kaaba où se fait le tawâf."],
  ["Masʿâ", "المسعى", "La galerie entre Safâ et Marwa où se fait le saʿy."],
  ["Mîqât", "الميقات", "Lieu où l’on doit entrer en ihrâm pour le Hajj ou la ʿumra."],
  ["Mihrâb", "المحراب", "Niche indiquant la direction de la prière."],
  ["Minbar", "المنبر", "Chaire du haut de laquelle est prononcé le sermon."],
  ["Muhâjirûn", "المهاجرون", "« Les Émigrés » : les Compagnons venus de La Mecque."],
  ["Qibla", "القبلة", "La direction de la prière : la Kaaba."],
  ["Rawda", "الروضة", "L’espace entre la maison et le minbar du Prophète ﷺ, « jardin du Paradis »."],
  ["Saʿy", "السعي", "Les sept trajets entre Safâ et Marwa."],
  ["Sîra", "السيرة", "La biographie du Prophète ﷺ."],
  ["Tabarruk", "التبرك", "Recherche de bénédiction ; légitime seulement par ce que les textes établissent."],
  ["Tachrîq (jours de)", "أيام التشريق", "Les 11, 12 et 13 Dhû al-Hijja, passés à Minâ."],
  ["Tawâf", "الطواف", "Les sept tours autour de la Kaaba."],
  ["ʿUmra", "العمرة", "Le petit pèlerinage, accompli à tout moment de l’année."],
  ["Waqf", "الوقف", "Bien de mainmorte dont les revenus sont consacrés à une œuvre de bien."],
  ["Ziyâra", "الزيارة", "La visite (de Médine, de la mosquée, des tombes) selon ce qu’établit la Sunna."]
];
