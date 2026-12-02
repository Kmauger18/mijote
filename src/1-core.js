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
