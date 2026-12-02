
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
