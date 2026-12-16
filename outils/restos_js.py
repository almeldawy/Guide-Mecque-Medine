# Convertit restaurants.json (OpenStreetMap) en data/restaurants.js pour l'application.
# Usage : python3 outils/restos_js.py restaurants.json data/restaurants.js
import json, re, sys, datetime
src, dst = sys.argv[1], sys.argv[2]
R = json.load(open(src))
CU = {'arab':'arabe','arabic':'arabe','saudi':'saoudienne','lebanese':'libanaise','turkish':'turque','indian':'indienne','pakistani':'pakistanaise','burger':'burgers','pizza':'pizza','chicken':'poulet','fried_chicken':'poulet frit','coffee_shop':'café','coffee':'café','sandwich':'sandwichs','kebab':'kebab','shawarma':'chawarma','asian':'asiatique','chinese':'chinoise','indonesian':'indonésienne','malaysian':'malaisienne','italian':'italienne','american':'américaine','yemeni':'yéménite','egyptian':'égyptienne','seafood':'fruits de mer','juice':'jus de fruits','ice_cream':'glaces','dessert':'desserts','bakery':'boulangerie','donut':'donuts','breakfast':'petit-déjeuner','international':'internationale','regional':'régionale','grill':'grillades','steak_house':'grillades','afghan':'afghane','bangladeshi':'bangladaise','tea':'thé','fish':'poisson','mandi':'mandi','syrian':'syrienne','moroccan':'marocaine','french':'française','mexican':'mexicaine','thai':'thaïe','japanese':'japonaise','sushi':'sushi','biryani':'biryani'}
out, vus = [], set()
for v, L in R.items():
    for r in L:
        nm = r.get('en') or r.get('name')
        if not nm: continue
        k = (v, nm.lower(), round(r['lat'], 3), round(r['lon'], 3))
        if k in vus: continue
        vus.add(k)
        cu = r.get('cuisine')
        if cu: cu = ', '.join(CU.get(x.strip().lower(), x.strip().replace('_', ' ')) for x in cu.split(';'))
        ar = r.get('ar') or (r['name'] if r.get('name') and re.search('[؀-ۿ]', r['name']) else None)
        out.append({'id': r['id'], 'ville': v, 'nom': nm, 'ar': ar if ar != nm else None,
                    'type': r['amenity'] if r['amenity'] in ('restaurant', 'fast_food', 'cafe') else 'restaurant',
                    'cuisine': cu, 'horaires': r.get('hours'), 'lat': r['lat'], 'lng': r['lon']})
out.sort(key=lambda o: (o['ville'], o['id']))
mois = ["janvier","février","mars","avril","mai","juin","juillet","août","septembre","octobre","novembre","décembre"]
d = datetime.date.today()
open(dst, 'w').write(f"/* Restaurants et cafés autour des deux mosquées — données © contributeurs OpenStreetMap (ODbL), relevées en {mois[d.month-1]} {d.year} */\n"
                     f"window.RESTOS_DATE = \"{mois[d.month-1]} {d.year}\";\nwindow.RESTOS = " + json.dumps(out, ensure_ascii=False, separators=(',', ':')) + ";\n")
print(len(out), "établissements")
