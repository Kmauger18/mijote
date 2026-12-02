/* Mijote 3 — application (fichier assemblé depuis src/ : ne pas modifier docs/app.js à la main) */
window.MJ_START = function (cloud) {
  const { AISLES, I, recipes: HAND, mk } = window.MJ_DATA;
  const seenN = new Set(HAND.map(r => r.n));
  const uniq = L => L.filter(r => !seenN.has(r.n) && seenN.add(r.n));
  const GEN = window.MJ_GEN ? uniq(window.MJ_GEN(mk)) : [];
  const GEN2 = window.MJ_GEN2 ? uniq(window.MJ_GEN2(mk)) : [];
  const R = [...HAND, ...GEN, ...GEN2];
  const RB = Object.fromEntries(R.map(r => [r.id, r]));
  const DETAILS = window.MJ_DETAILS ? window.MJ_DETAILS(I) : null;
  const STORES = { 'E.Leclerc': .93, 'Lidl': .87, 'Aldi': .87, 'Leader Price': .88, 'Netto': .9, 'Auchan': .95, 'Intermarché': .97, 'Super U': .98, 'Carrefour': 1, 'Grand Frais': 1, 'Carrefour Market': 1.04, 'Casino': 1.08, 'Carrefour City': 1.18, 'Franprix': 1.2, 'Monoprix': 1.22 };
  const SLOTK = ['pdj', 'dej', 'din'], SLOTL = ['Matin', 'Midi', 'Soir'], SLOTN = { pdj: 'Petit-déjeuner', dej: 'Déjeuner', din: 'Dîner' };
  const TYPES = { p: 'Plat', e: 'Entrée', s: 'Dessert', a: 'Apéritif', d: 'Petit-déjeuner' };
  const EXCL = [['porc', 'Porc'], ['boeuf', 'Bœuf'], ['poisson', 'Poisson'], ['crustaces', 'Fruits de mer'], ['lactose', 'Lactose'], ['gluten', 'Gluten'], ['oeuf', 'Œufs'], ['champignons', 'Champignons'], ['arachide', 'Arachide'], ['fruitsacoque', 'Fruits à coque']];
  const LIKES = [['rapide', 'Vite fait'], ['classique', 'Classiques'], ['monde', 'Saveurs du monde'], ['reconfort', 'Réconfort'], ['leger', 'Léger'], ['enfants', 'Les enfants adorent']];
  const DIETS = [['tout', 'Je mange de tout', ''], ['flexi', 'Flexitarien', 'Trois plats de viande par semaine au plus'], ['pesc', 'Pescétarien', 'Poisson, pas de viande'], ['vege', 'Végétarien', 'Ni viande ni poisson']];
  const APPS = [[0.8, 'Légers'], [1, 'Normaux'], [1.25, 'Copieux'], [1.5, 'Très copieux']];
  const DAYN = ['Lundi', 'Mardi', 'Mercredi', 'Jeudi', 'Vendredi', 'Samedi', 'Dimanche'], DAYS3 = ['Lun.', 'Mar.', 'Mer.', 'Jeu.', 'Ven.', 'Sam.', 'Dim.'], DAY1 = ['L', 'M', 'M', 'J', 'V', 'S', 'D'];
  const MON = ['janv.', 'févr.', 'mars', 'avr.', 'mai', 'juin', 'juil.', 'août', 'sept.', 'oct.', 'nov.', 'déc.'];
  const MONL = ['janvier', 'février', 'mars', 'avril', 'mai', 'juin', 'juillet', 'août', 'septembre', 'octobre', 'novembre', 'décembre'];
  const KEY = 'mijote-web-' + ((cloud && cloud.uid) || 'local');
  const defSel = () => { const o = {}; for (let d = 0; d < 7; d++) o[d + '-din'] = true; return o; };
  const DEF = { v: 3, myRecipes: [], myIngr: {}, myPrices: {}, real: null, insee: null, prod: null, autoSync: true, share: null, done: false, onb: 0, pers: 2, sel: null, stores: ['E.Leclerc'], minSave: .2,
    budget: 50, budgetSet: false, diet: 'tout', excl: [], ban: [], want: [], likes: [], maxT: 0, appetite: 1, fill: true, nagOff: 0, plan: {}, events: [], view: null, period: { mode: '7', from: null, to: null },
    checked: {}, custom: [], fridge: [], fridgeBuy: true, tab: 'home', dirty: false, favs: [], foyers: [], active: null, home: null };
  let S;
  let localCache = {}; try { localCache = JSON.parse(localStorage.getItem(KEY) || '{}'); } catch (e) { }
  if (cloud && cloud.state) {
    S = Object.assign({}, DEF, { myPrices: {} }, cloud.state);
    ['real', 'insee', 'prod'].forEach(k => { if (localCache[k]) S[k] = localCache[k]; });
    S.tab = 'home';
  } else S = Object.assign({}, DEF, { myPrices: {} }, localCache);

  /* ---------- dates ---------- */
  const pad = n => String(n).padStart(2, '0');
  const iso = d => d.getFullYear() + '-' + pad(d.getMonth() + 1) + '-' + pad(d.getDate());
  const D = s => new Date(s + 'T12:00:00');
  const today = () => iso(new Date());
  const addD = (s, n) => { const d = D(s); d.setDate(d.getDate() + n); return iso(d); };
  const dow = s => (D(s).getDay() + 6) % 7;
  const monday = s => addD(s, -dow(s));
  const between = (s, a, b) => s >= a && s <= b;
  const daysIn = (a, b) => { const o = []; for (let s = a; s <= b; s = addD(s, 1)) o.push(s); return o; };
  const nbDays = (a, b) => Math.round((D(b) - D(a)) / 864e5) + 1;
  const dLong = s => { const d = D(s); return DAYN[dow(s)] + ' ' + d.getDate() + ' ' + MON[d.getMonth()]; };
  const dShort = s => { const d = D(s); return d.getDate() + ' ' + MON[d.getMonth()]; };
  const relDay = s => { const t = today(); return s === t ? 'Aujourd’hui' : s === addD(t, 1) ? 'Demain' : s === addD(t, -1) ? 'Hier' : dLong(s); };

  (function migrate() {
    if (!S.sel || typeof S.sel !== 'object') {
      S.sel = {}; const M = S.meals || { din: true }, n = Math.min(7, S.days || 7);
      for (let d = 0; d < n; d++) SLOTK.forEach(m => { if (M[m]) S.sel[d + '-' + m] = true; });
      if (!Object.keys(S.sel).length) S.sel = defSel();
    }
    delete S.meals; delete S.days;
    ['excl', 'ban', 'want', 'likes', 'events', 'fridge', 'favs', 'custom', 'foyers'].forEach(k => { S[k] = Array.isArray(S[k]) ? S[k].slice() : []; });
    if (!(S.appetite > 0)) S.appetite = 1;
    if (!Array.isArray(S.stores) || !S.stores.length) S.stores = [S.store && STORES[S.store] ? S.store : 'E.Leclerc'];
    delete S.store;
    if (!S.plan || typeof S.plan !== 'object') S.plan = {};
    // 2.x : la « semaine » devient des dates du calendrier
    if (S.week && Object.keys(S.week).length) {
      const st = S.weekStart || monday(today());
      for (const k in S.week) { const [d, m] = k.split('-'), w = S.week[k]; if (w && w.id) S.plan[addD(st, +d) + '|' + m] = { id: w.id, lock: !!w.lock }; }
    }
    delete S.week; delete S.weekStart;
    if (!S.period || !S.period.mode) S.period = { mode: '7' };
    if (['week', 'prefs', 'recipes', 'shop'].includes(S.tab)) S.tab = S.tab === 'week' ? 'home' : S.tab;
    S.v = 3;
  })();
  if (!S.myIngr) S.myIngr = {};
  if (!S.view) S.view = monday(today());

  /* ---------- vos recettes et vos ingrédients ---------- */
  function loadMine() {
    for (const k in S.myIngr) { const g = S.myIngr[k]; I[k] = { n: g.n, a: g.a || 'Mes articles', u: g.u, pq: +g.pq || 1, pp: +g.pp || 0, tags: [], col: '#b9a48f', pl: false, mine: true }; }
    for (let i = R.length - 1; i >= 0; i--) if (R[i].mine) { delete RB[R[i].id]; R.splice(i, 1); }
    S.myRecipes.forEach(m => {
      const L = m.ing.filter(([k]) => I[k]).map(([k, q]) => [k, Math.round(q / (m.pers || 1) * 1000) / 1000]);
      const r = mk(m.id, m.n, m.t || 30, m.type || 'p', m.likes || [], L, (m.steps || []).filter(Boolean), { mine: true });
      R.unshift(r); RB[r.id] = r;
    });
  }
  loadMine();
  let prevPlan = null, sheetCtx = null, toastT = 0;
  let onSave = null;
  const save = () => { try { localStorage.setItem(KEY, JSON.stringify(S)); } catch (e) { } if (cloud && cloud.save) cloud.save(S); if (onSave) onSave(); };
  const $ = id => document.getElementById(id);
  const esc = s => String(s).replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
  const eur = v => v.toLocaleString('fr-FR', { style: 'currency', currency: 'EUR' });
  const norm = x => String(x).toLowerCase().replace(/œ/g, 'oe').replace(/æ/g, 'ae').normalize('NFD').replace(/[̀-ͯ]/g, '');
  const famOf = r => r.fam || norm(r.n.split(/[ ,]/)[0]);
  const svg = p => '<svg class="i" viewBox="0 0 24 24">' + p + '</svg>';
  const ic = {
    clock: svg('<circle cx="12" cy="12" r="9"/><path d="M12 7v5l3 2"/>'), swap: svg('<path d="M4 8h13l-3-3M20 16H7l3 3"/>'),
    lock: svg('<rect x="5" y="11" width="14" height="9" rx="2"/><path d="M8 11V8a4 4 0 0 1 8 0v3"/>'), back: svg('<path d="M15 5l-7 7 7 7"/>'), next: svg('<path d="M9 5l7 7-7 7"/>'),
    redo: svg('<path d="M20 12a8 8 0 1 1-2.4-5.7M20 4v5h-5"/>'), share: svg('<path d="M12 3v12M7 8l5-5 5 5M5 14v5a2 2 0 0 0 2 2h10a2 2 0 0 0 2-2v-5"/>'),
    plus: svg('<path d="M12 5v14M5 12h14"/>'), users: svg('<circle cx="9" cy="8" r="3.5"/><path d="M2.5 20a6.5 6.5 0 0 1 13 0M16 4.5a3.5 3.5 0 0 1 0 7M18 14.5a6.5 6.5 0 0 1 3.5 5.5"/>'),
    euro: svg('<path d="M17 6.5A7 7 0 1 0 17 17.5M4 10h9M4 14h9"/>'), cal: svg('<rect x="3" y="5" width="18" height="16" rx="3"/><path d="M3 10h18M8 3v4M16 3v4"/>'),
    fridge: svg('<rect x="5" y="2.5" width="14" height="19" rx="3"/><path d="M5 10h14M9 6v2M9 13v3"/>'), cart: svg('<path d="M3 4h2l2.4 11.2a2 2 0 0 0 2 1.6h7.7a2 2 0 0 0 2-1.5L21 8H6.2"/><circle cx="10" cy="20.5" r="1.2"/><circle cx="17" cy="20.5" r="1.2"/>'),
    home: svg('<path d="M4 10.5L12 4l8 6.5V19a2 2 0 0 1-2 2h-3.5v-6h-5v6H6a2 2 0 0 1-2-2z"/>'), book: svg('<path d="M5 4.5A2.5 2.5 0 0 1 7.5 2H19v17H7.5A2.5 2.5 0 0 0 5 21.5zM5 21.5V4.5M9 7h6"/>'),
    user: svg('<circle cx="12" cy="8" r="4"/><path d="M4 21a8 8 0 0 1 16 0"/>'), camera: svg('<path d="M4 8h3l2-3h6l2 3h3a1 1 0 0 1 1 1v10a1 1 0 0 1-1 1H4a1 1 0 0 1-1-1V9a1 1 0 0 1 1-1z"/><circle cx="12" cy="13.5" r="3.5"/>'),
    party: svg('<path d="M4 20l5-14 9 9z"/><path d="M14 4l1 2M19 6l-2 1M20 11h-2M11 3v2"/>'), check: svg('<path d="M5 12.5l4.5 4.5L19 7.5"/>'), trash: svg('<path d="M4 7h16M9 7V4h6v3M6 7l1 13h10l1-13"/>'),
    chef: svg('<path d="M7 14v6h10v-6M6 14a4 4 0 0 1-.6-7.9A5 5 0 0 1 12 3a5 5 0 0 1 6.6 3.1A4 4 0 0 1 18 14z"/>'), knife: svg('<path d="M4 20L18 6l2 2-9 9H8z"/>'), bulb: svg('<path d="M9 18h6M10 21h4M12 3a6 6 0 0 0-3.5 10.9c.6.5 1 1.2 1 2.1h5c0-.9.4-1.6 1-2.1A6 6 0 0 0 12 3z"/>'),
    box: svg('<path d="M3 7.5L12 3l9 4.5v9L12 21l-9-4.5z"/><path d="M3 7.5l9 4.5 9-4.5M12 12v9"/>'), heart: svg('<path d="M12 20s-7.5-4.6-7.5-10A4.3 4.3 0 0 1 12 7.4 4.3 4.3 0 0 1 19.5 10c0 5.4-7.5 10-7.5 10z"/>'),
    spark: svg('<path d="M12 3l2 6 6 2-6 2-2 6-2-6-6-2 6-2z"/>'), store: svg('<path d="M4 9l1.5-5h13L20 9M4 9v11h16V9M4 9h16M9 20v-6h6v6"/>'), search: svg('<circle cx="11" cy="11" r="6.5"/><path d="M16 16l4.5 4.5"/>'),
    gear: svg('<circle cx="12" cy="12" r="3"/><path d="M19.4 15a1.7 1.7 0 0 0 .3 1.8l.1.1a2 2 0 1 1-2.8 2.8l-.1-.1a1.7 1.7 0 0 0-1.8-.3 1.7 1.7 0 0 0-1 1.5V21a2 2 0 1 1-4 0v-.1a1.7 1.7 0 0 0-1.1-1.5 1.7 1.7 0 0 0-1.8.3l-.1.1a2 2 0 1 1-2.8-2.8l.1-.1a1.7 1.7 0 0 0 .3-1.8 1.7 1.7 0 0 0-1.5-1H3a2 2 0 1 1 0-4h.1a1.7 1.7 0 0 0 1.5-1.1 1.7 1.7 0 0 0-.3-1.8l-.1-.1a2 2 0 1 1 2.8-2.8l.1.1a1.7 1.7 0 0 0 1.8.3H9a1.7 1.7 0 0 0 1-1.5V3a2 2 0 1 1 4 0v.1a1.7 1.7 0 0 0 1 1.5 1.7 1.7 0 0 0 1.8-.3l.1-.1a2 2 0 1 1 2.8 2.8l-.1.1a1.7 1.7 0 0 0-.3 1.8V9a1.7 1.7 0 0 0 1.5 1H21a2 2 0 1 1 0 4h-.1a1.7 1.7 0 0 0-1.5 1z"/>')
  };

  /* ---------- assiettes dessinées ---------- */
  const hx = h => [1, 3, 5].map(i => parseInt(h.slice(i, i + 2), 16));
  const toHex = a => '#' + a.map(v => Math.max(0, Math.min(255, Math.round(v))).toString(16).padStart(2, '0')).join('');
  const mix = (a, b, t) => { const A = hx(a), B = hx(b); return toHex(A.map((v, i) => v + (B[i] - v) * t)); };
  const lum = h => { const [r, g, b] = hx(h); return (0.299 * r + 0.587 * g + 0.114 * b) / 255; };
  const dark = () => { const t = document.documentElement.dataset.theme; return t ? t === 'dark' : matchMedia('(prefers-color-scheme: dark)').matches; };
  const seed = s => { let h = 2166136261; for (const c of s) h = Math.imul(h ^ c.charCodeAt(0), 16777619); let x = (h >>> 0) % 2147483646 + 1; return () => (x = x * 16807 % 2147483647) / 2147483647; };
  function blob(cx, cy, r, rnd, n = 8, j = .2) {
    const p = [];
    for (let i = 0; i < n; i++) { const a = i / n * Math.PI * 2 + rnd() * .3, rr = r * (1 - j + rnd() * 2 * j); p.push([cx + Math.cos(a) * rr, cy + Math.sin(a) * rr]); }
    const m = (a, b) => [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2];
    let d = 'M' + m(p[0], p[1]).map(v => v.toFixed(1)).join(' ');
    for (let i = 1; i <= n; i++) { const c = p[i % n], e = m(c, p[(i + 1) % n]); d += 'Q' + c.map(v => v.toFixed(1)).join(' ') + ' ' + e.map(v => v.toFixed(1)).join(' '); }
    return d + 'Z';
  }
  const BOWL = /soupe|velouté|minestrone|ramen|porridge|dahl|curry|chili|yaourt|céréales|fromage blanc|overnight|muesli|smoothie|blanquette|rougail|tikka|gaspacho|verrine|mousse|riz au lait|compote|panna|bowl|bol|bibimbap|salade de fruits|coupe/i;
  function plate(r, big) {
    const rnd = seed(r.id + r.n), Dk = dark();
    const ings = r.ing.filter(([k]) => I[k] && !I[k].pl).sort((a, b) => b[1] * (I[b[0]].u === 'pc' ? 120 : 1) - a[1] * (I[a[0]].u === 'pc' ? 120 : 1));
    if (!ings.length) ings.push(r.ing[0]);
    const baseK = r.base !== 'autre' ? r.base : null;
    const main = ings.find(([k]) => k !== baseK) || ings[0];
    const mainCol = I[main[0]].col;
    const bg = mix(mainCol, Dk ? '#1d1b18' : '#ffffff', Dk ? .8 : .78);
    const plateC = Dk ? '#2a2723' : '#ffffff', rim = Dk ? '#38342f' : '#efeae3';
    const isBowl = BOWL.test(r.n);
    let s = '<svg viewBox="0 0 200 200" aria-hidden="true"><rect width="200" height="200" fill="' + bg + '"/>';
    s += '<ellipse cx="106" cy="110" rx="82" ry="82" fill="' + mix(bg, '#000000', .1) + '" opacity=".55"/>';
    s += '<circle cx="100" cy="100" r="80" fill="' + plateC + '"/><circle cx="100" cy="100" r="80" fill="none" stroke="' + rim + '" stroke-width="2"/>';
    if (isBowl) {
      s += '<circle cx="100" cy="100" r="66" fill="' + rim + '"/><circle cx="100" cy="100" r="60" fill="' + mainCol + '"/>';
      s += '<path d="' + blob(84, 84, 22, rnd, 7, .25) + '" fill="#ffffff" opacity=".14"/>';
      if (baseK) s += '<path d="' + blob(122, 112, 24, rnd, 7, .2) + '" fill="' + I[baseK].col + '" stroke="' + mix(I[baseK].col, '#000000', .12) + '" stroke-width="1.5"/>';
    } else {
      s += '<circle cx="100" cy="100" r="64" fill="none" stroke="' + rim + '" stroke-width="1.5"/>';
      if (baseK) {
        const bc = I[baseK].col;
        s += '<path d="' + blob(92, 104, 40, rnd, 9, .18) + '" fill="' + bc + '" stroke="' + mix(bc, '#000000', .14) + '" stroke-width="1.5"/>';
        if (/pates|nouille|lasagne/.test(baseK)) for (let i = 0; i < 6; i++) { const y = 80 + i * 8; s += '<path d="M' + (64 + rnd() * 8) + ' ' + y + 'q12 ' + (rnd() * 8 - 4) + ' 26 0t26 0" fill="none" stroke="' + mix(bc, '#000000', .18) + '" stroke-width="2" stroke-linecap="round" opacity=".6"/>'; }
        if (baseK === 'riz') for (let i = 0; i < 16; i++) s += '<ellipse cx="' + (68 + rnd() * 50) + '" cy="' + (82 + rnd() * 42) + '" rx="3.2" ry="1.6" fill="' + (Dk ? '#d9d2c8' : '#ffffff') + '" stroke="#d8cfc2" stroke-width=".6"/>';
      }
    }
    const tops = ings.filter(([k]) => k !== baseK && lum(I[k].col) < .93).slice(0, isBowl ? 3 : 5);
    tops.forEach(([k]) => {
      const c = I[k].col, n = isBowl ? 2 : 3;
      for (let j = 0; j < n; j++) {
        const a = rnd() * Math.PI * 2, d = isBowl ? 16 + rnd() * 30 : (baseK ? 30 + rnd() * 26 : rnd() * 46);
        const cx = 100 + Math.cos(a) * d + (baseK && !isBowl ? 14 : 0), cy = 100 + Math.sin(a) * d * .9, rr = (isBowl ? 6 : 9) + rnd() * (isBowl ? 5 : 8);
        s += '<path d="' + blob(cx, cy, rr, rnd, 6, .22) + '" fill="' + c + '" stroke="' + mix(c, '#000000', .16) + '" stroke-width="1.2"/>';
        s += '<path d="' + blob(cx - rr * .3, cy - rr * .3, rr * .35, rnd, 5, .2) + '" fill="#ffffff" opacity=".25"/>';
      }
    });
    return s + '</svg>';
  }

  /* ---------- exclusions et envies ---------- */
  const NOVEG = ['banane', 'pomme', 'citron', 'avocat', 'ail', 'oignon', 'persil', 'gingembre', 'poire', 'orange', 'kiwi', 'ananas', 'mangue', 'melon', 'raisin', 'fraise', 'basilic', 'coriandre', 'menthe', 'echalote'];
  const FRUITS = ['banane', 'pomme', 'citron', 'avocat', 'fruitsrouges', 'poire', 'orange', 'kiwi', 'ananas', 'mangue', 'melon', 'raisin', 'fraise'];
  const GROUPS = [
    ['legumes', 'Légumes', k => (I[k].a === 'Fruits et légumes' && !NOVEG.includes(k)) || ['petitpois', 'epinard', 'haricotvert'].includes(k)],
    ['fruits', 'Fruits', k => FRUITS.includes(k)],
    ['feculents', 'Féculents (pâtes, riz, pommes de terre…)', k => ['pates', 'lasagne', 'gnocchi', 'riz', 'pdt', 'semoule', 'nouille', 'patdouce', 'quinoa', 'boulgour', 'polenta'].includes(k)],
    ['pates', 'Pâtes', k => ['pates', 'lasagne', 'nouille'].includes(k)],
    ['viande', 'Viande', k => I[k].tags.includes('viande')],
    ['volaille', 'Volaille', k => ['poulet', 'cuisse', 'dinde'].includes(k)],
    ['poisson', 'Poissons et fruits de mer', k => I[k].tags.includes('poisson') || I[k].tags.includes('crustaces')],
    ['fromage', 'Fromages', k => ['emmental', 'parmesan', 'mozza', 'feta', 'chevre', 'ricotta', 'reblochon', 'comte', 'raclette', 'mascarpone', 'fraisfrom'].includes(k)],
    ['laitage', 'Produits laitiers', k => I[k].tags.includes('lactose')],
    ['legsec', 'Légumineuses (lentilles, pois chiches…)', k => ['lentcor', 'lentver', 'poischiche', 'haricot'].includes(k)]
  ];
  const hit = (r, b) => {
    if (b.t === 'rec') return r.id === b.k;
    if (b.t === 'ing') return r.ing.some(([k]) => k === b.k);
    if (b.t === 'grp') { const g = GROUPS.find(x => x[0] === b.k); return !!g && r.ing.some(([k]) => g[2](k)); }
    const q = norm(b.k); return norm(r.n).includes(q) || r.ing.some(([k]) => norm(I[k].n).includes(q));
  };
  const itemLabel = b => b.t === 'rec' ? (RB[b.k] ? RB[b.k].n : '?') : b.t === 'grp' ? (GROUPS.find(g => g[0] === b.k) || [0, b.k])[1] : b.t === 'ing' ? I[b.k].n : '« ' + b.k + ' »';
  const ok = r => {
    if (S.diet === 'vege' && r.diet !== 'vege') return false;
    if (S.diet === 'pesc' && r.diet === 'viande') return false;
    if (S.excl.some(x => r.tags.has(x))) return false;
    if (S.ban.some(b => hit(r, b))) return false;
    if (S.maxT && r.type === 'p' && r.t > S.maxT) return false;
    return true;
  };

  /* ---------- prix : produit exact de l’enseigne > relevé au kilo > moyennes ---------- */
  const ap = () => S.appetite || 1;
  const prodOk = () => S.prod && S.prod.data && Object.keys(S.prod.data).length > 40;
  const prodData = () => (prodOk() && S.prod.data) || (window.MJ_PROD && window.MJ_PROD.data) || {};
  const prodDate = () => (prodOk() && S.prod.date) || (window.MJ_PROD && window.MJ_PROD.date) || null;
  const realData = () => (S.real && S.real.data && Object.keys(S.real.data).length > 20 && S.real.data) || (window.MJ_REAL && window.MJ_REAL.data) || {};
  const inseeData = () => (S.insee && S.insee.data) || (window.MJ_REAL && window.MJ_REAL.insee && window.MJ_REAL.insee.data) || {};
  const inseeMap = () => (window.MJ_REAL && window.MJ_REAL.insee && window.MJ_REAL.insee.map) || {};
  const moisFr = m => { const [y, mo] = m.split('-'); return MON[+mo - 1] + ' ' + y; };
  function inseePer(k) { const d = inseeData()[k], m = inseeMap()[k]; if (!d || !m) return null; const x = I[k]; return { per: x.u === 'pc' && m[1] === 'kg' ? d.v * m[2] : d.v, m: d.m }; }
  // un produit relevé est gardé s’il reste plausible face au prix moyen de l’ingrédient
  const FLT = (window.MJ_PROD && window.MJ_PROD.filt) || {};
  const good = (k, name) => { const n = norm(name), f = FLT[k] || ['', ''], g = (FLT._all || ['', ''])[1]; return (!f[0] || new RegExp(f[0]).test(n)) && (!f[1] || !new RegExp(f[1]).test(n)) && (!g || !new RegExp(g).test(n)); };
  function sane(k, pr) {
    const x = I[k]; if (!pr || !(pr.size > 0) || !(pr.price > 0) || !pr.img || !good(k, pr.name)) return false;
    const ref = x.pp / x.pq, per = pr.price / pr.size; return per > ref / 4 && per < ref * 4 && pr.size <= x.pq * 8;
  }
  function offerAt(k, st) {
    const x = I[k], f = x.u === 'pc' ? x.pq : x.pq / 1000, c = STORES[st] || 1;
    if (S.myPrices[k] > 0) return { store: st, pp: S.myPrices[k], pq: x.pq, src: 'perso' };
    const P = prodData()[k] || {};
    const pr = P.prod && P.prod[st];
    if (sane(k, pr)) return { store: st, pp: pr.price, pq: pr.size, src: 'produit', prod: pr };
    const raw = P.raw && P.raw[st];
    if (raw && raw[1] >= 3) return { store: st, pp: raw[0] * f, pq: x.pq, src: 'enseigne', n: raw[1], per: raw[0], tag: P.tag && P.tag[st] };
    const r = realData()[k];
    if (r && r.b && r.b[st] && r.b[st][1] >= 3) return { store: st, pp: r.b[st][0] * f, pq: x.pq, src: 'enseigne', n: r.b[st][1], per: r.b[st][0] };
    const ins = inseePer(k);
    if (ins) return { store: st, pp: ins.per * f * c, pq: x.pq, src: 'insee', mois: ins.m, per: ins.per * c };
    const fr = P.prod && P.prod._FR;
    if (sane(k, fr)) return { store: st, pp: fr.price, pq: fr.size, src: 'produitfr', prod: fr };
    const rf = P.raw && P.raw._FR;
    if (rf) return { store: st, pp: rf[0] * f * c, pq: x.pq, src: 'france', n: rf[1], per: rf[0] * c };
    if (r && r.p) return { store: st, pp: r.p * f * c, pq: x.pq, src: 'france', n: r.n, per: r.p * c };
    return { store: st, pp: x.pp * c, pq: x.pq, src: 'estime' };
  }
  let OC = {};
  const resetPrices = () => { OC = {}; };
  const offers = k => OC[k] || (OC[k] = S.stores.map(st => offerAt(k, st)));
  const unitP = k => { if (I[k].pl) return 0; const o = offers(k); return Math.min(...o.map(x => x.pp / x.pq)); };
  // pour une quantité donnée : l’enseigne la moins chère, sauf si l’écart avec votre magasin principal est minime
  function bestFor(k, need) {
    const o = offers(k).map(x => Object.assign({}, x, { packs: Math.max(1, Math.ceil(need / x.pq - 1e-9)) })).map(x => Object.assign(x, { cost: x.packs * x.pp }));
    const main = o[0]; let best = main; o.forEach(x => { if (x.cost < best.cost - 1e-9) best = x; });
    return best !== main && main.cost - best.cost < (S.minSave || 0) ? main : best;
  }
  const dishCost = (r, pers) => r.ing.reduce((s, [k, q]) => s + (I[k].pl ? 0 : q * (pers || S.pers * ap()) * unitP(k)), 0);

  /* ---------- planning : un repas = date|créneau ---------- */
  const pkey = (d, m) => d + '|' + m;
  const pdate = k => k.split('|')[0];
  const validPlan = k => S.plan[k] && RB[S.plan[k].id];
  const tpl = d => SLOTK.filter(m => S.sel[dow(d) + '-' + m]);
  function periodRange() {
    const p = S.period, t = today();
    if (p.mode === 'week') return [S.view, addD(S.view, 6)];
    if (p.mode === '14') return [t, addD(t, 13)];
    if (p.mode === 'custom' && p.from && p.to && p.to >= p.from) return [p.from, p.to];
    return [t, addD(t, 6)];
  }
  const periodLabel = () => { const [a, b] = periodRange(); return 'du ' + dShort(a) + ' au ' + dShort(b); };
  const eventsIn = (a, b) => S.events.filter(e => between(e.date, a, b));
  // tout ce qu’il faut cuisiner sur une période : [id, nombre de parts]
  function portionsIn(a, b) {
    const L = [];
    for (const k in S.plan) if (validPlan(k) && between(pdate(k), a, b)) L.push([S.plan[k].id, S.pers * ap()]);
    eventsIn(a, b).forEach(e => Object.values(e.menu || {}).forEach(id => { if (RB[id]) L.push([id, e.guests]); }));
    return L;
  }
  const needs = L => { const N = {}; L.forEach(([id, n]) => RB[id].ing.forEach(([k, q]) => { N[k] = (N[k] || 0) + q * n; })); return N; };
  function shop(N, detail) {
    let tot = 0; const rows = [], per = {};
    if (detail) S.stores.forEach(s => per[s] = 0);
    for (const k in N) {
      const x = I[k];
      if (x.pl) { rows.push({ k, n: x.n, a: x.a, pl: 1, cost: 0 }); continue; }
      const b = bestFor(k, N[k]); tot += b.cost;
      if (detail) offers(k).forEach(o => { per[o.store] += Math.max(1, Math.ceil(N[k] / o.pq - 1e-9)) * o.pp; });
      rows.push({ k, n: x.n, a: x.a, u: x.u, need: N[k], o: b, packs: b.packs, pq: b.pq, cost: b.cost, store: b.store, src: b.src });
    }
    return { tot, rows, per };
  }
  const customTot = () => S.custom.reduce((s, c) => s + (+c.p || 0), 0);
  const budgetFor = (a, b) => S.budget * nbDays(a, b) / 7;
  function suggest() {
    const P = R.filter(r => r.type === 'p' && ok(r)), Dd = R.filter(r => r.type === 'd' && ok(r)), sl = Object.keys(S.sel).filter(k => S.sel[k]), c = [];
    if (!P.length) return 30;
    const rnd = seed('budget' + S.pers + sl.join() + S.stores.join() + S.diet + S.excl.join() + ap() + S.maxT);
    for (let k = 0; k < 40; k++) {
      const ids = sl.map(x => { const L = x.endsWith('pdj') ? Dd : P; return L.length ? [L[Math.floor(rnd() * L.length)].id, S.pers * ap()] : null; }).filter(Boolean);
      c.push(shop(needs(ids)).tot);
    }
    c.sort((a, b) => a - b);
    return Math.max(15, Math.ceil(c[10] / 5) * 5);
  }
  // les goûts orientent le tirage (poids), ils ne l’écrasent pas : la variété reste garantie
  const likeW = r => 1 + (S.likes.length && r.likes.some(l => S.likes.includes(l)) ? 1.2 : 0) + (r.hand || r.mine ? .6 : 0) + (S.favs.includes(r.id) ? 2 : 0);
  function wpick(L, rnd) { let t = 0; const w = L.map(r => (t += likeW(r))); const x = rnd() * t; let i = w.findIndex(v => v >= x); return L[i < 0 ? L.length - 1 : i]; }
  function score(sel, budget, recent) {
    const ids = Object.values(sel), { tot } = shop(needs(ids.map(id => [id, S.pers * ap()])));
    const used = ids.reduce((a, id) => a + dishCost(RB[id]), 0);
    let sc = Math.max(0, tot - budget) * 30 + (S.fill ? Math.max(0, budget * .92 - used) * 1.2 : tot * .03);
    const base = {}, fam = {}, cnt = {}; let meat = 0, liked = 0, plats = 0;
    ids.forEach(id => {
      const r = RB[id]; cnt[id] = (cnt[id] || 0) + 1;
      if (r.type === 'p') { plats++; base[r.base] = (base[r.base] || 0) + 1; const f = famOf(r); fam[f] = (fam[f] || 0) + 1; if (r.diet === 'viande') meat++; if (r.likes.some(l => S.likes.includes(l))) liked++; if (recent && recent.has(id)) sc += 6; }
    });
    const n = Math.max(1, plats);
    for (const b in base) if (b !== 'autre' && base[b] > Math.max(2, n / 3)) sc += (base[b] - Math.max(2, n / 3)) * 3;
    for (const f in fam) if (fam[f] > Math.max(1, n / 6)) sc += (fam[f] - Math.max(1, n / 6)) * 3;
    for (const id in cnt) if (cnt[id] > 1 && RB[id].type === 'p') sc += (cnt[id] - 1) * 8;
    if (S.likes.length) sc += Math.max(0, n * .5 - liked) * .6;
    if (S.diet === 'flexi' && meat > 3 * n / 7) sc += (meat - 3 * n / 7) * 40;
    S.want.forEach(w => { if (S.ban.some(b => b.t === w.t && b.k === w.k)) return; const c = ids.filter(id => hit(RB[id], w)).length; sc += c ? -Math.min(c, 3) * 1.5 : 25; });
    return sc + Math.random() * .6;
  }
  const slotsIn = (a, b) => { const o = []; daysIn(a, b).forEach(d => tpl(d).forEach(m => o.push(pkey(d, m)))); return o; };
  function planRange(a, b, keepLocks, onlyEmpty) {
    resetPrices();
    const P = R.filter(r => r.type === 'p' && ok(r)), Dd = R.filter(r => r.type === 'd' && ok(r));
    const sl = slotsIn(a, b), budget = budgetFor(a, b);
    if (!sl.length || !P.length) return 0;
    const recent = new Set(); for (const k in S.plan) { const d = pdate(k); if (validPlan(k) && d < a && d >= addD(a, -10)) recent.add(S.plan[k].id); }
    const fixed = {}; sl.forEach(s => { const w = S.plan[s]; if (w && RB[w.id] && ((keepLocks && w.lock && ok(RB[w.id])) || onlyEmpty)) fixed[s] = w.id; });
    const iters = Math.max(60, Math.min(500, Math.round(3500 / sl.length)));
    let best = null, bs = Infinity; const rnd = Math.random;
    for (let it = 0; it < iters; it++) {
      const sel = Object.assign({}, fixed), used = new Set(Object.values(fixed));
      S.want.slice().sort(() => rnd() - .5).forEach(w => {
        if (S.ban.some(b => b.t === w.t && b.k === w.k) || Object.values(sel).some(id => hit(RB[id], w))) return;
        const put = (L, f) => { const c = L.filter(r => !used.has(r.id) && hit(r, w)), fs = sl.filter(x => !sel[x] && f(x)); if (!c.length || !fs.length) return false; const x = fs[Math.floor(rnd() * fs.length)], r = c[Math.floor(rnd() * c.length)]; sel[x] = r.id; used.add(r.id); return true; };
        if (!put(P, x => !x.endsWith('pdj'))) put(Dd, x => x.endsWith('pdj'));
      });
      sl.forEach(s => {
        if (sel[s]) return;
        const m = s.split('|')[1];
        let c = m === 'pdj' ? Dd : P.filter(r => !used.has(r.id) && !recent.has(r.id));
        if (!c.length) c = m === 'pdj' ? Dd : P;
        if (m === 'dej' && !S.maxT && rnd() < .7) { const q = c.filter(r => r.t <= 30); if (q.length) c = q; }
        if (!c.length) return;
        const r = wpick(c, rnd); sel[s] = r.id; used.add(r.id);
      });
      const sc = score(sel, budget, recent); if (sc < bs) { bs = sc; best = sel; }
    }
    sl.forEach(s => { if (best[s] && !(fixed[s] && S.plan[s] && S.plan[s].id === best[s])) S.plan[s] = { id: best[s], lock: false }; });
    S.dirty = false;
    return sl.length;
  }
  // propose un plat pour un créneau précis, en tenant compte des repas autour
  function bestFor1(slot, type) {
    resetPrices();
    const d = pdate(slot), a = addD(d, -3), b = addD(d, 3), L = R.filter(r => r.type === type && ok(r));
    const near = new Set(); for (const k in S.plan) if (k !== slot && validPlan(k) && between(pdate(k), a, b)) near.add(S.plan[k].id);
    const c = L.filter(r => !near.has(r.id)); const rnd = Math.random;
    const pool = c.length ? c : L; if (!pool.length) return null;
    let best = null, bs = Infinity;
    for (let i = 0; i < 40; i++) { const r = wpick(pool, rnd); const f = famOf(r); let sc = Math.random(); near.forEach(id => { if (famOf(RB[id]) === f) sc += 2; if (RB[id].base === r.base && r.base !== 'autre') sc += .7; }); if (sc < bs) { bs = sc; best = r; } }
    return best.id;
  }
  function fmt(u, v) {
    const f = x => x.toLocaleString('fr-FR', { maximumFractionDigits: 1 });
    if (u === 'g') return v >= 1000 ? f(v / 1000) + ' kg' : Math.round(v) + ' g';
    if (u === 'ml') return v >= 1000 ? f(v / 1000) + ' L' : Math.round(v) + ' ml';
    return (Math.ceil(v * 4) / 4).toLocaleString('fr-FR');
  }
  const sizeLbl = (u, q) => u === 'pc' ? (q > 1 ? q + ' pièces' : '1 pièce') : fmt(u, q);
  const packLabel = x => x.u === 'pc' ? (x.pq > 1 ? x.packs + ' × ' + x.pq + ' pièces' : x.packs + ' pièce' + (x.packs > 1 ? 's' : '')) : x.packs + ' × ' + fmt(x.u, x.pq);

  /* =================== écrans =================== */
  const head = (eyebrow, title, acts) => '<header class="hd"><div><p class="eyebrow">' + eyebrow + '</p><h1>' + title + '</h1><button class="fchip' + (S.active ? ' shared' : '') + '" data-act="foyers" aria-label="Changer de foyer">' + ic.home + '<span>' + esc(foyerName()) + '</span>' + (S.active ? ic.users : '') + '<i>▾</i></button></div><div class="hd-act">' + (acts || '') + '<button class="ib av" data-act="tab" data-v="prefs" aria-label="Profil et réglages">' + ic.user + '</button></div></header>';
  const thumb = (r, cls) => '<div class="th ' + (cls || '') + '">' + plate(r) + '</div>';
  const meta = (r, pers) => '<span>' + ic.clock + r.t + ' min</span><span>' + eur(dishCost(r, pers)) + '</span>';
  function mealCard(slot) {
    const w = S.plan[slot], r = RB[w.id], m = slot.split('|')[1];
    return '<div class="meal" data-act="rec" data-s="' + slot + '" role="button" tabindex="0">' + thumb(r) + '<div class="mt"><span class="slot s-' + m + '">' + SLOTL[SLOTK.indexOf(m)] + '</span><b>' + esc(r.n) + '</b><span class="mm">' + meta(r) + (w.lock ? '<span class="lk">' + ic.lock + 'Gardé</span>' : '') + '</span></div>'
      + '<button class="sw" data-act="swap" data-s="' + slot + '" aria-label="Changer ce plat">' + ic.swap + '</button></div>';
  }
  const emptySlot = (d, m) => '<button class="meal add" data-act="addmeal" data-v="' + d + '" data-k="' + m + '"><span class="plus">' + ic.plus + '</span><span class="mt"><span class="slot s-' + m + '">' + SLOTL[SLOTK.indexOf(m)] + '</span><b>Ajouter un repas</b></span></button>';
  function eventCard(e) {
    const ids = Object.values(e.menu || {}).filter(id => RB[id]), cost = ids.reduce((s, id) => s + dishCost(RB[id], e.guests), 0);
    return '<button class="evc" data-act="event" data-v="' + e.id + '"><span class="evi">' + ic.party + '</span><span class="mt"><span class="slot s-ev">' + esc(relDay(e.date)) + ' · ' + SLOTN[e.slot] + '</span><b>' + esc(e.name) + '</b><span class="mm"><span>' + ic.users + e.guests + ' invités</span><span>' + ids.length + ' recette' + (ids.length > 1 ? 's' : '') + '</span><span>' + eur(cost) + '</span></span></span>' + ic.next + '</button>';
  }
  function budgetCard(a, b) {
    const sh = shop(needs(portionsIn(a, b))), T = sh.tot + customTot(), B = budgetFor(a, b), over = T > B, pc = Math.min(100, T / B * 100);
    return '<div class="bud card"><div class="row"><div><p class="eyebrow">Courses ' + periodLabelOf(a, b) + '</p><b class="big">' + eur(T) + '</b></div><div class="ring" style="--p:' + pc + '"><span>' + Math.round(T / B * 100) + ' %</span></div></div>'
      + '<div class="track"><i class="' + (over ? 'over' : '') + '" style="width:' + pc + '%"></i></div>'
      + '<p class="bm' + (over ? ' over' : '') + '">' + (over ? eur(T - B) + ' au-dessus du budget (' + eur(B) + ')' : 'Il reste ' + eur(B - T) + ' sur ' + eur(B)) + '</p></div>';
  }
  const periodLabelOf = (a, b) => 'du ' + dShort(a) + ' au ' + dShort(b);

  /* ----- Accueil ----- */
  function vHome() {
    const t = today(), h = new Date().getHours(), hello = h < 5 ? 'Bonsoir' : h < 18 ? 'Bonjour' : 'Bonsoir';
    const todayS = SLOTK.filter(m => validPlan(pkey(t, m)));
    const nextEv = S.events.filter(e => e.date >= t).sort((x, y) => x.date.localeCompare(y.date)).slice(0, 3);
    const tom = addD(t, 1), tomS = SLOTK.filter(m => validPlan(pkey(tom, m)));
    const planned = slotsIn(t, addD(t, 6)).filter(k => validPlan(k)).length, wanted = slotsIn(t, addD(t, 6)).length;
    let o = '<div class="scr">' + head(dLong(t), hello + (cloud && cloud.email ? '' : '') + ' 👋');
    o += '<div class="home"><div class="col">';
    o += '<section class="block"><div class="bh"><h2>Aujourd’hui</h2><button class="lnk" data-act="tab" data-v="plan">Planning ' + ic.next + '</button></div>'
      + (todayS.length ? '<div class="meals">' + todayS.map(m => mealCard(pkey(t, m))).join('') + '</div>' : '<div class="empty card"><p>Rien de prévu aujourd’hui.</p><button class="btn soft" data-act="addmeal" data-v="' + t + '" data-k="din">' + ic.plus + 'Ajouter un repas</button></div>') + '</section>';
    if (wanted && planned < wanted) o += '<div class="cta card"><div><b>' + (planned ? 'Il manque ' + (wanted - planned) + ' repas cette semaine' : 'Votre semaine est vide') + '</b><p class="note">Mijote compose vos repas selon vos goûts et votre budget.</p></div><button class="btn tom" data-act="fillweek">' + ic.spark + 'Composer</button></div>';
    if (S.dirty) o += '<div class="cta card warn"><div><b>Vos préférences ont changé</b><p class="note">Recomposer les 7 prochains jours (les plats gardés restent).</p></div><button class="btn tom" data-act="regen">Recomposer</button></div>';
    if (tomS.length) o += '<section class="block"><div class="bh"><h2>Demain</h2></div><div class="meals">' + tomS.map(m => mealCard(pkey(tom, m))).join('') + '</div></section>';
    o += '</div><div class="col side">' + budgetCard(t, addD(t, 6));
    o += '<div class="quick"><button class="qa" data-act="tab" data-v="fridge"><span class="qi q1">' + ic.fridge + '</span><b>Mon frigo</b><span>Cuisiner avec les restes</span></button>'
      + '<button class="qa" data-act="newevent"><span class="qi q2">' + ic.party + '</span><b>Un événement</b><span>Anniversaire, repas de fête…</span></button>'
      + '<button class="qa" data-act="tab" data-v="shop"><span class="qi q3">' + ic.cart + '</span><b>Courses</b><span>' + S.stores.length + ' enseigne' + (S.stores.length > 1 ? 's' : '') + ' comparée' + (S.stores.length > 1 ? 's' : '') + '</span></button>'
      + '<button class="qa" data-act="tab" data-v="recipes"><span class="qi q4">' + ic.book + '</span><b>Recettes</b><span>' + R.length.toLocaleString('fr-FR') + ' idées</span></button></div>';
    o += '<section class="block"><div class="bh"><h2>Événements</h2><button class="lnk" data-act="newevent">' + ic.plus + 'Créer</button></div>' + (nextEv.length ? nextEv.map(eventCard).join('') : '<p class="note">Aucun événement prévu. Organisez un repas de fête, un brunch ou un apéro : Mijote prépare le menu et les courses.</p>') + '</section>';
    const idea = ideaOfDay();
    if (idea) o += '<section class="block"><div class="bh"><h2>L’idée du jour</h2></div><button class="idea" data-act="recview" data-v="' + idea.id + '">' + thumb(idea, 'big') + '<span class="mt"><span class="slot s-' + (idea.type === 's' ? 'ev' : 'din') + '">' + TYPES[idea.type] + '</span><b>' + esc(idea.n) + '</b><span class="mm">' + meta(idea) + '</span></span></button></section>';
    return o + '</div></div></div>';
  }
  function ideaOfDay() { const L = R.filter(r => (r.type === 'p' || r.type === 's') && ok(r)); if (!L.length) return null; const rnd = seed('idee' + today()); return L[Math.floor(rnd() * L.length)]; }

  /* ----- Planning ----- */
  let calMode = 'week', calMonth = null;
  function vPlan() {
    const st = S.view, end = addD(st, 6), d0 = calMode === 'month' && calMonth ? D(calMonth) : D(st), d1 = calMode === 'month' && calMonth ? d0 : D(end);
    const title = d0.getMonth() === d1.getMonth() ? MONL[d0.getMonth()] + ' ' + d0.getFullYear() : MON[d0.getMonth()] + ' – ' + MON[d1.getMonth()] + ' ' + d1.getFullYear();
    let o = '<div class="scr">' + head('Planning', title.charAt(0).toUpperCase() + title.slice(1), '<button class="ib" data-act="planrange" aria-label="Planifier une période">' + ic.spark + '</button>');
    o += '<div class="calbar"><div class="seg"><button data-act="calmode" data-v="week" aria-pressed="' + (calMode === 'week') + '">Semaine</button><button data-act="calmode" data-v="month" aria-pressed="' + (calMode === 'month') + '">Mois</button></div>'
      + '<div class="navw"><button class="ib sm" data-act="wk" data-v="-1" aria-label="Précédent">' + ic.back + '</button><button class="chip" data-act="wk" data-v="0">Aujourd’hui</button><button class="ib sm" data-act="wk" data-v="1" aria-label="Suivant">' + ic.next + '</button></div></div>';
    if (calMode === 'month') return o + monthGrid() + '</div>';
    const t = today();
    o += '<div class="strip">' + daysIn(st, end).map(d => { const n = SLOTK.filter(m => validPlan(pkey(d, m))).length, ev = S.events.some(e => e.date === d); return '<a href="#d-' + d + '" class="sd' + (d === t ? ' now' : '') + '"><span>' + DAY1[dow(d)] + '</span><b>' + D(d).getDate() + '</b><i>' + '•'.repeat(Math.min(3, n)) + (ev ? '<em>★</em>' : '') + '</i></a>'; }).join('') + '</div>';
    const from = st < today() ? today() : st, rs = from <= end ? slotsIn(from, end) : [], filled = rs.filter(validPlan).length, want = rs.length;
    o += '<div class="wkgrid"><div class="days">';
    if (want && filled < want) o += '<div class="cta card"><div><b>' + (filled ? (want - filled) + ' repas à compléter' : 'Semaine à composer') + '</b><p class="note">Selon vos repas habituels, vos goûts et votre budget.</p></div><button class="btn tom" data-act="fillview">' + ic.spark + (filled ? 'Compléter' : 'Composer') + '</button></div>';
    daysIn(st, end).forEach(d => {
      const ms = SLOTK.filter(m => validPlan(pkey(d, m)) || (d >= t && tpl(d).includes(m))), evs = S.events.filter(e => e.date === d);
      o += '<section class="day' + (d < t ? ' past' : '') + (d === t ? ' today' : '') + '" id="d-' + d + '"><div class="dh"><h2>' + DAYN[dow(d)] + ' <span>' + dShort(d) + '</span></h2><button class="ib sm" data-act="addmeal" data-v="' + d + '" aria-label="Ajouter un repas le ' + dLong(d) + '">' + ic.plus + '</button></div>'
        + evs.map(eventCard).join('') + ms.map(m => validPlan(pkey(d, m)) ? mealCard(pkey(d, m)) : emptySlot(d, m)).join('') + (!ms.length && !evs.length ? '<p class="note nothing">Pas de repas prévu</p>' : '') + '</section>';
    });
    o += '</div><aside class="side">' + budgetCard(st, end) + '<div class="card tips"><p class="eyebrow">Astuce</p><p class="note">Touchez <b>+</b> sur n’importe quel jour pour ajouter un repas, même hors de vos repas habituels. Le bouton ✦ planifie plusieurs semaines d’un coup.</p></div></aside></div>';
    return o + '</div>';
  }
  function monthGrid() {
    if (!calMonth) { const x = D(addD(S.view, 3)); calMonth = iso(new Date(x.getFullYear(), x.getMonth(), 1)); }
    const d0 = D(calMonth), first = calMonth, gs = monday(first), t = today();
    const mo = d0.getMonth();
    let o = '<div class="month card"><div class="mh">' + DAY1.map(x => '<span>' + x + '</span>').join('') + '</div><div class="mg">';
    for (let i = 0; i < 42; i++) {
      const d = addD(gs, i), inM = D(d).getMonth() === mo, ms = SLOTK.filter(m => validPlan(pkey(d, m))), ev = S.events.filter(e => e.date === d);
      if (i >= 35 && !inM) break;
      o += '<button class="mc' + (inM ? '' : ' out') + (d === t ? ' now' : '') + '" data-act="gotoday" data-v="' + d + '"><b>' + D(d).getDate() + '</b><span class="dots">' + ms.map(m => '<i class="s-' + m + '"></i>').join('') + '</span>' + (ev.length ? '<span class="evtag">' + esc(ev[0].name) + '</span>' : '') + '</button>';
    }
    o += '</div></div><div class="legend"><span><i class="s-pdj"></i>Matin</span><span><i class="s-dej"></i>Midi</span><span><i class="s-din"></i>Soir</span><span><i class="s-ev"></i>Événement</span></div>';
    o += '<div class="row2" style="margin-top:14px"><button class="btn soft" data-act="planrange">' + ic.spark + 'Planifier une période</button><button class="btn soft" data-act="newevent">' + ic.party + 'Créer un événement</button></div>';
    return o;
  }

  /* ----- Recettes ----- */
  const RF = [['all', 'Tout'], ['p', 'Plats'], ['e', 'Entrées'], ['s', 'Desserts'], ['a', 'Apéro'], ['d', 'Petit-déj'], ['fast', '20 min max'], ['vege', 'Végétarien'], ['fav', 'Favoris'], ['mine', 'Mes recettes']];
  let rq = '', rf = 'all', rlim = 48;
  function findRecipes() {
    const words = norm(rq).split(/\s+/).filter(Boolean);
    let L = R.filter(r => (r.mine || ok(r)) && (rf === 'all' || r.type === rf || (rf === 'fast' && r.t <= 20) || (rf === 'vege' && r.diet === 'vege') || (rf === 'mine' && r.mine) || (rf === 'fav' && S.favs.includes(r.id))));
    if (words.length) {
      L = L.map(r => { const nm = norm(r.n), hay = nm + ' ' + norm(r.ing.map(([k]) => I[k].n).join(' ')); if (!words.every(w => hay.includes(w))) return null; return { r, s: (nm.startsWith(words[0]) ? 3 : 0) + words.filter(w => nm.includes(w)).length }; })
        .filter(Boolean).sort((a, b) => b.s - a.s || (b.r.hand ? 1 : 0) - (a.r.hand ? 1 : 0)).map(x => x.r);
    } else { const rnd = seed('ordre' + today()); L = L.map(r => [r, (r.mine ? 3 : S.favs.includes(r.id) ? 2 : r.hand ? 1 : 0) + rnd()]).sort((a, b) => b[1] - a[1]).map(x => x[0]); }
    return L;
  }
  const rcard = r => '<button class="rc" data-act="recview" data-v="' + r.id + '">' + thumb(r) + '<span class="rt"><span class="slot s-' + ({ p: 'din', d: 'pdj', e: 'dej', s: 'ev', a: 'ap' }[r.type]) + '">' + TYPES[r.type] + '</span><b>' + esc(r.n) + '</b><span class="mm">' + meta(r) + '</span></span>' + (S.favs.includes(r.id) ? '<span class="fav">' + ic.heart + '</span>' : '') + '</button>';
  function recList() {
    const L = findRecipes(), show = L.slice(0, rlim);
    if (!L.length) return '<div class="empty card"><h2>' + (rf === 'mine' && !rq ? 'Pas encore de recette à vous' : rf === 'fav' && !rq ? 'Pas encore de favori' : 'Aucune recette trouvée') + '</h2><p class="note">' + (rf === 'fav' ? 'Touchez le cœur sur une recette pour la retrouver ici.' : 'Essayez un autre mot, ou créez cette recette vous-même.') + '</p><button class="btn tom" data-act="newrec">' + ic.plus + 'Créer une recette</button></div>';
    return '<p class="note count">' + L.length.toLocaleString('fr-FR') + ' recette' + (L.length > 1 ? 's' : '') + '</p><div class="rgrid">' + show.map(rcard).join('') + '</div>'
      + (L.length > rlim ? '<button class="btn soft more" data-act="more">Afficher plus</button>' : '');
  }
  function vRecipes() {
    return '<div class="scr">' + head(R.length.toLocaleString('fr-FR') + ' recettes', 'Recettes', '<button class="ib tomb" data-act="newrec" aria-label="Créer une recette">' + ic.plus + '</button>')
      + '<div class="search">' + ic.search + '<input id="rq" type="search" placeholder="Poulet, curry, tarte aux pommes…" autocomplete="off" aria-label="Rechercher une recette" value="' + esc(rq) + '"></div>'
      + '<div class="chips scrollx">' + RF.map(([v, l]) => '<button class="chip" data-act="rf" data-v="' + v + '" aria-pressed="' + (rf === v) + '">' + l + '</button>').join('') + '</div>'
      + '<div id="rlist">' + recList() + '</div></div>';
  }

  /* ----- Frigo ----- */
  let fq = '', fridgeHits = [], photoSug = [], photoMsg = '';
  function fridgeResults() {
    const have = new Set(S.fridge);
    if (!have.size) return '<div class="empty card"><h2>Votre frigo est vide</h2><p class="note">Ajoutez ce qu’il vous reste : en écrivant, ou en prenant une photo d’un produit ou de son code-barres.</p></div>';
    const L = [];
    R.forEach(r => {
      if (!ok(r) && !r.mine) return;
      const need = r.ing.filter(([k]) => !I[k].pl), used = need.filter(([k]) => have.has(k)), miss = need.filter(([k]) => !have.has(k));
      if (!used.length) return;
      if (!S.fridgeBuy && miss.length) return;
      if (S.fridgeBuy && miss.length > 4) return;
      const mc = miss.reduce((s, [k, q]) => s + q * S.pers * ap() * unitP(k), 0);
      L.push({ r, used, miss, mc, sc: used.length * 3 + used.length / need.length * 4 - miss.length * 1.5 - mc * .15 });
    });
    L.sort((a, b) => b.sc - a.sc);
    if (!L.length) return '<div class="empty card"><h2>Aucune recette avec seulement ce que vous avez</h2><p class="note">Ajoutez d’autres ingrédients, ou autorisez quelques achats en plus.</p>' + (S.fridgeBuy ? '' : '<button class="btn tom" data-act="fbuy">Autoriser des achats en plus</button>') + '</div>';
    return '<p class="note count">' + L.length + ' idée' + (L.length > 1 ? 's' : '') + ' de recette</p><div class="fres">' + L.slice(0, 30).map(x => '<div class="fr card">' + '<button class="frh" data-act="recview" data-v="' + x.r.id + '">' + thumb(x.r) + '<span class="mt"><span class="slot s-' + ({ p: 'din', d: 'pdj', e: 'dej', s: 'ev', a: 'ap' }[x.r.type]) + '">' + TYPES[x.r.type] + '</span><b>' + esc(x.r.n) + '</b><span class="mm"><span>' + ic.clock + x.r.t + ' min</span></span></span></button>'
      + '<p class="uses">' + ic.check + 'Utilise : ' + x.used.map(([k]) => esc(I[k].n)).join(', ') + '</p>'
      + (x.miss.length ? '<p class="miss">' + ic.cart + 'À acheter : ' + x.miss.map(([k]) => esc(I[k].n)).join(', ') + ' · environ ' + eur(x.mc) + '</p>' : '<p class="uses full">' + ic.spark + 'Rien à acheter</p>')
      + '<div class="row2"><button class="btn soft" data-act="addplanrec" data-v="' + x.r.id + '">' + ic.cal + 'Planifier</button>' + (x.miss.length ? '<button class="btn soft" data-act="buymiss" data-v="' + x.r.id + '">' + ic.cart + 'Ajouter aux courses</button>' : '<button class="btn soft" data-act="recview" data-v="' + x.r.id + '">' + ic.chef + 'Cuisiner</button>') + '</div></div>').join('') + '</div>';
  }
  function fridgeSug(q) {
    const w = norm(q).trim(); if (!w) return '';
    const hits = parseIngr(q).filter(k => !S.fridge.includes(k)).slice(0, 8);
    fridgeHits = hits;
    return hits.map((k, i) => '<button class="sugi" data-act="fadd" data-v="' + i + '"><i class="dot" style="background:' + I[k].col + '"></i>' + esc(I[k].n) + '</button>').join('') || '<p class="note">Ingrédient inconnu. Essayez un autre mot.</p>';
  }
  function vFridge() {
    let o = '<div class="scr">' + head('Anti-gaspi', 'Mon frigo');
    o += '<div class="fridge"><div class="col"><div class="card fin"><p class="eyebrow">Ce qu’il me reste</p>'
      + '<form id="fridgef" class="search">' + ic.plus + '<input id="fq" placeholder="Écrivez : 2 tomates, riz, reste de poulet…" autocomplete="off" aria-label="Ajouter un ingrédient au frigo" value="' + esc(fq) + '"></form><div id="fsug" class="sug">' + fridgeSug(fq) + '</div>'
      + '<label class="photo-btn"><input type="file" id="fphoto" accept="image/*" capture="environment">' + ic.camera + '<span>Prendre en photo</span><small>Un produit, son code-barres, des fruits ou légumes</small></label>'
      + (photoMsg ? '<p class="note">' + photoMsg + '</p>' : '') + (photoSug.length ? '<div class="chips">' + photoSug.map((k, i) => '<button class="chip add" data-act="fphotoadd" data-v="' + i + '">' + ic.plus + esc(I[k].n) + '</button>').join('') + '</div>' : '')
      + '<div class="chips fl">' + S.fridge.map((k, i) => '<button class="chip on" data-act="frm" data-v="' + i + '" aria-label="Retirer ' + esc(I[k].n) + '"><i class="dot" style="background:' + I[k].col + '"></i>' + esc(I[k].n) + ' ×</button>').join('') + '</div>'
      + (S.fridge.length ? '<button class="lnk" data-act="fclear">Vider le frigo</button>' : '')
      + '<div class="li tgl"><span><b>OK pour acheter des choses en plus</b><br><span class="note">' + (S.fridgeBuy ? 'Recettes avec jusqu’à 4 ingrédients à acheter.' : 'Uniquement des recettes faisables avec ce que vous avez (et le placard : sel, huile, épices…).') + '</span></span><button class="tg" data-act="fbuy" role="switch" aria-checked="' + S.fridgeBuy + '" aria-label="OK pour acheter en plus"><i></i></button></div></div></div>';
    o += '<div class="col wide" id="fres">' + fridgeResults() + '</div></div></div>';
    return o;
  }

  /* ----- Courses ----- */
  const SRC = { perso: ['perso', 'Votre prix'], produit: ['real', 'Prix relevé en magasin'], enseigne: ['real', 'Prix au kilo relevé'], produitfr: ['fr', 'Prix relevé en France'], france: ['fr', 'Moyenne en France'], insee: ['fr', 'Prix moyen INSEE'], estime: ['est', 'Prix estimé'] };
  const srcTag = o => { const s = SRC[o.src]; return s ? '<span class="tagsrc ' + s[0] + '">' + s[1] + (o.prod && o.prod.date ? ' · ' + moisFr(o.prod.date.slice(0, 7)) : o.mois ? ' · ' + moisFr(o.mois) : '') + '</span>' : ''; };
  const pimg = (o, k, cls) => o && o.prod && o.prod.img ? '<img class="pimg ' + (cls || '') + '" src="' + esc(o.prod.img) + '" alt="' + esc(o.prod.name) + '" loading="lazy" referrerpolicy="no-referrer" onerror="this.style.visibility=\'hidden\'">' : '<span class="pimg ph ' + (cls || '') + '" style="background:' + mix(I[k].col, dark() ? '#1d1b18' : '#ffffff', .55) + '">' + esc(I[k].n.charAt(0)) + '</span>';
  const prodLine = o => o && o.prod ? esc(o.prod.name) + (o.prod.brand ? ' · ' + esc(o.prod.brand) : '') + ' · ' + sizeLbl(o.prod.unit, o.prod.size) : '';
  let shopBy = 'store';
  function shopRows() {
    const [a, b] = periodRange(), sh = shop(needs(portionsIn(a, b)), true);
    S.custom.forEach(c => sh.rows.push({ k: 'c-' + c.id, n: c.n, a: 'Mes articles', cost: +c.p || 0, custom: c.id, store: c.store || S.stores[0] }));
    return sh;
  }
  function itemRow(x) {
    const c = !!S.checked[x.k];
    if (x.custom != null) return '<label class="it' + (c ? ' done' : '') + '"><input type="checkbox" data-ck="' + x.k + '"' + (c ? ' checked' : '') + '><span class="pimg ph">✎</span><span class="itx"><b>' + esc(x.n) + '</b><span class="note">Ajouté par vous</span></span>' + (x.cost ? '<span class="pr">' + eur(x.cost) + '</span>' : '') + '<button class="del" data-act="del" data-v="' + x.custom + '" aria-label="Supprimer">×</button></label>';
    if (x.pl) return '<label class="it pl' + (c ? ' done' : '') + '"><input type="checkbox" data-ck="' + x.k + '"' + (c ? ' checked' : '') + '><span class="itx"><b>' + esc(x.n) + '</b><span class="note">À vérifier dans vos placards</span></span></label>';
    return '<label class="it' + (c ? ' done' : '') + '"><input type="checkbox" data-ck="' + x.k + '"' + (c ? ' checked' : '') + ' aria-label="' + esc(x.n) + '">' + pimg(x.o, x.k) + '<span class="itx"><b>' + esc(x.n) + '</b>'
      + (x.o.prod ? '<span class="prodn">' + prodLine(x.o) + '</span>' : '') + '<span class="note">' + packLabel(x) + ' · il en faut ' + fmt(x.u, x.need) + '</span>' + srcTag(x.o) + '</span>'
      + '<button class="pr prb" data-act="price" data-v="' + x.k + '" aria-label="Détail du prix de ' + esc(x.n) + '">' + eur(x.cost) + (shopBy !== 'store' && S.stores.length > 1 ? '<small>' + esc(x.store) + '</small>' : '') + '</button></label>';
  }
  function vShop() {
    const sh = shopRows(), rows = sh.rows, buy = rows.filter(x => !x.pl), done = buy.filter(x => S.checked[x.k]).length, [a, b] = periodRange();
    const tot = buy.reduce((s, x) => s + x.cost, 0), multi = S.stores.length > 1;
    let o = '<div class="scr">' + head('Courses ' + periodLabel(), eur(tot), '<button class="ib" data-act="share" aria-label="Partager la liste">' + ic.share + '</button>');
    o += '<div class="chips scrollx">' + [['7', '7 prochains jours'], ['week', 'Semaine affichée'], ['14', '14 jours'], ['custom', 'Dates…']].map(([v, l]) => '<button class="chip" data-act="period" data-v="' + v + '" aria-pressed="' + (S.period.mode === v) + '">' + l + '</button>').join('') + '</div>';
    if (S.period.mode === 'custom') o += '<form class="dates card" id="periodf"><label>Du <input type="date" class="inp" id="pf" value="' + a + '"></label><label>au <input type="date" class="inp" id="pt" value="' + b + '"></label><button class="btn soft">OK</button></form>';
    o += '<div class="shopgrid"><div class="col">';
    o += '<div class="progress"><div class="track"><i style="width:' + (buy.length ? done / buy.length * 100 : 0) + '%"></i></div><span>' + done + '/' + buy.length + '</span></div>';
    o += '<form class="search" id="addf">' + ic.plus + '<input id="addn" placeholder="Ajouter un article…" autocomplete="off" aria-label="Nom de l’article"></form>';
    if (!buy.length) o += '<div class="empty card"><h2>Liste vide</h2><p class="note">Planifiez des repas sur cette période pour remplir la liste.</p><button class="btn tom" data-act="tab" data-v="plan">' + ic.cal + 'Ouvrir le planning</button></div>';
    if (multi) o += '<div class="seg full"><button data-act="shopby" data-v="store" aria-pressed="' + (shopBy === 'store') + '">Par magasin</button><button data-act="shopby" data-v="aisle" aria-pressed="' + (shopBy === 'aisle') + '">Par rayon</button></div>';
    const groups = shopBy === 'store' && multi ? S.stores.map(s => [s, rows.filter(x => !x.pl && x.store === s)]).filter(g => g[1].length).concat([['Placard', rows.filter(x => x.pl)]]) : null;
    const aisleBlock = (L, title, sub) => { if (!L.length) return ''; return '<section class="aisle"><h3>' + title + '<span>' + sub + '</span></h3>' + L.sort((x, y) => (!!S.checked[x.k] - !!S.checked[y.k]) || x.n.localeCompare(y.n, 'fr')).map(itemRow).join('') + '</section>'; };
    if (groups) groups.forEach(([s, L]) => {
      if (s === 'Placard') { o += aisleBlock(L, 'Déjà dans vos placards ?', ''); return; }
      o += '<div class="storeh">' + ic.store + '<b>' + esc(s) + '</b><span>' + L.length + ' article' + (L.length > 1 ? 's' : '') + ' · ' + eur(L.reduce((t, x) => t + x.cost, 0)) + '</span></div>';
      AISLES.forEach(ai => { const A = L.filter(x => x.a === ai); o += aisleBlock(A, ai, eur(A.reduce((t, x) => t + x.cost, 0))); });
    });
    else AISLES.forEach(ai => { const L = rows.filter(x => x.a === ai); o += aisleBlock(L, ai === 'Placard' ? 'Déjà dans vos placards ?' : ai, ai === 'Placard' ? '' : eur(L.reduce((t, x) => t + x.cost, 0))); });
    if (done) o += '<button class="btn soft" data-act="uncheck">Tout décocher</button>';
    o += '</div><aside class="side">';
    const B = budgetFor(a, b), over = tot > B;
    o += '<div class="card bud"><p class="eyebrow">Total ' + periodLabel() + '</p><b class="big">' + eur(tot) + '</b><div class="track"><i class="' + (over ? 'over' : '') + '" style="width:' + Math.min(100, tot / B * 100) + '%"></i></div><p class="bm' + (over ? ' over' : '') + '">' + (over ? eur(tot - B) + ' au-dessus du budget' : 'Budget : ' + eur(B)) + '</p>' + coverage(rows) + '</div>';
    if (multi && buy.length) {
      const per = Object.entries(sh.per).sort((x, y) => x[1] - y[1]), single = per[0], cust = customTot(), saved = single[1] + cust - tot;
      o += '<div class="card cmp"><p class="eyebrow">Comparaison des enseignes</p>' + per.map(([s, v]) => '<div class="li"><span>Tout chez ' + esc(s) + '</span><b>' + eur(v + cust) + '</b></div>').join('')
        + '<div class="li best"><span>' + ic.spark + 'Panier optimisé (' + S.stores.filter(s => rows.some(x => !x.pl && x.store === s)).length + ' magasins)</span><b>' + eur(tot) + '</b></div>'
        + (saved > .05 ? '<p class="save">Vous économisez ' + eur(saved) + ' par rapport au moins cher des magasins seuls.</p>' : '<p class="note">' + esc(single[0]) + ' est le moins cher pour toute la liste.</p>') + '</div>';
    }
    return o + '</aside></div></div>';
  }
  function coverage(rows) {
    const L = rows.filter(x => !x.pl && x.o), tot = L.reduce((s, x) => s + x.cost, 0) || 1;
    const ex = L.filter(x => x.src === 'produit' || x.src === 'produitfr').reduce((s, x) => s + x.cost, 0), real = L.filter(x => x.src !== 'estime').reduce((s, x) => s + x.cost, 0);
    return '<p class="cov"><i class="cdot"></i>' + Math.round(real / tot * 100) + ' % du panier en prix réels, dont ' + Math.round(ex / tot * 100) + ' % au produit exact (photo du paquet).</p>';
  }

  /* ----- Profil ----- */
  const chips = (k, list, sel, neg) => '<div class="chips">' + list.map(([v, l]) => '<button class="chip' + (neg ? ' neg' : '') + '" data-act="tog" data-k="' + k + '" data-v="' + v + '" aria-pressed="' + sel.includes(v) + '">' + l + '</button>').join('') + '</div>';
  const single = (k, list) => '<div class="chips">' + list.map(([v, l]) => '<button class="chip" data-act="set" data-k="' + k + '" data-v="' + v + '" aria-pressed="' + (String(S[k]) === String(v)) + '">' + l + '</button>').join('') + '</div>';
  const nSel = () => Object.keys(S.sel).filter(k => S.sel[k]).length;
  const grid = () => '<div class="mgrid"><span></span>' + SLOTK.map((m, i) => '<button class="gh" data-act="col" data-v="' + m + '">' + SLOTL[i] + '</button>').join('')
    + DAYN.map((dn, d) => '<button class="gd" data-act="dayrow" data-v="' + d + '" aria-label="' + dn + ' : tout ou rien">' + DAYS3[d] + '</button>' + SLOTK.map((m, i) => '<button class="gc s-' + m + '" data-act="slot" data-v="' + d + '-' + m + '" aria-pressed="' + !!S.sel[d + '-' + m] + '" aria-label="' + dn + ' ' + SLOTN[m].toLowerCase() + '"></button>').join('')).join('') + '</div>'
    + '<div class="chips"><button class="chip" data-act="preset" data-v="din">Tous les soirs</button><button class="chip" data-act="preset" data-v="dejdin">Midi et soir</button><button class="chip" data-act="preset" data-v="all">Tous les repas</button></div>'
    + '<p class="note">' + nSel() + ' repas par semaine. Ce sont vos repas habituels : vous pouvez toujours en ajouter d’autres dans le planning.</p>';
  const listChips = (kind, add) => '<div class="chips">' + S[kind].map((b, i) => '<button class="chip' + (kind === 'ban' ? ' neg' : '') + '" data-act="unlist" data-k="' + kind + '" data-v="' + i + '" aria-pressed="true">' + esc(itemLabel(b)) + ' ×</button>').join('') + (add ? '<button class="chip" data-act="addlist" data-k="' + kind + '">' + ic.plus + 'Ajouter</button>' : '') + '</div>';
  const okCount = () => R.filter(r => r.type === 'p' && ok(r)).length;
  const timeLbl = () => (S.maxT ? 'Jusqu’à ' + S.maxT + ' min' : 'Peu importe') + ' · ' + okCount().toLocaleString('fr-FR') + ' plats';
  const timeSlider = id => '<div class="row2 ctr"><span>Durée maximale d’un plat</span><b id="tv">' + timeLbl() + '</b></div><input type="range" class="range" id="' + id + '" data-k="maxT" min="15" max="130" step="5" value="' + (S.maxT || 130) + '" aria-label="Temps de préparation maximum"><div class="note">Tout à droite : pas de limite.</div>';
  const storeChips = () => '<div class="chips">' + Object.keys(STORES).map(s => { const i = S.stores.indexOf(s); return '<button class="chip st" data-act="tstore" data-v="' + s + '" aria-pressed="' + (i >= 0) + '">' + (i === 0 ? '★ ' : '') + esc(s) + '</button>'; }).join('') + '</div>';
  function vPrefs() {
    const sec = (t, body) => '<section class="sec card"><h3>' + t + '</h3>' + body + '</section>';
    const fy = activeF();
    return '<div class="scr">' + head(cloud && cloud.email ? esc(cloud.email) : 'Sur cet appareil', 'Profil') + '<div class="prefs">'
      + sec('Mes foyers', '<div class="li"><span>Foyer actuel</span><b>' + esc(foyerName()) + '</b></div>' + (fy ? '<div class="li"><span>Code de partage</span><button class="lnk code" data-act="fmanage">' + esc(fy.code || '······') + '</button></div>' : '<p class="note">Créez un foyer pour partager le planning, les courses et le frigo avec d’autres personnes, ou rejoignez-en un avec son code. C’est facultatif.</p>')
        + '<div class="row2"><button class="btn soft" data-act="foyers">' + ic.home + 'Changer de foyer</button>' + (fy ? '<button class="btn soft" data-act="fmanage">' + ic.users + 'Partager / gérer</button>' : '<button class="btn soft" data-act="fjoin">' + ic.users + 'J’ai un code</button>') + '</div>' + (fy ? '' : '<button class="btn soft" data-act="fnew">' + ic.plus + 'Créer un foyer</button>'))
      + sec('Foyer', '<div class="li"><span>Personnes</span><div class="step"><button data-act="inc" data-v="-1" aria-label="Moins">−</button><b>' + S.pers + '</b><button data-act="inc" data-v="1" aria-label="Plus">+</button></div></div><div class="blk"><b>Repas habituels</b>' + grid() + '</div>')
      + sec('Mes magasins', '<p class="note">Choisissez une ou plusieurs enseignes. Mijote compare les prix et met chaque article dans le magasin où il est le moins cher. ★ = votre magasin principal (le premier choisi).</p>' + storeChips()
        + '<div class="blk"><div class="row2 ctr"><span>Changer de magasin si l’économie dépasse</span><b id="msv">' + eur(S.minSave) + '</b></div><input type="range" class="range" data-k="minSave" min="0" max="2" step=".1" value="' + S.minSave + '" aria-label="Économie minimale"><p class="note">Évite de courir dans un autre magasin pour quelques centimes.</p></div>')
      + sec('Budget', '<div class="row2 ctr"><label for="p-bud">Budget par semaine</label><b class="big" id="budv">' + eur(S.budget) + '</b></div><input type="range" class="range" id="p-bud" data-k="budget" min="15" max="400" step="5" value="' + S.budget + '"><div class="note">Conseillé pour votre foyer : <button class="chip sm" data-act="sugg">' + eur(suggest()) + '</button></div>'
        + '<div class="blk"><b>Taille des repas</b>' + single('appetite', APPS) + '</div><div class="li tgl"><span><b>Utiliser tout mon budget</b><br><span class="note">Si le budget est large, Mijote choisit des plats plus complets.</span></span><button class="tg" data-act="fill" role="switch" aria-checked="' + S.fill + '"><i></i></button></div>')
      + sec('Alimentation', '<div class="blk"><b>Régime</b>' + single('diet', DIETS) + '</div><div class="blk"><b>J’évite</b>' + chips('excl', EXCL, S.excl, 1) + '</div><div class="blk"><b>Je ne veux pas de…</b>' + listChips('ban', 1) + '</div><div class="blk"><b>Je veux absolument…</b>' + listChips('want', 1) + '</div>'
        + '<div class="blk"><b>J’aime</b><p class="note">Ces envies sont mises en avant, sans exclure le reste : vous gardez des plats variés.</p>' + chips('likes', LIKES, S.likes) + '</div><div class="blk">' + timeSlider('p-time') + '</div>'
        + (S.dirty ? '<button class="btn tom" data-act="regen">Recomposer les 7 prochains jours</button>' : ''))
      + sec('Prix réels', '<p class="note">Les prix viennent d’Open Prices (Open Food Facts) : des prix relevés en magasin par les utilisateurs, avec la photo du produit. Quand un article a été relevé dans votre enseigne, Mijote affiche <b>ce paquet précis</b>, sa photo et son prix. Sinon : prix au kilo relevé, prix moyen INSEE, puis estimation. Mise à jour : ' + (prodDate() ? D(prodDate()).toLocaleDateString('fr-FR', { day: 'numeric', month: 'long', year: 'numeric' }) : 'jamais') + '.</p>'
        + '<div id="sync">' + syncUI() + '</div><div class="li tgl"><span><b>Mise à jour automatique chaque semaine</b></span><button class="tg" data-act="auto" role="switch" aria-checked="' + S.autoSync + '"><i></i></button></div>')
      + sec('Partager mes prix', shareStatus())
      + (cloud && cloud.email ? sec('Mon compte', '<div class="li"><span>Connecté</span><span class="note">' + esc(cloud.email) + '</span></div><div class="li"><span>Synchronisation</span><span class="note" id="syncstate">Enregistré dans votre compte</span></div><button class="btn soft" data-act="logoutacct">Se déconnecter</button>') : '')
      + sec('À propos', '<div class="li"><span>Mijote 3.0</span><span class="note">Gratuit, sans pub</span></div><div class="li"><span>' + R.length.toLocaleString('fr-FR') + ' recettes</span><span class="note">Prix : Open Prices (ODbL), INSEE</span></div>')
      + '<button class="btn soft danger" data-act="reset">Recommencer depuis le début</button></div></div>';
  }

  /* ----- Bienvenue ----- */
  const ONB = 7;
  function vOnb() {
    const st = S.onb;
    if (st === 0) {
      const demo = R.find(r => r.n === 'Saumon, riz et brocoli') || R[0];
      return '<div class="onb welcome"><div class="art">' + plate(demo, true) + '</div><div class="brand"><span class="navlogo"></span>Mijote</div><h1>Qu’est-ce qu’on mange ?</h1><p class="lead">Vos repas planifiés sur le calendrier, une liste de courses avec les vrais prix de vos magasins, et des idées pour finir le frigo.</p><button class="btn tom" data-act="next">Commencer</button>' + (cloud ? '<button class="btn soft" data-act="fjoin">' + ic.users + 'J’ai un code de foyer</button><p class="hint">Quelqu’un vous a invité ? Entrez son code pour retrouver directement ses repas et sa liste de courses.</p>' : '') + '</div>';
    }
    if (st === ONB) return '<div class="onb"><div class="cook"><div class="pot"></div><h1>On compose vos repas…</h1><p class="note">Recettes, budget et liste de courses</p></div></div>';
    let body = '', can = true;
    if (st === 1) body = '<h1>Pour combien cuisinez-vous ?</h1><p class="lead">Les quantités et la liste de courses s’adaptent.</p><div class="big"><button data-act="inc" data-v="-1" aria-label="Moins">−</button><b>' + S.pers + '</b><button data-act="inc" data-v="1" aria-label="Plus">+</button></div><p class="hint">' + (S.pers > 1 ? 'personnes' : 'personne') + '</p>';
    if (st === 2) { can = nSel() > 0; body = '<h1>Vos repas habituels</h1><p class="lead">Ceux que Mijote remplit automatiquement chaque semaine.</p>' + grid(); }
    if (st === 3) { can = S.stores.length > 0; body = '<h1>Où faites-vous vos courses ?</h1><p class="lead">Choisissez un ou plusieurs magasins : Mijote prend le meilleur prix pour chaque article.</p>' + storeChips(); }
    if (st === 4) { if (!S.budgetSet) S.budget = suggest(); body = '<h1>Quel budget par semaine ?</h1><p class="lead">Mijote compose des repas qui le respectent.</p><div class="money" id="budv">' + eur(S.budget) + '</div><input type="range" class="range" data-k="budget" min="15" max="400" step="5" value="' + S.budget + '" aria-label="Budget"><p class="hint">Conseillé : <button class="chip sm" data-act="sugg">' + eur(suggest()) + '</button></p><p class="lead">Taille des repas</p>' + single('appetite', APPS); }
    if (st === 5) body = '<h1>Comment mangez-vous ?</h1><div class="opts">' + DIETS.map(([v, l, d]) => '<button class="opt" data-act="set" data-k="diet" data-v="' + v + '" aria-pressed="' + (S.diet === v) + '"><span>' + l + (d ? '<small>' + d + '</small>' : '') + '</span><span class="ck"></span></button>').join('') + '</div><p class="lead">Ce que vous évitez</p>' + chips('excl', EXCL, S.excl, 1) + '<p class="lead">Autre chose ?</p>' + listChips('ban', 1);
    if (st === 6) body = '<h1>Qu’est-ce qui vous fait envie ?</h1><p class="lead">Facultatif : ces envies seront plus fréquentes, sans faire disparaître le reste.</p>' + chips('likes', LIKES, S.likes) + '<p class="lead">Ce que vous voulez absolument</p>' + listChips('want', 1) + '<div class="blk">' + timeSlider('o-time') + '</div>';
    return '<div class="onb"><div class="bar"><button class="ib" data-act="prev" aria-label="Retour">' + ic.back + '</button><div class="track"><i style="width:' + (st / (ONB - 1) * 100) + '%"></i></div></div><div class="body">' + body + '</div><button class="btn tom" data-act="next"' + (can ? '' : ' disabled') + '>' + (st === ONB - 1 ? 'Composer mes repas' : 'Continuer') + '</button></div>';
  }

  /* =================== feuilles =================== */
  function openSheet(html, full) {
    const sh = $('sheet'); sh.innerHTML = html; sh.classList.toggle('full', !!full); sh.scrollTop = 0;
    requestAnimationFrame(() => { sh.classList.add('on'); $('veil').classList.add('on'); });
  }
  function closeSheet() { $('sheet').classList.remove('on'); $('veil').classList.remove('on'); sheetCtx = null; }
  const isOpen = () => $('sheet').classList.contains('on');
  const grabber = '<div class="grab"></div>';

  /* ----- fiche recette complète ----- */
  let rp = 2;
  function showRecipe(id, ctx) {
    const r = RB[id]; if (!r) return; ctx = ctx || {};
    if (!sheetCtx || sheetCtx.kind !== 'rec' || sheetCtx.id !== id) rp = ctx.ev ? (S.events.find(e => e.id === ctx.ev) || { guests: S.pers }).guests : S.pers;
    sheetCtx = Object.assign({ kind: 'rec', id }, ctx);
    const det = DETAILS ? DETAILS(r, rp * (ctx.ev ? 1 : ap())) : { prep: r.t, cook: 0, diff: '', mise: [], tools: [], tips: [], keep: '', steps: r.steps };
    const n = rp * (ctx.ev ? 1 : ap()), w = ctx.slot ? S.plan[ctx.slot] : null, fav = S.favs.includes(id);
    let bar;
    if (ctx.slot && w) bar = '<div class="row2"><button class="btn soft" data-act="swap" data-s="' + ctx.slot + '">' + ic.swap + 'Changer</button><button class="btn ' + (w.lock ? 'soft' : 'tom') + '" data-act="lock" data-s="' + ctx.slot + '">' + ic.lock + (w.lock ? 'Gardé' : 'Garder') + '</button></div>';
    else if (ctx.ev) bar = '<div class="row2"><button class="btn soft" data-act="close">Retour</button><button class="btn tom" data-act="evswap" data-v="' + ctx.ev + '" data-k="' + ctx.course + '">' + ic.swap + 'Changer</button></div>';
    else bar = '<div class="' + (r.mine ? 'row2' : '') + '">' + (r.mine ? '<button class="btn soft" data-act="edit" data-v="' + r.id + '">Modifier</button>' : '') + '<button class="btn tom" data-act="addplanrec" data-v="' + r.id + '">' + ic.cal + 'Ajouter au planning</button></div>';
    const ingRow = ([k, q]) => { const x = I[k]; if (x.pl) return '<li><span class="pimg ph sm" style="background:' + mix(x.col, dark() ? '#1d1b18' : '#fff', .55) + '"></span><span>' + esc(x.n) + '</span><span class="note">au placard</span></li>'; const o = bestFor(k, q * n); return '<li>' + pimg(o, k, 'sm') + '<span>' + esc(x.n) + (o.prod ? '<small>' + prodLine(o) + '</small>' : '') + '</span><b>' + fmt(x.u, q * n) + '</b></li>'; };
    openSheet('<div class="hero">' + plate(r, true) + '<button class="ib" data-act="close" aria-label="Fermer">' + ic.back + '</button><button class="ib fv' + (fav ? ' on' : '') + '" data-act="fav" data-v="' + id + '" aria-label="' + (fav ? 'Retirer des favoris' : 'Ajouter aux favoris') + '">' + ic.heart + '</button></div>'
      + '<div class="rbody"><span class="slot s-' + ({ p: 'din', d: 'pdj', e: 'dej', s: 'ev', a: 'ap' }[r.type]) + '">' + TYPES[r.type] + (r.mine ? ' · Ma recette' : '') + '</span><h1>' + esc(r.n) + '</h1>'
      + (det.intro ? '<p class="intro">' + esc(det.intro) + '</p>' : '') + '<div class="facts"><div><span>Préparation</span><b>' + det.prep + ' min</b></div><div><span>Cuisson</span><b>' + (det.cook ? det.cook + ' min' : '—') + '</b></div><div><span>Difficulté</span><b>' + (det.diff || '—') + '</b></div><div><span>Coût</span><b>' + eur(dishCost(r, n)) + '</b></div></div>'
      + (det.steps.length > 1 ? '<button class="btn tom cookbtn" data-act="cook" data-v="' + id + '">' + ic.chef + 'Mode cuisine : pas à pas, écran allumé, minuteurs</button>' : '') + '<div class="rcols"><div><div class="bh"><h3>Ingrédients</h3><div class="step sm"><button data-act="rp" data-v="-1" aria-label="Moins de parts">−</button><b>' + rp + ' pers.</b><button data-act="rp" data-v="1" aria-label="Plus de parts">+</button></div></div><ul class="ing">' + r.ing.map(ingRow).join('') + '</ul>'
      + (det.tools.length ? '<h3>Ustensiles</h3><div class="chips">' + det.tools.map(t => '<span class="chip ro">' + t + '</span>').join('') + '</div>' : '') + '</div><div>'
      + (det.mise.length ? '<h3>' + ic.knife + 'Mise en place</h3><ul class="mise">' + det.mise.map(x => '<li>' + esc(x) + '.</li>').join('') + '</ul>' : '')
      + '<h3>' + ic.chef + 'Préparation</h3>' + (det.steps.length ? '<ol class="steps">' + det.steps.map((x, i) => '<li><button class="stp" data-act="stepdone" aria-pressed="false" aria-label="Étape ' + (i + 1) + ' faite">' + (i + 1) + '</button><span>' + esc(x) + '</span></li>').join('') + '</ol>' : '<p class="note">Pas d’étapes écrites pour cette recette.</p>')
      + (det.tips.length ? '<div class="tipbox">' + ic.bulb + '<div><b>Astuce</b>' + det.tips.map(t => '<p>' + t + '</p>').join('') + '</div></div>' : '')
      + (det.keep ? '<div class="tipbox keep">' + ic.box + '<div><b>Conservation</b><p>' + det.keep + '</p></div></div>' : '') + '</div></div></div>'
      + '<div class="rbar">' + bar + '</div>', true);
  }

  /* ----- changer un plat ----- */
  function altList(type, excludeId, q, act, extra) {
    const qq = norm(q || ''), near = new Set(Object.values(S.plan).map(w => w.id));
    const list = R.filter(r => r.type === type && ok(r) && r.id !== excludeId && (!qq || norm(r.n).includes(qq)))
      .map(r => ({ r, c: dishCost(r), m: (r.likes.some(l => S.likes.includes(l)) ? 1 : 0) + (S.favs.includes(r.id) ? 2 : 0) - (near.has(r.id) ? 1 : 0) + seed(r.id + today())() }))
      .sort((a, b) => qq ? a.r.n.length - b.r.n.length : b.m - a.m).slice(0, 50);
    return list.length ? list.map(a => '<button class="alt" data-act="' + act + '" data-v="' + a.r.id + '"' + (extra || '') + '>' + thumb(a.r) + '<span class="mt"><b>' + esc(a.r.n) + '</b><span class="mm"><span>' + ic.clock + a.r.t + ' min</span></span></span><span class="pr">' + eur(a.c) + '</span></button>').join('') : '<p class="note">Aucune recette trouvée.</p>';
  }
  function showSwap(slot) {
    const cur = RB[S.plan[slot].id]; sheetCtx = { kind: 'swap', slot, type: cur.type, ex: cur.id };
    openSheet(grabber + '<div class="sh"><h2>Un plat ne vous dit rien ?</h2><p class="note">Remplacer « ' + esc(cur.n) + ' » · ' + esc(relDay(pdate(slot))) + '</p><button class="btn soft" data-act="autopick" data-s="' + slot + '">' + ic.spark + 'Laisser Mijote choisir</button><div class="search">' + ic.search + '<input id="q" placeholder="Rechercher une recette" autocomplete="off" aria-label="Rechercher"></div><div id="alts">' + altList(cur.type, cur.id, '', 'pick', ' data-s="' + slot + '"') + '</div></div>');
  }
  /* ----- ajouter un repas à une date ----- */
  function showAddMeal(d, m) {
    sheetCtx = { kind: 'addmeal', d, m: m || 'din' };
    const c = sheetCtx, type = c.m === 'pdj' ? 'd' : 'p';
    openSheet(grabber + '<div class="sh"><h2>Ajouter un repas</h2><div class="row2"><label class="fld">Date<input type="date" class="inp" id="am-d" value="' + c.d + '"></label><div class="fld">Repas<div class="seg">' + SLOTK.map((x, i) => '<button data-act="amslot" data-v="' + x + '" aria-pressed="' + (c.m === x) + '">' + SLOTL[i] + '</button>').join('') + '</div></div></div>'
      + '<button class="btn tom" data-act="amauto">' + ic.spark + 'Laisser Mijote choisir</button><div class="search">' + ic.search + '<input id="q" placeholder="Ou cherchez une recette" autocomplete="off" aria-label="Rechercher"></div><div id="alts">' + altList(type, null, '', 'ampick') + '</div></div>');
  }
  function showPlanRec(id) {
    const r = RB[id]; sheetCtx = { kind: 'planrec', id, m: r.type === 'd' ? 'pdj' : 'din' };
    openSheet(grabber + '<div class="sh"><h2>Ajouter au planning</h2><p class="note">« ' + esc(r.n) + ' »</p><div class="row2"><label class="fld">Date<input type="date" class="inp" id="pr-d" value="' + today() + '"></label><div class="fld">Repas<div class="seg">' + SLOTK.map((x, i) => '<button data-act="prslot" data-v="' + x + '" aria-pressed="' + (sheetCtx.m === x) + '">' + SLOTL[i] + '</button>').join('') + '</div></div></div><p class="note" id="pr-cur"></p><button class="btn tom" data-act="prgo">' + ic.check + 'Ajouter</button></div>');
    updPrCur();
  }
  function updPrCur() { const el = $('pr-cur'), d = $('pr-d'); if (!el || !d) return; const k = pkey(d.value, sheetCtx.m); el.textContent = validPlan(k) ? 'Remplacera « ' + RB[S.plan[k].id].n + ' ».' : 'Rien de prévu sur ce repas.'; }
  /* ----- planifier une période ----- */
  function showPlanRange() {
    sheetCtx = { kind: 'range' };
    const a = S.view < today() ? today() : S.view;
    openSheet(grabber + '<div class="sh"><h2>Planifier une période</h2><p class="note">Mijote remplit vos repas habituels sur ces dates, selon vos goûts et votre budget (' + eur(S.budget) + ' par semaine).</p>'
      + '<div class="chips">' + [[7, '1 semaine'], [14, '2 semaines'], [28, '4 semaines']].map(([n, l]) => '<button class="chip" data-act="rangeq" data-v="' + n + '">' + l + '</button>').join('') + '</div>'
      + '<div class="row2"><label class="fld">Du<input type="date" class="inp" id="rg-a" value="' + a + '"></label><label class="fld">Au<input type="date" class="inp" id="rg-b" value="' + addD(a, 6) + '"></label></div>'
      + '<div class="opts"><button class="opt" data-act="rgmode" data-v="empty" aria-pressed="true"><span>Compléter<small>Garder tous les repas déjà prévus</small></span><span class="ck"></span></button><button class="opt" data-act="rgmode" data-v="all" aria-pressed="false"><span>Tout recomposer<small>Sauf les plats que vous avez gardés</small></span><span class="ck"></span></button></div>'
      + '<p class="err" id="rg-e"></p><button class="btn tom" data-act="rangego">' + ic.spark + 'Planifier</button></div>');
    sheetCtx.mode = 'empty';
  }

  /* ----- événements ----- */
  const EVP = [['Anniversaire', 'din', ['a', 'p', 's']], ['Repas de famille', 'dej', ['e', 'p', 's']], ['Noël', 'din', ['a', 'e', 'p', 's']], ['Réveillon', 'din', ['a', 'e', 'p', 's']], ['Apéro entre amis', 'din', ['a']], ['Brunch', 'dej', ['d', 's']], ['Dîner en amoureux', 'din', ['e', 'p', 's']], ['Barbecue', 'dej', ['a', 'p', 's']]];
  const COURSES = [['a', 'Apéritif'], ['e', 'Entrée'], ['p', 'Plat'], ['s', 'Dessert'], ['d', 'Brunch salé-sucré']];
  let evDraft = null;
  function showNewEvent(d) {
    evDraft = evDraft && !d ? evDraft : { name: '', date: d || addD(today(), 7), slot: 'din', guests: Math.max(4, S.pers), kinds: ['a', 'p', 's'] };
    sheetCtx = { kind: 'newev' }; const e = evDraft;
    openSheet(grabber + '<div class="sh"><h2>Nouvel événement</h2><div class="chips">' + EVP.map(([n], i) => '<button class="chip" data-act="evpreset" data-v="' + i + '" aria-pressed="' + (e.name === n) + '">' + n + '</button>').join('') + '</div>'
      + '<label class="fld">Nom<input class="inp" id="ev-n" value="' + esc(e.name) + '" placeholder="Ex. Anniversaire de Léa" autocomplete="off"></label>'
      + '<div class="row2"><label class="fld">Date<input type="date" class="inp" id="ev-d" value="' + e.date + '"></label><div class="fld">Moment<div class="seg">' + [['dej', 'Midi'], ['din', 'Soir']].map(([v, l]) => '<button data-act="evslot" data-v="' + v + '" aria-pressed="' + (e.slot === v) + '">' + l + '</button>').join('') + '</div></div></div>'
      + '<div class="li"><span>Invités (vous compris)</span><div class="step"><button data-act="evg" data-v="-1" aria-label="Moins">−</button><b>' + e.guests + '</b><button data-act="evg" data-v="1" aria-label="Plus">+</button></div></div>'
      + '<div class="fld">Au menu<div class="chips">' + COURSES.map(([v, l]) => '<button class="chip" data-act="evk" data-v="' + v + '" aria-pressed="' + e.kinds.includes(v) + '">' + l + '</button>').join('') + '</div></div>'
      + '<p class="err" id="ev-e"></p><button class="btn tom" data-act="evcreate">' + ic.spark + 'Créer le menu</button></div>');
  }
  const grabEv = () => { if (!evDraft || !$('ev-n')) return; evDraft.name = $('ev-n').value; evDraft.date = $('ev-d').value || evDraft.date; };
  function pickCourse(type, avoid, festive) {
    let L = R.filter(r => r.type === type && ok(r) && !avoid.has(r.id));
    if (festive && type === 'p') { const f = L.filter(r => r.t >= 35 || r.hand); if (f.length > 20) L = f; }
    return L.length ? wpick(L, Math.random).id : null;
  }
  function makeMenu(e) { const avoid = new Set(), m = {}; e.kinds.forEach(k => { const id = pickCourse(k, avoid, true); if (id) { m[k] = id; avoid.add(id); } }); return m; }
  function showEvent(id) {
    const e = S.events.find(x => x.id === id); if (!e) return; sheetCtx = { kind: 'ev', id };
    const L = COURSES.filter(([k]) => e.menu[k] && RB[e.menu[k]]), tot = L.reduce((s, [k]) => s + dishCost(RB[e.menu[k]], e.guests), 0);
    openSheet(grabber + '<div class="sh"><span class="slot s-ev">' + esc(dLong(e.date)) + ' · ' + SLOTN[e.slot] + '</span><h2>' + esc(e.name) + '</h2>'
      + '<div class="li"><span>Invités</span><div class="step"><button data-act="evgg" data-v="-1" aria-label="Moins">−</button><b>' + e.guests + '</b><button data-act="evgg" data-v="1" aria-label="Plus">+</button></div></div>'
      + '<div class="menu">' + L.map(([k, l]) => { const r = RB[e.menu[k]]; return '<div class="course"><p class="eyebrow">' + l + '</p><div class="alt"><button class="altm" data-act="evrec" data-v="' + e.id + '" data-k="' + k + '">' + thumb(r) + '<span class="mt"><b>' + esc(r.n) + '</b><span class="mm">' + meta(r, e.guests) + '</span></span></button><button class="sw" data-act="evswap" data-v="' + e.id + '" data-k="' + k + '" aria-label="Changer">' + ic.swap + '</button></div></div>'; }).join('') + '</div>'
      + '<div class="li tot"><span>Coût du menu pour ' + e.guests + '</span><b>' + eur(tot) + '</b></div>'
      + '<p class="note">Les ingrédients sont ajoutés à la liste de courses quand la date est dans la période choisie.</p>'
      + '<div class="row2"><button class="btn soft" data-act="evregen" data-v="' + e.id + '">' + ic.redo + 'Autre menu</button><button class="btn soft" data-act="evshop" data-v="' + e.id + '">' + ic.cart + 'Voir les courses</button></div>'
      + '<button class="btn soft danger" data-act="evdel" data-v="' + e.id + '">' + ic.trash + 'Supprimer l’événement</button></div>');
  }
  function showEvSwap(eid, k) {
    const e = S.events.find(x => x.id === eid); sheetCtx = { kind: 'evswap', id: eid, k, type: k, ex: e.menu[k] };
    openSheet(grabber + '<div class="sh"><h2>' + (COURSES.find(c => c[0] === k) || [0, ''])[1] + ' : autre idée</h2><div class="search">' + ic.search + '<input id="q" placeholder="Rechercher" autocomplete="off" aria-label="Rechercher"></div><div id="alts">' + altList(k, e.menu[k], '', 'evpick') + '</div></div>');
  }

  /* ----- prix d’un article, enseigne par enseigne ----- */
  function showPrice(k) {
    const x = I[k], [a, b] = periodRange(), need = needs(portionsIn(a, b))[k] || x.pq, best = bestFor(k, need);
    sheetCtx = { kind: 'price', k };
    const P = prodData()[k] || {}, unitL = x.u === 'g' ? 'kg' : x.u === 'ml' ? 'L' : 'pièce';
    const rows = S.stores.map(st => { const o = offerAt(k, st), packs = Math.max(1, Math.ceil(need / o.pq - 1e-9));
      return '<div class="offer' + (st === best.store ? ' best' : '') + '">' + pimg(o, k) + '<div class="ot"><b>' + esc(st) + (st === best.store ? ' <span class="badge-ok">Choisi</span>' : '') + '</b>' + (o.prod ? '<span>' + prodLine(o) + '</span>' : o.per ? '<span>' + eur(o.per) + ' / ' + unitL + (o.n ? ' · ' + o.n + ' relevés' : '') + '</span>' : '') + srcTag(o)
        + (o.prod ? '<span class="note">' + eur(o.pp) + ' le paquet · ' + o.prod.n + ' relevé' + (o.prod.n > 1 ? 's' : '') + ' · code ' + esc(o.prod.code) + '</span>' : '') + '</div><b class="op">' + eur(packs * o.pp) + '<small>' + packs + ' × ' + eur(o.pp) + '</small></b></div>'; }).join('');
    const tags = S.stores.map(st => P.tag && P.tag[st] ? [st, P.tag[st]] : null).filter(Boolean);
    openSheet(grabber + '<div class="sh"><h2>' + esc(x.n) + '</h2><p class="note">Pour ' + fmt(x.u, need) + ' ' + periodLabel() + '. Quand un produit précis a été relevé dans une enseigne, sa photo et son prix sont ceux de ce paquet.</p>' + rows
      + (tags.length ? '<h3>Étiquettes relevées en rayon</h3><div class="tags">' + tags.map(([st, t]) => '<figure><img src="' + esc(t.img) + '" alt="Étiquette ' + esc(st) + '" loading="lazy" referrerpolicy="no-referrer"><figcaption>' + esc(st) + ' · ' + eur(t.price) + (t.per === 'KILOGRAM' ? ' / kg' : '') + ' · ' + esc(dShort(t.date)) + '</figcaption></figure>').join('') + '</div>' : '')
      + '<form id="pricef" class="fld"><label for="myp">Le prix que vous payez pour un paquet de ' + sizeLbl(x.u, x.pq) + '</label><div class="addbar"><input class="inp" id="myp" inputmode="decimal" autocomplete="off" placeholder="Ex. ' + (x.pp).toFixed(2).replace('.', ',') + '" value="' + (S.myPrices[k] || '') + '"><button class="btn tom">Enregistrer</button></div></form>'
      + (S.myPrices[k] ? '<button class="btn soft" data-act="clearprice" data-v="' + k + '">Revenir aux prix relevés</button>' : '')
      + '<div class="sharebox"><b>Faites-en profiter tout le monde</b><p class="note">Envoyez ce prix à Open Prices avec une photo de l’étiquette ou du ticket.</p><button class="btn soft" data-act="sharestart" data-v="' + k + '">' + ic.share + 'Partager ce prix</button></div></div>');
  }

  /* ----- liste « je veux / je ne veux pas » ----- */
  let pickKind = 'ban', pickHits = [];
  function searchItems(q) {
    q = norm(q.trim()); const have = new Set(S[pickKind].map(b => b.t + ':' + b.k)), out = [];
    const add = (t, k, label, sub) => { if (!have.has(t + ':' + k)) out.push({ t, k, label, sub }); };
    GROUPS.forEach(g => { if (!q || norm(g[1]).includes(q)) add('grp', g[0], g[1], 'Famille'); });
    if (q) {
      Object.keys(I).forEach(k => { if ((pickKind === 'ban' || !I[k].pl) && norm(I[k].n).includes(q)) add('ing', k, I[k].n, 'Ingrédient'); });
      R.filter(r => norm(r.n).includes(q)).slice(0, 8).forEach(r => add('rec', r.id, r.n, TYPES[r.type]));
      if (q.length >= 2) add('txt', q, 'Tout ce qui contient « ' + q + ' »', 'Mot libre');
    }
    return out.slice(0, 30);
  }
  const pickHtml = q => { pickHits = searchItems(q || ''); return pickHits.length ? pickHits.map((x, i) => '<button class="alt simple" data-act="padd" data-v="' + i + '"><span class="mt"><b>' + esc(x.label) + '</b><span class="note">' + x.sub + '</span></span><span class="note">Ajouter</span></button>').join('') : '<p class="note">Aucun résultat.</p>'; };
  function showPick(kind) {
    pickKind = kind; sheetCtx = { kind: 'pick' };
    openSheet(grabber + '<div class="sh"><h2>' + (kind === 'ban' ? 'Ce que vous ne voulez pas' : 'Ce que vous voulez absolument') + '</h2><p class="note">' + (kind === 'ban' ? 'Aucun plat qui en contient ne sera proposé.' : 'Mijote le met au menu si c’est possible.') + '</p><div class="search">' + ic.search + '<input id="pk" placeholder="Ingrédient, famille, plat…" autocomplete="off" aria-label="Rechercher"></div><div id="pkc">' + listChips(kind) + '</div><div id="pkr">' + pickHtml('') + '</div><button class="btn tom" data-act="close">Terminé</button></div>');
  }
  const refreshPick = () => { if (sheetCtx && sheetCtx.kind === 'pick') { const c = $('pkc'), r = $('pkr'), q = $('pk'); if (c) c.innerHTML = listChips(pickKind); if (r) r.innerHTML = pickHtml(q ? q.value : ''); } };

  /* ----- créer ou modifier une recette ----- */
  let draft = null;
  const UNITS = { g: 'g', ml: 'ml', pc: 'pièce(s)' };
  function grab() {
    if (!draft || !$('ed-n')) return;
    draft.n = $('ed-n').value; draft.t = +$('ed-t').value || 0; draft.steps = $('ed-s').value;
    document.querySelectorAll('[data-edq]').forEach(el => { const i = +el.dataset.edq, v = parseFloat(String(el.value).replace(',', '.')); if (draft.ing[i]) draft.ing[i][1] = v > 0 ? v : 0; });
  }
  function editRecipe(id) {
    const m = id ? S.myRecipes.find(x => x.id === id) : null;
    draft = m ? JSON.parse(JSON.stringify(m)) : { id: null, n: rq ? rq.charAt(0).toUpperCase() + rq.slice(1) : '', t: 30, type: 'p', pers: S.pers, likes: [], ing: [], steps: '' };
    if (Array.isArray(draft.steps)) draft.steps = draft.steps.join('\n');
    draft.newIng = null; showEditor();
  }
  function showEditor(focus) {
    const d = draft; sheetCtx = { kind: 'edit' };
    const rows = d.ing.map(([k, q], i) => { const x = I[k]; if (!x) return ''; return '<div class="edrow"><span class="nm"><i class="dot" style="background:' + x.col + '"></i>' + esc(x.n) + '</span>'
      + (x.pl ? '<span class="note">au placard</span>' : '<span class="edq"><input class="inp" data-edq="' + i + '" inputmode="decimal" value="' + String(q).replace('.', ',') + '" aria-label="Quantité de ' + esc(x.n) + '"><span>' + UNITS[x.u] + '</span></span>')
      + '<button type="button" class="del" data-act="edrm" data-v="' + i + '" aria-label="Retirer">×</button></div>'; }).join('');
    const ni = d.newIng;
    openSheet('<div class="edhead"><button class="ib" data-act="close" aria-label="Fermer">' + ic.back + '</button><b>' + (d.id ? 'Modifier la recette' : 'Nouvelle recette') + '</b><span></span></div><div class="rbody form1">'
      + '<label for="ed-n">Nom</label><input class="inp" id="ed-n" value="' + esc(d.n) + '" placeholder="Ex. Lasagnes de mamie" autocomplete="off">'
      + '<label>Type</label><div class="chips">' + Object.entries(TYPES).map(([v, l]) => '<button type="button" class="chip" data-act="edtype" data-v="' + v + '" aria-pressed="' + (d.type === v) + '">' + l + '</button>').join('') + '</div>'
      + '<div class="row2"><div class="form1"><label for="ed-t">Temps (min)</label><input class="inp" id="ed-t" inputmode="numeric" value="' + (d.t || '') + '"></div><div class="form1"><label>Pour</label><div class="step"><button type="button" data-act="edpers" data-v="-1" aria-label="Moins">−</button><b>' + d.pers + '</b><button type="button" data-act="edpers" data-v="1" aria-label="Plus">+</button></div></div></div>'
      + '<label for="ed-i">Ingrédients</label><div class="edlist">' + (rows || '<p class="note">Ajoutez au moins un ingrédient.</p>') + '</div>'
      + '<div class="search">' + ic.plus + '<input id="ed-i" placeholder="Ajouter : tomates, riz, poulet…" autocomplete="off"></div><div id="ed-sug" class="sug"></div>'
      + (ni ? '<div class="sharebox form1"><b>Nouvel ingrédient : ' + esc(ni.n) + '</b><div class="row2"><div class="form1"><label for="ni-u">Vendu en</label><select class="inp" id="ni-u"><option value="g">grammes</option><option value="ml">millilitres</option><option value="pc">pièces</option></select></div><div class="form1"><label for="ni-q">Taille du paquet</label><input class="inp" id="ni-q" inputmode="decimal" placeholder="Ex. 500"></div></div><label for="ni-p">Prix du paquet (€)</label><input class="inp" id="ni-p" inputmode="decimal" placeholder="Ex. 2,50"><button type="button" class="btn soft" data-act="ednewsave">Ajouter cet ingrédient</button></div>' : '')
      + '<label for="ed-s">Étapes (une par ligne)</label><textarea id="ed-s" class="inp" placeholder="Faire revenir les oignons.&#10;Ajouter…">' + esc(d.steps) + '</textarea>'
      + '<label>Style</label><div class="chips">' + LIKES.map(([v, l]) => '<button type="button" class="chip" data-act="edlike" data-v="' + v + '" aria-pressed="' + d.likes.includes(v) + '">' + l + '</button>').join('') + '</div>'
      + '<p class="err" id="ed-e"></p></div><div class="rbar"><div class="' + (d.id ? 'row2' : '') + '">' + (d.id ? '<button class="btn soft" data-act="eddel">Supprimer</button>' : '') + '<button class="btn tom" data-act="edsave">Enregistrer</button></div></div>', true);
    if (focus) setTimeout(() => { const el = $(focus); if (el) el.focus(); }, 50);
  }
  function suggestIng(q) {
    const w = norm(q).trim(); if (!w) return '';
    const hits = Object.keys(I).filter(k => norm(I[k].n).includes(w)).sort((a, b) => norm(I[a].n).indexOf(w) - norm(I[b].n).indexOf(w)).slice(0, 7);
    return hits.map(k => '<button type="button" class="sugi" data-act="edadd" data-v="' + k + '"><i class="dot" style="background:' + I[k].col + '"></i>' + esc(I[k].n) + '<span class="note">' + (I[k].pl ? 'placard' : I[k].a) + '</span></button>').join('')
      + '<button type="button" class="sugi" data-act="ednew"><b>+ Nouvel ingrédient « ' + esc(q.trim()) + ' »</b></button>';
  }
  function saveRecipe() {
    grab(); const d = draft, e = $('ed-e');
    d.n = (d.n || '').trim();
    if (!d.n) { e.textContent = 'Donnez un nom à la recette.'; $('ed-n').focus(); return; }
    const ing = d.ing.filter(([k, q]) => I[k] && (I[k].pl || q > 0));
    if (!ing.length) { e.textContent = 'Ajoutez au moins un ingrédient avec sa quantité.'; return; }
    const rec = { id: d.id || 'u' + Date.now().toString(36), n: d.n, t: Math.max(1, d.t || 30), type: d.type, pers: d.pers, likes: d.likes, ing, steps: String(d.steps || '').split('\n').map(x => x.trim()).filter(Boolean) };
    const i = S.myRecipes.findIndex(x => x.id === rec.id); if (i >= 0) S.myRecipes[i] = rec; else S.myRecipes.push(rec);
    loadMine(); draft = null; render(); showRecipe(rec.id); toast(i >= 0 ? 'Recette modifiée' : 'Recette créée');
  }

  /* ----- mode cuisine : une étape à la fois, écran allumé, minuteurs ----- */
  let cook = null, wakeLock = null, timers = [], timerTick = 0;
  async function keepAwake(on) {
    try { if (on && 'wakeLock' in navigator) { wakeLock = await navigator.wakeLock.request('screen'); } else if (!on && wakeLock) { await wakeLock.release(); wakeLock = null; } } catch (e) { }
    const P = window.Capacitor && window.Capacitor.Plugins; try { if (P && P.KeepAwake) on ? P.KeepAwake.keepAwake() : P.KeepAwake.allowSleep(); } catch (e) { }
  }
  document.addEventListener('visibilitychange', () => { if (cook && document.visibilityState === 'visible') keepAwake(true); });
  const durOf = s => { const m = s.match(/(\d+)\s*h\s*(\d+)?/); if (m && /\d\s*h\b|\d\s*h\s*\d/.test(s)) return (+m[1] * 60 + +(m[2] || 0)); const x = s.match(/(\d+)\s*(?:à\s*(\d+)\s*)?min/); return x ? +(x[2] || x[1]) : 0; };
  const mmss = t => { t = Math.max(0, Math.ceil(t)); const h = Math.floor(t / 3600), m = Math.floor(t % 3600 / 60), s = t % 60; return (h ? h + ':' + String(m).padStart(2, '0') : m) + ':' + String(s).padStart(2, '0'); };
  function beep() {
    try { const A = new (window.AudioContext || window.webkitAudioContext)(); [0, .4, .8].forEach(d => { const o = A.createOscillator(), g = A.createGain(); o.frequency.value = 880; o.connect(g); g.connect(A.destination); g.gain.setValueAtTime(.3, A.currentTime + d); g.gain.exponentialRampToValueAtTime(.001, A.currentTime + d + .35); o.start(A.currentTime + d); o.stop(A.currentTime + d + .36); }); } catch (e) { }
    try { navigator.vibrate && navigator.vibrate([300, 150, 300, 150, 300]); } catch (e) { }
  }
  function tick() {
    const now = Date.now(); let changed = false;
    timers.forEach(t => { if (!t.done && now >= t.end) { t.done = true; changed = true; beep(); toast('⏰ ' + t.label + ' : c’est prêt !'); } });
    const bar = $('tbar'); if (bar) bar.innerHTML = timerBar();
    if (!timers.some(t => !t.done)) { clearInterval(timerTick); timerTick = 0; }
    if (changed && cook) drawCook();
  }
  const timerBar = () => timers.map((t, i) => '<button class="tmr' + (t.done ? ' done' : '') + '" data-act="tmrdel" data-v="' + i + '">' + ic.clock + '<b>' + (t.done ? 'Terminé' : mmss((t.end - Date.now()) / 1000)) + '</b><span>' + esc(t.label) + ' ×</span></button>').join('');
  function startTimer(min, label) { timers.push({ end: Date.now() + min * 60000, label, done: false }); if (!timerTick) timerTick = setInterval(tick, 500); tick(); }
  function showCook(id, n) {
    const r = RB[id]; const det = DETAILS ? DETAILS(r, n) : { steps: r.steps };
    cook = { id, n, i: 0, steps: det.steps, ing: r.ing, showIng: false }; keepAwake(true); drawCook();
  }
  function drawCook() {
    const c = cook, r = RB[c.id], s = c.steps[c.i], d = durOf(s), last = c.i === c.steps.length - 1;
    const hl = esc(s).replace(/(\d+\s*(?:à\s*\d+\s*)?(?:min|h\b)|\d{3}\s*°C(?:\s*\((?:th\.|thermostat)\s*[\d-]+\))?|feu (?:doux|moyen-vif|moyen|vif|très vif|très doux))/g, '<mark>$1</mark>');
    openSheet('<div class="cookm"><div class="ch"><button class="ib" data-act="cookx" aria-label="Quitter le mode cuisine">' + ic.back + '</button><div><p class="eyebrow">Étape ' + (c.i + 1) + ' sur ' + c.steps.length + '</p><b>' + esc(r.n) + '</b></div><button class="ib" data-act="cooking" aria-label="Ingrédients">' + ic.cart + '</button></div>'
      + '<div class="track"><i style="width:' + ((c.i + 1) / c.steps.length * 100) + '%"></i></div>'
      + (c.showIng ? '<ul class="ing cooking">' + c.ing.map(([k, q]) => '<li><span>' + esc(I[k].n) + '</span><b>' + (I[k].pl ? 'placard' : fmt(I[k].u, q * c.n)) + '</b></li>').join('') + '</ul>' : '')
      + '<div class="cstep"><span class="cnum">' + (c.i + 1) + '</span><p>' + hl + '</p>' + (d ? '<button class="btn soft ctimer" data-act="cooktmr" data-v="' + d + '">' + ic.clock + 'Lancer un minuteur de ' + (d >= 60 ? Math.floor(d / 60) + ' h ' + (d % 60 ? d % 60 + ' min' : '') : d + ' min') + '</button>' : '') + '</div>'
      + '<div id="tbar" class="tbar">' + timerBar() + '</div>'
      + '<div class="cnav"><button class="btn soft" data-act="cookprev"' + (c.i ? '' : ' disabled') + '>' + ic.back + 'Précédente</button><button class="btn tom" data-act="' + (last ? 'cookend' : 'cooknext') + '">' + (last ? ic.check + 'Terminé, bon appétit !' : 'Suivante' + ic.next) + '</button></div></div>', true);
  }
  function endCook() { cook = null; keepAwake(false); }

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

  /* =================== foyers : plusieurs foyers, partagés par code =================== */
  // ce qui appartient au foyer (partagé) ; le reste (favoris, compte Open Prices, onglet…) reste personnel
  const HK = ['plan', 'events', 'checked', 'custom', 'fridge', 'fridgeBuy', 'pers', 'sel', 'budget', 'budgetSet', 'stores', 'minSave', 'diet', 'excl', 'ban', 'want', 'likes', 'maxT', 'appetite', 'fill', 'dirty', 'period', 'myRecipes', 'myIngr', 'myPrices'];
  const FY = cloud && cloud.foyer;
  const pickH = () => { const o = {}; HK.forEach(k => { o[k] = S[k]; }); return JSON.parse(JSON.stringify(o)); };
  function normH() {
    ['excl', 'ban', 'want', 'likes', 'events', 'fridge', 'custom', 'myRecipes'].forEach(k => { if (!Array.isArray(S[k])) S[k] = []; });
    ['plan', 'checked', 'myIngr', 'myPrices'].forEach(k => { if (!S[k] || typeof S[k] !== 'object' || Array.isArray(S[k])) S[k] = {}; });
    if (!S.sel || !Object.keys(S.sel).length) S.sel = defSel();
    if (!Array.isArray(S.stores) || !S.stores.length) S.stores = ['E.Leclerc'];
    if (!S.period || !S.period.mode) S.period = { mode: '7' };
    if (!(S.pers > 0)) S.pers = 2; if (!(S.budget > 0)) S.budget = 50; if (!(S.appetite > 0)) S.appetite = 1;
  }
  let lastH = '', remoteWaiting = null;
  function applyH(h) { if (!h) return; HK.forEach(k => { if (h[k] !== undefined) S[k] = JSON.parse(JSON.stringify(h[k])); }); normH(); loadMine(); resetPrices(); lastH = JSON.stringify(pickH()); }
  const activeF = () => S.active ? S.foyers.find(f => f.id === S.active) : null;
  const foyerName = () => activeF() ? activeF().name : 'Chez moi';
  // à chaque sauvegarde : on envoie au foyer actif seulement ce qui a changé
  onSave = () => { if (!FY || !S.active) return; const j = JSON.stringify(pickH()); if (j === lastH) return; lastH = j; FY.save(S.active, JSON.parse(j)); };
  const editing = () => { const a = document.activeElement; return a && a.matches('input:not([type=checkbox]):not([type=range]),textarea,select'); };
  function listenActive() {
    if (!FY) return;
    FY.listen(S.active, (st, gone) => {
      if (gone) { const f = activeF(); S.foyers = S.foyers.filter(x => x.id !== S.active); toast('Vous ne faites plus partie du foyer « ' + (f ? f.name : '') + ' »'); switchTo(null); return; }
      applyH(st); if (editing() || cook) { remoteWaiting = true; return; } render(); rerenderSheet(); toast('Foyer mis à jour par un autre membre');
    });
  }
  document.addEventListener('focusout', () => setTimeout(() => { if (remoteWaiting && !editing()) { remoteWaiting = null; render(); } }, 50));
  async function switchTo(id) {
    id = id || null;
    if (id === S.active) return;
    try {
      let next = null;
      if (id) { next = await FY.load(id); if (!next) throw new Error('vide'); }
      if (!S.active) S.home = pickH();
      if (id) applyH(next); else { applyH(S.home || {}); S.home = null; }
      S.active = id; listenActive(); closeSheet(); render(); window.scrollTo(0, 0);
      toast('Vous êtes dans « ' + foyerName() + ' »');
    } catch (e) { toast(navigator.onLine === false ? 'Pas de connexion internet' : 'Impossible d’ouvrir ce foyer'); }
  }
  const needCloud = () => { if (FY) return false; toast('Connectez-vous à votre compte pour utiliser les foyers partagés'); return true; };

  /* ----- feuilles ----- */
  function showFoyers() {
    sheetCtx = { kind: 'foyers' };
    const row = (id, name, sub) => '<button class="alt simple foy' + ((id || null) === S.active ? ' on' : '') + '" data-act="fswitch" data-v="' + (id || '') + '"><span class="fic">' + ic.home + '</span><span class="mt"><b>' + esc(name) + '</b><span class="note">' + sub + '</span></span>' + ((id || null) === S.active ? '<span class="badge-ok">Actuel</span>' : '') + '</button>';
    openSheet(grabber + '<div class="sh"><h2>Mes foyers</h2><p class="note">Chaque foyer a son planning, ses courses, son frigo et ses réglages. Partagez-en un avec un code : tout le monde voit les mêmes repas et la même liste.</p>'
      + row(null, 'Chez moi', 'Personnel, rien que pour vous') + S.foyers.map(f => row(f.id, f.name, 'Foyer partagé')).join('')
      + '<div class="row2"><button class="btn soft" data-act="fnew">' + ic.plus + 'Créer un foyer</button><button class="btn soft" data-act="fjoin">' + ic.users + 'J’ai un code</button></div>'
      + (S.active ? '<button class="btn soft" data-act="fmanage">' + ic.gear + 'Gérer « ' + esc(foyerName()) + ' »</button>' : '') + '</div>');
  }
  function showNewFoyer() {
    if (needCloud()) return;
    sheetCtx = { kind: 'fnew', copy: 'settings' };
    openSheet(grabber + '<div class="sh"><h2>Créer un foyer</h2><label class="fld">Nom du foyer<input class="inp" id="fn-n" placeholder="Ex. Chez Mamie, Coloc, Famille Mauger" autocomplete="off" maxlength="40"></label>'
      + '<div class="opts"><button class="opt" data-act="fncopy" data-v="settings" aria-pressed="true"><span>Garder mes réglages<small>Mêmes magasins, budget et goûts, planning vide</small></span><span class="ck"></span></button><button class="opt" data-act="fncopy" data-v="all" aria-pressed="false"><span>Tout copier<small>Réglages, planning, courses et frigo actuels</small></span><span class="ck"></span></button></div>'
      + '<p class="err" id="fn-e"></p><button class="btn tom" data-act="fncreate">' + ic.check + 'Créer et obtenir le code</button></div>');
    setTimeout(() => { const i = $('fn-n'); if (i) i.focus(); }, 350);
  }
  function showJoin(code) {
    if (needCloud()) return;
    sheetCtx = { kind: 'fjoin' };
    openSheet(grabber + '<div class="sh"><h2>Rejoindre un foyer</h2><p class="note">Demandez le code de partage à un membre du foyer : il le trouve dans Profil, rubrique Foyer.</p>'
      + '<form id="joinf" class="form1"><input class="inp code" id="fj-c" placeholder="ABC123" autocomplete="off" autocapitalize="characters" maxlength="8" value="' + esc(code || '') + '" aria-label="Code du foyer"><p class="err" id="fj-e"></p><button class="btn tom" id="fj-b">' + ic.users + 'Rejoindre</button></form></div>');
    setTimeout(() => { const i = $('fj-c'); if (i) i.focus(); }, 350);
  }
  let fInfo = null;
  async function showManage() {
    const f = activeF(); if (!f) return; sheetCtx = { kind: 'fmanage' };
    openSheet(grabber + '<div class="sh"><h2>' + esc(f.name) + '</h2><p class="note">Chargement…</p></div>');
    try { fInfo = await FY.info(f.id); } catch (e) { fInfo = null; }
    if (!sheetCtx || sheetCtx.kind !== 'fmanage') return;
    if (!fInfo) { openSheet(grabber + '<div class="sh"><h2>' + esc(f.name) + '</h2><p class="err">Impossible de charger le foyer (connexion ?).</p></div>'); return; }
    f.code = fInfo.code; f.name = fInfo.name;
    openSheet(grabber + '<div class="sh"><span class="slot s-ev">Foyer partagé</span><h2>' + esc(fInfo.name) + '</h2>'
      + '<div class="codebox"><p class="eyebrow">Code de partage</p><b>' + esc(fInfo.code) + '</b><div class="row2"><button class="btn soft" data-act="fcopy">Copier</button><button class="btn tom" data-act="fshare">' + ic.share + 'Inviter</button></div></div>'
      + '<h3>Membres (' + fInfo.members.length + ')</h3>' + fInfo.members.map(m => '<div class="li"><span>' + ic.user + ' ' + esc(m.name) + (m.me ? ' (vous)' : '') + '</span>' + (m.uid === fInfo.owner ? '<span class="note">Créateur</span>' : '') + '</div>').join('')
      + '<label class="fld">Nom du foyer<div class="addbar"><input class="inp" id="fm-n" value="' + esc(fInfo.name) + '" maxlength="40"><button class="btn soft" data-act="frename">OK</button></div></label>'
      + '<button class="btn soft" data-act="fcode">' + ic.redo + 'Générer un nouveau code</button><p class="note">L’ancien code ne fonctionnera plus. Les membres actuels restent dans le foyer.</p>'
      + '<button class="btn soft danger" data-act="fleave">Quitter ce foyer</button></div>');
  }
  const inviteText = () => { const f = activeF(); return 'Rejoins mon foyer « ' + f.name + ' » sur Mijote pour partager nos repas et la liste de courses. Code : ' + f.code + '\nhttps://kmauger18.github.io/mijote/?foyer=' + f.code; };
  async function inviteShare() {
    const text = inviteText(), P = window.Capacitor && window.Capacitor.Plugins;
    try { if (P && P.Share) { await P.Share.share({ title: 'Mijote', text, dialogTitle: 'Inviter dans le foyer' }); return; } } catch (e) { if (String(e).includes('cancel')) return; }
    try { if (navigator.share) { await navigator.share({ title: 'Mijote', text }); return; } } catch (e) { if (e.name === 'AbortError') return; }
    try { await navigator.clipboard.writeText(text); toast('Invitation copiée'); } catch (e) { }
  }
  async function doJoin() {
    const c = ($('fj-c').value || '').toUpperCase().replace(/[^A-Z0-9]/g, ''), e = $('fj-e'), b = $('fj-b');
    if (c.length !== 6) { e.textContent = 'Le code fait 6 caractères.'; return; }
    const known = S.foyers.find(f => f.code === c); if (known) { switchTo(known.id); return; }
    b.disabled = true; b.textContent = 'Connexion au foyer…'; e.textContent = '';
    try {
      const r = await FY.join(c);
      if (!S.foyers.some(f => f.id === r.id)) S.foyers.push({ id: r.id, name: r.name, code: r.code });
      if (!S.active) S.home = pickH();
      if (r.state) applyH(r.state);
      S.active = r.id; listenActive();
      if (!S.done) { S.done = true; S.tab = 'home'; }
      closeSheet(); render(); window.scrollTo(0, 0); toast('Bienvenue dans « ' + r.name + ' » !');
    } catch (err) { e.textContent = err.message === 'code' || (err.code === 'permission-denied') ? 'Code inconnu. Vérifiez-le auprès du membre qui vous l’a donné.' : navigator.onLine === false ? 'Pas de connexion internet.' : 'Impossible de rejoindre ce foyer. Réessayez.'; b.disabled = false; b.innerHTML = ic.users + 'Rejoindre'; }
  }
  async function doCreate() {
    const n = ($('fn-n').value || '').trim(), e = $('fn-e'), t = document.querySelector('[data-act=fncreate]');
    if (!n) { e.textContent = 'Donnez un nom au foyer.'; $('fn-n').focus(); return; }
    t.disabled = true; t.textContent = 'Création…';
    const h = pickH(); if (sheetCtx.copy !== 'all') { h.plan = {}; h.events = []; h.checked = {}; h.custom = []; h.fridge = []; h.dirty = false; }
    try {
      const r = await FY.create(n, h);
      S.foyers.push({ id: r.id, name: r.name, code: r.code });
      if (!S.active) S.home = pickH();
      applyH(h); S.active = r.id; listenActive(); render(); showManage(); toast('Foyer « ' + n + ' » créé');
    } catch (err) { e.textContent = navigator.onLine === false ? 'Pas de connexion internet.' : 'Le foyer n’a pas pu être créé. Réessayez.'; t.disabled = false; t.innerHTML = ic.check + 'Créer et obtenir le code'; }
  }
  // au démarrage : on recharge le foyer actif depuis le serveur et on écoute les changements
  if (FY && S.active) {
    FY.load(S.active).then(st => { if (st) { applyH(st); render(); } listenActive(); }).catch(() => listenActive());
  } else if (!FY && S.active) { S.active = null; }
  const urlCode = (location.search.match(/[?&]foyer=([A-Za-z0-9]{6})/) || [])[1];

  /* =================== rendu et actions =================== */
  const TABS = ['home', 'plan', 'recipes', 'fridge', 'shop', 'prefs'];
  function render() {
    resetPrices();
    if (!S.done) { $('tabs').hidden = true; document.body.classList.add('onbm'); $('screen').innerHTML = vOnb(); save(); return; }
    document.body.classList.remove('onbm'); $('tabs').hidden = false;
    TABS.forEach(t => { const b = $('tab-' + t); if (b) b.setAttribute('aria-selected', S.tab === t); });
    const V = { home: vHome, plan: vPlan, recipes: vRecipes, fridge: vFridge, shop: vShop, prefs: vPrefs }[S.tab] || vHome;
    $('screen').innerHTML = V();
    const [a, b] = periodRange(), left = shop(needs(portionsIn(a, b))).rows.filter(x => !x.pl && !S.checked[x.k]).length + S.custom.filter(c => !S.checked['c-' + c.id]).length;
    $('badge').hidden = !left || S.tab === 'shop'; $('badge').textContent = left;
    save();
  }
  function toast(msg, undo) {
    const t = $('toast'); t.innerHTML = '<span>' + msg + '</span>' + (undo ? '<button data-act="undo">Annuler</button>' : '');
    t.classList.add('on'); clearTimeout(toastT); toastT = setTimeout(() => t.classList.remove('on'), 4000);
  }
  const snap = () => { prevPlan = JSON.parse(JSON.stringify(S.plan)); };
  function listText() {
    const { rows } = shopRows(), L = rows.filter(x => !x.pl && !S.checked[x.k]), multi = S.stores.length > 1;
    const block = R0 => AISLES.map(a => { const A = R0.filter(x => x.a === a); return A.length ? a + '\n' + A.map(x => '• ' + x.n + (x.custom != null ? '' : ' — ' + (x.o && x.o.prod ? x.o.prod.name + ', ' : '') + packLabel(x) + ' (' + eur(x.cost) + ')')).join('\n') : ''; }).filter(Boolean).join('\n\n');
    return 'Mes courses Mijote ' + periodLabel() + '\n\n' + (multi ? S.stores.map(s => { const A = L.filter(x => x.store === s); return A.length ? '🛒 ' + s.toUpperCase() + '\n\n' + block(A) : ''; }).filter(Boolean).join('\n\n') : block(L));
  }
  async function share() {
    const text = listText(), P = window.Capacitor && window.Capacitor.Plugins;
    try { if (P && P.Share) { await P.Share.share({ title: 'Mes courses', text, dialogTitle: 'Partager la liste' }); return; } } catch (e) { if (String(e).includes('cancel')) return; }
    try { if (navigator.share) { await navigator.share({ title: 'Mes courses', text }); return; } } catch (e) { if (e.name === 'AbortError') return; }
    try { await navigator.clipboard.writeText(text); toast('Liste copiée'); return; } catch (e) { }
    openSheet(grabber + '<div class="sh"><h2>Votre liste</h2><textarea class="inp" readonly>' + esc(text) + '</textarea></div>');
  }
  function applySel(next) {
    const prev = S.sel; S.sel = next;
    if (S.done && !nSel()) { S.sel = prev; toast('Gardez au moins un repas'); render(); return; }
    render();
  }
  const REPLAN = ['diet', 'maxT', 'appetite'];
  const go = tab => { S.tab = tab; closeSheet(); render(); window.scrollTo(0, 0); };
  const rerenderSheet = () => { const c = sheetCtx; if (!c) return; if (c.kind === 'rec') showRecipe(c.id, c); else if (c.kind === 'ev') showEvent(c.id); };

  document.addEventListener('click', e => {
    const t = e.target.closest('[data-act]'); if (!t) return;
    const a = t.dataset.act, s = t.dataset.s, v = t.dataset.v, k = t.dataset.k;
    switch (a) {
      case 'tab': e.preventDefault(); go(v); return;
      case 'foyers': showFoyers(); return;
      case 'fswitch': switchTo(v || null); return;
      case 'fnew': showNewFoyer(); return;
      case 'fjoin': showJoin(); return;
      case 'fmanage': if (needCloud()) return; showManage(); return;
      case 'fncopy': sheetCtx.copy = v; document.querySelectorAll('[data-act=fncopy]').forEach(x => x.setAttribute('aria-pressed', x === t)); return;
      case 'fncreate': doCreate(); return;
      case 'fcopy': { const f = activeF(); navigator.clipboard && navigator.clipboard.writeText(f.code).then(() => toast('Code copié : ' + f.code), () => toast('Code : ' + f.code)); return; }
      case 'fshare': inviteShare(); return;
      case 'frename': { const n = ($('fm-n').value || '').trim(); if (!n) return; FY.rename(S.active, n).then(() => { activeF().name = n; render(); showManage(); toast('Foyer renommé'); }, () => toast('Impossible de renommer (connexion ?)')); return; }
      case 'fcode': if (t.dataset.sure !== '1') { t.dataset.sure = '1'; t.lastChild.textContent = 'Confirmer : nouveau code'; return; } FY.newCode(S.active).then(c => { activeF().code = c; save(); showManage(); toast('Nouveau code : ' + c); }, () => toast('Impossible de changer le code (connexion ?)')); return;
      case 'fleave': {
        if (t.dataset.sure !== '1') { t.dataset.sure = '1'; t.textContent = 'Confirmer : quitter le foyer'; return; }
        const id = S.active; t.disabled = true;
        FY.leave(id).then(() => { FY.listen(null); S.foyers = S.foyers.filter(f => f.id !== id); S.active = null; applyH(S.home || {}); S.home = null; closeSheet(); render(); toast('Vous avez quitté le foyer'); }, () => { t.disabled = false; toast('Impossible de quitter le foyer (connexion ?)'); });
        return;
      }
      case 'close': if (cook) endCook(); closeSheet(); return;
      case 'cook': showCook(v, rp * (sheetCtx && sheetCtx.ev ? 1 : ap())); return;
      case 'cooknext': cook.i = Math.min(cook.steps.length - 1, cook.i + 1); drawCook(); $('sheet').scrollTop = 0; return;
      case 'cookprev': cook.i = Math.max(0, cook.i - 1); drawCook(); return;
      case 'cooking': cook.showIng = !cook.showIng; drawCook(); return;
      case 'cooktmr': startTimer(+v, 'Étape ' + (cook.i + 1)); return;
      case 'tmrdel': timers.splice(+v, 1); tick(); return;
      case 'cookx': { const id = cook.id; endCook(); showRecipe(id); return; }
      case 'cookend': endCook(); closeSheet(); toast('Bon appétit ! 🍽️'); return;
      case 'rec': showRecipe(S.plan[s].id, { slot: s }); return;
      case 'recview': showRecipe(v); return;
      case 'fav': { const i = S.favs.indexOf(v); i < 0 ? S.favs.push(v) : S.favs.splice(i, 1); save(); t.classList.toggle('on', i < 0); toast(i < 0 ? 'Ajouté aux favoris' : 'Retiré des favoris'); if (S.tab === 'recipes') { const L = $('rlist'); if (L) L.innerHTML = recList(); } return; }
      case 'rp': rp = Math.max(1, Math.min(30, rp + (+v))); rerenderSheet(); return;
      case 'stepdone': t.setAttribute('aria-pressed', t.getAttribute('aria-pressed') !== 'true'); t.closest('li').classList.toggle('done'); return;
      case 'logoutacct': if (cloud && cloud.logout) cloud.logout(); return;
      case 'swap': showSwap(s); return;
      case 'pick': snap(); S.plan[s] = { id: v, lock: false }; closeSheet(); render(); toast('Plat remplacé', 1); return;
      case 'autopick': { snap(); const id = bestFor1(s, RB[S.plan[s].id].type === 'd' ? 'd' : 'p'); if (id) S.plan[s] = { id, lock: false }; closeSheet(); render(); toast('Plat remplacé', 1); return; }
      case 'lock': S.plan[s].lock = !S.plan[s].lock; render(); showRecipe(S.plan[s].id, { slot: s }); return;
      case 'addmeal': showAddMeal(v, k); return;
      case 'amslot': { sheetCtx.m = v; sheetCtx.d = $('am-d').value || sheetCtx.d; showAddMeal(sheetCtx.d, v); return; }
      case 'amauto': case 'ampick': {
        const d = $('am-d').value || sheetCtx.d, m = sheetCtx.m, slot = pkey(d, m); snap();
        const id = a === 'ampick' ? v : bestFor1(slot, m === 'pdj' ? 'd' : 'p'); if (!id) return;
        S.plan[slot] = { id, lock: a === 'ampick' }; if (d < S.view || d > addD(S.view, 6)) S.view = monday(d);
        closeSheet(); render(); toast('Ajouté : ' + relDay(d).toLowerCase() + ', ' + SLOTN[m].toLowerCase(), 1); return;
      }
      case 'addplanrec': showPlanRec(v); return;
      case 'prslot': sheetCtx.m = v; document.querySelectorAll('[data-act=prslot]').forEach(x => x.setAttribute('aria-pressed', x === t)); updPrCur(); return;
      case 'prgo': { const d = $('pr-d').value; if (!d) return; snap(); S.plan[pkey(d, sheetCtx.m)] = { id: sheetCtx.id, lock: true }; closeSheet(); render(); toast('Ajouté au planning : ' + relDay(d).toLowerCase(), 1); return; }
      case 'fillweek': { const tt = today(); snap(); const n = planRange(tt, addD(tt, 6), true, true); render(); toast(n ? 'Repas composés pour 7 jours' : 'Aucun repas habituel : réglez-les dans le profil', n ? 1 : 0); return; }
      case 'fillview': { snap(); planRange(S.view < today() ? today() : S.view, addD(S.view, 6), true, true); render(); toast('Semaine composée', 1); return; }
      case 'regen': { const tt = today(); snap(); planRange(tt, addD(tt, 6), true, false); S.dirty = false; render(); toast('7 prochains jours recomposés', 1); return; }
      case 'undo': if (prevPlan) { S.plan = prevPlan; prevPlan = null; render(); } $('toast').classList.remove('on'); return;
      case 'calmode': calMode = v; if (v === 'month') { const d0 = D(addD(S.view, 3)); calMonth = iso(new Date(d0.getFullYear(), d0.getMonth(), 1)); } render(); return;
      case 'wk':
        if (+v === 0) { S.view = monday(today()); const d0 = new Date(); calMonth = iso(new Date(d0.getFullYear(), d0.getMonth(), 1)); }
        else if (calMode === 'month') { const d0 = D(calMonth); calMonth = iso(new Date(d0.getFullYear(), d0.getMonth() + (+v), 1)); }
        else S.view = addD(S.view, 7 * (+v));
        render(); return;
      case 'gotoday': S.view = monday(v); calMode = 'week'; render(); setTimeout(() => { const el = $('d-' + v); if (el) el.scrollIntoView({ behavior: 'smooth', block: 'start' }); }, 30); return;
      case 'planrange': showPlanRange(); return;
      case 'rangeq': { const f = $('rg-a').value || today(); $('rg-b').value = addD(f, +v - 1); return; }
      case 'rgmode': sheetCtx.mode = v; document.querySelectorAll('[data-act=rgmode]').forEach(x => x.setAttribute('aria-pressed', x === t)); return;
      case 'rangego': {
        const f = $('rg-a').value, to = $('rg-b').value;
        if (!f || !to || to < f) { $('rg-e').textContent = 'Choisissez des dates valides.'; return; }
        if (nbDays(f, to) > 62) { $('rg-e').textContent = 'Deux mois au plus à la fois.'; return; }
        snap(); const n = planRange(f, to, true, sheetCtx.mode === 'empty'); S.view = monday(f); closeSheet(); render(); toast(n ? n + ' repas planifiés' : 'Aucun repas habituel sur ces dates', n ? 1 : 0); return;
      }
      // événements
      case 'newevent': evDraft = null; showNewEvent(); return;
      case 'evpreset': { grabEv(); const p = EVP[+v]; evDraft.name = p[0]; evDraft.slot = p[1]; evDraft.kinds = p[2].slice(); showNewEvent(); return; }
      case 'evslot': grabEv(); evDraft.slot = v; showNewEvent(); return;
      case 'evg': grabEv(); evDraft.guests = Math.max(1, Math.min(40, evDraft.guests + (+v))); showNewEvent(); return;
      case 'evk': { grabEv(); const i = evDraft.kinds.indexOf(v); i < 0 ? evDraft.kinds.push(v) : evDraft.kinds.splice(i, 1); evDraft.kinds.sort((x, y) => 'aedps'.indexOf(x) - 'aedps'.indexOf(y)); showNewEvent(); return; }
      case 'evcreate': {
        grabEv(); const ev = evDraft;
        if (!ev.name.trim()) { $('ev-e').textContent = 'Donnez un nom à l’événement.'; return; }
        if (!ev.kinds.length) { $('ev-e').textContent = 'Choisissez au moins un élément du menu.'; return; }
        const e2 = { id: 'e' + Date.now().toString(36), name: ev.name.trim(), date: ev.date, slot: ev.slot, guests: ev.guests, kinds: ev.kinds.slice(), menu: {} }; e2.menu = makeMenu(e2);
        S.events.push(e2); evDraft = null; render(); showEvent(e2.id); toast('Événement créé'); return;
      }
      case 'event': showEvent(v); return;
      case 'evrec': { const ev = S.events.find(x => x.id === v); showRecipe(ev.menu[k], { ev: v, course: k }); return; }
      case 'evswap': showEvSwap(v, k); return;
      case 'evpick': { const ev = S.events.find(x => x.id === sheetCtx.id); ev.menu[sheetCtx.k] = v; render(); showEvent(ev.id); toast('Menu modifié'); return; }
      case 'evgg': { const ev = S.events.find(x => x.id === sheetCtx.id); ev.guests = Math.max(1, Math.min(40, ev.guests + (+v))); render(); showEvent(ev.id); return; }
      case 'evregen': { const ev = S.events.find(x => x.id === v); ev.menu = makeMenu(ev); render(); showEvent(ev.id); return; }
      case 'evshop': { const ev = S.events.find(x => x.id === v); const [pa, pb] = periodRange(); if (!between(ev.date, pa, pb)) S.period = { mode: 'custom', from: today() > ev.date ? ev.date : today(), to: ev.date }; go('shop'); return; }
      case 'evdel': if (t.dataset.sure !== '1') { t.dataset.sure = '1'; t.lastChild.textContent = 'Confirmer la suppression'; return; } S.events = S.events.filter(x => x.id !== v); closeSheet(); render(); toast('Événement supprimé'); return;
      // recettes
      case 'rf': rf = v; rlim = 48; render(); return;
      case 'more': { rlim += 60; const L = $('rlist'); if (L) L.innerHTML = recList(); return; }
      case 'newrec': editRecipe(null); return;
      case 'edit': editRecipe(v); return;
      // frigo
      case 'fadd': { const kk = fridgeHits[+v]; if (kk && !S.fridge.includes(kk)) S.fridge.push(kk); fq = ''; render(); setTimeout(() => { const f = $('fq'); if (f) f.focus(); }, 0); return; }
      case 'frm': S.fridge.splice(+v, 1); render(); return;
      case 'fclear': S.fridge = []; photoSug = []; photoMsg = ''; render(); return;
      case 'fbuy': S.fridgeBuy = !S.fridgeBuy; render(); return;
      case 'fphotoadd': { const kk = photoSug[+v]; if (kk && !S.fridge.includes(kk)) S.fridge.push(kk); photoSug.splice(+v, 1); render(); return; }
      case 'buymiss': {
        const r = RB[v], have = new Set(S.fridge); let n = 0;
        r.ing.filter(([kk]) => !I[kk].pl && !have.has(kk)).forEach(([kk, q]) => { const o = bestFor(kk, q * S.pers * ap()); S.custom.push({ id: Date.now() + n++, n: I[kk].n + ' (pour ' + r.n + ')', p: Math.round(o.cost * 100) / 100, store: o.store }); });
        render(); toast(n + ' article' + (n > 1 ? 's' : '') + ' ajouté' + (n > 1 ? 's' : '') + ' aux courses'); return;
      }
      // courses
      case 'period': S.period = Object.assign({}, S.period, { mode: v }); if (v === 'custom' && !S.period.from) { S.period.from = today(); S.period.to = addD(today(), 6); } render(); return;
      case 'shopby': shopBy = v; render(); return;
      case 'share': share(); return;
      case 'price': e.preventDefault(); showPrice(v); return;
      case 'clearprice': delete S.myPrices[v]; closeSheet(); render(); toast('Prix relevé rétabli'); return;
      case 'uncheck': S.checked = {}; render(); return;
      case 'del': S.custom = S.custom.filter(c => String(c.id) !== v); delete S.checked['c-' + v]; render(); return;
      // profil
      case 'tstore': { const i = S.stores.indexOf(v); if (i >= 0) { if (S.stores.length === 1 && S.done) { toast('Gardez au moins un magasin'); return; } S.stores.splice(i, 1); } else S.stores.push(v); render(); return; }
      case 'sync': runSync(); return;
      case 'auto': S.autoSync = !S.autoSync; render(); return;
      case 'sharestart': startShare(v); return;
      case 'ptype': proofType = v; document.querySelectorAll('[data-act=ptype]').forEach(x => x.setAttribute('aria-pressed', x === t)); return;
      case 'login': showLogin(); return;
      case 'logout': S.share = Object.assign({}, S.share, { token: null, user: null }); render(); return;
      case 'pickstore': showStoreSearch(); return;
      case 'setstore': { const f = storeHits[+v]; S.share = Object.assign({}, S.share || {}, { store: f }); closeSheet(); render(); toast('Magasin enregistré'); if (pendingShare) startShare(pendingShare); return; }
      case 'reset': if (t.dataset.sure !== '1') { t.dataset.sure = '1'; t.textContent = 'Confirmer : tout effacer ?'; return; } S = Object.assign({}, DEF, { prod: S.prod, insee: S.insee, myPrices: {}, plan: {}, events: [], checked: {}, custom: [], sel: defSel(), foyers: S.foyers, active: null, home: null, excl: [], ban: [], want: [], likes: [], fridge: [], favs: [], stores: ['E.Leclerc'], view: monday(today()), period: { mode: '7' } }); closeSheet(); render(); return;
      case 'inc': S.pers = Math.max(1, Math.min(12, S.pers + (+v))); if (!S.budgetSet && S.done) S.budget = suggest(); render(); return;
      case 'slot': { const n = Object.assign({}, S.sel); if (n[v]) delete n[v]; else n[v] = true; applySel(n); return; }
      case 'col': { const n = Object.assign({}, S.sel), all = [0, 1, 2, 3, 4, 5, 6].every(d => n[d + '-' + v]); for (let d = 0; d < 7; d++) { if (all) delete n[d + '-' + v]; else n[d + '-' + v] = true; } applySel(n); return; }
      case 'dayrow': { const n = Object.assign({}, S.sel), d = +v, any = SLOTK.some(m => n[d + '-' + m]); SLOTK.forEach(m => delete n[d + '-' + m]); if (!any) { n[d + '-dej'] = true; n[d + '-din'] = true; } applySel(n); return; }
      case 'preset': { const n = {}; for (let d = 0; d < 7; d++) SLOTK.forEach(m => { if (v === 'all' || (v === 'dejdin' && m !== 'pdj') || (v === 'din' && m === 'din')) n[d + '-' + m] = true; }); applySel(n); return; }
      case 'addlist': showPick(k); return;
      case 'unlist': S[k].splice(+v, 1); if (S.done) S.dirty = true; render(); refreshPick(); return;
      case 'padd': { const x = pickHits[+v]; if (!x) return; S[pickKind].push({ t: x.t, k: x.k }); if (S.done) S.dirty = true; render(); refreshPick(); return; }
      case 'fill': S.fill = !S.fill; if (S.done) S.dirty = true; render(); return;
      case 'set': S[k] = (k === 'maxT' || k === 'appetite') ? +v : v; if (S.done && REPLAN.includes(k)) S.dirty = true; render(); return;
      case 'tog': { const arr = S[k], i = arr.indexOf(v); i < 0 ? arr.push(v) : arr.splice(i, 1); if (S.done) S.dirty = true; render(); return; }
      case 'sugg': S.budget = suggest(); S.budgetSet = true; render(); return;
      case 'next':
        if (S.onb === 2 && !nSel()) return; if (S.onb === 3 && !S.stores.length) return;
        S.onb++; window.scrollTo(0, 0);
        if (S.onb === ONB) { render(); setTimeout(() => { const tt = today(); planRange(tt, addD(tt, 6), false, false); S.view = monday(tt); S.done = true; S.tab = 'home'; render(); window.scrollTo(0, 0); }, 1200); return; }
        render(); return;
      case 'prev': S.onb = Math.max(0, S.onb - 1); render(); return;
    }
    if (draft) recipeEdit(a, t, v);
  });
  function recipeEdit(a, t, v) {
    if (a === 'edtype') { grab(); draft.type = v; showEditor(); }
    if (a === 'edpers') { grab(); draft.pers = Math.max(1, Math.min(20, draft.pers + (+v))); showEditor(); }
    if (a === 'edlike') { grab(); const i = draft.likes.indexOf(v); i < 0 ? draft.likes.push(v) : draft.likes.splice(i, 1); showEditor(); }
    if (a === 'edrm') { grab(); draft.ing.splice(+v, 1); showEditor(); }
    if (a === 'edadd') { grab(); if (!draft.ing.some(([k]) => k === v)) { const x = I[v]; draft.ing.push([v, x.pl ? 0 : x.u === 'pc' ? draft.pers : 100 * draft.pers]); } showEditor('ed-i'); }
    if (a === 'ednew') { grab(); draft.newIng = { n: ($('ed-i').value || '').trim() }; if (draft.newIng.n) showEditor('ni-q'); }
    if (a === 'ednewsave') {
      grab(); const n = draft.newIng.n, u = $('ni-u').value, q = parseFloat(String($('ni-q').value).replace(',', '.')), pr = parseFloat(String($('ni-p').value).replace(',', '.'));
      if (!(q > 0) || !(pr >= 0)) { $('ed-e').textContent = 'Indiquez la taille du paquet et son prix.'; return; }
      const k = 'ui' + Date.now().toString(36); S.myIngr[k] = { n: n.charAt(0).toUpperCase() + n.slice(1), a: 'Mes articles', u, pq: q, pp: pr }; loadMine();
      draft.ing.push([k, u === 'pc' ? draft.pers : 100 * draft.pers]); draft.newIng = null; showEditor();
    }
    if (a === 'edsave') saveRecipe();
    if (a === 'eddel') {
      if (t.dataset.sure !== '1') { t.dataset.sure = '1'; t.textContent = 'Confirmer la suppression'; return; }
      S.myRecipes = S.myRecipes.filter(x => x.id !== draft.id); for (const k in S.plan) if (S.plan[k].id === draft.id) delete S.plan[k];
      loadMine(); draft = null; closeSheet(); render(); toast('Recette supprimée');
    }
  }
  document.addEventListener('keydown', e => {
    if (e.key === 'Escape' && isOpen()) { if (cook) endCook(); closeSheet(); }
    if (cook && isOpen() && (e.key === 'ArrowRight' || e.key === 'ArrowLeft')) { cook.i = Math.max(0, Math.min(cook.steps.length - 1, cook.i + (e.key === 'ArrowRight' ? 1 : -1))); drawCook(); }
    if ((e.key === 'Enter' || e.key === ' ') && e.target.matches('.meal[data-act]')) { e.preventDefault(); e.target.click(); }
  });
  document.addEventListener('change', e => {
    const el = e.target;
    if (el.dataset.ck) { S.checked[el.dataset.ck] = el.checked; render(); return; }
    if (el.id === 'fphoto' && el.files[0]) { readPhoto(el.files[0]); return; }
    if (el.id === 'sp-ph' && el.files[0]) {
      $('sp-pv').textContent = 'Préparation…';
      prepPhoto(el.files[0]).then(r => { photoBlob = r.blob; $('sp-pv').innerHTML = '<img src="' + r.url + '" alt="Photo de preuve">Changer la photo'; const bc = $('sp-b'); if (r.code && bc && (!bc.value || bc.value !== r.code)) { bc.value = r.code; $('sp-bh').textContent = 'Code-barres lu sur la photo.'; } })
        .catch(() => { photoBlob = null; $('sp-pv').textContent = 'Photo illisible, réessayez'; });
      return;
    }
    if (el.id === 'pr-d') { updPrCur(); return; }
    if (el.dataset.k === 'maxT') { if (S.done) S.dirty = true; render(); return; }
    if (el.dataset.k === 'budget' || el.dataset.k === 'minSave') render();
  });
  document.addEventListener('input', e => {
    const el = e.target;
    if (el.dataset.k === 'maxT') { S.maxT = +el.value >= 130 ? 0 : +el.value; const b = $('tv'); if (b) b.textContent = timeLbl(); save(); }
    if (el.dataset.k === 'budget') { S.budget = +el.value; S.budgetSet = true; const b = $('budv'); if (b) b.textContent = eur(S.budget); save(); }
    if (el.dataset.k === 'minSave') { S.minSave = +el.value; const b = $('msv'); if (b) b.textContent = eur(S.minSave); save(); }
    if (el.id === 'rq') { rq = el.value; rlim = 48; const L = $('rlist'); if (L) L.innerHTML = recList(); }
    if (el.id === 'fq') { fq = el.value; const g = $('fsug'); if (g) g.innerHTML = fridgeSug(fq); }
    if (el.id === 'ed-i') { const g = $('ed-sug'); if (g) g.innerHTML = suggestIng(el.value); }
    if (el.id === 'pk') { const r = $('pkr'); if (r) r.innerHTML = pickHtml(el.value); }
    if (el.id === 'q' && sheetCtx) {
      const c = sheetCtx, A = $('alts');
      if (c.kind === 'swap') A.innerHTML = altList(c.type, c.ex, el.value, 'pick', ' data-s="' + c.slot + '"');
      if (c.kind === 'addmeal') A.innerHTML = altList(c.m === 'pdj' ? 'd' : 'p', null, el.value, 'ampick');
      if (c.kind === 'evswap') A.innerHTML = altList(c.type, c.ex, el.value, 'evpick');
    }
  });
  document.addEventListener('submit', e => {
    e.preventDefault(); const id = e.target.id;
    if (id === 'loginf') return doLogin();
    if (id === 'joinf') return doJoin();
    if (id === 'storef') return doStoreSearch();
    if (id === 'sharef') return doShare();
    if (id === 'pricef' && sheetCtx) { const v = parseFloat(String($('myp').value).replace(',', '.')); if (v > 0) { S.myPrices[sheetCtx.k] = Math.round(v * 100) / 100; closeSheet(); render(); toast('Votre prix est enregistré'); } return; }
    if (id === 'addf') { const n = $('addn').value.trim(); if (!n) return; S.custom.push({ id: Date.now(), n }); render(); const f = $('addn'); if (f) f.focus(); return; }
    if (id === 'fridgef') { const n = addFridgeText(fq); fq = ''; render(); toast(n ? n + ' ingrédient' + (n > 1 ? 's' : '') + ' ajouté' + (n > 1 ? 's' : '') : 'Ingrédient non reconnu'); setTimeout(() => { const f = $('fq'); if (f) f.focus(); }, 0); return; }
    if (id === 'periodf') { const f = $('pf').value, t = $('pt').value; if (f && t && t >= f) { S.period = { mode: 'custom', from: f, to: t }; render(); } else toast('Dates invalides'); }
  });
  matchMedia('(prefers-color-scheme: dark)').addEventListener('change', () => { render(); setBars(); });

  /* ---------- natif (Android) ---------- */
  function setBars() {
    const P = window.Capacitor && window.Capacitor.Plugins; if (!P || !P.StatusBar) return;
    const Dk = dark();
    try { P.StatusBar.setBackgroundColor({ color: Dk ? '#141311' : '#faf8f5' }); P.StatusBar.setStyle({ style: Dk ? 'DARK' : 'LIGHT' }); } catch (e) { }
  }
  function nativeBack() {
    if (isOpen()) { if (cook) endCook(); closeSheet(); return; }
    if (!S.done && S.onb > 0 && S.onb < ONB) { S.onb--; render(); return; }
    if (S.done && S.tab !== 'home') { go('home'); return; }
    const P = window.Capacitor.Plugins; if (P.App) P.App.exitApp();
  }
  if (window.Capacitor && window.Capacitor.Plugins) { setBars(); const P = window.Capacitor.Plugins; if (P.App) P.App.addListener('backButton', nativeBack); }

  if (S.onb === ONB && !S.done) S.onb = ONB - 1;
  // à l’ouverture : les 7 prochains jours sont complétés s’il manque des repas habituels et qu’aucun n’a été planifié
  if (S.done) { const tt = today(), sl = slotsIn(tt, addD(tt, 6)); if (sl.length && !sl.some(validPlan)) planRange(tt, addD(tt, 6), true, true); }
  render();
  if (urlCode && cloud) { try { history.replaceState(null, '', location.pathname); } catch (e) { } setTimeout(() => showJoin(urlCode.toUpperCase()), 500); }
  if (S.done && S.autoSync && navigator.onLine !== false) {
    const d = prodDate(), age = d ? (Date.now() - D(d)) / 864e5 : 99;
    if (age >= 7) setTimeout(() => runSync(true), 3000);
  }
  window.MJ_DEBUG = { S: () => S, R, RB, offers, bestFor, planRange, parseIngr, matchChunk };
};
