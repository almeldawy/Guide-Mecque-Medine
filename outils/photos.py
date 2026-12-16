#!/usr/bin/env python3
"""Cherche sur Wikimedia Commons des photos libres de droits pour chaque lieu du guide.
Lancé par GitHub Actions (photos.yml) : télécharge quelques candidates par lieu (miniatures),
avec auteur, licence et lien, dans le dossier donné en argument. Le choix final se fait ensuite à la main.
Usage : python3 outils/photos.py DOSSIER [id1,id2,...]"""
import json, os, re, sys, time, urllib.parse, urllib.request, html

UA = "GuideMecqueMedine/1.0 (https://github.com/almeldawy/Guide-Mecque-Medine; photos libres pour un guide hors connexion)"
API = "https://commons.wikimedia.org/w/api.php"
OK_LIC = re.compile(r"^(cc0|public domain|pd\b|pd-|cc[ -]by(-sa)?[ -]\d)", re.I)

REQ = {
 "masjid-al-haram": ["Masjid al-Haram aerial", "Masjid al-Haram Mecca"],
 "kaaba": ["Kaaba", "Kaaba Mecca tawaf"],
 "hajar-aswad": ["Black Stone Kaaba", "Hajar al-Aswad"],
 "maqam-ibrahim": ["Maqam Ibrahim"],
 "hijr-ismail": ["Hijr Ismail Kaaba", "Hatim Kaaba"],
 "zamzam": ["Zamzam water Masjid al-Haram", "Zamzam well"],
 "safa-marwa": ["Safa Marwa Masa", "Mount Safa Masjid al-Haram"],
 "multazam": ["Kaaba door", "Kaaba Multazam"],
 "dar-al-arqam": ["Masjid al-Haram expansion Marwa", "Dar al-Arqam Mecca"],
 "maktaba-mawlid": ["Makkah Al-Mukarramah Library", "Maktabat Makkah al-Mukarramah"],
 "abraj-al-bait": ["Abraj Al Bait clock tower", "Makkah Royal Clock Tower"],
 "jabal-nour-hira": ["Jabal al-Nour", "Cave of Hira"],
 "hira-culturel": ["Hira Cultural District", "Jabal al-Nour visitors"],
 "jabal-thawr": ["Jabal Thawr", "Mount Thawr Mecca"],
 "jabal-abi-qubays": ["Jabal Abu Qubais", "Abu Qubays mountain Mecca"],
 "maala": ["Jannat al-Mu'alla", "Al-Mualla cemetery Mecca"],
 "masjid-jinn": ["Masjid al-Jinn Mecca"],
 "tanim-aicha": ["Masjid Aisha Tan'im", "Masjid Aisha Mecca"],
 "jirana": ["Masjid Al Jaarana", "Jiranah mosque"],
 "hudaybiyya": ["Hudaybiyyah mosque", "Al Hudaibiyah Shumaisi"],
 "mina": ["Mina tents Mecca", "Jamarat Bridge"],
 "masjid-khayf": ["Masjid al-Khayf"],
 "masjid-bayah": ["Masjid al-Bay'ah Mina", "Mosque of Pledge Mina"],
 "wadi-muhassir": ["Muhassir Mina Muzdalifa", "Mina Muzdalifa valley"],
 "muzdalifa": ["Muzdalifah", "Mashar al-Haram mosque"],
 "arafat": ["Jabal al-Rahmah Arafat", "Mount Arafat"],
 "masjid-namira": ["Namirah Mosque", "Masjid Namirah Arafat"],
 "musee-haramayn": ["Exhibition of the Two Holy Mosques Architecture", "museum Two Holy Mosques Makkah"],
 "complexe-kiswa": ["Kiswa factory Mecca", "Kiswah making"],
 "gare-haramain": ["Haramain high speed railway Makkah station", "Haramain railway train"],
 "masjid-nabawi": ["Al-Masjid an-Nabawi", "Prophet's Mosque Medina umbrellas"],
 "rawda": ["Rawdah Prophet's Mosque", "Riyadh ul Jannah Masjid Nabawi"],
 "hujra-tombe": ["Green Dome Medina", "Green Dome Prophet's Mosque"],
 "minbar-colonnes": ["Minbar Prophet's Mosque Medina", "mihrab Nabawi"],
 "suffa": ["Suffah Prophet's Mosque", "Ashab al-Suffa platform"],
 "baqi": ["Al-Baqi cemetery", "Jannat al-Baqi"],
 "quba": ["Quba Mosque"],
 "qiblatayn": ["Masjid al-Qiblatayn"],
 "masjid-jumua": ["Masjid al-Jumu'ah Medina", "Jumuah mosque Medina"],
 "ghamama": ["Al-Ghamama Mosque", "Masjid al-Ghamamah"],
 "saqifa": ["Saqifah Bani Sa'ida", "Saqifa Medina garden"],
 "masjid-ijaba": ["Masjid al-Ijabah"],
 "uhud": ["Mount Uhud"],
 "chuhada-uhud": ["Uhud martyrs cemetery", "Sayyid al-Shuhada mosque"],
 "jabal-rumat": ["Archers' hill Uhud", "Jabal al-Rumat"],
 "khandaq-fath": ["Seven Mosques Medina", "Masjid al-Fath Medina"],
 "bir-ruma": ["Well of Rumah", "Bir Rumah Uthman"],
 "wadi-aqiq": ["Wadi al-Aqiq Medina", "Aqiq valley Medina"],
 "dhul-hulayfa": ["Dhul Hulaifah mosque", "Masjid al-Shajarah"],
 "limites-haram-medine": ["Mount Ayr Medina", "Jabal Ayr"],
 "aliya-ajwa": ["Ajwa dates", "date palms Medina"],
 "gare-hejaz": ["Hejaz Railway Station Medina", "Hejaz railway museum Medina"],
 "complexe-coran": ["King Fahd Complex for the Printing of the Holy Quran"],
 "musee-sira": ["International Fair and Museum of the Prophet's Biography", "Seerah museum Medina"],
 "badr": ["Badr battlefield", "Badr martyrs cemetery"],
 "khaybar": ["Khaybar fort", "Khaybar oasis"],
 "bir-tuwa": ["Dhi Tuwa Mecca", "Mecca valley houses"],
 "masjid-raya": ["Masjid al-Rayah Mecca", "Al Raya mosque Makkah"],
 "jabal-thabir": ["Jabal Thabir", "Mina mountains"],
 "marr-zahran": ["Wadi Fatimah", "Al Jumum"],
 "juhfa": ["Al-Juhfah mosque", "Juhfa miqat"],
 "qarn-manazil": ["Qarn al-Manazil", "As Sail Al Kabir mosque"],
 "yalamlam": ["Yalamlam miqat", "As Sa'diyah mosque"],
 "taif": ["Taif Saudi Arabia", "Taif mountains Al Hada"],
 "djeddah-balad": ["Al-Balad Jeddah", "Historic Jeddah"],
 "terminal-hajj": ["Hajj Terminal Jeddah"],
 "bayt-abi-ayyub": ["Abu Ayyub al-Ansari house Medina", "Prophet's Mosque Medina east side"],
 "bir-ha": ["Bir Ha Medina", "Prophet's Mosque northern courtyard"],
 "bir-budaa": ["Bir Buda'ah", "well Medina"],
 "masjid-suqya": ["Masjid al-Suqya", "Suqya mosque Medina"],
 "masjid-sajda": ["Masjid Abu Dhar Medina", "Masjid al-Sajdah Medina"],
 "jabal-sal": ["Mount Sala Medina", "Jabal Sal'"],
 "hamra-asad": ["Hamra al-Asad", "mountains near Medina"],
 "dar-madina": ["Dar Al Madinah Museum"],
 "wadi-jinn": ["Wadi al-Jinn Medina", "Wadi al-Baida Medina"],
 "hegra": ["Hegra Mada'in Salih", "Qasr al-Farid"],
 # nouveaux lieux
 "chib-abi-talib": ["Shi'b Abi Talib", "Mecca Ma'la district"],
 "thaniyyat-kada": ["Kudai Mecca", "Ma'la Mecca hills"],
 "maison-khadija": ["Masjid al-Haram Marwa gate", "Masjid al-Haram east expansion"],
 "musee-mecque": ["Makkah Museum Az-Zahir Palace", "Al-Zahir palace Mecca"],
 "ajyad": ["Ajyad Fortress", "Ajyad Fortress Mecca"],
 "thaniyyat-wada": ["Thaniyat al-Wada", "Thaniyyat al Wada Medina"],
 "bir-aris": ["Bir Aris Quba", "Well of Aris"],
 "suq-madina": ["Ghamama mosque square Medina", "Medina market Manakha"],
 "masajid-khulafa": ["Abu Bakr mosque Medina", "Umar ibn al-Khattab mosque Medina"],
 "sab-masajid": ["Seven Mosques Medina", "Salman al-Farsi mosque Medina"],
 "portes-nabawi": ["Bab al-Salam Prophet's Mosque", "gate Masjid an-Nabawi"],
 "dhat-irq": ["Dhat Irq", "Al Dhariba miqat"],
 "abwa": ["Al-Abwa", "Abwa Saudi Arabia"],
 "hunayn": ["Hunayn valley", "Wadi Hunain"],
 "tabuk": ["Tabuk castle", "Tabuk Saudi Arabia mosque"],
}

