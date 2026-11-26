/* Mijote — application */
window.MJ_START = function (cloud) {
  const { AISLES, I, recipes: HAND, mk } = window.MJ_DATA;
  const handNames = new Set(HAND.map(r => r.n));
  const GEN = window.MJ_GEN ? window.MJ_GEN(mk).filter(g => !handNames.has(g.n)) : [];
  const R = [...HAND, ...GEN];
  const RB = Object.fromEntries(R.map(r => [r.id, r]));
  const STORES = { 'E.Leclerc': .93, 'Lidl': .87, 'Aldi': .87, 'Auchan': .95, 'Intermarché': .97, 'Super U': .98, 'Carrefour': 1, 'Carrefour Market': 1.04, 'Casino': 1.08, 'Monoprix': 1.22 };
  const MEALS = [['pdj', 'Petit-déjeuner'], ['dej', 'Déjeuner'], ['din', 'Dîner']];
  const EXCL = [['porc', 'Porc'], ['boeuf', 'Bœuf'], ['poisson', 'Poisson'], ['crustaces', 'Fruits de mer'], ['lactose', 'Lactose'], ['gluten', 'Gluten'], ['oeuf', 'Œufs'], ['champignons', 'Champignons'], ['arachide', 'Arachide']];
  const LIKES = [['rapide', 'Vite fait'], ['classique', 'Classiques'], ['monde', 'Saveurs du monde'], ['reconfort', 'Réconfort'], ['leger', 'Léger'], ['enfants', 'Les enfants adorent']];
  const DIETS = [['tout', 'Je mange de tout', ''], ['flexi', 'Flexitarien', 'Trois plats de viande au plus'], ['pesc', 'Pescétarien', 'Poisson, pas de viande'], ['vege', 'Végétarien', 'Ni viande ni poisson']];
  const SLOTK = ['pdj', 'dej', 'din'], SLOTL = ['Matin', 'Midi', 'Soir'], DAYS3 = ['Lun.', 'Mar.', 'Mer.', 'Jeu.', 'Ven.', 'Sam.', 'Dim.'];
  const APPS = [[0.8, 'Légers'], [1, 'Normaux'], [1.25, 'Copieux'], [1.5, 'Très copieux']];
  const DAYN = ['Lundi', 'Mardi', 'Mercredi', 'Jeudi', 'Vendredi', 'Samedi', 'Dimanche'];
  const MON = ['janv.', 'févr.', 'mars', 'avr.', 'mai', 'juin', 'juil.', 'août', 'sept.', 'oct.', 'nov.', 'déc.'];
  const KEY = 'mijote-web-' + ((cloud && cloud.uid) || 'local');
  const defSel = () => { const o = {}; for (let d = 0; d < 7; d++) o[d + '-din'] = true; return o; };
  const DEF = { myRecipes: [], myIngr: {}, myPrices: {}, real: null, insee: null, autoSync: true, share: null, done: false, onb: 0, pers: 2, sel: null, store: 'E.Leclerc', budget: 50, budgetSet: false, diet: 'tout', excl: [], ban: [], want: [], likes: [], maxT: 0, appetite: 1, fill: true, nagOff: 0, week: {}, weekStart: null, checked: {}, custom: [], tab: 'week', dirty: false };
  let S;
  let localCache = {}; try { localCache = JSON.parse(localStorage.getItem(KEY) || '{}'); } catch (e) { }
  if (cloud && cloud.state) {
    // l'état du compte vient de Firebase ; les caches de prix restent propres à cet appareil
    S = Object.assign({}, DEF, { myPrices: {} }, cloud.state);
    if (localCache.real) S.real = localCache.real; if (localCache.insee) S.insee = localCache.insee;
    S.tab = 'week';
  } else S = Object.assign({}, DEF, { myPrices: {} }, localCache);
  (function migrate() {
    // 1.3 -> 1.4 : « jours + repas » devient une grille créneau par créneau
    if (!S.sel || typeof S.sel !== 'object') {
      S.sel = {}; const M = S.meals || { din: true }, n = Math.min(7, S.days || 7);
      for (let d = 0; d < n; d++) ['pdj', 'dej', 'din'].forEach(m => { if (M[m]) S.sel[d + '-' + m] = true; });
      if (!Object.keys(S.sel).length) S.sel = defSel();
    }
    delete S.meals; delete S.days;
    ['excl', 'ban', 'want', 'likes'].forEach(k => { S[k] = Array.isArray(S[k]) ? S[k].slice() : []; });
    if (!(S.appetite > 0)) S.appetite = 1;
  })();
  if (!Array.isArray(S.myRecipes)) S.myRecipes = []; if (!S.myIngr) S.myIngr = {};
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
  let prevWeek = null, sheetCtx = null, toastT = 0;
  const save = () => { try { localStorage.setItem(KEY, JSON.stringify(S)); } catch (e) { } if (cloud && cloud.save) cloud.save(S); };
  const $ = id => document.getElementById(id);
  const esc = s => String(s).replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
  const eur = v => v.toLocaleString('fr-FR', { style: 'currency', currency: 'EUR' });
  const mult = () => STORES[S.store] || 1;
  const ic = {
    clock: '<svg class="i" viewBox="0 0 24 24"><circle cx="12" cy="12" r="9"/><path d="M12 7v5l3 2"/></svg>',
    swap: '<svg class="i" viewBox="0 0 24 24"><path d="M4 8h13l-3-3M20 16H7l3 3"/></svg>',
    lock: '<svg class="i" viewBox="0 0 24 24"><rect x="5" y="11" width="14" height="9" rx="2"/><path d="M8 11V8a4 4 0 0 1 8 0v3"/></svg>',
    back: '<svg class="i" viewBox="0 0 24 24"><path d="M15 5l-7 7 7 7"/></svg>',
    redo: '<svg class="i" viewBox="0 0 24 24"><path d="M20 12a8 8 0 1 1-2.4-5.7M20 4v5h-5"/></svg>',
    share: '<svg class="i" viewBox="0 0 24 24"><path d="M12 3v12M7 8l5-5 5 5M5 14v5a2 2 0 0 0 2 2h10a2 2 0 0 0 2-2v-5"/></svg>',
    plus: '<svg class="i" viewBox="0 0 24 24"><path d="M12 5v14M5 12h14"/></svg>',
    users: '<svg class="i" viewBox="0 0 24 24"><circle cx="9" cy="8" r="3.5"/><path d="M2.5 20a6.5 6.5 0 0 1 13 0M16 4.5a3.5 3.5 0 0 1 0 7M18 14.5a6.5 6.5 0 0 1 3.5 5.5"/></svg>',
    euro: '<svg class="i" viewBox="0 0 24 24"><path d="M17 6.5A7 7 0 1 0 17 17.5M4 10h9M4 14h9"/></svg>'
  };

  /* ---------- couleurs et assiettes dessinées ---------- */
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
  const BOWL = /soupe|velouté|minestrone|ramen|porridge|dahl|curry|chili|yaourt|céréales|fromage blanc|overnight|muesli|smoothie|blanquette|rougail|tikka/i;
  function plate(r, big) {
    const rnd = seed(r.id + r.n), D = dark();
    const ings = r.ing.filter(([k]) => !I[k].pl).sort((a, b) => b[1] * (I[b[0]].u === 'pc' ? 120 : 1) - a[1] * (I[a[0]].u === 'pc' ? 120 : 1));
    const baseK = r.base !== 'autre' ? r.base : null;
    const main = ings.find(([k]) => k !== baseK) || ings[0];
    const mainCol = I[main[0]].col;
    const bg = mix(mainCol, D ? '#1f1b19' : '#ffffff', D ? .78 : .8);
    const plateC = D ? '#2b2624' : '#ffffff', rim = D ? '#3a3330' : '#efe9e3';
    const isBowl = BOWL.test(r.n);
    let s = '<svg viewBox="0 0 200 200" aria-hidden="true"><rect width="200" height="200" fill="' + bg + '"/>';
    s += '<ellipse cx="106" cy="110" rx="82" ry="82" fill="' + mix(bg, '#000000', .1) + '" opacity=".55"/>';
    s += '<circle cx="100" cy="100" r="80" fill="' + plateC + '"/><circle cx="100" cy="100" r="80" fill="none" stroke="' + rim + '" stroke-width="2"/>';
    if (isBowl) {
      s += '<circle cx="100" cy="100" r="66" fill="' + rim + '"/>';
      const liq = baseK && baseK !== 'riz' ? I[main[0]].col : mainCol;
      s += '<circle cx="100" cy="100" r="60" fill="' + liq + '"/>';
      s += '<path d="' + blob(84, 84, 22, rnd, 7, .25) + '" fill="#ffffff" opacity=".14"/>';
      if (baseK) s += '<path d="' + blob(122, 112, 24, rnd, 7, .2) + '" fill="' + I[baseK].col + '" stroke="' + mix(I[baseK].col, '#000000', .12) + '" stroke-width="1.5"/>';
    } else {
      s += '<circle cx="100" cy="100" r="64" fill="none" stroke="' + rim + '" stroke-width="1.5"/>';
      if (baseK) {
        const bc = I[baseK].col;
        s += '<path d="' + blob(92, 104, 40, rnd, 9, .18) + '" fill="' + bc + '" stroke="' + mix(bc, '#000000', .14) + '" stroke-width="1.5"/>';
        if (/pates|nouille|lasagne/.test(baseK)) for (let i = 0; i < 6; i++) { const y = 80 + i * 8; s += '<path d="M' + (64 + rnd() * 8) + ' ' + y + 'q12 ' + (rnd() * 8 - 4) + ' 26 0t26 0" fill="none" stroke="' + mix(bc, '#000000', .18) + '" stroke-width="2" stroke-linecap="round" opacity=".6"/>'; }
        if (baseK === 'riz') for (let i = 0; i < 16; i++) s += '<ellipse cx="' + (68 + rnd() * 50) + '" cy="' + (82 + rnd() * 42) + '" rx="3.2" ry="1.6" transform="rotate(' + (rnd() * 180) + ')" transform-origin="center" fill="' + (D ? '#d9d2c8' : '#ffffff') + '" stroke="#d8cfc2" stroke-width=".6"/>';
      }
    }
    const tops = ings.filter(([k]) => k !== baseK && lum(I[k].col) < .93).slice(0, isBowl ? 3 : 5);
    tops.forEach(([k], i) => {
      const c = I[k].col, n = isBowl ? 2 : 3;
      for (let j = 0; j < n; j++) {
        const a = rnd() * Math.PI * 2, d = isBowl ? 16 + rnd() * 30 : (baseK ? 30 + rnd() * 26 : rnd() * 46);
        const cx = 100 + Math.cos(a) * d + (baseK && !isBowl ? 14 : 0), cy = 100 + Math.sin(a) * d * .9, rr = (isBowl ? 6 : 9) + rnd() * (isBowl ? 5 : 8);
        s += '<path d="' + blob(cx, cy, rr, rnd, 6, .22) + '" fill="' + c + '" stroke="' + mix(c, '#000000', .16) + '" stroke-width="1.2"/>';
        s += '<path d="' + blob(cx - rr * .3, cy - rr * .3, rr * .35, rnd, 5, .2) + '" fill="#ffffff" opacity=".25"/>';
      }
    });
    if (big) s += '<path d="M178 40v56M172 40v18a6 6 0 0 0 12 0V40" fill="none" stroke="' + (D ? '#5a514c' : '#c9bfb6') + '" stroke-width="3" stroke-linecap="round"/>';
    return s + '</svg>';
  }

  /* ---------- calculs ---------- */
  const ap = () => S.appetite || 1;
  const slots = () => { const a = []; for (let d = 0; d < 7; d++) SLOTK.forEach(m => { if (S.sel[d + '-' + m]) a.push(d + '-' + m); }); return a; };
  const mealsOn = () => SLOTK.filter(m => slots().some(x => x.endsWith('-' + m)));
  /* ---------- exclusions et envies précises ---------- */
  const norm = x => String(x).toLowerCase().replace(/œ/g, 'oe').replace(/æ/g, 'ae').normalize('NFD').replace(/[̀-ͯ]/g, '');
  const NOVEG = ['banane', 'pomme', 'citron', 'avocat', 'ail', 'oignon', 'persil', 'gingembre'];
  const GROUPS = [
    ['legumes', 'Légumes', k => (I[k].a === 'Fruits et légumes' && !NOVEG.includes(k)) || ['petitpois', 'epinard', 'haricotvert'].includes(k)],
    ['fruits', 'Fruits', k => ['banane', 'pomme', 'citron', 'avocat', 'fruitsrouges'].includes(k)],
    ['feculents', 'Féculents (pâtes, riz, pommes de terre…)', k => ['pates', 'lasagne', 'gnocchi', 'riz', 'pdt', 'semoule', 'nouille', 'patdouce'].includes(k)],
    ['pates', 'Pâtes', k => ['pates', 'lasagne', 'nouille'].includes(k)],
    ['viande', 'Viande', k => I[k].tags.includes('viande')],
    ['volaille', 'Volaille', k => ['poulet', 'cuisse'].includes(k)],
    ['poisson', 'Poissons et fruits de mer', k => I[k].tags.includes('poisson') || I[k].tags.includes('crustaces')],
    ['fromage', 'Fromages', k => ['emmental', 'parmesan', 'mozza', 'feta', 'chevre', 'ricotta', 'reblochon'].includes(k)],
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
  const weekIds = () => slots().map(x => S.week[x]).filter(w => w && RB[w.id]).map(w => w.id);
  const needs = ids => { const N = {}; ids.forEach(id => RB[id].ing.forEach(([k, q]) => { N[k] = (N[k] || 0) + q * S.pers * ap(); })); return N; };
  function shop(N) {
    let tot = 0; const rows = [];
    for (const k in N) {
      const x = I[k];
      if (x.pl) { rows.push({ k, n: x.n, a: x.a, pl: 1, cost: 0 }); continue; }
      const packs = Math.ceil(N[k] / x.pq - 1e-9), P = PC[k] || (PC[k] = priceOf(k)), cost = packs * P.pp;
      tot += cost; rows.push({ k, n: x.n, a: x.a, u: x.u, need: N[k], packs, pq: x.pq, cost, src: P.src, cnt: P.n, mois: P.mois });
    }
    return { tot, rows };
  }
  /* ---------- prix : votre prix > relevé dans votre enseigne > relevé en France > estimation ---------- */
  const realOk = () => S.real && S.real.data && Object.keys(S.real.data).length > 20;
  const realData = () => (realOk() && S.real.data) || (window.MJ_REAL && window.MJ_REAL.data) || {};
  const inseeData = () => (S.insee && S.insee.data) || (window.MJ_REAL && window.MJ_REAL.insee && window.MJ_REAL.insee.data) || {};
  const inseeMap = () => (window.MJ_REAL && window.MJ_REAL.insee && window.MJ_REAL.insee.map) || {};
  const moisFr = m => { const [y, mo] = m.split('-'); return MON[+mo - 1] + ' ' + y; };
  function inseePer(k) { const d = inseeData()[k], m = inseeMap()[k]; if (!d || !m) return null; const x = I[k]; return { per: x.u === 'pc' && m[1] === 'kg' ? d.v * m[2] : d.v, m: d.m }; }
  const realDate = () => (realOk() && S.real.date) || (window.MJ_REAL && window.MJ_REAL.date) || null;
  function priceOf(k) {
    const x = I[k];
    if (x.pl) return { pp: 0, src: 'placard' };
    if (x.mine) return { pp: x.pp, src: 'perso' };
    if (S.myPrices[k] > 0) return { pp: S.myPrices[k], src: 'perso' };
    const r = realData()[k], f = x.u === 'pc' ? x.pq : x.pq / 1000;
    if (r && r.b && r.b[S.store] && r.b[S.store][1] >= 3) return { pp: r.b[S.store][0] * f, src: 'enseigne', n: r.b[S.store][1], per: r.b[S.store][0] };
    const ins = inseePer(k);
    if (ins) return { pp: ins.per * f * mult(), src: 'insee', mois: ins.m, per: ins.per * mult() };
    if (r && r.p) return { pp: r.p * f * mult(), src: 'france', n: r.n, per: r.p * mult() };
    return { pp: x.pp * mult(), src: 'estime' };
  }
  let PC = {};
  const pp = k => (PC[k] || (PC[k] = priceOf(k))).pp;
  const resetPrices = () => { PC = {}; };
  const dishCost = r => r.ing.reduce((s, [k, q]) => s + (I[k].pl ? 0 : q * S.pers * ap() * pp(k) / I[k].pq), 0);
  const customTot = () => S.custom.reduce((s, c) => s + (+c.p || 0), 0);
  const total = () => shop(needs(weekIds())).tot + customTot();
  function suggest() {
    // budget réaliste : coût médian de 40 semaines tirées au hasard avec vos réglages (paquets entiers compris)
    const P = R.filter(r => r.type === 'p' && ok(r)), D = R.filter(r => r.type === 'd' && ok(r)), sl = slots(), c = [];
    if (!P.length) return 30;
    const rnd = seed('budget' + S.pers + slots().join() + S.store + S.diet + S.excl.join() + S.ban.map(b => b.k).join() + ap() + S.maxT);
    for (let k = 0; k < 40; k++) {
      const ids = sl.map(x => { const L = x.endsWith('pdj') ? D : P; return L.length ? L[Math.floor(rnd() * L.length)].id : null; }).filter(Boolean);
      c.push(shop(needs(ids)).tot);
    }
    c.sort((a, b) => a - b);
    return Math.max(15, Math.ceil(c[10] / 5) * 5);
  }
  function score(sel) {
    const ids = Object.values(sel), { tot } = shop(needs(ids));
    const used = ids.reduce((a, id) => a + dishCost(RB[id]), 0);
    // « utiliser mon budget » : on vise des plats plus riches (coût réel des ingrédients), pas des paquets perdus
    let sc = Math.max(0, tot - S.budget) * 30 + (S.fill ? Math.max(0, S.budget * .92 - used) * 1.2 : tot * .03);
    const base = {}, cnt = {}; let meat = 0;
    ids.forEach(id => { const r = RB[id]; cnt[id] = (cnt[id] || 0) + 1; if (r.type === 'p') { base[r.base] = (base[r.base] || 0) + 1; if (r.diet === 'viande') meat++; } sc -= r.likes.filter(l => S.likes.includes(l)).length * .8; });
    for (const b in base) if (b !== 'autre' && base[b] > 2) sc += (base[b] - 2) * 3;
    for (const id in cnt) if (cnt[id] > 2) sc += (cnt[id] - 2) * 4;
    if (S.diet === 'flexi' && meat > 3) sc += (meat - 3) * 40;
    S.want.forEach(w => { if (S.ban.some(b => b.t === w.t && b.k === w.k)) return; const n = ids.filter(id => hit(RB[id], w)).length; sc += n ? -Math.min(n, 3) * 1.5 : 25; });
    return sc + Math.random() * .6;
  }
  function plan(keepLocks) {
    resetPrices();
    const P = R.filter(r => r.type === 'p' && ok(r)), D = R.filter(r => r.type === 'd' && ok(r)), sl = slots();
    let best = null, bs = Infinity;
    for (let k = 0; k < 500; k++) {
      const sel = {}, used = new Set();
      sl.forEach(s => { const w = S.week[s]; if (keepLocks && w && w.lock && RB[w.id] && ok(RB[w.id])) { sel[s] = w.id; used.add(w.id); } });
      S.want.slice().sort(() => Math.random() - .5).forEach(w => {
        if (S.ban.some(b => b.t === w.t && b.k === w.k) || Object.values(sel).some(id => hit(RB[id], w))) return;
        const put = (L, f) => { const c = L.filter(r => !used.has(r.id) && hit(r, w)), fs = sl.filter(x => !sel[x] && f(x)); if (!c.length || !fs.length) return false; const x = fs[Math.floor(Math.random() * fs.length)], r = c[Math.floor(Math.random() * c.length)]; sel[x] = r.id; used.add(r.id); return true; };
        if (!put(P, x => !x.endsWith('pdj'))) put(D, x => x.endsWith('pdj'));
      });
      sl.forEach(s => {
        if (sel[s]) return;
        const m = s.split('-')[1];
        let c = m === 'pdj' ? D : P.filter(r => !used.has(r.id));
        if (!c.length) c = m === 'pdj' ? D : P;
        if (m === 'dej' && !S.maxT && Math.random() < .75) { const q = c.filter(r => r.t <= 30); if (q.length) c = q; }
        if (!c.length) return;
        if (Math.random() < .45) { const h = c.filter(r => r.hand || r.mine); if (h.length) c = h; }
        const r = c[Math.floor(Math.random() * c.length)]; sel[s] = r.id; used.add(r.id);
      });
      const sc = score(sel); if (sc < bs) { bs = sc; best = sel; }
    }
    const nw = {};
    sl.forEach(s => { if (best[s]) nw[s] = { id: best[s], lock: !!(keepLocks && S.week[s] && S.week[s].lock && S.week[s].id === best[s]) }; });
    S.week = nw; S.checked = {}; S.dirty = false;
    const t = new Date(), dw = (t.getDay() + 6) % 7, st = new Date(t);
    st.setDate(t.getDate() - dw + (dw === 6 ? 7 : 0)); S.weekStart = st.toISOString().slice(0, 10);
  }
  function fillMissing() {
    resetPrices();
    const P = R.filter(r => r.type === 'p' && ok(r)), D = R.filter(r => r.type === 'd' && ok(r)), sl = slots();
    for (const k in S.week) if (!S.sel[k]) delete S.week[k];
    const cur = () => { const o = {}; sl.forEach(x => { if (S.week[x] && RB[S.week[x].id]) o[x] = S.week[x].id; }); return o; };
    sl.forEach(x => {
      if (S.week[x] && RB[S.week[x].id]) return;
      const L = x.endsWith('pdj') ? D : P; if (!L.length) return;
      const base = cur(), taken = new Set(Object.values(base)); let best = null, bs = Infinity;
      L.forEach(r => { if (!x.endsWith('pdj') && taken.has(r.id)) return; const o = Object.assign({}, base); o[x] = r.id; const sc = score(o); if (sc < bs) { bs = sc; best = r.id; } });
      S.week[x] = { id: best || L[Math.floor(Math.random() * L.length)].id, lock: false };
    });
    S.checked = {};
  }
  function fmt(u, v) {
    const f = x => x.toLocaleString('fr-FR', { maximumFractionDigits: 1 });
    if (u === 'g') return v >= 1000 ? f(v / 1000) + ' kg' : Math.round(v) + ' g';
    if (u === 'ml') return v >= 1000 ? f(v / 1000) + ' L' : Math.round(v) + ' ml';
    return (Math.ceil(v * 4) / 4).toLocaleString('fr-FR');
  }
  const packLabel = x => x.u === 'pc' ? (x.pq > 1 ? x.packs + ' paquet' + (x.packs > 1 ? 's' : '') + ' de ' + x.pq : x.packs + '') : x.packs + ' × ' + fmt(x.u, x.pq);
  function dayLabel(d) {
    if (!S.weekStart) return [DAYN[d], ''];
    const dt = new Date(S.weekStart + 'T12:00:00'); dt.setDate(dt.getDate() + d);
    return [DAYN[(dt.getDay() + 6) % 7], dt.getDate() + ' ' + MON[dt.getMonth()]];
  }

  /* ---------- écrans ---------- */
  const card = (s, r, w, label) => '<div class="card" data-act="rec" data-s="' + s + '" role="button" tabindex="0"><div class="th">' + plate(r) + '</div><div>'
    + (label ? '<div class="ml">' + label + '</div>' : '') + '<div class="mn">' + esc(r.n) + '</div><div class="mm"><span>' + ic.clock + r.t + ' min</span><span>≈ ' + eur(dishCost(r)) + '</span>' + (w.lock ? '<span class="lk">' + ic.lock + 'Gardé</span>' : '') + '</div></div>'
    + '<button class="sw" data-act="swap" data-s="' + s + '" aria-label="Changer ce plat">' + ic.swap + '</button></div>';
  function split() {
    const ids = weekIds(), sh = shop(needs(ids)), used = ids.reduce((a, id) => a + dishCost(RB[id]), 0), extra = customTot();
    return { rows: sh.rows, used, rest: sh.tot - used, extra, tot: sh.tot + extra };
  }
  function budgetCard() {
    const sp = split(), T = sp.tot, over = T > S.budget, pc = Math.min(100, T / S.budget * 100);
    return '<div class="budget"><div class="bt"><b>' + eur(T) + '</b><span>sur ' + eur(S.budget) + ' · ' + S.pers + ' pers.</span></div><div class="track"><i class="' + (over ? 'over' : '') + '" style="width:' + pc + '%"></i></div>'
      + '<div class="bm' + (over ? ' over' : '') + '">' + (over ? eur(T - S.budget) + ' au-dessus de votre budget' : 'Il vous reste ' + eur(S.budget - T)) + '</div>'
      + '<div class="split"><span>Ingrédients des plats <b>' + eur(sp.used) + '</b></span><span>+ restes de paquets <b>' + eur(sp.rest) + '</b></span>' + (sp.extra ? '<span>+ vos articles <b>' + eur(sp.extra) + '</b></span>' : '') + '<button class="lnk" style="text-align:left;padding:0;min-height:32px" data-act="priceinfo">Pourquoi cet écart ?</button></div>'
      + '<button class="src" data-act="tab" data-v="shop">' + coverage() + '</button></div>';
  }
  function nag() {
    const T = total(); if (!weekIds().length || S.nagOff === S.budget || T >= S.budget * .75) return '';
    const maxed = ap() >= 1.5 && S.fill;
    return '<div class="budget nag"><b style="display:block;margin-bottom:6px">Il vous reste ' + eur(S.budget - T) + ' sur votre budget</b><p class="note" style="margin:0 0 12px">'
      + (maxed ? 'Même avec des repas très copieux, cette semaine reste sous votre budget. Ajoutez des repas dans Préférences, ou baissez le budget.' : 'Voulez-vous des repas plus copieux et plus complets ? Les portions augmentent et Mijote choisit des plats plus élaborés. Vous pouvez aussi ajouter des repas dans Préférences.')
      + '</p><div class="row2">' + (maxed ? '<button class="btn tom" data-act="lowbud">Budget à ' + eur(Math.ceil(T / 5) * 5 + 5) + '</button>' : '<button class="btn tom" data-act="bigger">Repas plus copieux</button>') + '<button class="btn soft" data-act="nagoff">Garder ainsi</button></div></div>';
  }
  function showPriceInfo() {
    const sp = split(), L = sp.rows.filter(x => !x.pl).map(x => ({ n: x.n, left: x.cost - x.need / x.pq * pp(x.k) })).filter(x => x.left > .05).sort((a, b) => b.left - a.left).slice(0, 6);
    sheetCtx = { kind: 'info' };
    openSheet('<div class="grab"></div><div class="sh"><h2>Comment le prix est calculé</h2>'
      + '<p class="note" style="font-size:15px;color:var(--ink);margin:0 0 12px">Chaque plat affiche le prix <b>des ingrédients qu’il consomme</b>, pour ' + S.pers + ' personne' + (S.pers > 1 ? 's' : '') + ' (toutes les personnes comprises, pas par personne). Par exemple 200 g de pâtes, c’est 40 % d’un paquet de 500 g.</p>'
      + '<p class="note" style="font-size:15px;color:var(--ink);margin:0 0 12px">Mais en magasin on achète des <b>paquets entiers</b>. Le total de la semaine, c’est le prix de ces paquets : il est donc un peu plus élevé que la somme des plats. L’écart, ce sont les <b>restes</b> qui vous resteront au placard.</p>'
      + '<ul class="ing"><li><span>Ingrédients des plats</span><span>' + eur(sp.used) + '</span></li><li><span>+ Restes de paquets</span><span>' + eur(sp.rest) + '</span></li>' + (sp.extra ? '<li><span>+ Vos articles ajoutés</span><span>' + eur(sp.extra) + '</span></li>' : '') + '<li style="font-weight:800"><span>= Total des courses</span><span>' + eur(sp.tot) + '</span></li></ul>'
      + (L.length ? '<h3 style="margin:18px 0 6px;font-size:15px">Plus gros restes cette semaine</h3><ul class="ing">' + L.map(x => '<li><span>' + esc(x.n) + '</span><span>' + eur(x.left) + '</span></li>').join('') + '</ul>' : '')
      + '<p class="note" style="margin-top:12px">Plus vous répétez un ingrédient dans la semaine, plus l’écart diminue : le paquet est mieux utilisé.</p>'
      + '<button class="btn tom" data-act="close" style="margin-top:12px">Compris</button></div>');
  }
  function coverage() {
    const { rows } = shop(needs(weekIds())), tot = rows.reduce((s, x) => s + x.cost, 0) || 1;
    const real = rows.filter(x => x.src !== 'estime').reduce((s, x) => s + x.cost, 0);
    const st = rows.filter(x => x.src === 'enseigne').reduce((s, x) => s + x.cost, 0);
    return '<i class="sd real"></i>' + Math.round(real / tot * 100) + ' % du panier en prix réels relevés' + (st ? ', dont ' + Math.round(st / tot * 100) + ' % chez ' + esc(S.store) : '');
  }
  const SRC = { perso: ['perso', 'Votre prix'], enseigne: ['real', 'Relevé chez '], france: ['fr', 'Relevé en France'], insee: ['fr', 'Prix moyen INSEE'], estime: ['est', 'Prix estimé'] };
  const srcLabel = x => { const s = SRC[x.src]; if (!s) return ''; return '<span class="tagsrc ' + s[0] + '">' + s[1] + (x.src === 'enseigne' ? esc(S.store) : '') + (x.src === 'insee' && x.mois ? ' · ' + moisFr(x.mois) : '') + (x.cnt ? ' · ' + x.cnt + ' relevés' : '') + '</span>'; };
  function vWeek() {
    const m = mealsOn(), nb = weekIds().length;
    let h = '<div class="scr"><div class="top"><h1>Cette semaine</h1><button class="ib" data-act="regen" aria-label="Recomposer la semaine">' + ic.redo + '</button></div>'
      + '<p class="sub">' + nb + ' repas pour ' + S.pers + ' personne' + (S.pers > 1 ? 's' : '') + ' · ' + esc(S.store) + '</p>';
    if (S.dirty) h += '<div class="budget" style="background:var(--toms)"><b style="display:block;margin-bottom:10px">Vos préférences ont changé</b><button class="btn tom" data-act="regen">Recomposer ma semaine</button></div>';
    if (!weekIds().length) return h + '<div class="empty"><h2>Aucun plat ne correspond</h2><p class="note">Vos exclusions sont peut-être trop strictes. Assouplissez-les dans Préférences.</p></div></div>';
    h += '<div class="wk"><aside class="wk-side">' + budgetCard() + nag() + '</aside><div class="days">';
    for (let d = 0; d < 7; d++) {
      const its = SLOTK.map(x => [d + '-' + x, x]).filter(([s]) => S.sel[s] && S.week[s] && RB[S.week[s].id]);
      if (!its.length) continue;
      const [dn, dd] = dayLabel(d);
      h += '<section class="day"><div class="dh"><h2>' + dn + '</h2><span>' + dd + '</span></div>'
        + its.map(([s, x]) => card(s, RB[S.week[s].id], S.week[s], m.length > 1 ? MEALS.find(y => y[0] === x)[1] : '')).join('') + '</section>';
    }
    return h + '</div></div><p class="note">Chaque plat affiche le prix des ingrédients qu’il consomme pour ' + S.pers + ' pers. Le total ajoute les restes de paquets, car on achète des paquets entiers. Prix : moyennes relevées pour votre enseigne.</p></div>';
  }
  function shopRows() {
    const { rows } = shop(needs(weekIds()));
    S.custom.forEach(c => rows.push({ k: 'c-' + c.id, n: c.n, a: 'Mes articles', cost: +c.p || 0, custom: c.id }));
    return rows;
  }
  function vShop() {
    const rows = shopRows(), buy = rows.filter(x => !x.pl), done = buy.filter(x => S.checked[x.k]).length;
    let h = '<div class="scr"><div class="top"><h1>Courses</h1><button class="ib" data-act="share" aria-label="Partager la liste">' + ic.share + '</button></div>'
      + '<p class="sub">' + buy.length + ' articles · environ ' + eur(total()) + '</p>'
      + '<div class="progress"><div class="track"><i style="width:' + (buy.length ? done / buy.length * 100 : 0) + '%"></i></div>' + done + '/' + buy.length + '</div>'
      + '<form class="addbar" id="addf"><input class="inp" id="addn" placeholder="Ajouter un article…" autocomplete="off" aria-label="Nom de l’article"><button class="ib" style="width:50px;height:50px;background:var(--ink);color:var(--bg)" aria-label="Ajouter">' + ic.plus + '</button></form>';
    if (!buy.length) h += '<div class="empty"><h2>Liste vide</h2><p class="note">Composez votre semaine pour remplir la liste.</p></div>';
    h += '<div class="aisles">';
    AISLES.forEach(a => {
      const L = rows.filter(x => x.a === a); if (!L.length) return;
      const sub = a === 'Placard' ? '' : eur(L.reduce((s, x) => s + x.cost, 0));
      h += '<section class="aisle"><h3>' + (a === 'Placard' ? 'Déjà dans vos placards ?' : a) + '<span>' + sub + '</span></h3>';
      L.sort((x, y) => (!!S.checked[x.k] - !!S.checked[y.k]) || x.n.localeCompare(y.n, 'fr')).forEach(x => {
        const c = !!S.checked[x.k];
        h += '<label class="it' + (c ? ' done' : '') + '"><input type="checkbox" data-ck="' + x.k + '"' + (c ? ' checked' : '') + ' aria-label="' + esc(x.n) + '"><span><span class="nm">' + esc(x.n) + '</span><br><span class="qt">'
          + (x.pl ? 'à vérifier' : x.custom != null ? 'ajouté par vous' : packLabel(x) + ' · il en faut ' + fmt(x.u, x.need)) + '</span>' + (x.pl || x.custom != null ? '' : '<br>' + srcLabel(x)) + '</span>'
          + (x.custom != null ? '<button class="del" data-act="del" data-v="' + x.custom + '" aria-label="Supprimer">×</button>' : x.pl ? '<span></span>' : '<button class="pr prb" data-act="price" data-v="' + x.k + '" aria-label="Modifier le prix de ' + esc(x.n) + '">' + eur(x.cost) + '</button>') + '</label>';
      });
      h += '</section>';
    });
    h += '</div>';
    if (done) h += '<button class="btn soft" data-act="uncheck">Tout décocher</button>';
    return h + '</div>';
  }
  const chips = (k, list, sel, neg) => '<div class="chips">' + list.map(([v, l]) => '<button class="chip' + (neg ? ' neg' : '') + '" data-act="tog" data-k="' + k + '" data-v="' + v + '" aria-pressed="' + sel.includes(v) + '">' + l + '</button>').join('') + '</div>';
  const single = (k, list) => '<div class="chips">' + list.map(([v, l]) => '<button class="chip" data-act="set" data-k="' + k + '" data-v="' + v + '" aria-pressed="' + (String(S[k]) === String(v)) + '">' + l + '</button>').join('') + '</div>';
  const grid = () => '<div class="mgrid"><span></span>' + SLOTK.map((m, i) => '<button class="gh" data-act="col" data-v="' + m + '" aria-label="Tous les ' + MEALS[i][1].toLowerCase() + 's">' + SLOTL[i] + '</button>').join('')
    + DAYN.map((dn, d) => '<button class="gd" data-act="dayrow" data-v="' + d + '" aria-label="' + dn + ' : tout ou rien">' + DAYS3[d] + '</button>' + SLOTK.map((m, i) => '<button class="gc" data-act="slot" data-v="' + d + '-' + m + '" aria-pressed="' + !!S.sel[d + '-' + m] + '" aria-label="' + dn + ' ' + MEALS[i][1].toLowerCase() + '"></button>').join('')).join('') + '</div>'
    + '<div class="chips"><button class="chip" data-act="preset" data-v="din">Tous les soirs</button><button class="chip" data-act="preset" data-v="dejdin">Midi et soir</button><button class="chip" data-act="preset" data-v="all">Tous les repas</button></div>'
    + '<p class="note" style="margin:0">' + slots().length + ' repas sélectionnés. Touchez une case, un jour ou une colonne.</p>';
  const listChips = (kind, add) => '<div class="chips">' + S[kind].map((b, i) => '<button class="chip' + (kind === 'ban' ? ' neg' : '') + '" data-act="unlist" data-k="' + kind + '" data-v="' + i + '" aria-pressed="true" aria-label="Retirer ' + esc(itemLabel(b)) + '">' + esc(itemLabel(b)) + ' ×</button>').join('') + (add ? '<button class="chip" data-act="addlist" data-k="' + kind + '">' + ic.plus + 'Ajouter</button>' : '') + '</div>';
  const okCount = () => R.filter(r => r.type === 'p' && ok(r)).length;
  const timeLbl = () => (S.maxT ? 'Jusqu’à ' + S.maxT + ' min' : 'Peu importe') + ' · ' + okCount() + ' plats';
  const timeSlider = id => '<div class="row2" style="align-items:center"><span>Durée maximale d’un plat</span><b style="text-align:right" id="tv">' + timeLbl() + '</b></div><input type="range" class="range" id="' + id + '" data-k="maxT" min="15" max="130" step="5" value="' + (S.maxT || 130) + '" aria-label="Temps de préparation maximum"><div class="note">Tout à droite : pas de limite.</div>';
  const appChips = () => single('appetite', APPS);
  let pickKind = 'ban', pickHits = [];
  function searchItems(q) {
    q = norm(q.trim()); const have = new Set(S[pickKind].map(b => b.t + ':' + b.k)), out = [];
    const add = (t, k, label, sub) => { if (!have.has(t + ':' + k)) out.push({ t, k, label, sub }); };
    GROUPS.forEach(g => { if (!q || norm(g[1]).includes(q)) add('grp', g[0], g[1], 'Famille'); });
    if (q) {
      Object.keys(I).forEach(k => { if ((pickKind === 'ban' || !I[k].pl) && norm(I[k].n).includes(q)) add('ing', k, I[k].n, 'Ingrédient'); });
      R.filter(r => norm(r.n).includes(q)).slice(0, 8).forEach(r => add('rec', r.id, r.n, 'Plat'));
      if (q.length >= 2) add('txt', q, 'Tout ce qui contient « ' + q + ' »', 'Mot libre : plats et ingrédients');
    }
    return out.slice(0, 30);
  }
  const pickHtml = q => { pickHits = searchItems(q || ''); return pickHits.length ? pickHits.map((x, i) => '<button class="alt" style="grid-template-columns:minmax(0,1fr) auto" data-act="padd" data-v="' + i + '"><div><div class="mn">' + esc(x.label) + '</div><div class="note">' + x.sub + '</div></div><span class="note">Ajouter</span></button>').join('') : '<p class="note" style="padding:16px 0">Aucun résultat. Essayez un autre mot.</p>'; };
  function showPick(kind) {
    pickKind = kind; sheetCtx = { kind: 'pick' };
    openSheet('<div class="grab"></div><div class="sh"><h2>' + (kind === 'ban' ? 'Ce que vous ne voulez pas' : 'Ce que vous voulez absolument') + '</h2><p class="note" style="margin:0 0 12px">' + (kind === 'ban' ? 'Aucun plat qui en contient ne sera proposé.' : 'Mijote met chacun de ces éléments au menu, si c’est possible.') + ' Tapez un ingrédient, une famille (légumes, poisson…), un plat ou un mot.</p><input class="inp" id="pk" placeholder="Rechercher" autocomplete="off" aria-label="Rechercher"><div id="pkc">' + listChips(kind) + '</div><div id="pkr">' + pickHtml('') + '</div><button class="btn tom" data-act="close" style="margin-top:16px">Terminé</button></div>');
  }
  const refreshPick = () => { if (sheetCtx && sheetCtx.kind === 'pick') { const c = $('pkc'), r = $('pkr'), q = $('pk'); if (c) c.innerHTML = listChips(pickKind); if (r) r.innerHTML = pickHtml(q ? q.value : ''); } };
  function vPrefs() {
    return '<div class="scr"><div class="top"><h1>Préférences</h1></div><p class="sub">' + (cloud && cloud.email ? 'Enregistré dans votre compte.' : 'Tout reste sur cet appareil.') + '</p><div class="prefs">'
      + '<div class="sec"><h3>Foyer</h3><div class="list"><div class="li"><span>Personnes</span><div class="step"><button data-act="inc" data-v="-1" aria-label="Moins">−</button><b>' + S.pers + '</b><button data-act="inc" data-v="1" aria-label="Plus">+</button></div></div>'
      + '<div class="li" style="display:block;padding:14px 0"><span>Repas à prévoir</span>' + grid() + '</div></div></div>'
      + '<div class="sec"><h3>Courses</h3><div class="list"><div class="li"><label for="p-store">Supermarché</label><select class="sel" id="p-store" data-k="store">' + Object.keys(STORES).map(s => '<option' + (s === S.store ? ' selected' : '') + '>' + s + '</option>').join('') + '</select></div>'
      + '<div class="li" style="display:block;padding:14px 0"><div class="row2" style="align-items:center"><label for="p-bud">Budget de la semaine</label><b style="text-align:right;font-size:20px" id="budv">' + eur(S.budget) + '</b></div><input type="range" class="range" id="p-bud" data-k="budget" min="15" max="400" step="5" value="' + S.budget + '"><div class="note">Conseillé pour votre foyer : <button class="chip" style="min-height:34px;padding:0 12px" data-act="sugg">' + eur(suggest()) + '</button></div></div>'
      + '<div class="li" style="display:block;padding:14px 0"><span>Taille des repas</span>' + appChips() + '<div class="note">Plus les repas sont copieux, plus les quantités et la liste de courses augmentent.</div></div>'
      + '<div class="li"><span style="font-weight:600">Utiliser tout mon budget<br><span class="note" style="font-weight:400">Si le budget est large, Mijote choisit des plats plus complets.</span></span><button class="tg" data-act="fill" role="switch" aria-checked="' + S.fill + '" aria-label="Utiliser tout mon budget"><i></i></button></div></div></div>'
      + '<div class="sec"><h3>Alimentation</h3><div class="list"><div class="li" style="display:block;padding-top:14px"><span>Régime</span>' + single('diet', DIETS) + '</div>'
      + '<div class="li" style="display:block;padding-top:14px"><span>J’évite (grandes familles)</span>' + chips('excl', EXCL, S.excl, 1) + '</div>'
      + '<div class="li" style="display:block;padding-top:14px"><span>Je ne veux pas de…</span>' + listChips('ban', 1) + '</div>'
      + '<div class="li" style="display:block;padding-top:14px"><span>Je veux absolument…</span>' + listChips('want', 1) + '</div>'
      + '<div class="li" style="display:block;padding-top:14px"><span>J’aime</span>' + chips('likes', LIKES, S.likes) + '</div>'
      + '<div class="li" style="display:block;padding-top:14px">' + timeSlider('p-time') + '</div></div></div>'
      + (S.dirty ? '<button class="btn tom" data-act="regen" style="margin-bottom:18px">Recomposer ma semaine</button>' : '')
      + '<div class="sec"><h3>Prix réels</h3><div class="list"><div class="li" style="display:block;padding:14px 0"><p style="margin:0 0 4px;font-weight:600">' + coverage() + '</p>'
      + '<p class="note" style="margin:0 0 12px">Deux sources réelles : les tickets de caisse partagés sur Open Prices (Open Food Facts), et les prix moyens officiels de l’INSEE, relevés chaque mois en magasin pour les fruits, légumes, pain et jambon. Mijote prend d’abord le prix de votre enseigne s’il a au moins 3 relevés, puis l’INSEE, puis la moyenne Open Prices en France. Dernière mise à jour : ' + (realDate() ? new Date(realDate() + 'T12:00:00').toLocaleDateString('fr-FR', { day: 'numeric', month: 'long', year: 'numeric' }) : 'jamais') + '.</p>'
      + '<div id="sync">' + syncUI() + '</div>'
      + '<div class="li" style="padding:6px 0 0;min-height:0;border:0"><span style="font-weight:600">Mise à jour automatique chaque semaine</span><button class="tg" data-act="auto" role="switch" aria-checked="' + S.autoSync + '" aria-label="Mise à jour automatique"><i></i></button></div>'
      + '<p class="note" style="margin:12px 0 0">Vous voyez un prix faux ? Touchez-le dans la liste de courses pour mettre le vôtre. Pour aider tout le monde, ajoutez vos tickets sur <a href="https://prices.openfoodfacts.org/" target="_blank" rel="noopener">prices.openfoodfacts.org</a>.</p></div></div></div>'
      + '<div class="sec"><h3>Partager mes prix</h3><div class="list">' + shareStatus() + '</div></div>'
      + '<div class="sec"><h3>À propos</h3><div class="list"><div class="li"><span>Mijote 2.0 web</span><span class="note">Gratuit, sans pub, sans compte</span></div><div class="li"><span>' + R.length + ' recettes</span><span class="note">Prix : Open Prices (ODbL) et INSEE</span></div></div></div>'
      + (cloud && cloud.email ? '<div class="sec"><h3>Mon compte</h3><div class="list"><div class="li"><span>Connecté</span><span class="note">' + esc(cloud.email) + '</span></div><div class="li"><span>Synchronisation</span><span class="note" id="syncstate">Vos données sont enregistrées dans votre compte</span></div><div class="li" style="border:0"><button class="btn soft" data-act="logoutacct">Se déconnecter</button></div></div></div>' : '')
      + '</div><button class="btn soft resetbtn" data-act="reset">Recommencer depuis le début</button></div>';
  }

  /* ---------- accueil ---------- */
  const ONB = 7;
  function vOnb() {
    const st = S.onb;
    if (st === 0) {
      const demo = R.find(r => r.n === 'Saumon, riz et brocoli') || R[0];
      return '<div class="onb"><div class="welcome"><div class="art" style="border-radius:50%;overflow:hidden">' + plate(demo, true) + '</div><div class="brand">Mijote</div><h1>Qu’est-ce qu’on mange cette semaine ?</h1><p class="lead" style="margin:6px auto 0;max-width:30ch">Vos repas de la semaine et une liste de courses déjà chiffrée, en une minute.</p></div><button class="btn tom" data-act="next">Commencer</button></div>';
    }
    if (st === ONB) return '<div class="onb"><div class="cook"><div><svg viewBox="0 0 180 180" aria-hidden="true"><path class="steam" d="M70 50c-6-10 6-14 0-26" fill="none" stroke="#e5533d" stroke-width="5" stroke-linecap="round"/><path class="steam" d="M90 46c-6-10 6-14 0-26" fill="none" stroke="#e5533d" stroke-width="5" stroke-linecap="round"/><path class="steam" d="M110 50c-6-10 6-14 0-26" fill="none" stroke="#e5533d" stroke-width="5" stroke-linecap="round"/><rect x="26" y="66" width="128" height="14" rx="7" fill="#1c1917"/><path d="M34 80h112v40a26 26 0 0 1-26 26H60a26 26 0 0 1-26-26z" fill="#e5533d"/><path d="M120 80h26v40a26 26 0 0 1-26 26h-6c10-8 6-44 6-66z" fill="#c63f2a"/><rect x="12" y="90" width="24" height="9" rx="4.5" fill="#1c1917"/><rect x="144" y="90" width="24" height="9" rx="4.5" fill="#1c1917"/></svg><h1 style="font-size:26px;margin-top:10px">On compose votre semaine…</h1><p class="note">Recettes, budget et liste de courses</p></div></div></div>';
    let body = '', can = true;
    if (st === 1) body = '<h1>Pour combien cuisinez-vous ?</h1><p class="lead">Les quantités et la liste de courses s’adaptent.</p><div class="big"><button data-act="inc" data-v="-1" aria-label="Moins">−</button><b>' + S.pers + '</b><button data-act="inc" data-v="1" aria-label="Plus">+</button></div><p class="hint">' + (S.pers > 1 ? 'personnes' : 'personne') + '</p>';
    if (st === 2) { can = slots().length > 0; body = '<h1>Quels repas voulez-vous prévoir ?</h1><p class="lead">Touchez les cases : un seul repas, une journée, ou toute la semaine.</p>' + grid(); }
    if (st === 3) body = '<h1>Où faites-vous vos courses ?</h1><p class="lead">Les prix estimés s’ajustent à votre enseigne.</p><div class="stores">' + Object.keys(STORES).map(s => '<button class="opt" data-act="set" data-k="store" data-v="' + s + '" aria-pressed="' + (S.store === s) + '">' + s + '</button>').join('') + '</div>';
    if (st === 4) { if (!S.budgetSet) S.budget = suggest(); body = '<h1>Quel budget pour la semaine ?</h1><p class="lead">Mijote compose des repas qui le respectent.</p><div class="money" id="budv">' + eur(S.budget) + '</div><input type="range" class="range" id="o-bud" data-k="budget" min="15" max="400" step="5" value="' + S.budget + '" aria-label="Budget"><p class="hint">Conseillé : <button data-act="sugg">' + eur(suggest()) + '</button></p><p class="lead" style="margin:22px 0 0">Taille des repas</p>' + appChips() + '<p class="note">' + (S.budget > suggest() * 1.3 ? 'Votre budget dépasse le conseillé : Mijote proposera des plats plus complets et plus élaborés.' : 'Avec un budget plus large, choisissez des repas copieux.') + '</p>'; }
    if (st === 5) body = '<h1>Comment mangez-vous ?</h1><div class="opts" style="margin-top:20px">' + DIETS.map(([v, l, d]) => '<button class="opt" data-act="set" data-k="diet" data-v="' + v + '" aria-pressed="' + (S.diet === v) + '"><span>' + l + (d ? '<small>' + d + '</small>' : '') + '</span><span class="ck"></span></button>').join('') + '</div><p class="lead" style="margin:24px 0 0">Ce que vous évitez</p>' + chips('excl', EXCL, S.excl, 1) + '<p class="lead" style="margin:12px 0 0">Autre chose que vous ne voulez pas ?</p>' + listChips('ban', 1);
    if (st === 6) body = '<h1>Qu’est-ce qui vous fait envie ?</h1><p class="lead">Facultatif, pour mieux viser.</p>' + chips('likes', LIKES, S.likes) + '<p class="lead" style="margin:20px 0 0">Ce que vous voulez absolument</p>' + listChips('want', 1) + '<div style="margin-top:20px">' + timeSlider('o-time') + '</div>';
    return '<div class="onb"><div class="bar"><button class="ib" data-act="prev" aria-label="Retour">' + ic.back + '</button><div class="track"><i style="width:' + (st / (ONB - 1) * 100) + '%"></i></div></div><div class="body">' + body + '</div><button class="btn tom" data-act="next"' + (can ? '' : ' disabled style="opacity:.4"') + '>' + (st === ONB - 1 ? 'Composer ma semaine' : 'Continuer') + '</button></div>';
  }

  /* ---------- feuilles ---------- */
  function openSheet(html, full) {
    const sh = $('sheet'); sh.innerHTML = html; sh.classList.toggle('full', !!full); sh.classList.toggle('ed', html.includes('class="edhead"')); sh.scrollTop = 0;
    requestAnimationFrame(() => { sh.classList.add('on'); $('veil').classList.add('on'); });
  }
  function closeSheet() { $('sheet').classList.remove('on'); $('veil').classList.remove('on'); sheetCtx = null; }
  const isOpen = () => $('sheet').classList.contains('on');
  function showRec(s) { showRecipe(S.week[s].id, s); }
  function showRecipe(id, s) {
    const w = s ? S.week[s] : null, r = RB[id]; if (!r) return; sheetCtx = { kind: 'rec', s, id };
    const bar = s ? '<div class="row2"><button class="btn soft" data-act="swap" data-s="' + s + '">' + ic.swap + 'Changer</button><button class="btn ' + (w.lock ? 'soft' : 'tom') + '" data-act="lock" data-s="' + s + '">' + ic.lock + (w.lock ? 'Gardé' : 'Garder') + '</button></div>'
      : '<div class="' + (r.mine ? 'row2' : '') + '">' + (r.mine ? '<button class="btn soft" data-act="edit" data-v="' + r.id + '">Modifier</button>' : '') + '<button class="btn tom" data-act="addweek" data-v="' + r.id + '">' + ic.plus + (r.mine ? 'Ajouter' : 'Ajouter à ma semaine') + '</button></div>';
    openSheet('<div class="hero">' + plate(r, true) + '<button class="ib" data-act="close" aria-label="Retour">' + ic.back + '</button></div><div class="rbody">' + (r.mine ? '<span class="tagsrc perso" style="margin-bottom:8px">Ma recette</span>' : '') + '<h1>' + esc(r.n) + '</h1>'
      + '<div class="pills"><span class="pill">' + ic.clock + r.t + ' min</span><span class="pill">' + ic.users + S.pers + ' pers.</span><span class="pill">' + ic.euro + 'ingrédients : environ ' + eur(dishCost(r)) + '</span></div>'
      + '<h3>Ingrédients</h3><ul class="ing">' + r.ing.map(([k, q]) => '<li><span><i class="dot" style="background:' + I[k].col + '"></i>' + esc(I[k].n) + '</span><span>' + (I[k].pl ? 'au placard' : fmt(I[k].u, q * S.pers * ap())) + '</span></li>').join('') + '</ul>'
      + '<h3>Préparation</h3>' + (r.steps.length ? '<ol class="steps">' + r.steps.map(x => '<li><span>' + esc(x) + '</span></li>').join('') + '</ol>' : '<p class="note">Pas d’étapes écrites pour cette recette.</p>') + '</div>'
      + '<div class="rbar">' + bar + '</div>', true);
  }
  function altList(s, q) {
    const cur = RB[S.week[s].id], inW = new Set(weekIds()), qq = (q || '').toLowerCase().normalize('NFD').replace(/[̀-ͯ]/g, '');
    const list = R.filter(r => r.type === cur.type && ok(r) && !(r.type === 'p' && inW.has(r.id)) && r.id !== cur.id && (!qq || r.n.toLowerCase().normalize('NFD').replace(/[̀-ͯ]/g, '').includes(qq)))
      .map(r => ({ r, c: dishCost(r), m: r.likes.filter(l => S.likes.includes(l)).length })).sort((a, b) => b.m - a.m || a.c - b.c).slice(0, 40);
    return list.length ? list.map(a => '<button class="alt" data-act="pick" data-s="' + s + '" data-v="' + a.r.id + '"><div class="th">' + plate(a.r) + '</div><div><div class="mn">' + esc(a.r.n) + '</div><div class="mm"><span>' + ic.clock + a.r.t + ' min</span></div></div><span class="pr">' + eur(a.c) + '</span></button>').join('') : '<p class="note" style="padding:20px 0">Aucune recette trouvée.</p>';
  }
  function showSwap(s) {
    sheetCtx = { kind: 'swap', s };
    openSheet('<div class="grab"></div><div class="sh"><h2>Un plat ne vous dit rien ?</h2><p class="note" style="margin:0 0 14px">Remplacer « ' + esc(RB[S.week[s].id].n) + ' »</p><input class="inp" id="q" placeholder="Rechercher une recette" autocomplete="off" aria-label="Rechercher"><div id="alts">' + altList(s) + '</div></div>');
  }

  /* ---------- onglet Recettes : recherche ---------- */
  const norm2 = x => String(x).toLowerCase().replace(/œ/g, 'oe').replace(/æ/g, 'ae').normalize('NFD').replace(/[̀-ͯ]/g, '');
  const RF = [['all', 'Tout'], ['p', 'Plats'], ['d', 'Petits-déj'], ['fast', '20 min max'], ['vege', 'Végétarien'], ['mine', 'Mes recettes']];
  let rq = '', rf = 'all', rlim = 40;
  function findRecipes() {
    const words = norm2(rq).split(/\s+/).filter(Boolean);
    let L = R.filter(r => (r.mine || ok(r))
      && (rf === 'all' || (rf === 'p' && r.type === 'p') || (rf === 'd' && r.type === 'd') || (rf === 'fast' && r.t <= 20) || (rf === 'vege' && r.diet === 'vege') || (rf === 'mine' && r.mine)));
    if (words.length) {
      L = L.map(r => { const hay = norm2(r.n + ' ' + r.ing.map(([k]) => I[k].n).join(' ')), nm = norm2(r.n); if (!words.every(w => hay.includes(w))) return null; return { r, s: (nm.startsWith(words[0]) ? 3 : 0) + words.filter(w => nm.includes(w)).length }; })
        .filter(Boolean).sort((a, b) => b.s - a.s || (b.r.hand ? 1 : 0) - (a.r.hand ? 1 : 0)).map(x => x.r);
    } else L = [...L].sort((a, b) => (b.mine ? 2 : b.hand ? 1 : 0) - (a.mine ? 2 : a.hand ? 1 : 0));
    return L;
  }
  function recList() {
    const L = findRecipes(), show = L.slice(0, rlim);
    if (!L.length) return '<div class="empty"><h2>' + (rf === 'mine' && !rq ? 'Pas encore de recette à vous' : 'Aucune recette trouvée') + '</h2><p class="note">' + (rf === 'mine' && !rq ? 'Créez votre première recette avec le bouton +.' : 'Essayez un autre mot, ou créez cette recette vous-même.') + '</p><button class="btn tom" data-act="newrec" style="margin-top:14px">' + ic.plus + 'Créer une recette</button></div>';
    return '<p class="note" style="margin:0 0 6px">' + L.length.toLocaleString('fr-FR') + ' recette' + (L.length > 1 ? 's' : '') + '</p>'
      + show.map(r => '<button class="alt" data-act="recview" data-v="' + r.id + '"><div class="th">' + plate(r) + '</div><div><div class="mn">' + esc(r.n) + '</div><div class="mm"><span>' + ic.clock + r.t + ' min</span>' + (r.type === 'd' ? '<span>Petit-déj</span>' : '') + (r.mine ? '<span class="lk">Ma recette</span>' : '') + '</div></div><span class="pr">' + eur(dishCost(r)) + '</span></button>').join('')
      + (L.length > rlim ? '<button class="btn soft" data-act="more" style="margin-top:14px">Afficher plus</button>' : '');
  }
  function vRecipes() {
    return '<div class="scr"><div class="top"><h1>Recettes</h1><button class="ib" data-act="newrec" aria-label="Créer une recette" style="background:var(--tom);color:#fff">' + ic.plus + '</button></div>'
      + '<p class="sub">Prix pour ' + S.pers + ' pers. · selon vos préférences</p>'
      + '<div class="searchbox"><input class="inp" id="rq" type="search" placeholder="Rechercher : poulet, curry, courgettes…" autocomplete="off" aria-label="Rechercher une recette" value="' + esc(rq) + '"></div>'
      + '<div class="chips scrollx">' + RF.map(([v, l]) => '<button class="chip" data-act="rf" data-v="' + v + '" aria-pressed="' + (rf === v) + '">' + l + '</button>').join('') + '</div>'
      + '<div id="rlist">' + recList() + '</div></div>';
  }
  function showAddWeek(id) {
    const r = RB[id], sl = slots().filter(s => (r.type === 'd') === s.endsWith('-pdj'));
    sheetCtx = { kind: 'addweek', id };
    const mName = m => MEALS.find(y => y[0] === m)[1];
    openSheet('<div class="grab"></div><div class="sh"><h2>Ajouter à ma semaine</h2><p class="note" style="margin:0 0 10px">« ' + esc(r.n) + ' » remplacera le repas choisi.</p>'
      + (sl.length ? sl.map(s => { const [d, m] = s.split('-'), cur = S.week[s] && RB[S.week[s].id]; return '<button class="alt" style="grid-template-columns:minmax(0,1fr) auto" data-act="putslot" data-s="' + s + '" data-v="' + id + '"><div><div class="mn">' + dayLabel(+d)[0] + ' · ' + mName(m) + '</div><div class="note">' + (cur ? esc(cur.n) : 'Rien de prévu') + '</div></div><span class="note">Choisir</span></button>'; }).join('')
        : '<p class="note">Aucun repas de ce type n’est prévu. Activez-le dans Préférences.</p>') + '</div>');
  }

  /* ---------- créer ou modifier une recette ---------- */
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
    openSheet('<div class="edhead"><button class="ib" data-act="close" aria-label="Fermer">' + ic.back + '</button><b>' + (d.id ? 'Modifier la recette' : 'Nouvelle recette') + '</b><span style="width:44px"></span></div><div class="rbody form1" style="padding-top:12px">'
      + '<label for="ed-n">Nom</label><input class="inp" id="ed-n" value="' + esc(d.n) + '" placeholder="Ex. Lasagnes de mamie" autocomplete="off">'
      + '<label>Type</label><div class="chips" style="padding:0">' + [['p', 'Plat'], ['d', 'Petit-déjeuner']].map(([v, l]) => '<button type="button" class="chip" data-act="edtype" data-v="' + v + '" aria-pressed="' + (d.type === v) + '">' + l + '</button>').join('') + '</div>'
      + '<div class="row2" style="align-items:end"><div class="form1"><label for="ed-t">Temps (min)</label><input class="inp" id="ed-t" inputmode="numeric" value="' + (d.t || '') + '"></div><div class="form1"><label>Pour</label><div class="step" style="min-height:50px"><button type="button" data-act="edpers" data-v="-1" aria-label="Moins" style="background:var(--surf)">−</button><b>' + d.pers + '</b><button type="button" data-act="edpers" data-v="1" aria-label="Plus" style="background:var(--surf)">+</button><span class="note">pers.</span></div></div></div>'
      + '<label for="ed-i">Ingrédients</label><div class="edlist">' + (rows || '<p class="note" style="margin:6px 0">Ajoutez au moins un ingrédient.</p>') + '</div>'
      + '<div class="searchbox"><input class="inp" id="ed-i" placeholder="Ajouter : tomates, riz, poulet…" autocomplete="off"><div id="ed-sug" class="sug"></div></div>'
      + (ni ? '<div class="sharebox form1" style="margin-top:6px"><b>Nouvel ingrédient : ' + esc(ni.n) + '</b><div class="row2"><div class="form1"><label for="ni-u">Vendu en</label><select class="inp sel" id="ni-u"><option value="g">grammes</option><option value="ml">millilitres</option><option value="pc">pièces</option></select></div><div class="form1"><label for="ni-q">Taille du paquet</label><input class="inp" id="ni-q" inputmode="decimal" placeholder="Ex. 500"></div></div><label for="ni-p">Prix du paquet (€)</label><input class="inp" id="ni-p" inputmode="decimal" placeholder="Ex. 2,50"><button type="button" class="btn soft" data-act="ednewsave">Ajouter cet ingrédient</button></div>' : '')
      + '<label for="ed-s">Étapes (une par ligne)</label><textarea id="ed-s" class="inp" style="min-height:140px;padding:12px 16px;font-family:inherit;font-size:16px;line-height:1.5" placeholder="Faire revenir les oignons.&#10;Ajouter…">' + esc(d.steps) + '</textarea>'
      + '<label>Style</label><div class="chips" style="padding:0">' + LIKES.map(([v, l]) => '<button type="button" class="chip" data-act="edlike" data-v="' + v + '" aria-pressed="' + d.likes.includes(v) + '">' + l + '</button>').join('') + '</div>'
      + '<p class="err" id="ed-e"></p></div><div class="rbar"><div class="' + (d.id ? 'row2' : '') + '">' + (d.id ? '<button class="btn soft" data-act="eddel">Supprimer</button>' : '') + '<button class="btn tom" data-act="edsave">Enregistrer</button></div></div>', true);
    if (focus) setTimeout(() => { const el = $(focus); if (el) el.focus(); }, 50);
  }
  function suggest_ing(q) {
    const w = norm2(q).trim(); if (!w) return '';
    const hits = Object.keys(I).filter(k => norm2(I[k].n).includes(w)).sort((a, b) => norm2(I[a].n).indexOf(w) - norm2(I[b].n).indexOf(w)).slice(0, 7);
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
  function recipeAct(a, t, s, v, e) {
    if (a === 'recview') { showRecipe(v); return true; }
    if (a === 'rf') { rf = v; rlim = 40; render(); return true; }
    if (a === 'more') { rlim += 60; const L = $('rlist'); if (L) L.innerHTML = recList(); return true; }
    if (a === 'addweek') { if (!slots().length) { toast('Aucun repas prévu'); return true; } showAddWeek(v); return true; }
    if (a === 'putslot') { prevWeek = JSON.parse(JSON.stringify(S.week)); S.week[s] = { id: v, lock: true }; closeSheet(); render(); const [d] = s.split('-'); toast('Ajouté à ' + dayLabel(+d)[0].toLowerCase(), 1); return true; }
    if (a === 'newrec') { editRecipe(null); return true; }
    if (a === 'edit') { editRecipe(v); return true; }
    if (!draft) return false;
    if (a === 'edtype') { grab(); draft.type = v; showEditor(); return true; }
    if (a === 'edpers') { grab(); draft.pers = Math.max(1, Math.min(20, draft.pers + (+v))); showEditor(); return true; }
    if (a === 'edlike') { grab(); const i = draft.likes.indexOf(v); i < 0 ? draft.likes.push(v) : draft.likes.splice(i, 1); showEditor(); return true; }
    if (a === 'edrm') { grab(); draft.ing.splice(+v, 1); showEditor(); return true; }
    if (a === 'edadd') { grab(); if (!draft.ing.some(([k]) => k === v)) { const x = I[v]; draft.ing.push([v, x.pl ? 0 : x.u === 'pc' ? draft.pers : 100 * draft.pers]); } showEditor('ed-i'); return true; }
    if (a === 'ednew') { grab(); draft.newIng = { n: ($('ed-i').value || '').trim() }; if (!draft.newIng.n) return true; showEditor('ni-q'); return true; }
    if (a === 'ednewsave') {
      grab(); const n = draft.newIng.n, u = $('ni-u').value, q = parseFloat(String($('ni-q').value).replace(',', '.')), pr = parseFloat(String($('ni-p').value).replace(',', '.'));
      if (!(q > 0) || !(pr >= 0)) { $('ed-e').textContent = 'Indiquez la taille du paquet et son prix.'; return true; }
      const k = 'ui' + Date.now().toString(36); S.myIngr[k] = { n: n.charAt(0).toUpperCase() + n.slice(1), a: 'Mes articles', u, pq: q, pp: pr }; loadMine();
      draft.ing.push([k, u === 'pc' ? draft.pers : 100 * draft.pers]); draft.newIng = null; showEditor(); return true;
    }
    if (a === 'edsave') { saveRecipe(); return true; }
    if (a === 'eddel') {
      if (t.dataset.sure !== '1') { t.dataset.sure = '1'; t.textContent = 'Confirmer la suppression'; return true; }
      S.myRecipes = S.myRecipes.filter(x => x.id !== draft.id); for (const k in S.week) if (S.week[k].id === draft.id) delete S.week[k];
      loadMine(); draft = null; closeSheet(); render(); toast('Recette supprimée'); return true;
    }
    return false;
  }
  document.addEventListener('input', e => {
    if (e.target.id === 'rq') { rq = e.target.value; rlim = 40; const L = $('rlist'); if (L) L.innerHTML = recList(); }
    if (e.target.id === 'ed-i') { const g = $('ed-sug'); if (g) g.innerHTML = suggest_ing(e.target.value); }
  });

  /* ---------- feuille de prix d’un article ---------- */
  function showPrice(k) {
    const x = I[k], P = priceOf(k), r = realData()[k], unitL = x.u === 'g' ? 'kg' : x.u === 'ml' ? 'L' : 'pièce';
    const pack = x.u === 'pc' ? (x.pq > 1 ? 'un paquet de ' + x.pq : 'une pièce') : 'un paquet de ' + fmt(x.u, x.pq);
    sheetCtx = { kind: 'price', k };
    let rows = '';
    if (r && r.p) rows += '<li><span>Prix courant en France</span><span>' + eur(r.p) + ' / ' + unitL + ' · ' + r.n + ' relevés</span></li>';
    if (r && r.b) Object.keys(r.b).sort((a, b) => r.b[a][0] - r.b[b][0]).forEach(b => { rows += '<li' + (b === S.store ? ' style="font-weight:700"' : '') + '><span>' + esc(b) + '</span><span>' + eur(r.b[b][0]) + ' / ' + unitL + ' · ' + r.b[b][1] + '</span></li>'; });
    if (!rows && !inseePer(k)) rows = '<li><span>Pas encore assez de relevés réels</span><span>prix estimé</span></li>';
    const ins = inseePer(k); if (ins) rows = '<li><span>Prix moyen officiel INSEE (' + moisFr(ins.m) + ')</span><span>' + eur(ins.per) + ' / ' + unitL + '</span></li>' + rows;
    openSheet('<div class="grab"></div><div class="sh"><h2>' + esc(x.n) + '</h2><p class="note" style="margin:0 0 6px">Prix utilisé pour ' + pack + ' : <b style="color:var(--ink)">' + eur(P.pp) + '</b> ' + srcLabel({ src: P.src, cnt: P.n, mois: P.mois }) + '</p>'
      + '<ul class="ing">' + rows + '</ul>'
      + '<form id="pricef"><label for="myp" style="font-weight:700;display:block;margin-bottom:8px">Le prix que vous payez pour ' + pack + '</label><div class="addbar"><input class="inp" id="myp" type="text" inputmode="decimal" autocomplete="off" placeholder="Ex. ' + P.pp.toFixed(2).replace('.', ',') + '" value="' + (S.myPrices[k] || '') + '"><button class="btn tom" style="width:auto">Enregistrer</button></div></form>'
      + (S.myPrices[k] ? '<button class="btn soft" data-act="clearprice" data-v="' + k + '">Revenir aux prix relevés</button>' : '')
      + '<p class="note">Votre prix reste sur ce téléphone et passe avant les relevés.</p>'
      + '<div class="sharebox"><b>Faites-en profiter tout le monde</b><p class="note" style="margin:4px 0 12px">Envoyez ce prix à Open Prices avec une photo de l’étiquette ou du ticket. Tous les utilisateurs de Mijote l’auront à leur prochaine mise à jour.</p><button class="btn soft" data-act="sharestart" data-v="' + k + '">' + ic.share + 'Partager ce prix</button></div></div>');
  }

  /* ---------- actualisation en direct depuis Open Prices ---------- */
  let sync = null;
  function syncUI() {
    if (sync) return '<div class="track" style="margin:4px 0 8px"><i style="width:' + Math.round(sync.done / sync.total * 100) + '%;background:var(--tom)"></i></div><p class="note" style="margin:0">Mise à jour… ' + sync.done + ' / ' + sync.total + ' produits</p>';
    return '<button class="btn soft" data-act="sync">' + ic.redo + 'Actualiser les prix réels</button>';
  }
  const brandOf = loc => {
    const s = ((loc.osm_brand || '') + ' ' + (loc.osm_name || '')).toLowerCase();
    if (s.includes('carrefour market')) return 'Carrefour Market';
    const B = window.MJ_REAL && window.MJ_REAL.brands || {};
    for (const b in B) if (b !== 'Carrefour Market' && B[b].some(k => s.includes(k))) return b;
    return null;
  };
  function perUnit(it, u, kgpc) {
    const p = it.price; if (!p || p <= 0) return null;
    if (it.category_tag) { if (u === 'pc') return it.price_per === 'UNIT' ? p : (it.price_per === 'KILOGRAM' && kgpc ? p * kgpc : null); return it.price_per === 'KILOGRAM' ? p : null; }
    const pr = it.product || {}, q = pr.product_quantity, qu = (pr.product_quantity_unit || '').toLowerCase();
    const perKg = !q ? null : (qu === 'g' || qu === 'ml') ? p / q * 1000 : (qu === 'kg' || qu === 'l') ? p / q : qu === 'cl' ? p / q * 100 : null;
    if (u !== 'pc') return perKg;
    if (kgpc && perKg) return perKg * kgpc;
    const m = String(pr.quantity || '').toLowerCase().match(/(\d+)\s*(x|×|pi|oeuf|œuf|u\b|unit|pcs|tranche)/) || String(pr.quantity || '').match(/^\s*(\d+)\s*$/);
    const n = m ? +m[1] : 0; return n >= 1 && n <= 48 ? p / n : null;
  }
  const pct = (v, q = .35) => { v = [...v].sort((a, b) => a - b); const i = (v.length - 1) * q, lo = Math.floor(i), hi = Math.min(lo + 1, v.length - 1); return Math.round((v[lo] + (v[hi] - v[lo]) * (i - lo)) * 1000) / 1000; };
  const clean = v => { if (v.length < 3) return v; const s = [...v].sort((a, b) => a - b), m = s[Math.floor(s.length / 2)]; return v.filter(x => x >= m / 3 && x <= m * 3); };
  async function fetchOne(k, spec, since) {
    const [mode, tags, kgpc] = spec, u = I[k].u, vals = [], byb = {};
    for (const t of tags) {
      for (let page = 1; page <= 3; page++) {
        const q = new URLSearchParams({ currency: 'EUR', date__gte: since, size: 100, page, order_by: '-date' });
        q.set(mode === 'raw' ? 'category_tag' : 'product__categories_tags__contains', t);
        let d; try { const r = await fetch('https://prices.openfoodfacts.org/api/v1/prices?' + q); d = await r.json(); } catch (e) { throw new Error('reseau'); }
        const its = d.items || [];
        its.forEach(it => {
          const loc = it.location || {}; if (loc.osm_address_country_code !== 'FR' || it.price_is_discounted) return;
          const v = perUnit(it, u, kgpc); if (v == null) return;
          vals.push(v); const b = brandOf(loc); if (b) (byb[b] = byb[b] || []).push(v);
        });
        if (its.length < 100) break;
      }
      if (vals.length >= 25) break;
    }
    const c = clean(vals); if (c.length < 5) return { n: c.length };
    const b = {}; for (const x in byb) { const cb = clean(byb[x]); if (cb.length >= 3) b[x] = [pct(cb), cb.length]; }
    return { n: c.length, p: pct(c), b };
  }
  async function syncInsee() {
    const M = inseeMap(), ids = Object.values(M).map(v => v[0]); if (!ids.length) return false;
    const r = await fetch('https://bdm.insee.fr/series/sdmx/data/SERIES_BDM/' + ids.join('+') + '?lastNObservations=1');
    if (!r.ok) return false;
    const doc = new DOMParser().parseFromString(await r.text(), 'application/xml'), byId = {};
    doc.querySelectorAll('Series').forEach(se => { const o = se.querySelector('Obs'); if (o) byId[se.getAttribute('IDBANK')] = { v: +o.getAttribute('OBS_VALUE'), m: o.getAttribute('TIME_PERIOD') }; });
    const data = {}; for (const k in M) if (byId[M[k][0]] && byId[M[k][0]].v > 0) data[k] = byId[M[k][0]];
    if (Object.keys(data).length < 5) return false;
    S.insee = { date: new Date().toISOString().slice(0, 10), data }; return true;
  }
  async function runSync(silent) {
    try { await syncInsee(); } catch (e) { }
    const SP = window.MJ_REAL && window.MJ_REAL.spec; if (!SP || sync) return;
    const keys = Object.keys(SP), out = {}, since = new Date(Date.now() - 548 * 864e5).toISOString().slice(0, 10);
    sync = { done: 0, total: keys.length }; const up = () => { const el = $('sync'); if (el) el.innerHTML = syncUI(); };
    up();
    let failed = 0;
    const worker = async () => { while (keys.length) { const k = keys.shift(); try { out[k] = await fetchOne(k, SP[k], since); } catch (e) { failed++; const old = realData()[k]; if (old) out[k] = old; } sync.done++; up(); } };
    await Promise.all([worker(), worker(), worker(), worker()]);
    sync = null;
    const calm = () => { const a = document.activeElement; if (!(a && a.matches('input,textarea,select'))) render(); else save(); };
    if (failed > sync_total_limit(SP)) { if (!silent) toast('Pas de connexion : prix inchangés'); calm(); return; }
    S.real = { date: new Date().toISOString().slice(0, 10), data: out }; calm(); toast('Prix réels mis à jour');
  }
  const sync_total_limit = SP => Math.floor(Object.keys(SP).length / 2);

  /* ---------- partager ses prix sur Open Prices ---------- */
  const OP = 'https://prices.openfoodfacts.org/api/v1';
  let storeHits = [], pendingShare = null;
  const sh = () => S.share || {};
  const storeLine = st => st ? esc(st.name) + (st.city ? ' · ' + esc(st.city) : '') : 'Aucun';
  function shareStatus() {
    const z = sh();
    if (!z.token) return '<div class="li" style="display:block;padding:14px 0"><p class="note" style="margin:0 0 12px">Connectez votre compte Open Food Facts (gratuit) pour envoyer vos prix. Ils aideront tous les utilisateurs de Mijote.</p><button class="btn soft" data-act="login">Se connecter</button></div>';
    return '<div class="li"><span>Compte</span><span class="row-r"><span class="note">' + esc(z.user) + '</span><button class="lnk" data-act="logout">Déconnexion</button></span></div>'
      + '<div class="li"><span>Mon magasin</span><button class="lnk" data-act="pickstore">' + storeLine(z.store) + '</button></div>';
  }
  function showLogin(msg) {
    sheetCtx = { kind: 'login' };
    openSheet('<div class="grab"></div><div class="sh"><h2>Compte Open Food Facts</h2><p class="note" style="margin:0 0 16px">Open Prices appartient à Open Food Facts, une association à but non lucratif. Mijote garde seulement un jeton de connexion sur ce téléphone, jamais votre mot de passe.</p>'
      + '<form id="loginf" class="form1"><label for="lg-u">Identifiant</label><input class="inp" id="lg-u" autocomplete="username" autocapitalize="none" value="' + esc(sh().user || '') + '"><label for="lg-p">Mot de passe</label><input class="inp" id="lg-p" type="password" autocomplete="current-password">'
      + '<p class="err" id="lg-e">' + (msg || '') + '</p><button class="btn tom" id="lg-b">Se connecter</button></form>'
      + '<p class="note" style="margin-top:14px">Pas encore de compte ? <a href="https://world.openfoodfacts.org/cgi/user.pl" target="_blank" rel="noopener">Créer un compte gratuit</a>, puis revenez ici.</p></div>');
  }
  async function doLogin() {
    const u = $('lg-u').value.trim(), p = $('lg-p').value, b = $('lg-b'), e = $('lg-e');
    if (!u || !p) { e.textContent = 'Renseignez l’identifiant et le mot de passe.'; return; }
    b.disabled = true; b.textContent = 'Connexion…'; e.textContent = '';
    try {
      const r = await fetch(OP + '/auth', { method: 'POST', headers: { 'Content-Type': 'application/x-www-form-urlencoded' }, body: new URLSearchParams({ username: u, password: p }) });
      const d = await r.json().catch(() => ({}));
      if (!r.ok || !d.access_token) throw new Error(r.status === 401 || r.status === 403 ? 'Identifiant ou mot de passe incorrect.' : 'Connexion refusée (' + r.status + ').');
      S.share = Object.assign({}, sh(), { token: d.access_token, user: u }); save();
      closeSheet(); render(); toast('Connecté à Open Prices');
      if (!sh().store) setTimeout(showStoreSearch, 350); else if (pendingShare) setTimeout(() => startShare(pendingShare), 350);
    } catch (err) { e.textContent = err.message === 'Failed to fetch' ? 'Pas de connexion internet.' : err.message; b.disabled = false; b.textContent = 'Se connecter'; }
  }
  function showStoreSearch() {
    sheetCtx = { kind: 'store' };
    openSheet('<div class="grab"></div><div class="sh"><h2>Votre magasin</h2><p class="note" style="margin:0 0 14px">Cherchez l’enseigne et la ville, par exemple « Leclerc Saint-Lô ».</p>'
      + '<form id="storef" class="addbar"><input class="inp" id="st-q" placeholder="Enseigne et ville" autocomplete="off" value="' + esc(S.store.replace('E.', '')) + ' "><button class="btn tom" style="width:auto">Chercher</button></form><div id="st-r"></div></div>');
    setTimeout(() => { const q = $('st-q'); if (q) { q.focus(); q.setSelectionRange(q.value.length, q.value.length); } }, 350);
  }
  async function doStoreSearch() {
    const q = $('st-q').value.trim(), out = $('st-r'); if (!q) return;
    out.innerHTML = '<p class="note">Recherche…</p>';
    try {
      const u = new URLSearchParams({ q, limit: 15, lang: 'fr' }); ['supermarket', 'convenience', 'greengrocer', 'butcher', 'bakery', 'deli', 'frozen_food', 'department_store', 'general', 'organic', 'farm', 'cheese', 'seafood'].forEach(t => u.append('osm_tag', 'shop:' + t));
      const r = await fetch('https://photon.komoot.io/api/?' + u);
      const d = await r.json();
      storeHits = (d.features || []).filter(f => f.properties.countrycode === 'FR' && f.properties.osm_value !== 'outpost').map(f => ({ id: f.properties.osm_id, type: { N: 'NODE', W: 'WAY', R: 'RELATION' }[f.properties.osm_type], name: f.properties.name, city: f.properties.city || f.properties.locality || '', street: f.properties.street || '' })).filter(x => x.type && x.name);
      out.innerHTML = storeHits.length ? storeHits.map((x, i) => '<button class="alt" style="grid-template-columns:minmax(0,1fr) auto" data-act="setstore" data-v="' + i + '"><div><div class="mn">' + esc(x.name) + '</div><div class="note">' + esc([x.street, x.city].filter(Boolean).join(', ')) + '</div></div><span class="note">Choisir</span></button>').join('') : '<p class="note">Aucun magasin trouvé. Essayez avec le nom de la ville.</p>';
    } catch (e) { out.innerHTML = '<p class="err">Pas de connexion internet.</p>'; }
  }
  function startShare(k) {
    pendingShare = k;
    if (!sh().token) { showLogin(); return; }
    if (!sh().store) { showStoreSearch(); return; }
    pendingShare = null; photoBlob = null; proofType = 'PRICE_TAG';
    const x = I[k], sp = (window.MJ_REAL && window.MJ_REAL.spec || {})[k], raw = sp && sp[0] === 'raw', mine = S.myPrices[k] || 0;
    let pre = '', unit = 'KILOGRAM';
    if (raw && mine) { if (x.u === 'g') pre = (mine / (x.pq / 1000)).toFixed(2); else { unit = 'UNIT'; pre = (mine / x.pq).toFixed(2); } }
    if (raw && !mine && x.u === 'pc' && sp[2] >= .3) unit = 'UNIT';
    if (!raw && mine) pre = mine.toFixed(2);
    sheetCtx = { kind: 'share', k, raw, cat: sp ? sp[1][0] : null };
    openSheet('<div class="grab"></div><div class="sh"><h2>Partager un prix</h2><p class="note" style="margin:0 0 16px">' + esc(x.n) + ' · ' + storeLine(sh().store) + ' · aujourd’hui</p>'
      + '<form id="sharef" class="form1">'
      + '<label>Photo de preuve</label><div class="chips" style="padding:0 0 8px"><button type="button" class="chip" data-act="ptype" data-v="PRICE_TAG" aria-pressed="true">Étiquette du rayon</button><button type="button" class="chip" data-act="ptype" data-v="RECEIPT" aria-pressed="false">Ticket de caisse</button></div>'
      + '<label class="photo" for="sp-ph"><input type="file" id="sp-ph" accept="image/*" capture="environment"><span id="sp-pv">Prendre une photo</span></label>'
      + (raw ? '<label for="sp-p">Prix</label><div class="addbar" style="margin:0"><input class="inp" id="sp-p" inputmode="decimal" autocomplete="off" value="' + pre.replace('.', ',') + '" placeholder="0,00"><select class="sel inp" id="sp-u" style="flex:none;width:auto"><option value="KILOGRAM"' + (unit === 'KILOGRAM' ? ' selected' : '') + '>€ / kg</option><option value="UNIT"' + (unit === 'UNIT' ? ' selected' : '') + '>€ / pièce</option></select></div>'
        : '<label for="sp-p">Prix du produit</label><input class="inp" id="sp-p" inputmode="decimal" autocomplete="off" value="' + pre.replace('.', ',') + '" placeholder="0,00"><label for="sp-b">Code-barres</label><input class="inp" id="sp-b" inputmode="numeric" autocomplete="off" placeholder="13 chiffres sous le produit"><p class="note" id="sp-bh" style="margin:4px 0 0">' + ('BarcodeDetector' in window ? 'Lu automatiquement sur la photo si on le voit.' : 'Recopiez les chiffres sous le code-barres.') + '</p>')
      + '<label class="chk"><input type="checkbox" id="sp-d"> Prix en promotion</label>'
      + '<p class="err" id="sp-e"></p><button class="btn tom" id="sp-go">Envoyer à Open Prices</button></form>'
      + '<p class="note" style="margin-top:12px">La photo et le prix seront publics sur prices.openfoodfacts.org, sous licence libre. Évitez qu’on y voie des informations personnelles.</p></div>');
  }
  let photoBlob = null, proofType = 'PRICE_TAG';
  async function prepPhoto(file) {
    const img = await new Promise((res, rej) => { const i = new Image(); i.onload = () => res(i); i.onerror = rej; i.src = URL.createObjectURL(file); });
    const m = Math.min(1, 1600 / Math.max(img.width, img.height)), c = document.createElement('canvas');
    c.width = Math.round(img.width * m); c.height = Math.round(img.height * m); c.getContext('2d').drawImage(img, 0, 0, c.width, c.height);
    const blob = await new Promise(r => c.toBlob(r, 'image/jpeg', .85));
    let code = null;
    if ('BarcodeDetector' in window) { try { const det = new BarcodeDetector({ formats: ['ean_13', 'ean_8', 'upc_a', 'upc_e'] }); const f = await det.detect(c); if (f[0]) code = f[0].rawValue; } catch (e) { } }
    return { blob, url: c.toDataURL('image/jpeg', .5), code };
  }
  async function doShare() {
    const e = $('sp-e'), b = $('sp-go'), ctx = sheetCtx, z = sh(); e.textContent = '';
    const price = parseFloat(String($('sp-p').value).replace(',', '.'));
    if (!photoBlob) { e.textContent = 'Ajoutez une photo de l’étiquette ou du ticket.'; return; }
    if (!(price > 0)) { e.textContent = 'Indiquez le prix.'; return; }
    let code = null; if (!ctx.raw) { code = ($('sp-b').value || '').replace(/\D/g, ''); if (code.length < 8 || code.length > 14) { e.textContent = 'Le code-barres doit faire 8 à 14 chiffres.'; return; } }
    const promo = $('sp-d').checked, today = new Date().toISOString().slice(0, 10), H = { Authorization: 'Bearer ' + z.token };
    b.disabled = true; b.textContent = 'Envoi de la photo…';
    try {
      const fd = new FormData(); fd.append('file', photoBlob, 'preuve.jpg'); fd.append('type', proofType); fd.append('currency', 'EUR'); fd.append('date', today);
      fd.append('location_osm_id', z.store.id); fd.append('location_osm_type', z.store.type);
      let r = await fetch(OP + '/proofs/upload', { method: 'POST', headers: H, body: fd });
      let authFail = r.status === 401 || r.status === 403;
      if (r.status === 400) { const t = await r.clone().text().catch(() => ''); if (/authenticat/i.test(t)) authFail = true; }
      if (authFail) { S.share = Object.assign({}, z, { token: null }); save(); pendingShare = ctx.k; showLogin('Votre session a expiré, reconnectez-vous.'); return; }
      const proof = await r.json().catch(() => ({})); if (!r.ok || !proof.id) throw new Error('photo');
      b.textContent = 'Envoi du prix…';
      const body = { proof_id: proof.id, price, currency: 'EUR', date: today, location_osm_id: z.store.id, location_osm_type: z.store.type, price_is_discounted: promo };
      if (ctx.raw) Object.assign(body, { type: 'CATEGORY', category_tag: ctx.cat, price_per: $('sp-u').value }); else Object.assign(body, { type: 'PRODUCT', product_code: code });
      r = await fetch(OP + '/prices', { method: 'POST', headers: Object.assign({ 'Content-Type': 'application/json' }, H), body: JSON.stringify(body) });
      if (r.status === 401 || r.status === 403) { S.share = Object.assign({}, z, { token: null }); save(); pendingShare = ctx.k; showLogin('Votre session a expiré, reconnectez-vous.'); return; }
      if (!r.ok) { const t = await r.text().catch(() => ''); throw new Error('prix ' + r.status + ' ' + t.slice(0, 120)); }
      photoBlob = null; closeSheet(); toast('Merci ! Votre prix est partagé');
    } catch (err) {
      e.textContent = err.message === 'Failed to fetch' ? 'Pas de connexion internet. Réessayez plus tard.' : err.message === 'photo' ? 'La photo n’a pas pu être envoyée.' : 'Open Prices a refusé ce prix : ' + err.message.replace(/^prix /, '');
      b.disabled = false; b.textContent = 'Envoyer à Open Prices';
    }
  }
  document.addEventListener('change', async e => {
    if (e.target.id !== 'sp-ph' || !e.target.files[0]) return;
    $('sp-pv').textContent = 'Préparation…';
    try {
      const r = await prepPhoto(e.target.files[0]); photoBlob = r.blob;
      $('sp-pv').innerHTML = '<img src="' + r.url + '" alt="Photo de preuve"><span>Changer la photo</span>';
      const bc = $('sp-b'); if (r.code && bc && !bc.value) { bc.value = r.code; $('sp-bh').textContent = 'Code-barres lu sur la photo.'; }
    } catch (err) { photoBlob = null; $('sp-pv').textContent = 'Photo illisible, réessayez'; }
  });
  document.addEventListener('click', e => {
    const t = e.target.closest('[data-act=ptype]'); if (!t) return;
    proofType = t.dataset.v; document.querySelectorAll('[data-act=ptype]').forEach(x => x.setAttribute('aria-pressed', x === t));
  });

  /* ---------- rendu ---------- */
  function render() {
    resetPrices();
    if (!S.done) { $('tabs').hidden = true; $('screen').innerHTML = vOnb(); save(); return; }
    $('tabs').hidden = false;
    ['week', 'recipes', 'shop', 'prefs'].forEach(t => $('tab-' + t).setAttribute('aria-selected', S.tab === t));
    const rows = shopRows().filter(x => !x.pl), left = rows.filter(x => !S.checked[x.k]).length;
    $('badge').hidden = !left || S.tab === 'shop'; $('badge').textContent = left;
    $('screen').innerHTML = S.tab === 'shop' ? vShop() : S.tab === 'prefs' ? vPrefs() : S.tab === 'recipes' ? vRecipes() : vWeek();
    save();
  }
  function toast(msg, undo) {
    const t = $('toast'); t.innerHTML = '<span>' + msg + '</span>' + (undo ? '<button data-act="undo">Annuler</button>' : '');
    t.classList.add('on'); clearTimeout(toastT); toastT = setTimeout(() => t.classList.remove('on'), 4000);
  }
  function listText() {
    const rows = shopRows().filter(x => !x.pl && !S.checked[x.k]);
    return 'Mes courses — Mijote\n\n' + AISLES.map(a => { const L = rows.filter(x => x.a === a); return L.length ? a + '\n' + L.map(x => '• ' + x.n + (x.custom != null ? '' : ' (' + packLabel(x) + ')')).join('\n') : ''; }).filter(Boolean).join('\n\n');
  }
  async function share() {
    const text = listText(), P = window.Capacitor && window.Capacitor.Plugins;
    try { if (P && P.Share) { await P.Share.share({ title: 'Mes courses', text, dialogTitle: 'Partager la liste' }); return; } } catch (e) { if (String(e).includes('cancel')) return; }
    try { await navigator.clipboard.writeText(text); toast('Liste copiée'); return; } catch (e) { }
    openSheet('<div class="grab"></div><div class="sh"><h2>Votre liste</h2><p class="note">Sélectionnez le texte pour le copier.</p><textarea readonly>' + esc(text) + '</textarea></div>');
  }
  function applySel(next) {
    const prev = S.sel; S.sel = next;
    if (S.done && !slots().length) { S.sel = prev; toast('Gardez au moins un repas'); render(); return; }
    if (S.done) { fillMissing(); }
    render();
  }
  const REPLAN = ['diet', 'maxT', 'appetite'];

  document.addEventListener('click', e => {
    const t = e.target.closest('[data-act]'); if (!t) return;
    const a = t.dataset.act, s = t.dataset.s, v = t.dataset.v, k = t.dataset.k;
    if (a === 'tab') { S.tab = v; closeSheet(); render(); window.scrollTo(0, 0); return; }
    if (a === 'close') { closeSheet(); return; }
    if (a === 'rec') { showRec(s); return; }
    if (a === 'logoutacct') { if (cloud && cloud.logout) cloud.logout(); return; }
    if (recipeAct(a, t, s, v, e)) return;
    if (a === 'swap') { showSwap(s); return; }
    if (a === 'pick') { prevWeek = JSON.parse(JSON.stringify(S.week)); S.week[s] = { id: v, lock: false }; closeSheet(); render(); toast('Plat remplacé', 1); return; }
    if (a === 'lock') { S.week[s].lock = !S.week[s].lock; render(); showRec(s); return; }
    if (a === 'regen') { prevWeek = JSON.parse(JSON.stringify(S.week)); plan(true); S.tab = 'week'; render(); window.scrollTo(0, 0); toast('Nouvelle semaine composée', 1); return; }
    if (a === 'undo') { if (prevWeek) { S.week = prevWeek; prevWeek = null; render(); } $('toast').classList.remove('on'); return; }
    if (a === 'share') { share(); return; }
    if (a === 'price') { e.preventDefault(); showPrice(v); return; }
    if (a === 'clearprice') { delete S.myPrices[v]; closeSheet(); render(); toast('Prix relevé rétabli'); return; }
    if (a === 'sync') { runSync(); return; }
    if (a === 'auto') { S.autoSync = !S.autoSync; render(); return; }
    if (a === 'sharestart') { startShare(v); return; }
    if (a === 'login') { showLogin(); return; }
    if (a === 'logout') { S.share = Object.assign({}, S.share, { token: null, user: null }); render(); return; }
    if (a === 'pickstore') { showStoreSearch(); return; }
    if (a === 'setstore') { const f = storeHits[+v]; S.share = Object.assign({}, S.share || {}, { store: f }); closeSheet(); render(); toast('Magasin enregistré'); if (pendingShare) startShare(pendingShare); return; }
    if (a === 'uncheck') { S.checked = {}; render(); return; }
    if (a === 'del') { S.custom = S.custom.filter(c => String(c.id) !== v); delete S.checked['c-' + v]; render(); return; }
    if (a === 'reset') { S = Object.assign({}, DEF, { real: S.real, myPrices: {}, week: {}, checked: {}, custom: [], sel: defSel(), excl: [], ban: [], want: [], likes: [], appetite: 1 }); closeSheet(); render(); return; }
    if (a === 'inc') { S.pers = Math.max(1, Math.min(12, S.pers + (+v))); if (!S.budgetSet && S.done) S.budget = suggest(); render(); return; }
    if (a === 'slot') { const n = Object.assign({}, S.sel); if (n[v]) delete n[v]; else n[v] = true; applySel(n); return; }
    if (a === 'col') { const n = Object.assign({}, S.sel), all = [0, 1, 2, 3, 4, 5, 6].every(d => n[d + '-' + v]); for (let d = 0; d < 7; d++) { if (all) delete n[d + '-' + v]; else n[d + '-' + v] = true; } applySel(n); return; }
    if (a === 'dayrow') { const n = Object.assign({}, S.sel), d = +v, any = SLOTK.some(m => n[d + '-' + m]); SLOTK.forEach(m => delete n[d + '-' + m]); if (!any) { n[d + '-dej'] = true; n[d + '-din'] = true; } applySel(n); return; }
    if (a === 'preset') { const n = {}; for (let d = 0; d < 7; d++) SLOTK.forEach(m => { if (v === 'all' || (v === 'dejdin' && m !== 'pdj') || (v === 'din' && m === 'din')) n[d + '-' + m] = true; }); applySel(n); return; }
    if (a === 'addlist') { showPick(k); return; }
    if (a === 'unlist') { S[k].splice(+v, 1); if (S.done) S.dirty = true; render(); refreshPick(); return; }
    if (a === 'padd') { const x = pickHits[+v]; if (!x) return; S[pickKind].push({ t: x.t, k: x.k }); if (S.done) S.dirty = true; render(); refreshPick(); return; }
    if (a === 'priceinfo') { showPriceInfo(); return; }
    if (a === 'fill') { S.fill = !S.fill; if (S.done) S.dirty = true; render(); return; }
    if (a === 'nagoff') { S.nagOff = S.budget; render(); return; }
    if (a === 'lowbud') { S.budget = Math.ceil(total() / 5) * 5 + 5; S.budgetSet = true; render(); return; }
    if (a === 'bigger') { const i = Math.max(0, APPS.findIndex(x => x[0] === ap())); S.appetite = APPS[Math.min(APPS.length - 1, i + 1)][0]; S.fill = true; prevWeek = JSON.parse(JSON.stringify(S.week)); plan(true); render(); toast('Repas plus copieux : ' + APPS.find(x => x[0] === S.appetite)[1].toLowerCase(), 1); return; }
    if (a === 'set') { S[k] = (k === 'maxT' || k === 'appetite') ? +v : v; if (S.done && REPLAN.includes(k)) S.dirty = true; render(); return; }
    if (a === 'tog') { const arr = S[k], i = arr.indexOf(v); i < 0 ? arr.push(v) : arr.splice(i, 1); if (S.done) S.dirty = true; render(); return; }
    if (a === 'sugg') { S.budget = suggest(); S.budgetSet = true; render(); return; }
    if (a === 'next') {
      if (S.onb === 2 && !slots().length) return;
      S.onb++; window.scrollTo(0, 0);
      if (S.onb === ONB) { render(); plan(false); setTimeout(() => { S.done = true; S.tab = 'week'; render(); window.scrollTo(0, 0); }, 1500); return; }
      render(); return;
    }
    if (a === 'prev') { S.onb = Math.max(0, S.onb - 1); render(); return; }
  });
  document.addEventListener('keydown', e => {
    if (e.key === 'Escape' && isOpen()) closeSheet();
    if ((e.key === 'Enter' || e.key === ' ') && e.target.matches('.card[data-act]')) { e.preventDefault(); e.target.click(); }
  });
  document.addEventListener('change', e => {
    const el = e.target;
    if (el.dataset.ck) { S.checked[el.dataset.ck] = el.checked; render(); return; }
    if (el.dataset.k === 'maxT') { if (S.done) S.dirty = true; render(); return; }
    if (el.dataset.k === 'store') { S.store = el.value; render(); return; }
    if (el.dataset.k === 'budget') { render(); }
  });
  document.addEventListener('input', e => {
    const el = e.target;
    if (el.dataset.k === 'maxT') { S.maxT = +el.value >= 130 ? 0 : +el.value; const b = $('tv'); if (b) b.textContent = timeLbl(); save(); }
    if (el.id === 'pk') { const r = $('pkr'); if (r) r.innerHTML = pickHtml(el.value); }
    if (el.dataset.k === 'budget') { S.budget = +el.value; S.budgetSet = true; const b = $('budv'); if (b) b.textContent = eur(S.budget); save(); }
    if (el.id === 'q' && sheetCtx) $('alts').innerHTML = altList(sheetCtx.s, el.value);
  });
  document.addEventListener('submit', e => {
    e.preventDefault();
    if (e.target.id === 'loginf') { doLogin(); return; }
    if (e.target.id === 'storef') { doStoreSearch(); return; }
    if (e.target.id === 'sharef') { doShare(); return; }
    if (e.target.id === 'pricef' && sheetCtx) { const v = parseFloat(String($('myp').value).replace(',', '.')); if (v > 0) { S.myPrices[sheetCtx.k] = Math.round(v * 100) / 100; closeSheet(); render(); toast('Votre prix est enregistré'); } return; }
    if (e.target.id === 'addf') { const n = $('addn').value.trim(); if (!n) return; S.custom.push({ id: Date.now(), n }); render(); const f = $('addn'); if (f) f.focus(); }
  });
  matchMedia('(prefers-color-scheme: dark)').addEventListener('change', () => { render(); setBars(); });

  /* ---------- natif (Android) ---------- */
  function setBars() {
    const P = window.Capacitor && window.Capacitor.Plugins; if (!P || !P.StatusBar) return;
    const D = dark();
    try { P.StatusBar.setBackgroundColor({ color: D ? '#131110' : '#ffffff' }); P.StatusBar.setStyle({ style: D ? 'DARK' : 'LIGHT' }); } catch (e) { }
  }
  function nativeBack() {
    if (isOpen()) { closeSheet(); return; }
    if (!S.done && S.onb > 0 && S.onb < ONB) { S.onb--; render(); return; }
    if (S.done && S.tab !== 'week') { S.tab = 'week'; render(); return; }
    const P = window.Capacitor.Plugins; if (P.App) P.App.exitApp();
  }
  if (window.Capacitor && window.Capacitor.Plugins) {
    setBars();
    const P = window.Capacitor.Plugins; if (P.App) P.App.addListener('backButton', nativeBack);
  }

  if (S.onb === ONB && !S.done) S.onb = ONB - 1;
  if (S.done && !weekIds().length) plan(false);
  render();
  // mise à jour automatique : une fois par semaine, au lancement, sans bloquer
  if (S.done && S.autoSync && navigator.onLine !== false) {
    const d = realDate(), age = d ? (Date.now() - new Date(d + 'T12:00:00')) / 864e5 : 99;
    if (age >= 7) setTimeout(() => runSync(true), 2500);
  }
};
