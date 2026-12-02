#!/bin/sh
# assemble l'application et les données de prix
cd "$(dirname "$0")/.."
cat src/1-core.js src/2-views.js src/3-sheets.js src/4-live.js src/4b-foyer.js src/5-actions.js > docs/app.js
cat src/full/*.js src/fam.js > docs/full.js
python3 - <<'PY'
import json
d = json.load(open('tools/products.json')); date = d.pop('_date')
cfg = json.load(open('tools/pcfg.json')); br = json.load(open('tools/brands.json')); flt = json.load(open('tools/pfilter.json'))
open('docs/products.js', 'w').write('/* Prix réels Open Prices (ODbL) : produit exact par enseigne, prix au kilo, étiquettes. Généré par tools/products.py */\nwindow.MJ_PROD=' + json.dumps({'date': date, 'data': d, 'cfg': cfg, 'brands': br, 'filt': flt}, ensure_ascii=False, separators=(',', ':')) + ';\n')
PY
node --check docs/app.js && echo OK
