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
    out = sys.argv[1]; seuls = set(sys.argv[2].split(",")) if len(sys.argv) > 2 and sys.argv[2] else None
    for lid, qs in REQ.items():
        if seuls and lid not in seuls: continue
        dos = os.path.join(out, lid); os.makedirs(dos, exist_ok=True)
        vus, cands = set(), []
        for q in qs:
            for c in chercher(q):
                if c["titre"] in vus: continue
                vus.add(c["titre"]); cands.append(c)
            time.sleep(3)
        cands = cands[:6]
        for i, c in enumerate(cands):
            b = get(c["thumb"], binary=True)
            if b:
                f = f"{i}.jpg"; open(os.path.join(dos, f), "wb").write(b); c["fichier"] = f
            time.sleep(0.5)
        json.dump(cands, open(os.path.join(dos, "meta.json"), "w"), ensure_ascii=False, indent=1)
        print(lid, len(cands), "candidates")

main()
