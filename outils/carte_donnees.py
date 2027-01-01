#!/usr/bin/env python3
"""Données de la carte, préparées par GitHub Actions (carte-donnees.yml) :
  graphe  : réseau piéton OpenStreetMap (Overpass) de La Mecque et de Médine, simplifié pour le calcul d'itinéraires
  bornes  : bornes et panneaux des limites du Haram présents dans OpenStreetMap
  poi     : points pratiques Overture Maps (santé, argent, hôtels, courses, transports…)
Usage : python3 outils/carte_donnees.py DOSSIER partie"""
import json, math, os, subprocess, sys, time, urllib.parse, urllib.request

ZONES = {
    "mecque": (21.330, 39.760, 21.480, 39.995),   # sud, ouest, nord, est (Haram, ʿAzîziyya, Minâ, Muzdalifa, ʿArafa)
    "medine": (24.400, 39.520, 24.550, 39.700),
}
SERVEURS = ["https://overpass-api.de/api/interpreter", "https://maps.mail.ru/osm/tools/overpass/api/interpreter",
            "https://overpass.private.coffee/api/interpreter", "https://overpass.kumi.systems/api/interpreter"]
UA = "GuideMecqueMedine/1.0 (https://github.com/almeldawy/Guide-Mecque-Medine)"

def overpass(q):
    for essai in range(3):
        for s in SERVEURS:
            try:
                req = urllib.request.Request(s, data=urllib.parse.urlencode({"data": q}).encode(), headers={"User-Agent": UA})
                with urllib.request.urlopen(req, timeout=300) as r:
                    return json.loads(r.read().decode())
            except Exception as e:
                print("  ", s, e, file=sys.stderr); time.sleep(5)
        time.sleep(30)
    raise SystemExit("Overpass indisponible")

def m(a, b):
    la1, lo1, la2, lo2 = map(math.radians, (a[0], a[1], b[0], b[1]))
    h = math.sin((la2 - la1) / 2) ** 2 + math.cos(la1) * math.cos(la2) * math.sin((lo2 - lo1) / 2) ** 2
    return 2 * 6371000 * math.asin(math.sqrt(h))

INTERDIT = {"motorway", "motorway_link", "trunk_link", "construction", "proposed", "raceway", "bus_guideway", "escape", "bridleway", "corridor"}

def graphe(v):
    s, o, n, e = ZONES[v]
    q = f'[out:json][timeout:280];(way["highway"]({s},{o},{n},{e}););out body;>;out skel qt;'
    d = overpass(q)
    noeuds = {x["id"]: (x["lat"], x["lon"]) for x in d["elements"] if x["type"] == "node"}
    voies = []
    for w in d["elements"]:
        if w["type"] != "way": continue
        t = w.get("tags", {})
        h = t.get("highway")
        if h in INTERDIT or t.get("foot") == "no" or t.get("access") in ("private", "no"): continue
        if h == "trunk" and t.get("foot") != "yes" and t.get("sidewalk") in (None, "no", "none"): continue
        voies.append([x for x in w["nodes"] if x in noeuds])
    # degré des nœuds : on garde les croisements et les extrémités, on replie les nœuds intermédiaires en géométrie
    deg = {}
    for w in voies:
        for i, x in enumerate(w):
            deg[x] = deg.get(x, 0) + (1 if i in (0, len(w) - 1) else 2)
    cles = {x for x, k in deg.items() if k != 2}
    for w in voies:
        cles.add(w[0]); cles.add(w[-1])
    idx, pts, aretes = {}, [], []
    def num(x):
        if x not in idx:
            idx[x] = len(pts); la, lo = noeuds[x]; pts.append([round(la, 5), round(lo, 5)])
        return idx[x]
    for w in voies:
        dep, geo, lg = w[0], [], 0.0
        for a, b in zip(w, w[1:]):
            lg += m(noeuds[a], noeuds[b])
            if b in cles:
                g = [[round(noeuds[y][0], 5), round(noeuds[y][1], 5)] for y in geo]
                if num(dep) != num(b): aretes.append([num(dep), num(b), round(lg, 1)] + ([g] if g else []))
                dep, geo, lg = b, [], 0.0
            else:
                geo.append(b)
    print(v, "graphe :", len(pts), "nœuds,", len(aretes), "arêtes")
    return {"n": pts, "e": aretes}

def bornes():
    res = []
    for v, (s, o, n, e) in {"mecque": (21.00, 39.40, 21.90, 40.30), "medine": (24.20, 39.30, 24.80, 39.90)}.items():
        q = (f'[out:json][timeout:200];(node["name"~"حدود الحرم|حد الحرم|علم الحرم|أعلام الحرم|بداية الحرم|نهاية الحرم|Haram [Bb]oundar|Haram limit|حرم المدينة"]({s},{o},{n},{e});'
             f'way["name"~"حدود الحرم|حد الحرم|علم الحرم|أعلام الحرم|Haram [Bb]oundar|حرم المدينة"]({s},{o},{n},{e});'
             f'node["historic"="boundary_stone"]({s},{o},{n},{e}););out center tags;')
        d = overpass(q)
        for x in d["elements"]:
            c = x if x["type"] == "node" else x.get("center", {})
            if "lat" not in c: continue
            res.append({"ville": v, "lat": round(c["lat"], 6), "lng": round(c["lon"], 6), "tags": x.get("tags", {}), "type": x["type"]})
        time.sleep(5)
    print("bornes :", len(res))
    return res

def poi(dos):
    subprocess.run([sys.executable, "-m", "pip", "install", "-q", "overturemaps"], check=True)
    out = {}
    for v, (s, o, n, e) in ZONES.items():
        f = os.path.join(dos, f"overture-{v}.geojson")
        subprocess.run(["overturemaps", "download", f"--bbox={o},{s},{e},{n}", "-f", "geojson", "--type=place", "-o", f], check=True)
        g = json.load(open(f))
        L = []
        for ft in g["features"]:
            p = ft["properties"]; geo = ft["geometry"]
            if geo["type"] != "Point": continue
            noms = p.get("names") or {}
            if isinstance(noms, str):
                try: noms = json.loads(noms)
                except Exception: noms = {}
            cat = p.get("categories") or {}
            if isinstance(cat, str):
                try: cat = json.loads(cat)
                except Exception: cat = {}
            L.append({"n": (noms or {}).get("primary"), "c": (cat or {}).get("primary"), "b": p.get("basic_category"),
                      "k": round(p.get("confidence") or 0, 2), "lat": round(geo["coordinates"][1], 6), "lng": round(geo["coordinates"][0], 6),
                      "loc": {k: x for k, x in ((noms or {}).get("common") or {}).items() if k in ("ar", "fr", "en")} if isinstance((noms or {}).get("common"), dict) else {}})
        os.remove(f)
        out[v] = L
        print(v, "POI Overture :", len(L))
    return out

def main():
    dos, partie = sys.argv[1], sys.argv[2]
    os.makedirs(dos, exist_ok=True)
    if partie in ("graphe", "tout"):
        for v in ZONES:
            json.dump(graphe(v), open(os.path.join(dos, f"graphe-{v}.json"), "w"), separators=(",", ":"))
            time.sleep(10)
    if partie in ("bornes", "tout"):
        json.dump(bornes(), open(os.path.join(dos, "bornes-haram.json"), "w"), ensure_ascii=False, indent=0)
    if partie in ("poi", "tout"):
        json.dump(poi(dos), open(os.path.join(dos, "poi-overture.json"), "w"), ensure_ascii=False, separators=(",", ":"))

main()
