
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
