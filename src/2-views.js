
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
