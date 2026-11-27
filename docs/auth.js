/* Mijote — connexion par e-mail et mot de passe (Firebase Authentication)
   et sauvegarde de l'état de chaque compte dans Cloud Firestore : users/{uid}/apps/mijote
   (projet Firebase commun « KMAUGER Apps » : le même compte sert pour toutes mes apps). */
(function () {
  const $ = id => document.getElementById(id);
  const esc = s => String(s).replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
  const cfg = window.MJ_FIREBASE;
  const ERR = {
    'auth/invalid-email': 'Adresse e-mail invalide.',
    'auth/missing-password': 'Entrez votre mot de passe.',
    'auth/weak-password': 'Mot de passe trop court : 6 caractères minimum.',
    'auth/email-already-in-use': 'Un compte existe déjà avec cette adresse. Connectez-vous.',
    'auth/invalid-credential': 'E-mail ou mot de passe incorrect.',
    'auth/wrong-password': 'E-mail ou mot de passe incorrect.',
    'auth/user-not-found': 'Aucun compte avec cette adresse.',
    'auth/too-many-requests': 'Trop d’essais. Patientez quelques minutes.',
    'auth/network-request-failed': 'Pas de connexion internet.'
  };
  const msg = e => ERR[e && e.code] || 'Une erreur est survenue. Réessayez.';

  // Sans configuration Firebase (aperçu hors ligne), l'appli démarre en mode local.
  if (!cfg || !window.firebase) { window.MJ_START(null); return; }

  firebase.initializeApp(cfg);
  const auth = firebase.auth(), db = firebase.firestore();
  let mode = 'login', started = false;

  const plateArt = '<svg viewBox="0 0 200 200" aria-hidden="true"><rect width="200" height="200" fill="#fde9e5"/><ellipse cx="106" cy="110" rx="82" ry="82" fill="#e9cdc6" opacity=".55"/><circle cx="100" cy="100" r="80" fill="#fff"/><circle cx="100" cy="100" r="80" fill="none" stroke="#efe9e3" stroke-width="2"/><circle cx="100" cy="100" r="64" fill="none" stroke="#efe9e3" stroke-width="1.5"/><path d="M60 98q10-34 44-30t36 32q-4 32-40 32t-40-34z" fill="#f2cf6b" stroke="#d9b24f" stroke-width="1.5"/><path d="M70 86q12-4 26 0t26 0M66 98q14-4 28 0t28 0M70 110q12-4 26 0t26 0" fill="none" stroke="#c9a23c" stroke-width="2" stroke-linecap="round" opacity=".6"/><circle cx="122" cy="80" r="11" fill="#e2452f" stroke="#b8341f" stroke-width="1.2"/><circle cx="76" cy="122" r="9" fill="#e2452f" stroke="#b8341f" stroke-width="1.2"/><circle cx="132" cy="118" r="8" fill="#6f9b3d" stroke="#557a2c" stroke-width="1.2"/><circle cx="88" cy="74" r="7" fill="#6f9b3d" stroke="#557a2c" stroke-width="1.2"/><path d="M178 40v56M172 40v18a6 6 0 0 0 12 0V40" fill="none" stroke="#c9bfb6" stroke-width="3" stroke-linecap="round"/></svg>';

  function view() {
    const L = mode === 'login', F = mode === 'forgot';
    $('tabs').hidden = true;
    $('screen').innerHTML = '<div class="onb auth"><div class="authtop"><div class="art authart">' + plateArt + '</div><div class="brand">Mijote</div><h1>' + (F ? 'Mot de passe oublié' : L ? 'Bon retour !' : 'Créer votre compte') + '</h1>'
      + '<p class="lead">' + (F ? 'Recevez un lien par e-mail pour choisir un nouveau mot de passe.' : 'Vos menus de la semaine et une liste de courses chiffrée avec de vrais prix. Gratuit, sans pub.') + '</p></div>'
      + (F ? '' : '<div class="seg" role="tablist"><button role="tab" data-auth="login" aria-selected="' + L + '">Connexion</button><button role="tab" data-auth="signup" aria-selected="' + !L + '">Inscription</button></div>')
      + '<form id="authf" class="form1" novalidate><label for="au-e">E-mail</label><input class="inp" id="au-e" type="email" autocomplete="email" inputmode="email" autocapitalize="none" required>'
      + (F ? '' : '<label for="au-p">Mot de passe</label><input class="inp" id="au-p" type="password" autocomplete="' + (L ? 'current-password' : 'new-password') + '" required minlength="6">')
      + (mode === 'signup' ? '<label for="au-p2">Confirmer le mot de passe</label><input class="inp" id="au-p2" type="password" autocomplete="new-password" required>' : '')
      + '<p class="err" id="au-x" role="alert"></p><button class="btn tom" id="au-b">' + (F ? 'Envoyer le lien' : L ? 'Se connecter' : 'Créer mon compte') + '</button></form>'
      + '<p class="hint" style="margin-top:14px">' + (F ? '<button data-auth="login">Retour à la connexion</button>' : L ? '<button data-auth="forgot">Mot de passe oublié ?</button>' : 'Vos données restent privées : elles ne servent qu’à vous.') + '</p></div>';
  }
  function loading(t) { $('tabs').hidden = true; $('screen').innerHTML = '<div class="onb"><div class="cook"><div><div class="authart" style="width:140px;margin:0 auto 14px">' + plateArt + '</div><h1 style="font-size:24px">' + esc(t) + '</h1></div></div></div>'; }

  document.addEventListener('click', e => {
    const b = e.target.closest('[data-auth]'); if (!b || started) return;
    e.preventDefault(); const em = $('au-e') ? $('au-e').value : ''; mode = b.dataset.auth; view(); if (em && $('au-e')) $('au-e').value = em;
  });
  document.addEventListener('submit', async e => {
    if (e.target.id !== 'authf') return; e.preventDefault(); e.stopImmediatePropagation();
    const em = $('au-e').value.trim(), p = $('au-p') ? $('au-p').value : '', x = $('au-x'), b = $('au-b'); x.textContent = '';
    if (mode === 'signup' && p !== $('au-p2').value) { x.textContent = 'Les deux mots de passe ne sont pas identiques.'; return; }
    b.disabled = true; const label = b.textContent; b.textContent = 'Un instant…';
    try {
      if (mode === 'forgot') { await auth.sendPasswordResetEmail(em); x.style.color = 'var(--ok)'; x.textContent = 'C’est envoyé ! Regardez vos e-mails (et les spams).'; b.disabled = false; b.textContent = label; return; }
      if (mode === 'signup') await auth.createUserWithEmailAndPassword(em, p); else await auth.signInWithEmailAndPassword(em, p);
    } catch (err) { x.textContent = msg(err); b.disabled = false; b.textContent = label; }
  }, true);

  // sauvegarde différée : on n'écrit qu'après une petite pause, et jamais les caches de prix
  function makeSaver(uid) {
    let timer = null, last = '';
    const ref = db.collection('users').doc(uid).collection('apps').doc('mijote');
    const flush = state => {
      const copy = Object.assign({}, state); delete copy.real; delete copy.insee;
      const json = JSON.stringify(copy); if (json === last) return; last = json;
      const el = document.getElementById('syncstate'); if (el) el.textContent = 'Enregistrement…';
      ref.set({ state: json, updated: firebase.firestore.FieldValue.serverTimestamp(), v: 2 }, { merge: true })
        .then(() => { const e2 = document.getElementById('syncstate'); if (e2) e2.textContent = 'Enregistré dans votre compte'; })
        .catch(() => { last = ''; const e2 = document.getElementById('syncstate'); if (e2) e2.textContent = 'Hors ligne : enregistré sur cet appareil, envoi plus tard'; });
    };
    let pending = null;
    document.addEventListener('visibilitychange', () => { if (document.visibilityState === 'hidden' && pending) { clearTimeout(timer); flush(pending); pending = null; } });
    return state => { pending = state; clearTimeout(timer); timer = setTimeout(() => { flush(pending); pending = null; }, 1200); };
  }

  auth.onAuthStateChanged(async user => {
    if (!user) { if (started) location.reload(); else view(); return; }
    if (started) return;
    loading('On ouvre votre cuisine…');
    let state = null;
    try {
      const snap = await db.collection('users').doc(user.uid).collection('apps').doc('mijote').get();
      if (snap.exists && snap.data().state) state = JSON.parse(snap.data().state);
    } catch (e) { /* hors ligne : on repart du cache local de ce compte */ }
    started = true;
    window.MJ_START({ uid: user.uid, email: user.email, state, save: makeSaver(user.uid), logout: () => auth.signOut().then(() => location.reload()) });
  });
})();
