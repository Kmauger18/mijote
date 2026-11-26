/* Mijote — générateur de recettes : familles de plats × ingrédients qui vont ensemble.
   Chaque recette a un identifiant stable (tiré de son nom), donc les semaines enregistrées restent valides. */
window.MJ_GEN = function (mk) {
  // légumes : [ingrédient, quantité par personne, « de … », « aux … », « les … »]
  const V = {
    courgette: ['courgette', 150, 'de courgettes', 'aux courgettes', 'les courgettes'],
    poivron: ['poivron', .5, 'de poivrons', 'aux poivrons', 'les poivrons'],
    champi: ['champi', 120, 'de champignons', 'aux champignons', 'les champignons'],
    brocoli: ['brocoli', 150, 'de brocoli', 'au brocoli', 'le brocoli'],
    carotte: ['carotte', 110, 'de carottes', 'aux carottes', 'les carottes'],
    epinard: ['epinard', 120, 'd’épinards', 'aux épinards', 'les épinards'],
    poireau: ['poireau', 150, 'de poireaux', 'aux poireaux', 'les poireaux'],
    aubergine: ['aubergine', 150, 'd’aubergines', 'aux aubergines', 'les aubergines'],
    petitpois: ['petitpois', 100, 'de petits pois', 'aux petits pois', 'les petits pois'],
    haricotvert: ['haricotvert', 120, 'de haricots verts', 'aux haricots verts', 'les haricots verts'],
    choufleur: ['choufleur', .3, 'de chou-fleur', 'au chou-fleur', 'le chou-fleur'],
    butternut: ['butternut', 250, 'de butternut', 'à la butternut', 'la butternut'],
    patdouce: ['patdouce', 200, 'de patates douces', 'aux patates douces', 'les patates douces'],
    tomate: ['tomate', 150, 'de tomates', 'aux tomates', 'les tomates'],
    avocat: ['avocat', .5, 'd’avocat', 'à l’avocat', 'l’avocat'],
    concombre: ['concombre', .3, 'de concombre', 'au concombre', 'le concombre']
  };
  // protéines et fromages : [ingrédient, quantité, « de … », « au … », « le … »]
  const P = {
    poulet: ['poulet', 120, 'de poulet', 'au poulet', 'le poulet'],
    boeuf: ['boeuf', 110, 'de bœuf', 'au bœuf', 'le bœuf'],
    porc: ['sauteporc', 120, 'de porc', 'au porc', 'le porc'],
    lardons: ['lardons', 50, 'aux lardons', 'aux lardons', 'les lardons'],
    jambon: ['jambon', 50, 'de jambon', 'au jambon', 'le jambon'],
    saucisse: ['saucisse', 120, 'de saucisses', 'aux saucisses', 'les saucisses'],
    chorizo: ['chorizo', 35, 'de chorizo', 'au chorizo', 'le chorizo'],
    saumon: ['saumon', 120, 'de saumon', 'au saumon', 'le saumon'],
    cabillaud: ['cabillaud', 130, 'de cabillaud', 'au cabillaud', 'le cabillaud'],
    thon: ['thon', 55, 'de thon', 'au thon', 'le thon'],
    crevette: ['crevette', 90, 'de crevettes', 'aux crevettes', 'les crevettes'],
    saumonfume: ['saumonfume', 40, 'de saumon fumé', 'au saumon fumé', 'le saumon fumé'],
    tofu: ['tofu', 120, 'de tofu', 'au tofu', 'le tofu'],
    poischiche: ['poischiche', 120, 'de pois chiches', 'aux pois chiches', 'les pois chiches'],
    lentcor: ['lentcor', 70, 'de lentilles corail', 'aux lentilles corail', 'les lentilles corail'],
    haricot: ['haricot', 120, 'de haricots rouges', 'aux haricots rouges', 'les haricots rouges'],
    oeuf: ['oeuf', 2, 'd’œufs', 'aux œufs', 'les œufs'],
    feta: ['feta', 40, 'de feta', 'à la feta', 'la feta'],
    chevre: ['chevre', 40, 'de chèvre', 'au chèvre', 'le chèvre'],
    mozza: ['mozza', 60, 'de mozzarella', 'à la mozzarella', 'la mozzarella'],
    emmental: ['emmental', 30, 'd’emmental', 'à l’emmental', 'l’emmental']
  };
  const out = [], seen = new Set();
  const slug = s => s.normalize('NFD').replace(/[̀-ͯ]/g, '').toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '');
  const cap = s => s.charAt(0).toUpperCase() + s.slice(1);
  const ing = (e, f) => [e[0], Math.round(e[1] * (f || 1) * 100) / 100];
  function add(n, t, type, likes, L, steps) {
    if (seen.has(n)) return; seen.add(n);
    const m = new Map(); L.forEach(([k, q]) => m.set(k, (m.get(k) || 0) + q));
    out.push(mk('g-' + slug(n), n, t, type, likes, [...m], steps, { gen: true }));
  }
  const each = (keys, tbl) => keys.map(k => tbl[k]);

  // 1. Currys
  each(['poulet', 'crevette', 'poischiche', 'tofu', 'cabillaud', 'lentcor'], P).forEach(p => each(['courgette', 'poivron', 'epinard', 'carotte', 'brocoli', 'patdouce', 'butternut', 'choufleur', 'petitpois', 'aubergine'], V).forEach(v =>
    add('Curry ' + p[2] + ' ' + v[3], 30, 'p', ['monde', 'reconfort'], [ing(p), ing(v), ['coco', 100], ['oignon', .25], ['riz', 70], ['epices', 0]],
      ['Faire revenir l’oignon émincé avec le curry.', 'Ajouter ' + p[4] + ' et ' + v[4] + ' en morceaux, faire dorer 5 min.', 'Verser le lait de coco' + (p[0] === 'lentcor' ? ' et deux fois le volume des lentilles en eau' : '') + ', mijoter 15 min.', 'Servir avec le riz.'])));
  // 2. Woks
  const wv = ['poivron', 'carotte', 'brocoli', 'courgette', 'champi', 'haricotvert', 'poireau', 'petitpois'];
  each(['poulet', 'boeuf', 'crevette', 'tofu', 'porc'], P).forEach(p => wv.forEach((a, i) => wv.slice(i + 1).forEach((b, j) => {
    const v1 = V[a], v2 = V[b], base = (i + j) % 2 ? 'riz' : 'nouille';
    add('Wok ' + p[2] + ' ' + v1[3] + ' et ' + v2[3], 20, 'p', ['monde', 'rapide'], [ing(p), ing(v1, .6), ing(v2, .6), [base, base === 'riz' ? 70 : 80], ['ail', .5], ['gingembre', 3], ['soja', 0]],
      ['Cuire ' + (base === 'riz' ? 'le riz' : 'les nouilles') + '.', 'Saisir ' + p[4] + ' à feu vif avec l’ail et le gingembre.', 'Ajouter ' + v1[4] + ' et ' + v2[4] + ' émincés, sauter 5 min.', 'Mélanger avec ' + (base === 'riz' ? 'le riz' : 'les nouilles') + ' et la sauce soja.']);
  })));
  // 3. Pâtes
  const pp = [null, ...each(['poulet', 'lardons', 'jambon', 'saumon', 'thon', 'chorizo', 'crevette'], P)];
  ['creme', 'tomate'].forEach(sauce => pp.forEach(p => each(['champi', 'courgette', 'epinard', 'poivron', 'brocoli', 'petitpois', 'poireau'], V).forEach(v => {
    const n = sauce === 'creme' ? 'Pâtes à la crème ' + (p ? p[3] + ' et ' : '') + v[3] : 'Pâtes à la tomate' + (p ? ', ' + p[3] + ' et ' + v[3] : ' ' + v[3]);
    const L = [['pates', 100], ing(v), ['oignon', .25]]; if (p) L.push(ing(p));
    L.push(sauce === 'creme' ? ['creme', 50] : ['tomconc', 120]); if (sauce === 'creme') L.push(['parmesan', 10]);
    add(n, 25, 'p', ['rapide', sauce === 'creme' ? 'reconfort' : 'classique'], L,
      ['Cuire les pâtes.', 'Faire revenir l’oignon puis ' + v[4] + (p ? ' et ' + p[4] : '') + '.', sauce === 'creme' ? 'Ajouter la crème et laisser réduire 3 min.' : 'Ajouter les tomates et mijoter 10 min.', 'Mélanger avec les pâtes' + (sauce === 'creme' ? ' et le parmesan' : '') + '.']);
  })));
  // 4. Gratins
  const gb = [['pates', 90, 'Gratin de pâtes', 'Cuire les pâtes.'], ['pdt', 250, 'Gratin de pommes de terre', 'Cuire les pommes de terre en rondelles 15 min.'], ['riz', 60, 'Gratin de riz', 'Cuire le riz.']];
  gb.forEach(b => each(['courgette', 'brocoli', 'choufleur', 'epinard', 'poireau', 'butternut', 'champi'], V).forEach(v => [null, ...each(['jambon', 'poulet', 'lardons', 'saumon', 'thon'], P)].forEach(p => {
    const L = [[b[0], b[1]], ing(v), ['creme', 50], ['emmental', 30]]; if (p) L.push(ing(p));
    add(b[2] + ' ' + v[3] + (p ? ' et ' + p[3] : ''), 45, 'p', ['reconfort', 'enfants'], L,
      [b[3], 'Faire revenir ' + v[4] + (p ? ' avec ' + p[4] : '') + '.', 'Mélanger dans un plat avec la crème, couvrir d’emmental.', 'Gratiner 20 min à 200 °C.']);
  })));
  // 5. Poêlées
  each(['poivron', 'champi', 'courgette', 'haricotvert', 'poireau', 'carotte', 'epinard', 'brocoli'], V).forEach(v => [...each(['lardons', 'saucisse', 'chorizo', 'poulet', 'jambon'], P), 'oeuf'].forEach(p => {
    const egg = p === 'oeuf', L = [['pdt', 250], ing(v, .8), ['huile', 0]]; L.push(egg ? ['oeuf', 1] : ing(p));
    add('Poêlée de pommes de terre ' + v[3] + (egg ? ', œuf au plat' : ' et ' + p[3]), 30, 'p', ['reconfort'], L,
      ['Faire sauter les pommes de terre en dés 15 min.', 'Ajouter ' + v[4] + (egg ? '' : ' et ' + p[4]) + ', cuire 10 min.', egg ? 'Servir avec un œuf au plat.' : 'Assaisonner et servir chaud.']);
  }));
  // 6. Omelettes
  each(['champi', 'courgette', 'epinard', 'poivron', 'poireau', 'tomate', 'petitpois', 'brocoli'], V).forEach(v => [null, ...each(['emmental', 'feta', 'chevre'], P)].forEach(f => {
    const L = [['oeuf', 2], ing(v, .6), ['salade', .25], ['beurre', 0]]; if (f) L.push(ing(f, .8));
    add('Omelette ' + v[3] + (f ? ' et ' + f[3] : ''), 15, 'p', ['rapide', 'leger'], L,
      ['Faire revenir ' + v[4] + '.', 'Verser les œufs battus' + (f ? ' et ' + f[4] : '') + '.', 'Cuire à feu doux, plier et servir avec la salade.']);
  }));
  // 7. Quiches
  each(['poireau', 'epinard', 'courgette', 'champi', 'brocoli', 'tomate', 'butternut'], V).forEach(v => each(['lardons', 'jambon', 'saumon', 'chevre', 'feta', 'thon', 'emmental'], P).forEach(x => {
    add('Quiche ' + v[3] + ' et ' + x[3], 50, 'p', ['classique'], [['brisee', .25], ['oeuf', 1], ['creme', 50], ing(v, .7), ing(x, .8), ['salade', .25]],
      ['Étaler la pâte dans un moule.', 'Répartir ' + v[4] + ' revenus et ' + x[4] + '.', 'Verser les œufs battus avec la crème.', 'Cuire 35 min à 180 °C, servir avec la salade.']);
  }));
  // 8. Veloutés
  each(['carotte', 'courgette', 'butternut', 'poireau', 'brocoli', 'choufleur', 'patdouce', 'champi', 'petitpois'], V).forEach(v => [['à la crème', ['creme', 20], 'la crème'], ['au lait de coco', ['coco', 50], 'le lait de coco'], ['au fromage', ['emmental', 20], 'le fromage']].forEach(f => {
    add('Velouté ' + v[2] + ' ' + f[0], 35, 'p', ['leger', 'reconfort'], [ing(v, v[0] === 'choufleur' ? 1.2 : 1.7), ['pdt', 80], ['oignon', .25], f[1], ['bouillon', 0]],
      ['Couper ' + v[4] + ', la pomme de terre et l’oignon.', 'Cuire 25 min dans le bouillon.', 'Mixer avec ' + f[2] + ', rectifier l’assaisonnement.']);
  }));
  // 9. Salades composées
  const sb = [['pates', 80, 'Salade de pâtes', 'Cuire et refroidir les pâtes.'], ['riz', 60, 'Salade de riz', 'Cuire et refroidir le riz.'], ['lentver', 60, 'Salade de lentilles', 'Cuire les lentilles 20 min et les refroidir.'], ['semoule', 60, 'Taboulé', 'Hydrater la semoule à l’eau froide.'], ['pdt', 200, 'Salade de pommes de terre', 'Cuire les pommes de terre et les couper en dés.']];
  sb.forEach(b => each(['thon', 'poulet', 'feta', 'oeuf', 'saumonfume', 'mozza', 'jambon'], P).forEach(p => each(['tomate', 'concombre', 'poivron', 'avocat'], V).forEach(v => {
    add(b[2] + ' ' + p[3] + ' et ' + v[3], 20, 'p', ['leger', 'rapide'], [[b[0], b[1]], ing(p, p[0] === 'oeuf' ? .5 : .9), ing(v, .7), ['oignon', .1], ['huile', 0]],
      [b[3], 'Couper ' + v[4] + ' et ' + p[4] + '.', 'Mélanger avec une vinaigrette et servir frais.']);
  })));
  // 10. Bowls
  [['riz', 70, 'Bowl de riz', ['soja', 0], 'un filet de sauce soja'], ['semoule', 70, 'Bowl de semoule', ['yaourt', 40], 'une sauce au yaourt']].forEach(b => each(['poulet', 'saumon', 'tofu', 'poischiche', 'crevette', 'oeuf'], P).forEach(p => each(['avocat', 'concombre', 'carotte', 'brocoli', 'patdouce'], V).forEach(v => {
    add(b[2] + ' ' + p[3] + ' et ' + v[3], 25, 'p', ['leger', 'monde'], [[b[0], b[1]], ing(p, p[0] === 'oeuf' ? .5 : 1), ing(v, .8), b[3]],
      ['Préparer ' + (b[0] === 'riz' ? 'le riz' : 'la semoule') + '.', 'Cuire ' + p[4] + ' et ' + v[4] + ' si besoin.', 'Assembler dans un bol avec ' + b[4] + '.']);
  })));
  // 11. Risottos
  each(['champi', 'courgette', 'petitpois', 'poireau', 'butternut', 'epinard', 'poivron'], V).forEach(v => [null, ...each(['poulet', 'lardons', 'crevette', 'saumon', 'chorizo'], P)].forEach(p => {
    const L = [['riz', 80], ing(v, .8), ['parmesan', 20], ['oignon', .25], ['bouillon', 0]]; if (p) L.push(ing(p, .8));
    add('Risotto ' + v[3] + (p ? ' et ' + p[3] : ''), 35, 'p', ['reconfort'], L,
      ['Faire revenir l’oignon et ' + v[4] + (p ? ' avec ' + p[4] : '') + '.', 'Ajouter le riz et le nacrer 2 min.', 'Verser le bouillon louche par louche pendant 18 min.', 'Finir avec le parmesan.']);
  }));
  // 12. Wraps
  each(['poulet', 'thon', 'saumonfume', 'haricot', 'feta', 'boeuf', 'jambon'], P).forEach(p => each(['avocat', 'tomate', 'concombre', 'poivron', 'carotte'], V).forEach(v => {
    add('Wraps ' + p[3] + ' et ' + v[3], 15, 'p', ['rapide', 'enfants'], [['tortilla', 2], ing(p, .9), ing(v, .6), ['salade', .2], ['yaourt', 30]],
      ['Préparer ' + p[4] + ' (le cuire si besoin).', 'Garnir les tortillas avec ' + v[4] + ', la salade et la sauce au yaourt.', 'Rouler et servir.']);
  }));
  // 13. Pizzas
  each(['champi', 'poivron', 'courgette', 'aubergine', 'tomate', 'epinard', 'poireau'], V).forEach(v => [null, ...each(['jambon', 'chorizo', 'thon', 'poulet', 'chevre', 'lardons'], P)].forEach(x => {
    const L = [['pizza', .5], ['tomconc', 70], ['mozza', 50], ing(v, .5)]; if (x) L.push(ing(x, .7));
    add('Pizza ' + (x ? x[3] + ' et ' + v[3] : v[3]), 30, 'p', ['enfants'], L,
      ['Étaler la pâte et la couvrir de tomates.', 'Ajouter ' + v[4] + (x ? ', ' + x[4] : '') + ' et la mozzarella.', 'Cuire 15 min à 240 °C.']);
  }));
  // 14. Plats mijotés
  [['cuisse', 200, 'Poulet mijoté', 'les cuisses de poulet'], ['sauteporc', 130, 'Porc mijoté', 'le porc'], ['saucisse', 120, 'Saucisses mijotées', 'les saucisses'], ['boeuf', 110, 'Boulettes de bœuf mijotées', 'les boulettes']].forEach((p, pi) => each(['poivron', 'carotte', 'courgette', 'champi', 'aubergine', 'haricotvert', 'petitpois', 'butternut'], V).forEach((v, vi) => {
    const b = [['riz', 70, 'le riz'], ['pdt', 220, 'des pommes de terre vapeur'], ['semoule', 70, 'la semoule']][(pi + vi) % 3];
    const L = [[p[0], p[1]], ing(v), ['tomconc', 100], ['oignon', .25], [b[0], b[1]]]; if (p[0] === 'boeuf') L.push(['oeuf', .25]);
    add(p[2] + ' ' + v[3], 50, 'p', ['reconfort', 'classique'], L,
      [p[0] === 'boeuf' ? 'Former des boulettes avec le bœuf, l’œuf et un peu d’oignon.' : 'Couper la viande si besoin.', 'Faire dorer ' + p[3] + ' avec l’oignon.', 'Ajouter ' + v[4] + ' et les tomates, mijoter 30 min à couvert.', 'Servir avec ' + b[2] + '.']);
  }));
  // 15. Gnocchis
  each(['champi', 'epinard', 'courgette', 'tomate', 'poivron', 'butternut'], V).forEach(v => [null, ...each(['lardons', 'chevre', 'mozza', 'jambon', 'poulet'], P)].forEach(x => {
    const L = [['gnocchi', 200], ing(v, .7), ['huile', 0]]; if (x) L.push(ing(x, .8));
    add('Gnocchis poêlés ' + v[3] + (x ? ' et ' + x[3] : ''), 20, 'p', ['rapide'], L,
      ['Dorer les gnocchis à la poêle 6 min.', 'Ajouter ' + v[4] + (x ? ' et ' + x[4] : '') + ', cuire 5 min.', 'Servir aussitôt.']);
  }));
  // 16. Riz sautés
  each(['poulet', 'crevette', 'oeuf', 'jambon', 'tofu', 'porc'], P).forEach(p => each(['petitpois', 'carotte', 'poivron', 'courgette', 'brocoli', 'champi'], V).forEach(v => {
    add('Riz sauté ' + p[3] + ' et ' + v[3], 20, 'p', ['rapide', 'monde'], [['riz', 80], ing(p, p[0] === 'oeuf' ? .5 : .8), ing(v, .6), ['soja', 0]],
      ['Cuire le riz (idéalement la veille).', 'Sauter ' + p[4] + ' et ' + v[4] + ' à feu vif.', 'Ajouter le riz et la sauce soja, mélanger 3 min.']);
  }));
  // 17. Dahls
  each(['epinard', 'carotte', 'courgette', 'patdouce', 'butternut', 'choufleur', 'poireau'], V).forEach(v => {
    add('Dahl de lentilles corail ' + v[3], 30, 'p', ['monde', 'leger'], [['lentcor', 70], ing(v, .7), ['coco', 60], ['oignon', .25], ['riz', 60], ['epices', 0]],
      ['Faire revenir l’oignon et les épices.', 'Ajouter les lentilles, ' + v[4] + ', le coco et de l’eau.', 'Cuire 20 min et servir avec le riz.']);
  });
  // 18. Petits-déjeuners
  const fr = [['banane', .5, 'à la banane', 'la banane'], ['pomme', .5, 'à la pomme', 'la pomme'], ['fruitsrouges', 50, 'aux fruits rouges', 'les fruits rouges']];
  fr.forEach(f => {
    add('Porridge ' + f[2], 10, 'd', ['rapide'], [['avoine', 50], ['lait', 200], [f[0], f[1]], ['miel', 0]], ['Chauffer flocons et lait 5 min en remuant.', 'Ajouter ' + f[3] + ' et un filet de miel.']);
    add('Overnight oats ' + f[2], 5, 'd', ['rapide', 'leger'], [['avoine', 50], ['lait', 120], ['yaourt', 50], [f[0], f[1]]], ['La veille, mélanger flocons, lait et yaourt.', 'Le matin, ajouter ' + f[3] + '.']);
    add('Yaourt et granola ' + f[2], 5, 'd', ['rapide'], [['yaourt', 125], ['granola', 40], [f[0], f[1]]], ['Verser le yaourt dans un bol.', 'Ajouter le granola et ' + f[3] + '.']);
    add('Fromage blanc ' + f[2] + ' et au miel', 5, 'd', ['rapide', 'leger'], [['fromblanc', 150], [f[0], f[1]], ['miel', 0]], ['Mélanger le fromage blanc avec ' + f[3] + '.', 'Ajouter un filet de miel.']);
    add('Muesli ' + f[2], 5, 'd', ['rapide'], [['avoine', 50], ['lait', 150], [f[0], f[1]]], ['Mélanger les flocons avec ' + f[3] + '.', 'Verser le lait.']);
    add('Pancakes ' + f[2], 20, 'd', ['enfants'], [['farine', 50], ['oeuf', .5], ['lait', 70], [f[0], f[1]], ['sucre', 0]], ['Préparer la pâte avec farine, œuf, lait et sucre.', 'Cuire de petites crêpes épaisses.', 'Servir avec ' + f[3] + '.']);
    add('Crêpes ' + f[2], 25, 'd', ['enfants', 'classique'], [['farine', 50], ['oeuf', .5], ['lait', 100], [f[0], f[1]], ['sucre', 0]], ['Préparer la pâte et la laisser reposer.', 'Cuire les crêpes finement.', 'Garnir avec ' + f[3] + '.']);
  });
  [['banane', 'pomme'], ['banane', 'fruitsrouges'], ['pomme', 'fruitsrouges']].forEach(([a, b]) => {
    const A = fr.find(x => x[0] === a), B = fr.find(x => x[0] === b);
    add('Smoothie ' + A[3].replace(/^l(a|es) /, '') + ' et ' + B[3].replace(/^l(a|es) /, ''), 5, 'd', ['rapide', 'leger'], [[a, A[1]], [b, B[1]], ['yaourt', 60], ['lait', 100]], ['Mixer tous les ingrédients.', 'Servir bien frais.']);
  });
  [['confiture', 25, 'et confiture'], ['cacahuete', 20, 'et beurre de cacahuète'], ['miel', 0, 'et miel']].forEach(t => [['baguette', .25, 'Tartines de baguette'], ['paindemie', 50, 'Tartines de pain de mie'], ['brioche', 60, 'Tranches de brioche']].forEach(p => {
    add(p[2] + ' beurre ' + t[2], 5, 'd', ['rapide', 'classique'], [[p[0], p[1]], ['beurre', 0], [t[0], t[1]], ['jus', 150]], ['Griller le pain si vous aimez.', 'Tartiner de beurre et ' + t[2].replace(/^et /, '') + '.', 'Servir avec un jus d’orange.']);
  }));
  return out;
};