WIKI = {
 "kaaba": ["en:Kaaba"], "hajar-aswad": ["en:Black Stone"], "maqam-ibrahim": ["en:Maqam Ibrahim"], "hijr-ismail": ["en:Hijr Ismail"],
 "safa-marwa": ["en:Safa and Marwa"], "multazam": ["en:Multazam", "en:Kaaba"], "dar-al-arqam": ["en:Dar al-Arqam"],
 "maktaba-mawlid": ["en:Bayt al-Mawlid"], "abraj-al-bait": ["en:Abraj Al Bait"], "jabal-nour-hira": ["en:Jabal al-Nour", "en:Hira"],
 "hira-culturel": ["en:Hira Cultural District", "en:Jabal al-Nour"], "jabal-thawr": ["en:Jabal Thawr"], "jabal-abi-qubays": ["en:Abu Qubays"],
 "tanim-aicha": ["en:Masjid Aisha"], "jirana": ["en:Ji'ranah", "ar:مسجد الجعرانة"], "hudaybiyya": ["en:Al-Hudaybiyah", "ar:الحديبية"],
 "masjid-bayah": ["en:Al-Bay'ah Mosque", "ar:مسجد البيعة"], "wadi-muhassir": ["en:Wadi Muhassir", "ar:وادي محسر"], "muzdalifa": ["en:Muzdalifah"],
 "musee-haramayn": ["en:Exhibition of the Two Holy Mosques Architecture", "ar:معرض عمارة الحرمين الشريفين"],
 "complexe-kiswa": ["en:King Abdulaziz Complex for the Holy Kaaba Kiswa", "en:Kiswah"], "gare-haramain": ["en:Haramain high-speed railway"],
 "masjid-nabawi": ["en:Al-Masjid an-Nabawi"], "rawda": ["en:Riyadh ul Jannah", "en:Al-Masjid an-Nabawi"], "minbar-colonnes": ["en:Minbar of the Prophet's Mosque", "en:Al-Masjid an-Nabawi"],
 "suffa": ["en:Ashab al-Suffa"], "qiblatayn": ["en:Masjid al-Qiblatayn"], "masjid-jumua": ["en:Al-Jumu'ah Mosque", "ar:مسجد الجمعة (المدينة المنورة)"],
 "saqifa": ["en:Saqifah", "ar:سقيفة بني ساعدة"], "masjid-ijaba": ["en:Al-Ijabah Mosque", "ar:مسجد الإجابة"], "uhud": ["en:Mount Uhud"],
 "chuhada-uhud": ["en:Sayyid al-Shuhada Mosque", "en:Battle of Uhud"], "jabal-rumat": ["ar:جبل الرماة", "en:Battle of Uhud"],
 "khandaq-fath": ["en:Masjid al-Fath (Medina)", "en:Seven Mosques"], "wadi-aqiq": ["en:Wadi al-Aqiq", "ar:وادي العقيق"],
 "dhul-hulayfa": ["en:Dhu al-Hulayfah Mosque", "en:Dhul Hulaifah"], "limites-haram-medine": ["en:Mount Ayr", "ar:جبل عير"],
 "complexe-coran": ["en:King Fahd Complex for the Printing of the Holy Quran"], "musee-sira": ["en:International Fair and Museum of the Prophet's Biography and Islamic Civilization"],
 "bir-tuwa": ["en:Dhi Tuwa", "ar:بئر طوى"], "masjid-raya": ["ar:مسجد الراية (مكة)", "ar:مسجد الراية"], "jabal-thabir": ["ar:جبل ثبير"],
 "juhfa": ["en:Al-Juhfah", "ar:الجحفة"], "qarn-manazil": ["en:Qarn al-Manazil", "ar:قرن المنازل"], "yalamlam": ["en:Yalamlam", "ar:يلملم"],
 "terminal-hajj": ["en:Hajj Terminal"], "bayt-abi-ayyub": ["en:Abu Ayyub al-Ansari"], "bir-ha": ["ar:بئر حاء"], "bir-budaa": ["ar:بئر بضاعة"],
 "masjid-suqya": ["ar:مسجد السقيا"], "masjid-sajda": ["ar:مسجد أبي ذر الغفاري"], "jabal-sal": ["en:Mount Sela", "ar:جبل سلع"],
 "hamra-asad": ["en:Expedition of Hamra al-Asad", "ar:غزوة حمراء الأسد"], "dar-madina": ["en:Dar Al Madinah Museum", "ar:متحف دار المدينة"],
 "chib-abi-talib": ["en:Shi'b Abi Talib", "ar:شعب أبي طالب"], "thaniyyat-kada": ["ar:كداء", "ar:الحجون"], "maison-khadija": ["en:House of Khadija", "ar:بيت خديجة بنت خويلد"],
 "musee-mecque": ["ar:متحف مكة المكرمة", "ar:قصر الزاهر"], "thaniyyat-wada": ["en:Thaniyat al-Wada'", "ar:ثنية الوداع"], "bir-aris": ["ar:بئر أريس", "en:Well of Aris"],
 "suq-madina": ["ar:سوق المناخة", "ar:مسجد الغمامة"], "dhat-irq": ["en:Dhat Irq", "ar:ذات عرق"], "abwa": ["en:Al-Abwa", "ar:الأبواء"],
 "hunayn": ["en:Battle of Hunayn", "ar:غزوة حنين"], "wadi-muhassir2": [],
}

