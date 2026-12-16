# Récupère depuis OpenStreetMap (Overpass) : lieux nommés, restaurants autour des deux mosquées,
# et un fond de carte vectoriel (routes, espaces verts, bâtiments proches) pour l'usage hors connexion.
# Lancé par le workflow « Données OpenStreetMap » (GitHub Actions). Données © contributeurs OpenStreetMap (ODbL).
import json, os, time, urllib.request, urllib.parse, math, sys
OUT = sys.argv[1] if len(sys.argv) > 1 else "osm"
os.makedirs(OUT, exist_ok=True)
SERVEURS = ["https://overpass-api.de/api/interpreter", "https://maps.mail.ru/osm/tools/overpass/api/interpreter",
            "https://overpass.private.coffee/api/interpreter", "https://overpass.kumi.systems/api/interpreter"]
PARTIE = sys.argv[2] if len(sys.argv) > 2 else "tout"
def overpass(q):
    for essai in range(8):
        url = SERVEURS[essai % len(SERVEURS)]
        try:
            req = urllib.request.Request(url, data=urllib.parse.urlencode({"data": q}).encode(),
                                         headers={"User-Agent": "Guide-Mecque-Medine/1.0 (github.com/almeldawy/Guide-Mecque-Medine)"})
            with urllib.request.urlopen(req, timeout=200) as r:
                return json.load(r)
        except Exception as e:
            print("Overpass", url, "erreur :", e, flush=True); time.sleep(15)
    print("ÉCHEC de la requête :", q[:200], flush=True); return {"elements": []}

ZONES = {
  "mecque": "21.25,39.50,21.65,40.05", "medine": "24.30,39.45,24.65,39.75",
  "badr": "23.70,38.70,23.85,38.85", "khaybar": "25.60,39.20,25.80,39.40", "taif": "21.20,40.30,21.35,40.50",
  "djeddah": "21.44,39.14,21.72,39.25", "rabigh": "22.60,39.00,22.80,39.20", "sayl": "21.52,40.32,21.68,40.48",
  "yalamlam": "20.40,39.75,20.65,40.00", "hegra": "26.70,37.85,26.90,38.05", "ula": "26.55,37.85,26.70,37.98",
  "wadijinn": "24.60,39.20,25.00,39.60"
}
# 1. lieux nommés
pois = {}
for z, bb in (ZONES.items() if PARTIE in ("tout", "lieux") else []):
    els = []
    for parts in [['nwr["amenity"="place_of_worship"]["name"]'],
                  ['nwr["historic"]["name"]', 'nwr["tourism"~"museum|attraction|viewpoint|artwork"]["name"]', 'nwr["amenity"="library"]["name"]', 'nwr["railway"="station"]["name"]'],
                  ['nwr["natural"~"peak|cave_entrance|hill|valley|ridge|spring"]["name"]', 'nwr["landuse"="cemetery"]["name"]', 'nwr["amenity"="grave_yard"]["name"]', 'nwr["man_made"="water_well"]["name"]', 'nwr["leisure"="park"]["name"]']]:
        els += overpass("[out:json][timeout:180];(" + "".join(p + "(" + bb + ");" for p in parts) + ");out center tags;")["elements"]; time.sleep(3)
    d = {"elements": els}; L = []
    for e in d["elements"]:
        c = e.get("center") or {"lat": e.get("lat"), "lon": e.get("lon")}
        if c["lat"] is None: continue
        t = e.get("tags", {})
        L.append({"type": e["type"][0], "id": e["id"], "lat": round(c["lat"], 6), "lon": round(c["lon"], 6),
                  "name": t.get("name"), "ar": t.get("name:ar"), "en": t.get("name:en"), "fr": t.get("name:fr"),
                  "k": {k: v for k, v in t.items() if k in ("amenity", "historic", "tourism", "natural", "landuse", "railway", "man_made", "leisure", "building", "religion", "wikidata", "wikipedia", "ele")}})
    pois[z] = L; print(z, len(L), "lieux", flush=True); time.sleep(5)
    if pois: json.dump(pois, open(f"{OUT}/lieux.json", "w"), ensure_ascii=False)
json.dump(pois, open(f"{OUT}/lieux.json", "w"), ensure_ascii=False)

# 1 bis. mosquées de la région de La Mecque (requêtes découpées)
if PARTIE == "mosquees":
    M = []
    for bb in ["21.38,39.78,21.44,39.86", "21.44,39.78,21.50,39.86", "21.38,39.86,21.44,40.00", "21.30,39.86,21.38,40.00", "21.44,39.86,21.60,40.00", "21.40,39.50,21.50,39.78"]:
        d = overpass(f'[out:json][timeout:180];(nwr["amenity"="place_of_worship"]["name"]({bb}););out center tags;')
        for e in d["elements"]:
            c = e.get("center") or {"lat": e.get("lat"), "lon": e.get("lon")}; t = e.get("tags", {})
            M.append({"lat": round(c["lat"], 6), "lon": round(c["lon"], 6), "name": t.get("name"), "ar": t.get("name:ar"), "en": t.get("name:en"), "wikidata": t.get("wikidata")})
        print(bb, len(d["elements"]), flush=True); time.sleep(5)
    json.dump(M, open(f"{OUT}/mosquees-mecque.json", "w"), ensure_ascii=False)

