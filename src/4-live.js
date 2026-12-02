
  /* =================== frigo : texte et photo =================== */
  const sing = w => w.length > 3 ? w.replace(/(s|x)$/, '') : w;
  const words = s => norm(s).replace(/[^a-z0-9 ]/g, ' ').split(/\s+/).filter(Boolean).map(sing);
  const ALIAS = { pate: 'pates', spaghetti: 'pates', tagliatelle: 'pates', penne: 'pates', coquillette: 'pates', macaroni: 'pates', steak: 'boeuf', hache: 'boeuf', 'viande hachee': 'boeuf', patate: 'pdt', 'pomme de terre': 'pdt', fromage: 'emmental', gruyere: 'emmental', rape: 'emmental',
    blanc: 'poulet', escalope: 'dinde', jambonneau: 'jambon', saumon: 'saumon', poisson: 'colin', creme: 'creme', yaourt: 'yaourt', yogourt: 'yaourt', oeuf: 'oeuf', lait: 'lait', pain: 'baguette', baguette: 'baguette', salade: 'salade', laitue: 'salade', tomate: 'tomate', 'tomate cerise': 'tomate',
    clementine: 'orange', mandarine: 'orange', citron: 'citron', champignon: 'champi', haricot: 'haricotvert', 'haricot vert': 'haricotvert', 'haricot rouge': 'haricot', lentille: 'lentver', 'petit poi': 'petitpois', poi: 'petitpois', thon: 'thon', mais: 'mais', chou: 'chou', 'chou fleur': 'choufleur', potiron: 'butternut', courge: 'butternut', citrouille: 'butternut' };
  const IDX = Object.keys(I).filter(k => !I[k].pl).map(k => ({ k, w: words(I[k].n) }));
  function matchChunk(c) {
    const cw = words(c).filter(w => !/^\d+$/.test(w) && !['un', 'une', 'de', 'du', 'des', 'la', 'le', 'les', 'reste', 'peu', 'kg', 'gr', 'g', 'paquet', 'boite', 'pot', 'sachet', 'demi', 'moitie', 'quelque', 'd', 'l', 'au', 'aux', 'en'].includes(w));
    if (!cw.length) return [];
    const joined = cw.join(' '), out = new Map();
    const al = ALIAS[joined] || ALIAS[cw.slice(-2).join(' ')] || ALIAS[cw[0]]; if (al && I[al]) out.set(al, 10);
    IDX.forEach(({ k, w }) => {
      let s = 0;
      if (w.join(' ') === joined) s = 9; else if (w[0] === cw[0]) s = 6 + (cw.length > 1 && w.includes(cw[1]) ? 2 : 0); else if (cw.every(x => w.includes(x))) s = 5; else if (cw.some(x => x.length > 3 && w.includes(x))) s = 3; else if (w.some(x => x.startsWith(joined) && joined.length >= 3)) s = 2;
      if (s && (!out.has(k) || out.get(k) < s)) out.set(k, s);
    });
    return [...out].sort((a, b) => b[1] - a[1]).map(x => x[0]);
  }
  const chunks = q => String(q).split(/[,;\n+]|\set\s/).map(x => x.trim()).filter(Boolean);
  function parseIngr(q) { const o = []; chunks(q).forEach((c, i, a) => { const m = matchChunk(c); if (i === a.length - 1) m.slice(0, 6).forEach(k => o.includes(k) || o.push(k)); else if (m[0] && !o.includes(m[0])) o.push(m[0]); }); return o; }
  function addFridgeText(q) { const add = chunks(q).map(c => matchChunk(c)[0]).filter(k => k && !S.fridge.includes(k)); add.forEach(k => S.fridge.push(k)); return add.length; }
  // photo : code-barres (Open Food Facts) ou reconnaissance des fruits et légumes (MobileNet, chargé à la demande)
  const NET = { banana: 'banane', orange: 'orange', lemon: 'citron', 'granny smith': 'pomme', strawberry: 'fraise', pineapple: 'ananas', broccoli: 'brocoli', cauliflower: 'choufleur', zucchini: 'courgette', cucumber: 'concombre', 'bell pepper': 'poivron', mushroom: 'champi', agaric: 'champi', 'head cabbage': 'chou', corn: 'mais', ear: 'mais', 'butternut squash': 'butternut', 'acorn squash': 'butternut', 'french loaf': 'baguette', 'ice cream': 'glace', guacamole: 'avocat', pomegranate: 'fruitsrouges', 'hen-of-the-woods': 'champi', bolete: 'champi', carbonara: 'pates', 'meat loaf': 'boeuf', 'hot pot': 'boeuf', pizza: 'pizza', cheeseburger: 'painburger', bagel: 'baguette', 'custard apple': 'pomme', fig: 'raisin', 'spaghetti squash': 'butternut', artichoke: 'poireau' };
  const loadScript = src => new Promise((res, rej) => { if (document.querySelector('script[src="' + src + '"]')) return res(); const s = document.createElement('script'); s.src = src; s.onload = res; s.onerror = rej; document.head.appendChild(s); });
  let netP = null;
  const getNet = () => netP || (netP = loadScript('https://cdn.jsdelivr.net/npm/@tensorflow/tfjs@4.20.0/dist/tf.min.js').then(() => loadScript('https://cdn.jsdelivr.net/npm/@tensorflow-models/mobilenet@2.1.1/dist/mobilenet.min.js')).then(() => window.mobilenet.load({ version: 2, alpha: 1 })));
  async function fromBarcode(code) {
    const r = await fetch('https://world.openfoodfacts.org/api/v2/product/' + code + '.json?fields=product_name,categories_tags,generic_name');
    const d = await r.json(); const p = d.product || {}; const cats = p.categories_tags || [], cfg = (window.MJ_PROD && window.MJ_PROD.cfg) || {};
    const hits = Object.keys(cfg).filter(k => I[k] && !I[k].pl && cfg[k].tags.some(t => cats.includes(t)));
    const byName = matchChunk(p.product_name || p.generic_name || '').slice(0, 3);
    return { name: p.product_name || '', keys: [...new Set(hits.concat(byName))].slice(0, 4) };
  }
  async function readPhoto(file) {
    photoSug = []; photoMsg = 'Analyse de la photo…'; rerenderFridge();
    try {
      const img = await new Promise((res, rej) => { const i = new Image(); i.onload = () => res(i); i.onerror = rej; i.src = URL.createObjectURL(file); });
      const m = Math.min(1, 900 / Math.max(img.width, img.height)), c = document.createElement('canvas');
      c.width = Math.round(img.width * m); c.height = Math.round(img.height * m); c.getContext('2d').drawImage(img, 0, 0, c.width, c.height);
      let code = null;
      if ('BarcodeDetector' in window) { try { const f = await new BarcodeDetector({ formats: ['ean_13', 'ean_8', 'upc_a', 'upc_e'] }).detect(c); if (f[0]) code = f[0].rawValue; } catch (e) { } }
      if (code) { const b = await fromBarcode(code); photoSug = b.keys.filter(k => !S.fridge.includes(k)); photoMsg = b.name ? 'Produit reconnu : <b>' + esc(b.name) + '</b>.' + (photoSug.length ? ' Touchez pour l’ajouter.' : ' Déjà dans votre frigo, ou pas d’ingrédient correspondant.') : 'Code-barres ' + code + ' inconnu d’Open Food Facts.'; rerenderFridge(); return; }
      photoMsg = 'Reconnaissance des aliments… (le premier chargement peut prendre quelques secondes)'; rerenderFridge();
      const net = await getNet(), preds = await net.classify(c, 8);
      const keys = []; preds.forEach(p => { if (p.probability < .06) return; norm(p.className).split(',').map(x => x.trim()).forEach(n => { const k = NET[n] || NET[n.split(' ').slice(-1)[0]]; if (k && I[k] && !keys.includes(k) && !S.fridge.includes(k)) keys.push(k); }); });
      photoSug = keys; photoMsg = keys.length ? 'Voici ce que Mijote a cru voir. Touchez pour confirmer.' : 'Rien de reconnu avec certitude. Photographiez le code-barres, ou écrivez l’aliment.';
    } catch (e) { photoMsg = 'La photo n’a pas pu être analysée (connexion ?). Écrivez plutôt l’aliment.'; }
    rerenderFridge();
  }
  function rerenderFridge() { if (S.tab === 'fridge' && S.done) { const y = window.scrollY; $('screen').innerHTML = vFridge(); window.scrollTo(0, y); } }

  /* =================== prix réels en direct (Open Prices) =================== */
  let sync = null;
  function syncUI() {
    if (sync) return '<div class="track"><i style="width:' + Math.round(sync.done / sync.total * 100) + '%"></i></div><p class="note">Mise à jour… ' + sync.done + ' / ' + sync.total + ' produits</p>';
    return '<button class="btn soft" data-act="sync">' + ic.redo + 'Actualiser les prix réels</button>';
  }
  const BR = () => (window.MJ_PROD && window.MJ_PROD.brands) || (window.MJ_REAL && window.MJ_REAL.brands) || {};
  const brandOf = loc => {
    const s = ((loc.osm_brand || '') + ' ' + (loc.osm_name || '')).toLowerCase();
    if (s.includes('carrefour market')) return 'Carrefour Market';
    if (s.includes('carrefour city') || s.includes('carrefour express')) return 'Carrefour City';
    const B = BR(); for (const b in B) if (b !== 'Carrefour Market' && b !== 'Carrefour City' && B[b].some(k => s.includes(k))) return b;
    return null;
  };
  const p35 = v => { v = [...v].sort((a, b) => a - b); const i = (v.length - 1) * .35, lo = Math.floor(i), hi = Math.min(lo + 1, v.length - 1); return Math.round((v[lo] + (v[hi] - v[lo]) * (i - lo)) * 1000) / 1000; };
  const med = v => { v = [...v].sort((a, b) => a - b); const m = v.length >> 1; return v.length % 2 ? v[m] : (v[m - 1] + v[m]) / 2; };
  const cleanV = v => { if (v.length < 3) return v; const m = med(v); return v.filter(x => x >= m / 3 && x <= m * 3); };
  function qtyOf(p) { const q = p.product_quantity, u = (p.product_quantity_unit || '').toLowerCase(); if (!q) return null; if (u === 'g' || u === 'ml') return [q, u]; if (u === 'kg') return [q * 1000, 'g']; if (u === 'l') return [q * 1000, 'ml']; if (u === 'cl') return [q * 10, 'ml']; return null; }
  function countOf(p) { const s = String(p.quantity || '').toLowerCase(); const m = s.match(/(\d+)\s*(x|×|pi|oeuf|œuf|u\b|unit|pcs|tranche|galette|tortilla|wrap|pain)/) || s.match(/^\s*(\d+)\s*$/); const n = m ? +m[1] : 0; return n >= 1 && n <= 48 ? n : null; }
  const small = u => u ? u.replace(/\.(full|400)\.jpg$/, '.200.jpg') : null;
  async function fetchOne(k, c, since) {
    const recs = [];
    for (const t of c.tags) {
      for (let page = 1; page <= 3; page++) {
        const q = new URLSearchParams({ currency: 'EUR', date__gte: since, size: 100, page, order_by: '-date' });
        q.set(c.mode === 'raw' ? 'category_tag' : 'product__categories_tags__contains', t);
        const r = await fetch('https://prices.openfoodfacts.org/api/v1/prices?' + q); const d = await r.json(); const its = d.items || [];
        its.forEach(it => { const loc = it.location || {}; if (loc.osm_address_country_code !== 'FR' || it.price_is_discounted || !(it.price > 0)) return; recs.push([brandOf(loc), it]); });
        if (its.length < 100) break;
      }
      if (recs.length >= 60) break;
    }
    const res = {};
    if (c.mode === 'raw') {
      const per = {}, tags = {};
      recs.forEach(([b, it]) => {
        let v = null; if (c.unit === 'pc') v = it.price_per === 'UNIT' ? it.price : (it.price_per === 'KILOGRAM' && c.kgpc ? it.price * c.kgpc : null); else v = it.price_per === 'KILOGRAM' ? it.price : null;
        if (v == null) return;
        [b, '_FR'].forEach(x => { if (x) (per[x] = per[x] || []).push([v, it.date]); });
        const pf = it.proof || {}; if (b && pf.type === 'PRICE_TAG' && pf.image_thumb_path && (!tags[b] || tags[b].date < it.date)) tags[b] = { img: 'https://prices.openfoodfacts.org/img/' + pf.image_thumb_path, date: it.date, price: it.price, per: it.price_per };
      });
      res.raw = {}; for (const b in per) { const v = cleanV(per[b].map(x => x[0])); if (v.length >= (b === '_FR' ? 5 : 3)) res.raw[b] = [p35(v), v.length, per[b].map(x => x[1]).sort().pop()]; }
      res.tag = tags;
    } else {
      const prods = {};
      recs.forEach(([b, it]) => {
        const p = it.product || {}, code = p.code || it.product_code; if (!code) return;
        let size, su;
        if (c.unit === 'pc') { let n = countOf(p); if (c.kgpc && !n) { const qq = qtyOf(p); if (qq) n = Math.max(1, Math.round(qq[0] / 1000 / c.kgpc)); } if (!n) return; size = n; su = 'pc'; }
        else { const qq = qtyOf(p); if (!qq || qq[1] !== c.unit) return; [size, su] = qq; }
        const e = prods[code] || (prods[code] = { code, name: p.product_name || '', brand: (p.brands || '').split(',')[0].trim(), size, unit: su, img: small(p.image_url), by: {} });
        [b, '_FR'].forEach(x => { if (x) (e.by[x] = e.by[x] || []).push([it.price, it.date]); });
      });
      const chosen = {}, stores = new Set(); Object.values(prods).forEach(e => Object.keys(e.by).forEach(s => stores.add(s)));
      stores.forEach(s => {
        const cands = Object.values(prods).filter(e => e.by[s] && e.name && e.img && good(k, e.name)); if (!cands.length) return;
        const pu = e => med(e.by[s].map(x => x[0])) / e.size;
        cands.sort((a, b) => (b.by[s].length - a.by[s].length) || (pu(a) - pu(b)));
        const e = cands[0], v = e.by[s];
        chosen[s] = { code: e.code, name: e.name, brand: e.brand, size: e.size, unit: e.unit, img: e.img, price: Math.round(med(v.map(x => x[0])) * 100) / 100, n: v.length, date: v.map(x => x[1]).sort().pop() };
      });
      res.prod = chosen;
    }
    return res;
  }
  async function syncInsee() {
    const M = inseeMap(), ids = Object.values(M).map(v => v[0]); if (!ids.length) return false;
    const r = await fetch('https://bdm.insee.fr/series/sdmx/data/SERIES_BDM/' + ids.join('+') + '?lastNObservations=1'); if (!r.ok) return false;
    const doc = new DOMParser().parseFromString(await r.text(), 'application/xml'), byId = {};
    doc.querySelectorAll('Series').forEach(se => { const o = se.querySelector('Obs'); if (o) byId[se.getAttribute('IDBANK')] = { v: +o.getAttribute('OBS_VALUE'), m: o.getAttribute('TIME_PERIOD') }; });
    const data = {}; for (const k in M) if (byId[M[k][0]] && byId[M[k][0]].v > 0) data[k] = byId[M[k][0]];
    if (Object.keys(data).length < 5) return false; S.insee = { date: today(), data }; return true;
  }
  async function runSync(silent) {
    try { await syncInsee(); } catch (e) { }
    const CF = window.MJ_PROD && window.MJ_PROD.cfg; if (!CF || sync) return;
    const keys = Object.keys(CF).filter(k => I[k]), out = {}, since = addD(today(), -548), old = prodData();
    sync = { done: 0, total: keys.length }; const up = () => { const el = $('sync'); if (el) el.innerHTML = syncUI(); }; up();
    let failed = 0;
    const worker = async () => { while (keys.length) { const k = keys.shift(); try { out[k] = await fetchOne(k, CF[k], since); } catch (e) { failed++; if (old[k]) out[k] = old[k]; } sync.done++; up(); } };
    await Promise.all([worker(), worker(), worker(), worker()]);
    const total = sync.total; sync = null;
    const calm = () => { const a = document.activeElement; if (!(a && a.matches('input,textarea,select'))) render(); else save(); };
    if (failed > total / 2) { if (!silent) toast('Pas de connexion : prix inchangés'); calm(); return; }
    S.prod = { date: today(), data: out }; resetPrices(); calm(); toast('Prix réels mis à jour');
  }

  /* =================== partager ses prix sur Open Prices =================== */
  const OP = 'https://prices.openfoodfacts.org/api/v1';
  let storeHits = [], pendingShare = null, photoBlob = null, proofType = 'PRICE_TAG';
  const shr = () => S.share || {};
  const storeLine = st => st ? esc(st.name) + (st.city ? ' · ' + esc(st.city) : '') : 'Aucun';
  function shareStatus() {
    const z = shr();
    if (!z.token) return '<p class="note">Connectez votre compte Open Food Facts (gratuit) pour envoyer vos prix et leurs photos. Ils aideront tous les utilisateurs.</p><button class="btn soft" data-act="login">Se connecter</button>';
    return '<div class="li"><span>Compte</span><span><span class="note">' + esc(z.user) + '</span> <button class="lnk" data-act="logout">Déconnexion</button></span></div><div class="li"><span>Mon magasin</span><button class="lnk" data-act="pickstore">' + storeLine(z.store) + '</button></div>';
  }
  function showLogin(msg) {
    sheetCtx = { kind: 'login' };
    openSheet(grabber + '<div class="sh"><h2>Compte Open Food Facts</h2><p class="note">Open Prices appartient à Open Food Facts, une association à but non lucratif. Mijote garde seulement un jeton de connexion, jamais votre mot de passe.</p>'
      + '<form id="loginf" class="form1"><label for="lg-u">Identifiant</label><input class="inp" id="lg-u" autocomplete="username" autocapitalize="none" value="' + esc(shr().user || '') + '"><label for="lg-p">Mot de passe</label><input class="inp" id="lg-p" type="password" autocomplete="current-password">'
      + '<p class="err" id="lg-e">' + (msg || '') + '</p><button class="btn tom" id="lg-b">Se connecter</button></form><p class="note">Pas encore de compte ? <a href="https://world.openfoodfacts.org/cgi/user.pl" target="_blank" rel="noopener">Créer un compte gratuit</a>.</p></div>');
  }
  async function doLogin() {
    const u = $('lg-u').value.trim(), p = $('lg-p').value, b = $('lg-b'), e = $('lg-e');
    if (!u || !p) { e.textContent = 'Renseignez l’identifiant et le mot de passe.'; return; }
    b.disabled = true; b.textContent = 'Connexion…'; e.textContent = '';
    try {
      const r = await fetch(OP + '/auth', { method: 'POST', headers: { 'Content-Type': 'application/x-www-form-urlencoded' }, body: new URLSearchParams({ username: u, password: p }) });
      const d = await r.json().catch(() => ({}));
      if (!r.ok || !d.access_token) throw new Error(r.status === 401 || r.status === 403 ? 'Identifiant ou mot de passe incorrect.' : 'Connexion refusée (' + r.status + ').');
      S.share = Object.assign({}, shr(), { token: d.access_token, user: u }); save(); closeSheet(); render(); toast('Connecté à Open Prices');
      if (!shr().store) setTimeout(showStoreSearch, 350); else if (pendingShare) setTimeout(() => startShare(pendingShare), 350);
    } catch (err) { e.textContent = err.message === 'Failed to fetch' ? 'Pas de connexion internet.' : err.message; b.disabled = false; b.textContent = 'Se connecter'; }
  }
  function showStoreSearch() {
    sheetCtx = { kind: 'store' };
    openSheet(grabber + '<div class="sh"><h2>Votre magasin</h2><p class="note">Cherchez l’enseigne et la ville, par exemple « Leclerc Saint-Lô ».</p><form id="storef" class="addbar"><input class="inp" id="st-q" placeholder="Enseigne et ville" autocomplete="off" value="' + esc(S.stores[0].replace('E.', '')) + ' "><button class="btn tom">Chercher</button></form><div id="st-r"></div></div>');
    setTimeout(() => { const q = $('st-q'); if (q) { q.focus(); q.setSelectionRange(q.value.length, q.value.length); } }, 350);
  }
  async function doStoreSearch() {
    const q = $('st-q').value.trim(), out = $('st-r'); if (!q) return; out.innerHTML = '<p class="note">Recherche…</p>';
    try {
      const u = new URLSearchParams({ q, limit: 15, lang: 'fr' }); ['supermarket', 'convenience', 'greengrocer', 'butcher', 'bakery', 'deli', 'frozen_food', 'department_store', 'general', 'organic', 'farm', 'cheese', 'seafood'].forEach(t => u.append('osm_tag', 'shop:' + t));
      const d = await (await fetch('https://photon.komoot.io/api/?' + u)).json();
      storeHits = (d.features || []).filter(f => f.properties.countrycode === 'FR').map(f => ({ id: f.properties.osm_id, type: { N: 'NODE', W: 'WAY', R: 'RELATION' }[f.properties.osm_type], name: f.properties.name, city: f.properties.city || f.properties.locality || '', street: f.properties.street || '' })).filter(x => x.type && x.name);
      out.innerHTML = storeHits.length ? storeHits.map((x, i) => '<button class="alt simple" data-act="setstore" data-v="' + i + '"><span class="mt"><b>' + esc(x.name) + '</b><span class="note">' + esc([x.street, x.city].filter(Boolean).join(', ')) + '</span></span><span class="note">Choisir</span></button>').join('') : '<p class="note">Aucun magasin trouvé.</p>';
    } catch (e) { out.innerHTML = '<p class="err">Pas de connexion internet.</p>'; }
  }
  function startShare(k) {
    pendingShare = k;
    if (!shr().token) { showLogin(); return; }
    if (!shr().store) { showStoreSearch(); return; }
    pendingShare = null; photoBlob = null; proofType = 'PRICE_TAG';
    const x = I[k], c = (window.MJ_PROD && window.MJ_PROD.cfg || {})[k], raw = !c || c.mode === 'raw', mine = S.myPrices[k] || 0;
    const o = offerAt(k, S.stores[0]), code = o.prod ? o.prod.code : '';
    let pre = '', unit = 'KILOGRAM';
    if (raw && mine) { if (x.u === 'g') pre = (mine / (x.pq / 1000)).toFixed(2); else { unit = 'UNIT'; pre = (mine / x.pq).toFixed(2); } }
    if (raw && !mine && x.u === 'pc' && c && c.kgpc >= .3) unit = 'UNIT';
    if (!raw && mine) pre = mine.toFixed(2);
    sheetCtx = { kind: 'share', k, raw, cat: c ? c.tags[0] : null };
    openSheet(grabber + '<div class="sh"><h2>Partager un prix</h2><p class="note">' + esc(x.n) + ' · ' + storeLine(shr().store) + ' · aujourd’hui</p><form id="sharef" class="form1">'
      + '<label>Photo de preuve</label><div class="chips"><button type="button" class="chip" data-act="ptype" data-v="PRICE_TAG" aria-pressed="true">Étiquette du rayon</button><button type="button" class="chip" data-act="ptype" data-v="RECEIPT" aria-pressed="false">Ticket de caisse</button></div>'
      + '<label class="photo-btn" for="sp-ph"><input type="file" id="sp-ph" accept="image/*" capture="environment">' + ic.camera + '<span id="sp-pv">Prendre une photo</span></label>'
      + (raw ? '<label for="sp-p">Prix</label><div class="addbar"><input class="inp" id="sp-p" inputmode="decimal" autocomplete="off" value="' + pre.replace('.', ',') + '" placeholder="0,00"><select class="inp" id="sp-u"><option value="KILOGRAM"' + (unit === 'KILOGRAM' ? ' selected' : '') + '>€ / kg</option><option value="UNIT"' + (unit === 'UNIT' ? ' selected' : '') + '>€ / pièce</option></select></div>'
        : '<label for="sp-p">Prix du produit</label><input class="inp" id="sp-p" inputmode="decimal" autocomplete="off" value="' + pre.replace('.', ',') + '" placeholder="0,00"><label for="sp-b">Code-barres</label><input class="inp" id="sp-b" inputmode="numeric" autocomplete="off" value="' + esc(code) + '" placeholder="13 chiffres sous le produit"><p class="note" id="sp-bh">' + (code ? 'Code du produit affiché dans Mijote : vérifiez qu’il correspond à votre paquet.' : 'BarcodeDetector' in window ? 'Lu automatiquement sur la photo si on le voit.' : 'Recopiez les chiffres sous le code-barres.') + '</p>')
      + '<label class="chk"><input type="checkbox" id="sp-d"> Prix en promotion</label><p class="err" id="sp-e"></p><button class="btn tom" id="sp-go">Envoyer à Open Prices</button></form>'
      + '<p class="note">La photo et le prix seront publics sur prices.openfoodfacts.org, sous licence libre.</p></div>');
  }
  async function prepPhoto(file) {
    const img = await new Promise((res, rej) => { const i = new Image(); i.onload = () => res(i); i.onerror = rej; i.src = URL.createObjectURL(file); });
    const m = Math.min(1, 1600 / Math.max(img.width, img.height)), c = document.createElement('canvas');
    c.width = Math.round(img.width * m); c.height = Math.round(img.height * m); c.getContext('2d').drawImage(img, 0, 0, c.width, c.height);
    const blob = await new Promise(r => c.toBlob(r, 'image/jpeg', .85)); let code = null;
    if ('BarcodeDetector' in window) { try { const f = await new BarcodeDetector({ formats: ['ean_13', 'ean_8', 'upc_a', 'upc_e'] }).detect(c); if (f[0]) code = f[0].rawValue; } catch (e) { } }
    return { blob, url: c.toDataURL('image/jpeg', .5), code };
  }
  async function doShare() {
    const e = $('sp-e'), b = $('sp-go'), ctx = sheetCtx, z = shr(); e.textContent = '';
    const price = parseFloat(String($('sp-p').value).replace(',', '.'));
    if (!photoBlob) { e.textContent = 'Ajoutez une photo de l’étiquette ou du ticket.'; return; }
    if (!(price > 0)) { e.textContent = 'Indiquez le prix.'; return; }
    let code = null; if (!ctx.raw) { code = ($('sp-b').value || '').replace(/\D/g, ''); if (code.length < 8 || code.length > 14) { e.textContent = 'Le code-barres doit faire 8 à 14 chiffres.'; return; } }
    const promo = $('sp-d').checked, day = today(), H = { Authorization: 'Bearer ' + z.token };
    b.disabled = true; b.textContent = 'Envoi de la photo…';
    const expired = () => { S.share = Object.assign({}, z, { token: null }); save(); pendingShare = ctx.k; showLogin('Votre session a expiré, reconnectez-vous.'); };
    try {
      const fd = new FormData(); fd.append('file', photoBlob, 'preuve.jpg'); fd.append('type', proofType); fd.append('currency', 'EUR'); fd.append('date', day); fd.append('location_osm_id', z.store.id); fd.append('location_osm_type', z.store.type);
      let r = await fetch(OP + '/proofs/upload', { method: 'POST', headers: H, body: fd });
      let authFail = r.status === 401 || r.status === 403; if (r.status === 400) { const t = await r.clone().text().catch(() => ''); if (/authenticat/i.test(t)) authFail = true; }
      if (authFail) return expired();
      const proof = await r.json().catch(() => ({})); if (!r.ok || !proof.id) throw new Error('photo');
      b.textContent = 'Envoi du prix…';
      const body = { proof_id: proof.id, price, currency: 'EUR', date: day, location_osm_id: z.store.id, location_osm_type: z.store.type, price_is_discounted: promo };
      if (ctx.raw) Object.assign(body, { type: 'CATEGORY', category_tag: ctx.cat, price_per: $('sp-u').value }); else Object.assign(body, { type: 'PRODUCT', product_code: code });
      r = await fetch(OP + '/prices', { method: 'POST', headers: Object.assign({ 'Content-Type': 'application/json' }, H), body: JSON.stringify(body) });
      if (r.status === 401 || r.status === 403) return expired();
      if (!r.ok) { const t = await r.text().catch(() => ''); throw new Error('prix ' + r.status + ' ' + t.slice(0, 120)); }
      photoBlob = null; closeSheet(); toast('Merci ! Votre prix est partagé');
    } catch (err) { e.textContent = err.message === 'Failed to fetch' ? 'Pas de connexion internet.' : err.message === 'photo' ? 'La photo n’a pas pu être envoyée.' : 'Open Prices a refusé ce prix : ' + err.message.replace(/^prix /, ''); b.disabled = false; b.textContent = 'Envoyer à Open Prices'; }
  }
