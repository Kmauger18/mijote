"""Pour chaque ingrédient de Mijote : par enseigne, le produit exact le plus relevé (code-barres, nom, marque, format,
prix médian, photo) et, pour le vrac, le prix au kilo avec une photo d'étiquette de rayon. Source : Open Prices (ODbL)."""
import json, re, sys, time, statistics, urllib.request, urllib.parse
from datetime import date, timedelta
B = "https://prices.openfoodfacts.org/api/v1/prices"
SINCE = (date.today() - timedelta(days=548)).isoformat()
cfg = json.load(open(sys.argv[1]))          # {k: {unit, tags, mode, kgpc}}
BRANDS = json.load(open(sys.argv[2]))       # {store: [mots-clés]}
def get(params):
    url = B + '?' + urllib.parse.urlencode(params)
    for a in range(3):
        try:
            with urllib.request.urlopen(urllib.request.Request(url, headers={'User-Agent': 'Mijote/3.0'}), timeout=40) as r: return json.load(r)
        except Exception: time.sleep(3)
    return {'items': []}
def brand_of(loc):
    s = ((loc.get('osm_brand') or '') + ' ' + (loc.get('osm_name') or '')).lower()
    if 'carrefour market' in s: return 'Carrefour Market'
    if 'carrefour city' in s or 'carrefour express' in s: return 'Carrefour City'
    for b, keys in BRANDS.items():
        if b not in ('Carrefour Market', 'Carrefour City') and any(k in s for k in keys): return b
    return None
def qty(p):
    q, u = p.get('product_quantity'), (p.get('product_quantity_unit') or '').lower()
    if not q: return None
    if u in ('g', 'ml'): return q, u
    if u == 'kg': return q * 1000, 'g'
    if u == 'l': return q * 1000, 'ml'
    if u == 'cl': return q * 10, 'ml'
    return None
def count(p):
    s = str(p.get('quantity') or '').lower()
    m = re.search(r'(\d+)\s*(x|×|pi|oeuf|œuf|u\b|unit|pcs|tranche|galette|tortilla|wrap|pain)', s) or re.fullmatch(r'\s*(\d+)\s*', s)
    return int(m.group(1)) if m and 1 <= int(m.group(1)) <= 48 else None
def small(url):
    if not url: return None
    return re.sub(r'\.(full|400)\.jpg$', '.200.jpg', url) if re.search(r'\.(full|400)\.jpg$', url) else url
import unicodedata
FILT = json.load(open('pfilter.json'))
def nrm(s): return unicodedata.normalize('NFD', (s or '').lower().replace('œ', 'oe')).encode('ascii', 'ignore').decode()
def good(k, name):
    n = nrm(name); need, bad = FILT.get(k, ['', '']); gb = FILT['_all'][1]
    if need and not re.search(need, n): return False
    if bad and re.search(bad, n): return False
    return not re.search(gb, n)
def p35(v):
    v = sorted(v); i = (len(v) - 1) * .35; lo = int(i); hi = min(lo + 1, len(v) - 1); return round(v[lo] + (v[hi] - v[lo]) * (i - lo), 3)
out = {}
for k, c in cfg.items():
    recs = []
    for t in c['tags']:
        for page in range(1, 7):
            prm = {'currency': 'EUR', 'date__gte': SINCE, 'size': 100, 'page': page, 'order_by': '-date'}
            prm['category_tag' if c['mode'] == 'raw' else 'product__categories_tags__contains'] = t
            its = get(prm).get('items', [])
            for it in its:
                loc = it.get('location') or {}
                if loc.get('osm_address_country_code') != 'FR' or it.get('price_is_discounted') or not it.get('price'): continue
                recs.append((brand_of(loc), it))
            if len(its) < 100: break
            time.sleep(.15)
        if len(recs) >= 150: break
    res = {'mode': c['mode']}
    if c['mode'] == 'raw':
        # vrac : prix au kg (ou à la pièce) par enseigne + photo d'étiquette de rayon (jamais de ticket)
        per = {}; tags = {}
        for b, it in recs:
            unit = it.get('price_per')
            if c['unit'] == 'pc' and c['kgpc'] == 0 and unit != 'UNIT': continue
            if unit not in ('KILOGRAM', 'UNIT'): continue
            v = it['price'] if (c['unit'] != 'pc' or unit == 'UNIT') else it['price'] * c['kgpc']
            if c['unit'] != 'pc' and unit != 'KILOGRAM': continue
            for key in (b, '_FR'):
                if key: per.setdefault(key, []).append((v, it['date']))
            pr = it.get('proof') or {}
            if pr.get('type') == 'PRICE_TAG' and pr.get('image_thumb_path'):
                for key in (b, '_FR'):
                    if key and key not in tags: tags[key] = {'img': 'https://prices.openfoodfacts.org/img/' + pr['image_thumb_path'], 'date': it['date'], 'price': it['price'], 'per': unit}
        res['raw'] = {b: [p35([x for x, _ in v]), len(v), max(d for _, d in v)] for b, v in per.items() if len(v) >= (5 if b == '_FR' else 3)}
        res['tag'] = tags
    else:
        # produits exacts : regroupés par code-barres et par enseigne
        prods = {}
        for b, it in recs:
            p = it.get('product') or {}
            code = p.get('code') or it.get('product_code')
            if not code: continue
            if c['unit'] == 'pc':
                n = count(p)
                if c['kgpc'] and not n:
                    qq = qty(p)
                    if qq: n = max(1, round(qq[0] / 1000 / c['kgpc']))
                if not n: continue
                size, su = n, 'pc'
            else:
                qq = qty(p)
                if not qq or (c['unit'] == 'g' and qq[1] != 'g') or (c['unit'] == 'ml' and qq[1] != 'ml'): continue
                size, su = qq
            e = prods.setdefault(code, {'code': code, 'name': p.get('product_name') or it.get('product_name') or '', 'brand': (p.get('brands') or '').split(',')[0].strip(),
                                         'size': size, 'unit': su, 'img': small(p.get('image_url')), 'by': {}})
            for key in (b, '_FR'):
                if key: e['by'].setdefault(key, []).append((it['price'], it['date']))
        chosen = {}
        stores = {s for e in prods.values() for s in e['by']}
        for s in stores:
            cands = [e for e in prods.values() if s in e['by'] and e['name'] and e['img'] and good(k, e['name'])]
            if not cands: continue
            def per_unit(e): return statistics.median([x for x, _ in e['by'][s]]) / e['size']
            # le produit le plus relevé dans cette enseigne ; à égalité, le moins cher à l'unité
            cands.sort(key=lambda e: (-len(e['by'][s]), per_unit(e)))
            e = cands[0]; v = e['by'][s]
            chosen[s] = {'code': e['code'], 'name': e['name'], 'brand': e['brand'], 'size': e['size'], 'unit': e['unit'], 'img': e['img'],
                         'price': round(statistics.median([x for x, _ in v]), 2), 'n': len(v), 'date': max(d for _, d in v)}
        res['prod'] = chosen
    out[k] = res
    print(k, c['mode'], {s: (x.get('name'), x.get('price')) for s, x in list(res.get('prod', {}).items())[:3]} if 'prod' in res else res.get('raw', {}).get('_FR'), flush=True)
out['_date'] = date.today().isoformat()
json.dump(out, open(sys.argv[3], 'w'), ensure_ascii=False, separators=(',', ':'))
