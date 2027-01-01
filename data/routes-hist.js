/* Routes historiques de la carte. Étapes : [nom, latitude, longitude, note, fiche du guide].
   Tracés APPROXIMATIFS d'après les étapes citées par Ibn Ishâq, Ibn Hichâm et Ibn Kathîr :
   ils donnent l'allure du trajet, pas le chemin exact. */
window.ROUTES_HIST = [
  { id: "hijra", titre: "L’Hégire : de La Mecque à Médine", date: "Rabîʿ al-awwal de l’an 1 (septembre 622)",
    intro: "Avec Abû Bakr et un guide des Banû ad-Dîl, le Prophète ﷺ quitta La Mecque de nuit, resta caché trois nuits dans la grotte de Thawr, au sud, puis prit une route proche de la côte, peu fréquentée, pour échapper aux poursuivants lancés par Quraych.",
    etapes: [
      ["La Mecque", 21.4225, 39.8262, "Départ de nuit, par la maison d’Abû Bakr", "masjid-al-haram"],
      ["Grotte de Thawr", 21.377119, 39.849816, "Trois nuits cachés ; « Ne t’afflige pas, Allah est avec nous » (9 : 40)", "jabal-thawr"],
      ["ʿUsfân", 21.918, 39.368, "La route descend vers la plaine côtière"],
      ["Amaj (Khulays)", 22.142, 39.322, ""],
      ["Qudayd", 22.360, 39.285, "Surâqa ibn Mâlik les rattrape ; les pattes de son cheval s’enfoncent dans le sol (al-Bukhârî, n° 3906)"],
      ["Al-Kharrâr, près d’al-Juhfa", 22.740, 39.170, ""],
      ["Thaniyyat al-Murra", 23.000, 39.230, ""],
      ["Al-ʿArj", 23.600, 39.400, ""],
      ["Rakûba", 24.180, 39.480, "Dernier col avant Médine"],
      ["Qubâ’", 24.439364, 39.617255, "Arrivée un lundi ; quatorze nuits chez les Banû ʿAmr ibn ʿAwf (al-Bukhârî, n° 3932)", "quba"],
      ["Médine", 24.468647, 39.611172, "La chamelle s’agenouille à l’emplacement de la future mosquée", "masjid-nabawi"]
    ] },
  { id: "badr", titre: "L’expédition de Badr", date: "Ramadân de l’an 2 (mars 624)",
    intro: "Environ trois cent treize compagnons sortirent de Médine pour intercepter la caravane de Quraych ; celle-ci leur échappa par la côte, et c’est l’armée mecquoise qu’ils rencontrèrent aux puits de Badr.",
    etapes: [
      ["Médine", 24.468647, 39.611172, "Départ, le 12 ramadân selon les biographes", "masjid-nabawi"],
      ["Dhû al-Hulayfa", 24.413637, 39.542991, "", "dhul-hulayfa"],
      ["Ar-Rawhâ’", 24.230, 39.210, ""],
      ["As-Safrâ’", 23.930, 38.990, "Consultation des compagnons avant la bataille"],
      ["Badr", 23.771984, 38.788554, "Victoire du 17 ramadân, le « Jour du discernement »", "badr"]
    ] },
  { id: "hunayn", titre: "Hunayn, at-Tâ’if et al-Jiʿrâna", date: "Chawwâl – dhû al-qaʿda de l’an 8 (630)",
    intro: "Quelques semaines après la conquête de La Mecque, l’armée affronta les Hawâzin à Hunayn, assiégea ensuite at-Tâ’if, puis revint à al-Jiʿrâna partager le butin ; le Prophète ﷺ y entra en ihrâm pour une ʿumra.",
    etapes: [
      ["La Mecque", 21.4225, 39.8262, "Départ avec environ douze mille hommes", "masjid-al-haram"],
      ["Wâdî Hunayn", 21.5, 40.07, "Déroute au petit matin, puis victoire (9 : 25-26)", "hunayn"],
      ["At-Tâ’if", 21.270407, 40.408456, "Siège de la ville des Thaqîf", "taif"],
      ["Al-Jiʿrâna", 21.568178, 39.951137, "Partage du butin et ʿumra de nuit", "jirana"],
      ["La Mecque", 21.4225, 39.8262, "ʿUmra, puis retour à Médine", "masjid-al-haram"]
    ] },
  { id: "tabuk", titre: "L’expédition de Tabûk", date: "Rajab de l’an 9 (automne 630)",
    intro: "« L’armée de la difficulté » : environ trente mille hommes, en pleine chaleur, vers la frontière byzantine. En passant à al-Hijr, le Prophète ﷺ ordonna de ne pas boire l’eau des puits des Thamûd et de traverser la vallée en pleurant.",
    etapes: [
      ["Médine", 24.468647, 39.611172, "", "masjid-nabawi"],
      ["Thaniyyat al-Wadâʿ", 24.476, 39.6025, "Rassemblement de l’armée au nord de la ville", "thaniyyat-wada"],
      ["Wâdî al-Qurâ", 26.610, 37.920, "Vallée d’al-ʿUlâ"],
      ["Al-Hijr (Hegra)", 26.791515, 37.957544, "Les demeures des Thamûd", "hegra"],
      ["Tabûk", 28.3836, 36.5662, "Vingt jours sur place ; la source se met à jaillir (Muslim, n° 706)", "tabuk"]
    ] }
];