def wiki_candidats(art):
    lang, titre = art.split(":", 1)
    api = f"https://{lang}.wikipedia.org/w/api.php"
    d = get(api + "?" + urllib.parse.urlencode({"action": "query", "format": "json", "titles": titre, "redirects": "1",
            "prop": "pageimages|images", "piprop": "name", "imlimit": "30"})) or {}
    fichiers = []
    for pg in d.get("query", {}).get("pages", {}).values():
        if pg.get("pageimage"): fichiers.append("File:" + pg["pageimage"])
        for im in pg.get("images", []):
            t = im["title"].split(":", 1)[1]
            if re.search(r"\.(jpe?g|png|webp)$", t, re.I) and not re.search(r"(logo|icon|flag|map|carte|خريطة|seal|emblem|svg)", t, re.I):
                fichiers.append("File:" + t)
    vus = []; [vus.append(f) for f in fichiers if f not in vus]
    return infos_commons(vus[:15])

def infos_commons(titres):
    if not titres: return []
    infos = {}
    p = {"action": "query", "format": "json", "titles": "|".join(titres), "prop": "imageinfo",
         "iiprop": "url|extmetadata|size|mime", "iiurlwidth": "1000",
         "iiextmetadatafilter": "LicenseShortName|LicenseUrl|Artist|ImageDescription"}
    suite = {}
    for _ in range(10):
        d = get(API + "?" + urllib.parse.urlencode({**p, **suite})) or {}
        for pg in d.get("query", {}).get("pages", {}).values():
            if pg.get("imageinfo"): infos[pg["title"]] = pg["imageinfo"][0]
        if "continue" not in d: break
        suite = d["continue"]; time.sleep(0.5)
    res = []
    for t in titres:
        ii = infos.get(t.replace("_", " "))
        if not ii: continue
        m = ii.get("extmetadata", {})
        lic = texte(m.get("LicenseShortName", {}).get("value"))
        if not OK_LIC.search(lic): continue
        if ii.get("mime") not in ("image/jpeg", "image/png", "image/webp"): continue
        if ii.get("width", 0) < 800: continue
        res.append({"titre": t.replace("_", " "), "auteur": texte(m.get("Artist", {}).get("value")) or "Auteur inconnu",
                    "licence": lic, "licence_url": m.get("LicenseUrl", {}).get("value", ""),
                    "page": ii.get("descriptionurl", ""), "thumb": ii.get("thumburl", ""),
                    "description": texte(m.get("ImageDescription", {}).get("value"))[:200],
                    "w": ii.get("width"), "h": ii.get("height")})
    return res

