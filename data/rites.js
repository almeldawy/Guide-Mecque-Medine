/* Guide des rites : ʿumra et Hajj, d’après la Sunna
   Références principales : le long hadith de Jâbir (Sahîh Muslim n° 1218), Ibn Bâz (at-Tahqîq wal-Îdâh),
   Sâlih Al-Fawzân (al-Mulakhkhas al-Fiqhî, livre du Hajj). Textes arabes vérifiés sur les recueils. */
window.RITES = [
{
  id: "bases", titre: "Avant de partir", sous: "Les trois formes du Hajj, le mîqât et ce qui précède l’ihrâm",
  blocs: [
    { t: "p", x: "Le Hajj est obligatoire une fois dans la vie pour tout musulman pubère, sain d’esprit, libre et qui en a la capacité physique et financière ; la femme doit en outre être accompagnée d’un mahram. La ʿumra est obligatoire une fois dans la vie selon l’avis retenu par Ibn Bâz et d’autres savants ; elle peut être accomplie à tout moment de l’année." },
    { t: "texte", intro: "Le Prophète ﷺ a dit :", ar: "الْعُمْرَةُ إِلَى الْعُمْرَةِ كَفَّارَةٌ لِمَا بَيْنَهُمَا، وَالْحَجُّ الْمَبْرُورُ لَيْسَ لَهُ جَزَاءٌ إِلاَّ الْجَنَّةُ", fr: "Une ʿumra jusqu’à la suivante expie (les péchés commis) entre les deux, et le Hajj accepté n’a d’autre récompense que le Paradis.", ref: "Rapporté par al-Bukhârî (n° 1773) et Muslim (n° 1349)" },
    { t: "h", x: "Les trois formes du Hajj" },
    { t: "cartes", items: [
      ["Tamattuʿ", "On entre en ihrâm pour une ʿumra pendant les mois du Hajj, on l’accomplit, on se désacralise, puis on entre en ihrâm pour le Hajj le 8 Dhû al-Hijja. Un sacrifice (hady) est dû. C’est la forme que le Prophète ﷺ a ordonnée à ceux qui n’avaient pas amené de bête, et celle que recommande Ibn Bâz."],
      ["Qirân", "On entre en ihrâm pour la ʿumra et le Hajj ensemble et l’on reste en ihrâm jusqu’au jour du Sacrifice. Un hady est dû. C’est la forme du Prophète ﷺ, qui avait amené ses bêtes."],
      ["Ifrâd", "On entre en ihrâm pour le Hajj seul et l’on reste en ihrâm jusqu’au jour du Sacrifice. Aucun hady n’est dû."]
    ]},
    { t: "note", x: "Celui qui ne trouve pas de hady (tamattuʿ ou qirân) jeûne trois jours pendant le Hajj et sept jours une fois rentré chez lui (sourate al-Baqara, verset 196)." },
    { t: "h", x: "Préparer l’ihrâm" },
    { t: "etapes", items: [
      ["Se purifier", "Avant d’arriver au mîqât : couper ongles et moustache si besoin, prendre un bain complet (ghusl), y compris pour la femme en menstrues ou en lochies."],
      ["Se parfumer le corps", "L’homme se parfume la tête et la barbe, jamais les vêtements d’ihrâm. La femme évite le parfum qui se sent à distance."],
      ["Revêtir l’ihrâm", "L’homme porte deux pièces de tissu non cousues à la forme du corps, de préférence blanches : un pagne (izâr) et une étole (ridâ’), avec des sandales. La femme porte ses vêtements habituels, amples et couvrants, de la couleur qu’elle veut."],
      ["Formuler l’intention au mîqât", "En arrivant au mîqât (ou en le survolant), on prononce : « labbayka ʿumratan » pour la ʿumra, « labbayka ʿumratan mutamattiʿan bihâ ilâ al-hajj » pour le tamattuʿ, ou « labbayka hajjan » pour l’ifrâd. Il n’y a pas de prière propre à l’ihrâm ; si l’heure d’une prière obligatoire est arrivée, on entre en ihrâm après elle."],
      ["Réciter la talbiya", "Les hommes l’élèvent à voix haute, les femmes à voix basse, et on la répète jusqu’au début du tawâf (pour la ʿumra) ou jusqu’à la lapidation du jour du Sacrifice (pour le Hajj)."]
    ]},
    { t: "texte", intro: "La talbiya du Prophète ﷺ :", ar: "لَبَّيْكَ اللَّهُمَّ لَبَّيْكَ، لَبَّيْكَ لاَ شَرِيكَ لَكَ لَبَّيْكَ، إِنَّ الْحَمْدَ وَالنِّعْمَةَ لَكَ وَالْمُلْكَ، لاَ شَرِيكَ لَكَ", fr: "Me voici, ô Allah, me voici ! Me voici, Tu n’as pas d’associé, me voici ! La louange, le bienfait et la royauté T’appartiennent ; Tu n’as pas d’associé.", ref: "Rapporté par al-Bukhârî (n° 1549) et Muslim (n° 1184)" },
    { t: "texte", intro: "À celui qui craint d’être empêché (maladie, permis, etc.), le Prophète ﷺ a enseigné de poser une condition ; il dit à Dubâʿa bint az-Zubayr :", ar: "حُجِّي وَاشْتَرِطِي، قُولِي اللَّهُمَّ مَحِلِّي حَيْثُ حَبَسْتَنِي", fr: "Fais le Hajj et pose une condition ; dis : « Ô Allah, mon lieu de désacralisation sera là où Tu m’auras retenue. »", ref: "Rapporté par al-Bukhârî (n° 5089) ; sens proche chez Muslim (n° 1207)" }
  ]
},
{
  id: "interdits", titre: "Les interdits de l’ihrâm", sous: "Ce qui devient interdit dès l’entrée en sacralisation",
  blocs: [
    { t: "liste", items: [
      "Couper ou raser des cheveux ou des poils, de la tête ou du corps.",
      "Couper les ongles.",
      "Se parfumer après l’entrée en ihrâm (corps, vêtements, nourriture, savons parfumés).",
      "Pour l’homme : porter des vêtements cousus à la forme du corps (chemise, pantalon, sous-vêtements, chaussettes, gants) et se couvrir la tête directement (bonnet, turban). Se protéger avec un parasol ou une tente est permis.",
      "Pour la femme : porter le niqâb et les gants. Elle se couvre toutefois le visage avec son voile en présence d’hommes étrangers, comme le faisaient les épouses du Prophète ﷺ.",
      "Chasser un gibier terrestre ou aider à le chasser.",
      "Conclure un contrat de mariage, pour soi ou pour autrui.",
      "Les rapports conjugaux : avant la première désacralisation, ils annulent le Hajj.",
      "Les préliminaires et ce qui y mène."
    ]},
    { t: "texte", intro: "Interrogé sur ce que porte celui qui est en ihrâm, le Prophète ﷺ répondit :", ar: "لاَ يَلْبَسُ الْقُمُصَ وَلاَ الْعَمَائِمَ وَلاَ السَّرَاوِيلاَتِ وَلاَ الْبَرَانِسَ وَلاَ الْخِفَافَ", fr: "Il ne porte ni chemises, ni turbans, ni pantalons, ni burnous, ni chaussons de cuir.", ref: "Rapporté par al-Bukhârî (n° 1542) ; sens proche chez Muslim (n° 1177)" },
    { t: "texte", intro: "Et il dit au sujet de la femme :", ar: "وَلاَ تَنْتَقِبِ الْمَرْأَةُ الْمُحْرِمَةُ وَلاَ تَلْبَسِ الْقُفَّازَيْنِ", fr: "La femme en ihrâm ne porte pas le niqâb et ne porte pas de gants.", ref: "Rapporté par al-Bukhârî (n° 1838)" },
    { t: "note", x: "Celui qui commet un interdit par oubli, ignorance ou contrainte n’a rien à expier selon l’avis retenu par Ibn Bâz ; il cesse dès qu’il s’en rend compte. Celui qui le commet sciemment pour un besoin (se raser à cause d’une blessure, par exemple) doit une compensation au choix : jeûner trois jours, nourrir six pauvres ou sacrifier un mouton (al-Baqara, 196)." },
    { t: "p", x: "Restent permis : se laver, changer de vêtements d’ihrâm, porter une montre, des lunettes, une ceinture-portefeuille, utiliser un savon non parfumé, se gratter doucement." }
  ]
},
{
  id: "umra", titre: "La ʿumra pas à pas", sous: "Tawâf, prière, saʿy, rasage : environ 3 heures",
  blocs: [
    { t: "etapes", items: [
      ["Entrer dans la mosquée", "Entrer du pied droit en invoquant : « Allâhumma-ftah lî abwâba rahmatik ». Se diriger vers la Pierre noire en poursuivant la talbiya, qui cesse au début du tawâf. Il faut être en état de pureté rituelle (wudû’) pour le tawâf."],
      ["Commencer le tawâf", "Pour l’homme : découvrir l’épaule droite (idtibâʿ) pendant ce tawâf seulement. Se placer face à la Pierre noire, la toucher de la main droite et l’embrasser si c’est facile, sinon la toucher et embrasser sa main, sinon lui faire un signe de la main sans embrasser celle-ci, en disant « Allâhu akbar »."],
      ["Faire sept tours", "Tourner en gardant la Kaaba à sa gauche, à l’extérieur du Hijr. L’homme trottine à petits pas (raml) les trois premiers tours si possible, puis marche les quatre derniers. À l’angle yéménite, on le touche de la main si possible, sans l’embrasser ni faire de signe. Entre les deux angles, on récite « Rabbanâ âtinâ… ». Pour le reste, on invoque librement : aucune invocation particulière n’est fixée pour chaque tour."],
      ["Prier deux unités", "Recouvrir l’épaule, prier deux rakʿa derrière le Maqâm Ibrâhîm si c’est possible, sinon n’importe où dans la mosquée : al-Kâfirûn dans la première, al-Ikhlâs dans la seconde. Boire de l’eau de Zamzam. Revenir toucher la Pierre noire si c’est facile."],
      ["Monter à Safâ", "En approchant de Safâ, réciter (au premier passage seulement) « Inna-s-Safâ wal-Marwata min chaʿâ’iri-llâh » et dire « Je commence par ce par quoi Allah a commencé ». Monter, se tourner vers la Kaaba, lever les mains, proclamer la grandeur et l’unicité d’Allah (formule ci-dessous) et invoquer, trois fois."],
      ["Faire sept trajets", "Aller vers Marwa (1er trajet), revenir vers Safâ (2e), etc. ; le 7e se termine à Marwa. Entre les deux lumières vertes, les hommes courent ; les femmes marchent. On répète à Marwa ce qu’on a fait à Safâ, sauf le verset. Le saʿy n’exige pas le wudû’, bien qu’il soit préférable."],
      ["Se raser ou raccourcir", "L’homme se rase toute la tête (préférable) ou raccourcit les cheveux sur l’ensemble de la tête ; la femme coupe l’équivalent d’une phalange au bout de ses cheveux. La ʿumra est terminée : tous les interdits sont levés. Pour le tamattuʿ, il est préférable de raccourcir pour garder de quoi raser au Hajj."]
    ]},
    { t: "texte", intro: "En entrant dans la mosquée :", ar: "اللَّهُمَّ افْتَحْ لِي أَبْوَابَ رَحْمَتِكَ", fr: "Ô Allah, ouvre-moi les portes de Ta miséricorde.", ref: "Rapporté par Muslim (n° 713)" },
    { t: "texte", intro: "Ibn ʿAbbâs décrit le tawâf du Prophète ﷺ sur sa monture :", ar: "كُلَّمَا أَتَى الرُّكْنَ أَشَارَ إِلَيْهِ بِشَىْءٍ كَانَ عِنْدَهُ وَكَبَّرَ", fr: "Chaque fois qu’il arrivait à l’angle (de la Pierre noire), il lui faisait signe avec un objet qu’il tenait et proclamait la grandeur d’Allah.", ref: "Rapporté par al-Bukhârî (n° 1613)" },
    { t: "texte", intro: "En approchant de Safâ, le Prophète ﷺ récita le verset puis dit :", ar: "أَبْدَأُ بِمَا بَدَأَ اللَّهُ بِهِ", fr: "Je commence par ce par quoi Allah a commencé.", ref: "Rapporté par Muslim (n° 1218)" },
    { t: "texte", intro: "Puis, sur Safâ, face à la Kaaba, il dit :", ar: "لاَ إِلَهَ إِلاَّ اللَّهُ وَحْدَهُ لاَ شَرِيكَ لَهُ لَهُ الْمُلْكُ وَلَهُ الْحَمْدُ وَهُوَ عَلَى كُلِّ شَىْءٍ قَدِيرٌ لاَ إِلَهَ إِلاَّ اللَّهُ وَحْدَهُ أَنْجَزَ وَعْدَهُ وَنَصَرَ عَبْدَهُ وَهَزَمَ الأَحْزَابَ وَحْدَهُ", fr: "Il n’y a de divinité digne d’être adorée en vérité si ce n’est Allah, Seul, sans associé ; à Lui la royauté, à Lui la louange, et Il est capable de toute chose. Il n’y a de divinité digne d’être adorée en vérité si ce n’est Allah, Seul ; Il a tenu Sa promesse, secouru Son serviteur et mis en déroute, Seul, les coalisés.", ref: "Rapporté par Muslim (n° 1218), qui précise qu’il le dit trois fois en invoquant entre chacune" },
    { t: "texte", intro: "Le Prophète ﷺ a invoqué pour ceux qui se rasent la tête :", ar: "اللَّهُمَّ ارْحَمِ الْمُحَلِّقِينَ", fr: "Ô Allah, fais miséricorde à ceux qui se rasent la tête.", ref: "Rapporté par al-Bukhârî (n° 1727) ; il le répéta, puis ajouta « et à ceux qui raccourcissent »" },
    { t: "texte", intro: "Au sujet du mois de Ramadan, le Prophète ﷺ a dit :", ar: "عُمْرَةٌ فِي رَمَضَانَ تَعْدِلُ حَجَّةً", fr: "Une ʿumra pendant le Ramadan équivaut à un Hajj.", ref: "Rapporté par at-Tirmidhî (n° 939) et Ibn Mâjah (n° 2991) ; sens proche chez al-Bukhârî (n° 1782) et Muslim (n° 1256)" },
    { t: "note", x: "La femme en menstrues ou en lochies entre en ihrâm normalement, mais n’accomplit le tawâf qu’une fois purifiée ; elle peut faire tout le reste." }
  ]
},
{
  id: "hajj", titre: "Le Hajj jour par jour", sous: "Du 8 au 13 Dhû al-Hijja",
  blocs: [
    { t: "jour", j: "8 Dhû al-Hijja", n: "Jour de Tarwiya – Minâ", lieu: "mina", items: [
      "Le pèlerin en tamattuʿ entre en ihrâm pour le Hajj depuis l’endroit où il loge, le matin, après s’être lavé et parfumé.",
      "Il se rend à Minâ et y prie le dhuhr, le ʿasr, le maghrib, le ʿichâ’ et le fajr du lendemain, chacune à son heure, en raccourcissant les prières de quatre unités, sans les regrouper.",
      "Il multiplie la talbiya."
    ]},
    { t: "jour", j: "9 Dhû al-Hijja", n: "Jour d’ʿArafa – le pilier du Hajj", lieu: "arafat", items: [
      "Après le lever du soleil, on part vers ʿArafa. On peut s’arrêter à Namira jusqu’au zénith.",
      "On prie le dhuhr et le ʿasr regroupés et raccourcis, au moment du dhuhr, avec un seul adhân et deux iqâma.",
      "On vérifie que l’on se trouve bien à l’intérieur des limites d’ʿArafa (panneaux), puis on se consacre à l’invocation, au rappel d’Allah et à la lecture du Coran, tourné vers la qibla, jusqu’au coucher du soleil. Gravir la colline n’est pas demandé.",
      "On ne quitte pas ʿArafa avant le coucher du soleil."
    ]},
    { t: "texte", intro: "Le Prophète ﷺ a dit :", ar: "خَيْرُ الدُّعَاءِ دُعَاءُ يَوْمِ عَرَفَةَ وَخَيْرُ مَا قُلْتُ أَنَا وَالنَّبِيُّونَ مِنْ قَبْلِي لاَ إِلَهَ إِلاَّ اللَّهُ وَحْدَهُ لاَ شَرِيكَ لَهُ لَهُ الْمُلْكُ وَلَهُ الْحَمْدُ وَهُوَ عَلَى كُلِّ شَيْءٍ قَدِيرٌ", fr: "La meilleure invocation est celle du jour d’ʿArafa, et la meilleure parole que nous ayons dite, moi et les prophètes avant moi, est : il n’y a de divinité digne d’être adorée en vérité si ce n’est Allah, Seul, sans associé ; à Lui la royauté, à Lui la louange, et Il est capable de toute chose.", ref: "Rapporté par at-Tirmidhî (n° 3585) ; jugé bon (hasan) par al-Albânî" },
    { t: "jour", j: "Nuit du 9 au 10", n: "Muzdalifa", lieu: "muzdalifa", items: [
      "Après le coucher du soleil, on part calmement vers Muzdalifa en récitant la talbiya.",
      "En arrivant, on prie le maghrib (trois unités) et le ʿichâ’ (deux unités) regroupés, avec un adhân et deux iqâma, puis on dort.",
      "On prie le fajr tôt, puis on invoque Allah tourné vers la qibla jusqu’à ce que le jour soit bien clair, et l’on part avant le lever du soleil.",
      "Les personnes faibles, les femmes et ceux qui les accompagnent peuvent partir après le milieu de la nuit."
    ]},
    { t: "jour", j: "10 Dhû al-Hijja", n: "Jour du Sacrifice (Aïd al-Adhâ)", lieu: "mina", items: [
      "Lapider la grande stèle (Jamrat al-ʿAqaba) avec sept petits cailloux, un par un, en disant « Allâhu akbar » à chaque jet. La talbiya cesse alors.",
      "Égorger son hady (tamattuʿ et qirân), lui-même ou par l’intermédiaire des organismes agréés (bons de sacrifice).",
      "Se raser la tête ou raccourcir les cheveux (la femme coupe une phalange). Après deux des trois actes (lapidation, rasage, tawâf), on est désacralisé une première fois : tout redevient permis sauf les rapports conjugaux.",
      "Se rendre à La Mecque pour le tawâf de l’ifâda (pilier du Hajj), puis faire le saʿy du Hajj pour le pèlerin en tamattuʿ (ou pour celui qui ne l’a pas fait après le tawâf d’arrivée). On est alors totalement désacralisé.",
      "L’ordre de ces actes est la Sunna, mais celui qui en avance un ou en retarde un autre n’a rien à se reprocher."
    ]},
    { t: "texte", intro: "Ce jour-là, à chaque personne qui l’interrogeait sur un acte avancé ou retardé, le Prophète ﷺ répondait :", ar: "افْعَلْ وَلاَ حَرَجَ", fr: "Fais-le, il n’y a pas de mal.", ref: "Rapporté par al-Bukhârî (n° 83) et Muslim (n° 1306)" },
    { t: "jour", j: "11, 12 (et 13) Dhû al-Hijja", n: "Jours de Tachrîq – Minâ", lieu: "mina", items: [
      "Passer les nuits à Minâ (au moins la majeure partie de la nuit).",
      "Chaque jour, après le zénith : lapider les trois stèles, sept cailloux chacune, en commençant par la petite (proche de Masjid al-Khayf), puis la moyenne, puis la grande. Après la petite et la moyenne, se mettre à l’écart et invoquer longuement, tourné vers la qibla ; ne pas s’arrêter après la grande.",
      "Celui qui est pressé peut quitter Minâ le 12 après la lapidation et avant le coucher du soleil ; sinon, il reste la nuit et lapide le 13.",
      "Celui qui ne peut lapider (malade, âgé, femme enceinte…) mandate quelqu’un qui lapide pour lui, après avoir lapidé pour lui-même."
    ]},
    { t: "texte", intro: "Ibn ʿUmar décrit la lapidation du Prophète ﷺ :", ar: "كَانَ يَرْمِي الْجَمْرَةَ الدُّنْيَا بِسَبْعِ حَصَيَاتٍ، يُكَبِّرُ عَلَى إِثْرِ كُلِّ حَصَاةٍ", fr: "Il lapidait la stèle la plus proche avec sept cailloux, en proclamant la grandeur d’Allah à chaque caillou.", ref: "Rapporté par al-Bukhârî (n° 1751)" },
    { t: "jour", j: "Avant de quitter La Mecque", n: "Le tawâf d’adieu", lieu: "kaaba", items: [
      "Dernier acte avant de quitter La Mecque : sept tours de la Kaaba, sans saʿy, puis départ.",
      "La femme en menstrues ou en lochies en est dispensée.",
      "Il n’est pas demandé après la ʿumra seule, selon l’avis de la majorité, mais il est meilleur de le faire."
    ]},
    { t: "texte", intro: "Le Prophète ﷺ a dit :", ar: "لاَ يَنْفِرَنَّ أَحَدٌ حَتَّى يَكُونَ آخِرُ عَهْدِهِ بِالْبَيْتِ", fr: "Que personne ne parte avant que son dernier acte ne soit (un tawâf) auprès de la Maison.", ref: "Rapporté par Muslim (n° 1327)" },
    { t: "texte", intro: "Ibn ʿAbbâs a dit :", ar: "أُمِرَ النَّاسُ أَنْ يَكُونَ آخِرُ عَهْدِهِمْ بِالْبَيْتِ، إِلاَّ أَنَّهُ خُفِّفَ عَنِ الْحَائِضِ", fr: "Il a été ordonné aux gens que leur dernier acte soit auprès de la Maison, sauf que la femme en menstrues en a été dispensée.", ref: "Rapporté par al-Bukhârî (n° 1755) ; sens proche chez Muslim (n° 1328)" }
  ]
},
{
  id: "piliers", titre: "Piliers et obligations", sous: "Ce qui rend le pèlerinage valide, et ce qui se compense",
  blocs: [
    { t: "tableau", entetes: ["", "Hajj", "ʿUmra"], lignes: [
      ["Piliers (arkân) : sans eux, le rite n’est pas valide", "L’ihrâm (l’intention) ; la station à ʿArafa ; le tawâf de l’ifâda ; le saʿy", "L’ihrâm ; le tawâf ; le saʿy"],
      ["Obligations (wâjibât) : un manquement se compense par un sacrifice", "L’ihrâm depuis le mîqât ; rester à ʿArafa jusqu’au coucher du soleil ; la nuit à Muzdalifa ; les nuits de Tachrîq à Minâ ; la lapidation ; le rasage ou le raccourcissement ; le tawâf d’adieu", "L’ihrâm depuis le mîqât ; le rasage ou le raccourcissement"]
    ]},
    { t: "p", x: "Celui qui délaisse un pilier doit l’accomplir (sauf la station à ʿArafa, dont l’oubli fait manquer le Hajj de l’année). Celui qui délaisse une obligation doit, selon l’avis retenu par Ibn Bâz et la majorité, sacrifier un mouton à La Mecque et le distribuer aux pauvres du Haram. Le reste (talbiya, raml, invocations, prières surérogatoires…) relève des actes recommandés (sunan)." },
    { t: "texte", intro: "Le Prophète ﷺ a dit lors de son pèlerinage :", ar: "لِتَأْخُذُوا مَنَاسِكَكُمْ فَإِنِّي لاَ أَدْرِي لَعَلِّي لاَ أَحُجُّ بَعْدَ حَجَّتِي هَذِهِ", fr: "Prenez (de moi) vos rites, car je ne sais pas : peut-être ne ferai-je plus de pèlerinage après celui-ci.", ref: "Rapporté par Muslim (n° 1297)" }
  ]
},
{
  id: "erreurs", titre: "Erreurs fréquentes", sous: "Relevées par les savants, notamment Ibn Bâz dans at-Tahqîq wal-Îdâh",
  blocs: [
    { t: "liste", items: [
      "Dépasser le mîqât sans ihrâm (fréquent en avion) avec l’intention de la ʿumra ou du Hajj.",
      "Garder l’épaule découverte pendant tout l’ihrâm : l’idtibâʿ ne concerne que le premier tawâf.",
      "Réciter des invocations propres à chaque tour, lues dans des livrets, souvent en groupe et à voix haute : elles n’ont pas de fondement.",
      "Toucher les quatre angles de la Kaaba, frotter les murs, la kiswa ou le Maqâm pour en tirer une bénédiction.",
      "Bousculer et blesser les gens pour embrasser la Pierre noire ; les femmes qui se mêlent aux hommes pour l’atteindre.",
      "Faire le tawâf en passant à l’intérieur du Hijr Ismâʿîl.",
      "Gravir Jabal ar-Rahma, s’y tourner pour invoquer en tournant le dos à la qibla, y écrire son nom.",
      "Quitter ʿArafa avant le coucher du soleil, ou stationner en dehors de ses limites.",
      "Croire obligatoire de ramasser les cailloux à Muzdalifa, ou les laver.",
      "Lapider avec de grosses pierres ou des chaussures, en injuriant, comme si l’on frappait Satan en personne.",
      "Lapider les jours de Tachrîq avant le zénith, ou commencer par la grande stèle.",
      "Ne raser ou ne couper que quelques mèches.",
      "Croire que la visite de Médine fait partie du Hajj ou que le Hajj est incomplet sans elle."
    ]},
    { t: "note", x: "En cas de doute sur un cas personnel, interrogez les savants présents dans les deux mosquées (bureaux de fatwa) ou les centres d’orientation du ministère." }
  ]
}
];
