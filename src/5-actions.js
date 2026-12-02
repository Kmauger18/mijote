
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