def get(url, binary=False, essais=4):
    for i in range(essais):
        try:
            req = urllib.request.Request(url, headers={"User-Agent": UA})
            with urllib.request.urlopen(req, timeout=60) as r:
                d = r.read()
                return d if binary else json.loads(d.decode("utf-8"))
        except Exception as e:
            print("  réessai", i + 1, e, file=sys.stderr); time.sleep(3 + 5 * i)
    return None

def texte(h):
    return html.unescape(re.sub(r"<[^>]+>", "", h or "")).strip()

def chercher(q):
    """Recherche puis lecture des métadonnées (avec suite de requête : l'API ne renvoie pas
    toujours les métadonnées de toutes les pages en une fois)."""
    p = {"action": "query", "format": "json", "list": "search", "srsearch": q + " filetype:bitmap",
         "srnamespace": "6", "srlimit": "15"}
    for essai in range(8):
        d = get(API + "?" + urllib.parse.urlencode(p)) or {}
        if "error" not in d: break
        print("  recherche occupée, nouvel essai dans", 15 * (essai + 1), "s", file=sys.stderr)
        time.sleep(15 * (essai + 1))
    titres = [r["title"] for r in d.get("query", {}).get("search", [])]
    if not titres: return []
    infos = {}
    p = {"action": "query", "format": "json", "titles": "|".join(titres), "prop": "imageinfo",
         "iiprop": "url|extmetadata|size|mime", "iiurlwidth": "1000",
         "iiextmetadatafilter": "LicenseShortName|LicenseUrl|Artist|ImageDescription"}
    suite = {}
    for _ in range(10):
        d = get(API + "?" + urllib.parse.urlencode({**p, **suite})) or {}
        for pg in d.get("query", {}).get("pages", {}).values():
            if pg.get("imageinfo"): infos[pg["title"]] = pg["imageinfo"][0]
        if "continue" not in d: break
        suite = d["continue"]; time.sleep(0.5)
    res = []
    for t in titres:
        ii = infos.get(t)
        if not ii: continue
        m = ii.get("extmetadata", {})
        lic = texte(m.get("LicenseShortName", {}).get("value"))
        if not OK_LIC.search(lic): continue
        if ii.get("mime") not in ("image/jpeg", "image/png", "image/webp"): continue
        if ii.get("width", 0) < 900: continue
        res.append({"titre": t, "auteur": texte(m.get("Artist", {}).get("value")) or "Auteur inconnu",
                    "licence": lic, "licence_url": m.get("LicenseUrl", {}).get("value", ""),
                    "page": ii.get("descriptionurl", ""), "thumb": ii.get("thumburl", ""),
                    "description": texte(m.get("ImageDescription", {}).get("value"))[:200],
                    "w": ii.get("width"), "h": ii.get("height")})
    print(f"  « {q} » : {len(titres)} résultats, {len(res)} retenus", file=sys.stderr)
    return res

def main():
    global MODE
    MODE = sys.argv[3] if len(sys.argv) > 3 else "recherche"
    out = sys.argv[1]; seuls = set(sys.argv[2].split(",")) if len(sys.argv) > 2 and sys.argv[2] else None
    for lid, qs in REQ.items():
        if seuls and lid not in seuls: continue
        dos = os.path.join(out, lid); os.makedirs(dos, exist_ok=True)
        vus, cands = set(), []
        if MODE == "wiki":
            for art in WIKI.get(lid, []):
                for c in wiki_candidats(art):
                    if c["titre"] not in vus: vus.add(c["titre"]); cands.append(c)
                time.sleep(1)
            qs = []
        for q in qs:
            for c in chercher(q):
                if c["titre"] in vus: continue
                vus.add(c["titre"]); cands.append(c)
            time.sleep(3)
        cands = cands[:8]
        for i, c in enumerate(cands):
            b = get(c["thumb"], binary=True)
            if b:
                f = f"{i}.jpg"; open(os.path.join(dos, f), "wb").write(b); c["fichier"] = f
            time.sleep(0.5)
        json.dump(cands, open(os.path.join(dos, "meta.json"), "w"), ensure_ascii=False, indent=1)
        print(lid, len(cands), "candidates")

main()