# 2. restaurants et cafés autour des deux mosquées
HARAM = {"mecque": (21.42250, 39.82620), "medine": (24.46723, 39.61112)}
restos = {}
for z, (la, lo) in (HARAM.items() if PARTIE in ("tout", "restos") else []):
    q = f"""[out:json][timeout:180];(nwr["amenity"~"restaurant|fast_food|cafe|food_court"]["name"](around:3000,{la},{lo}););out center tags;"""
    d = overpass(q); L = []
    for e in d["elements"]:
        c = e.get("center") or {"lat": e.get("lat"), "lon": e.get("lon")}
        t = e.get("tags", {})
        L.append({"id": e["type"][0] + str(e["id"]), "lat": round(c["lat"], 6), "lon": round(c["lon"], 6),
                  "name": t.get("name"), "ar": t.get("name:ar"), "en": t.get("name:en"), "amenity": t.get("amenity"),
                  "cuisine": t.get("cuisine"), "hours": t.get("opening_hours"), "brand": t.get("brand"),
                  "addr": " ".join(x for x in [t.get("addr:housenumber"), t.get("addr:street")] if x) or None,
                  "level": t.get("level"), "website": t.get("website") or t.get("contact:website"), "phone": t.get("phone") or t.get("contact:phone")})
    restos[z] = L; print(z, len(L), "restaurants", flush=True); time.sleep(5)
anc = json.load(open(f"{OUT}/restaurants.json")) if os.path.exists(f"{OUT}/restaurants.json") else {}
for k, v in restos.items():
    if v: anc[k] = v
if anc: json.dump(anc, open(f"{OUT}/restaurants.json", "w"), ensure_ascii=False)

# 3. fond de carte vectoriel
def simplif(pts, tol):
    if len(pts) < 3: return pts
    a, b = pts[0], pts[-1]; dmax, idx = 0, 0
    ax, ay, bx, by = a[0], a[1], b[0], b[1]; dx, dy = bx - ax, by - ay; n = math.hypot(dx, dy) or 1e-12
    for i in range(1, len(pts) - 1):
        d = abs(dy * pts[i][0] - dx * pts[i][1] + bx * ay - by * ax) / n
        if d > dmax: dmax, idx = d, i
    if dmax > tol: return simplif(pts[:idx + 1], tol)[:-1] + simplif(pts[idx:], tol)
    return [a, b]
CLASSE = {"motorway": 1, "trunk": 1, "motorway_link": 2, "trunk_link": 2, "primary": 2, "primary_link": 3, "secondary": 3,
          "secondary_link": 4, "tertiary": 4, "tertiary_link": 5, "residential": 5, "unclassified": 5, "living_street": 5,
          "service": 6, "pedestrian": 6, "footway": 6, "steps": 6}
def fond(z, bb, centre, r_fin, r_bat):
    la, lo = centre
    q = f"""[out:json][timeout:300];(
 way["highway"~"^(motorway|trunk|primary|secondary|tertiary|motorway_link|trunk_link|primary_link|secondary_link)$"]({bb});
 way["highway"~"^(tertiary_link|residential|unclassified|living_street|pedestrian|service)$"](around:{r_fin},{la},{lo});
 way["highway"~"^(footway|steps)$"](around:{r_bat},{la},{lo});
 way["leisure"~"park|garden"](around:{r_fin},{la},{lo}); way["landuse"~"cemetery|grass"](around:{r_fin},{la},{lo});
 way["natural"="water"]({bb}); way["waterway"~"river|stream|canal|wadi"]({bb});
 way["building"](around:{r_bat},{la},{lo}); way["amenity"="place_of_worship"](around:{r_fin},{la},{lo});
 way["railway"~"rail|light_rail|subway"]({bb});
);out tags geom;"""
    d = overpass(q); feats = []
    for e in d["elements"]:
        g = e.get("geometry");
        if not g: continue
        t = e.get("tags", {}); pts = [[round(p["lon"], 5), round(p["lat"], 5)] for p in g]
        if "highway" in t: c = "r" + str(CLASSE.get(t["highway"], 6)); tol = 0.00003 if c in ("r5", "r6") else 0.00005
        elif "railway" in t: c = "fer"; tol = 0.0001
        elif "building" in t or t.get("amenity") == "place_of_worship": c = "mosquee" if t.get("amenity") == "place_of_worship" or t.get("building") == "mosque" else "bat"; tol = 0.00001
        elif "waterway" in t or t.get("natural") == "water": c = "eau"; tol = 0.0001
        else: c = "vert" if t.get("leisure") or t.get("landuse") == "grass" else "cim"; tol = 0.00003
        pts = simplif(pts, tol)
        nom = t.get("name:ar") or t.get("name") if c in ("r1", "r2", "r3", "mosquee") else None
        ferme = pts[0] == pts[-1] and c not in ("r1", "r2", "r3", "r4", "r5", "r6", "fer")
        f = {"c": c, "g": pts}
        if ferme: f["p"] = 1
        if nom: f["n"] = nom
        feats.append(f)
    json.dump(feats, open(f"{OUT}/fond-{z}.json", "w"), ensure_ascii=False, separators=(",", ":"))
    print(z, "fond :", len(feats), "objets", os.path.getsize(f"{OUT}/fond-{z}.json") // 1024, "Ko", flush=True)
if PARTIE in ("tout", "fond"):
    fond("mecque", "21.33,39.72,21.50,40.02", HARAM["mecque"], 3500, 800)
    time.sleep(10)
    fond("medine", "24.38,39.50,24.56,39.70", HARAM["medine"], 3500, 800)
print("Terminé")
