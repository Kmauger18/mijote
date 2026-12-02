"""Choisit, pour chaque ingrédient de Mijote, la photo du produit brut le plus scanné en France sur Open Food Facts."""
import json, re, sys, time, unicodedata, urllib.request, urllib.parse
UA = {'User-Agent': 'Mijote/3.0 (appli de menus gratuite)'}
def norm(s): return unicodedata.normalize('NFD', (s or '').lower().replace('œ', 'oe')).encode('ascii', 'ignore').decode()
BAD = 'rape|puree|soupe|veloute|jus|chips|sauce|surgele|cuisine|plat|salade|gratin|poelee|sticks|bio frit|nectar|compote|confit|tranche|chips|snack|biscuit|bonbon|aromatise|smoothie|preparation|mix|ketchup|tartinade|confiture|nugget|pane|cordon|knack|pate a|cake'
def get(params):
    url = 'https://world.openfoodfacts.org/api/v2/search?' + urllib.parse.urlencode(params)
    for a in range(3):
        try:
            with urllib.request.urlopen(urllib.request.Request(url, headers=UA), timeout=40) as r: return json.load(r)
        except Exception: time.sleep(3)
    return {}
spec = json.load(open(sys.argv[1]))   # {k: {name, tags, words, raw}}
out = {}
for k, s in spec.items():
    best = None
    for t in s['tags']:
        d = get({'categories_tags': t, 'countries_tags': 'en:france', 'sort_by': 'unique_scans_n', 'page_size': 60, 'fields': 'code,product_name,brands,image_front_small_url,image_front_url'})
        for p in d.get('products', []):
            img = p.get('image_front_small_url'); nm = norm(p.get('product_name'))
            if not img or not nm: continue
            if s['words'] and not any(w in nm for w in s['words']): continue
            if s.get('raw') and re.search(BAD, nm): continue
            best = {'img': img, 'big': p.get('image_front_url') or img, 'name': p.get('product_name'), 'brand': (p.get('brands') or '').split(',')[0].strip(), 'code': p.get('code')}
            break
        if best: break
        time.sleep(.4)
    out[k] = best
    print(k, '->', best and (best['name'], best['brand']), flush=True)
json.dump(out, open(sys.argv[2], 'w'), ensure_ascii=False, indent=0)
