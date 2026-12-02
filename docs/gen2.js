/* Mijote — générateur n°2 : plats du quotidien et du monde, entrées, desserts, apéros, petits-déjeuners.
   Types : p = plat, e = entrée, s = dessert, a = apéro, d = petit-déjeuner. Identifiants stables (tirés du nom). */
window.MJ_GEN2 = function (mk) {
  const out = [], seen = new Set();
  const slug = s => s.normalize('NFD').replace(/[̀-ͯ]/g, '').toLowerCase().replace(/œ/g, 'oe').replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '');
  function add(n, t, type, likes, L, steps, fam) {
    if (seen.has(n)) return; seen.add(n);
    const m = new Map(); L.forEach(([k, q]) => m.set(k, Math.round(((m.get(k) || 0) + q) * 1000) / 1000));
    out.push(mk('h-' + slug(n), n, t, type, likes, [...m], steps, { gen: true, fam }));
  }
  // légumes : [id, qté/pers, « aux … », « les … », « de … »]
  const V = {
    courgette: ['courgette', 150, 'aux courgettes', 'les courgettes', 'de courgettes'], poivron: ['poivron', .5, 'aux poivrons', 'les poivrons', 'de poivrons'],
    champi: ['champi', 120, 'aux champignons', 'les champignons', 'de champignons'], brocoli: ['brocoli', 150, 'au brocoli', 'le brocoli', 'de brocoli'],
    carotte: ['carotte', 120, 'aux carottes', 'les carottes', 'de carottes'], epinard: ['epinard', 120, 'aux épinards', 'les épinards', 'd’épinards'],
    poireau: ['poireau', 150, 'aux poireaux', 'les poireaux', 'de poireaux'], aubergine: ['aubergine', 150, 'aux aubergines', 'les aubergines', 'd’aubergines'],
    petitpois: ['petitpois', 100, 'aux petits pois', 'les petits pois', 'de petits pois'], haricotvert: ['haricotvert', 130, 'aux haricots verts', 'les haricots verts', 'de haricots verts'],
    choufleur: ['choufleur', .3, 'au chou-fleur', 'le chou-fleur', 'de chou-fleur'], butternut: ['butternut', 250, 'à la butternut', 'la butternut', 'de butternut'],
    patdouce: ['patdouce', 200, 'aux patates douces', 'les patates douces', 'de patates douces'], tomate: ['tomate', 150, 'aux tomates', 'les tomates', 'de tomates'],
    avocat: ['avocat', .5, 'à l’avocat', 'l’avocat', 'd’avocat'], concombre: ['concombre', .3, 'au concombre', 'le concombre', 'de concombre'],
    mais: ['mais', 60, 'au maïs', 'le maïs', 'de maïs'], betterave: ['betterave', 120, 'à la betterave', 'la betterave', 'de betterave'],
    celeri: ['celeri', 150, 'au céleri', 'le céleri', 'de céleri'], endive: ['endive', 200, 'aux endives', 'les endives', 'd’endives'],
    chou: ['chou', .2, 'au chou', 'le chou', 'de chou'], radis: ['radis', .3, 'aux radis', 'les radis', 'de radis'], oignon: ['oignon', .6, 'aux oignons', 'les oignons', 'd’oignons']
  };
  const P = {
    poulet: ['poulet', 130, 'au poulet', 'le poulet', 'de poulet'], dinde: ['dinde', 130, 'à la dinde', 'la dinde', 'de dinde'], boeuf: ['boeuf', 120, 'au bœuf', 'le bœuf', 'de bœuf'],
    porc: ['sauteporc', 130, 'au porc', 'le porc', 'de porc'], saumon: ['saumon', 120, 'au saumon', 'le saumon', 'de saumon'], cabillaud: ['cabillaud', 130, 'au cabillaud', 'le cabillaud', 'de cabillaud'],
    colin: ['colin', 130, 'au colin', 'le colin', 'de colin'], crevette: ['crevette', 100, 'aux crevettes', 'les crevettes', 'de crevettes'], tofu: ['tofu', 130, 'au tofu', 'le tofu', 'de tofu'],
    poischiche: ['poischiche', 130, 'aux pois chiches', 'les pois chiches', 'de pois chiches'], oeuf: ['oeuf', 2, 'aux œufs', 'les œufs', 'd’œufs'], thon: ['thon', 60, 'au thon', 'le thon', 'de thon'],
    jambon: ['jambon', 50, 'au jambon', 'le jambon', 'de jambon'], lardons: ['lardons', 50, 'aux lardons', 'les lardons', 'de lardons'], chorizo: ['chorizo', 35, 'au chorizo', 'le chorizo', 'de chorizo'],
    saucisse: ['saucisse', 120, 'aux saucisses', 'les saucisses', 'de saucisses'], merguez: ['merguez', 120, 'aux merguez', 'les merguez', 'de merguez'], saumonfume: ['saumonfume', 40, 'au saumon fumé', 'le saumon fumé', 'de saumon fumé'],
    feta: ['feta', 45, 'à la feta', 'la feta', 'de feta'], chevre: ['chevre', 45, 'au chèvre', 'le chèvre', 'de chèvre'], mozza: ['mozza', 60, 'à la mozzarella', 'la mozzarella', 'de mozzarella'],
    emmental: ['emmental', 35, 'à l’emmental', 'l’emmental', 'd’emmental'], comte: ['comte', 35, 'au comté', 'le comté', 'de comté'], raclette: ['raclette', 80, 'à la raclette', 'la raclette', 'de raclette'],
    haricot: ['haricot', 120, 'aux haricots rouges', 'les haricots rouges', 'de haricots rouges'], jamboncru: ['jamboncru', 30, 'au jambon cru', 'le jambon cru', 'de jambon cru'], fraisfrom: ['fraisfrom', 40, 'au fromage frais', 'le fromage frais', 'de fromage frais']
  };
  const ing = (e, f) => [e[0], Math.round(e[1] * (f || 1) * 1000) / 1000];
  const pick = (keys, tbl) => keys.map(k => tbl[k]);

  /* ===================== PLATS ===================== */
  // 1. Assiettes du quotidien : une protéine, un féculent, un légume
  const PROT = [['poulet', 'Filet de poulet grillé', 'Faire griller le poulet 6 à 7 min par face dans une poêle chaude avec un filet d’huile.'], ['dinde', 'Escalope de dinde', 'Cuire les escalopes 4 min par face à feu moyen-vif.'], ['saumon', 'Pavé de saumon', 'Cuire le saumon côté peau 5 min, puis 2 min de l’autre côté.'],
    ['cabillaud', 'Dos de cabillaud', 'Cuire le cabillaud 12 min au four à 200 °C avec un filet d’huile et de citron.'], ['colin', 'Filet de colin', 'Poêler le colin 4 min par face dans un peu de beurre.'], ['boeuf', 'Steak haché', 'Saisir les steaks 2 à 3 min par face selon la cuisson souhaitée.'],
    ['coteporc', 'Côte de porc', 'Cuire les côtes 5 min par face à feu moyen.'], ['saucisse', 'Saucisses grillées', 'Dorer les saucisses 15 min à feu moyen en les retournant.'], ['merguez', 'Merguez', 'Griller les merguez 10 min en les retournant.'],
    ['oeuf', 'Œufs au plat', 'Cuire les œufs au plat 3 min à feu doux, couverts.'], ['tofu', 'Tofu grillé', 'Couper le tofu en tranches et le dorer 4 min par face.']];
  const QP = { poulet: 140, dinde: 140, saumon: 130, cabillaud: 140, colin: 140, boeuf: 125, coteporc: 160, saucisse: 130, merguez: 130, oeuf: 2, tofu: 130 };
  const STARCH = [['riz', 75, 'riz', 'Cuire le riz dans 2 fois son volume d’eau salée, 12 min à couvert.'], ['pdt', 250, 'pommes de terre sautées', 'Couper les pommes de terre en dés et les faire sauter 20 min à la poêle.'],
    ['pates', 100, 'pâtes', 'Cuire les pâtes dans une grande casserole d’eau bouillante salée selon le paquet.'], ['semoule', 75, 'semoule', 'Verser la semoule dans le même volume d’eau bouillante salée, couvrir 5 min et égrainer.'],
    ['quinoa', 70, 'quinoa', 'Rincer le quinoa et le cuire 12 min dans 2 fois son volume d’eau.'], ['boulgour', 70, 'boulgour', 'Cuire le boulgour 10 min dans 2 fois son volume d’eau salée.'], ['patdouce', 220, 'patates douces rôties', 'Couper les patates douces en cubes et les rôtir 30 min à 200 °C.']];
  const SIDE = ['haricotvert', 'courgette', 'brocoli', 'carotte', 'epinard', 'poivron', 'champi', 'petitpois'];
  PROT.forEach((p, pi) => SIDE.forEach((vk, vi) => [0, 1, 2].forEach(j => {
    const s = STARCH[(pi * 3 + vi + j * 2) % STARCH.length], v = V[vk];
    const t = Math.max(20, s[0] === 'patdouce' ? 40 : s[0] === 'pdt' ? 35 : 25);
    add(p[1] + ', ' + s[2] + ' et ' + v[3].replace(/^(les|le|la|l’) /, ''), t, 'p', ['classique', 'rapide'], [[p[0], QP[p[0]]], [s[0], s[1]], ing(v), ['huile', 0]],
      [s[3], 'Pendant ce temps, cuire ' + v[3] + ' : à la vapeur ou à la poêle 8 à 10 min, ils doivent rester légèrement fermes.', p[2], 'Assaisonner de sel et de poivre, et servir aussitôt avec ' + v[3] + ' et le ' + s[2].split(' ')[0] + '.'], 'assiette');
  })));
  // 2. Tajines
  [['cuisse', 220, 'Tajine de poulet'], ['agneau', 180, 'Tajine d’agneau'], ['poischiche', 150, 'Tajine de pois chiches'], ['merguez', 120, 'Tajine de merguez']].forEach(p => pick(['carotte', 'courgette', 'butternut', 'patdouce', 'poivron', 'aubergine'], V).forEach(v => {
    add(p[2] + ' ' + v[2], 75, 'p', ['monde', 'reconfort'], [[p[0], p[1]], ing(v), ['oignon', .5], ['tomconc', 80], ['citron', .25], ['semoule', 75], ['epices', 0], ['coriandre', .15]],
      ['Faire dorer ' + (p[0] === 'poischiche' ? 'l’oignon émincé' : 'la viande avec l’oignon émincé') + ' dans une cocotte avec un filet d’huile, 5 min.', 'Ajouter les épices (cumin, gingembre, cannelle, paprika) et remuer 1 min.', 'Ajouter ' + v[3] + ' en gros morceaux, les tomates, le citron et 20 cl d’eau.', 'Couvrir et laisser mijoter à feu doux 45 min (' + (p[0] === 'agneau' ? '1 h pour l’agneau' : 'jusqu’à ce que tout soit fondant') + ').', 'Préparer la semoule, parsemer le tajine de coriandre et servir.'], 'tajine');
  }));
  // 3. Currys thaïs
  ['rouge', 'vert'].forEach(c => pick(['poulet', 'crevette', 'tofu', 'boeuf', 'dinde', 'poischiche'], P).forEach(p => pick(['courgette', 'poivron', 'haricotvert', 'brocoli', 'butternut', 'champi'], V).forEach(v => {
    add('Curry thaï ' + c + ' ' + p[2] + ' ' + v[2], 30, 'p', ['monde'], [ing(p), ing(v), ['pastecurry', 12], ['coco', 120], ['riz', 75], ['citron', .25], ['coriandre', .1]],
      ['Lancer la cuisson du riz.', 'Faire revenir la pâte de curry ' + c + ' 1 min dans un filet d’huile pour libérer les arômes.', 'Ajouter ' + p[3] + ' en morceaux et le dorer 4 min.', 'Ajouter ' + v[3] + ' coupés et le lait de coco, laisser frémir 10 min.', 'Finir avec un trait de citron et la coriandre ciselée, servir avec le riz.'], 'currythai');
  })));
  // 4. Mijotés
  pick(['carotte', 'champi', 'poivron', 'butternut', 'poireau', 'petitpois'], V).forEach(v => {
    add('Bœuf mijoté ' + v[2], 150, 'p', ['reconfort', 'classique'], [['boeufbraiser', 180], ing(v), ['oignon', .5], ['tomconc', 60], ['pdt', 200], ['bouillon', 0], ['farine', 5]],
      ['Couper le bœuf en gros cubes et le saisir en plusieurs fois dans une cocotte bien chaude.', 'Ajouter l’oignon émincé, saupoudrer de farine et remuer 2 min.', 'Mouiller avec les tomates et 50 cl de bouillon, couvrir.', 'Laisser mijoter 1 h 30 à feu très doux.', 'Ajouter ' + v[3] + ' et les pommes de terre en morceaux, poursuivre 40 min.', 'Rectifier l’assaisonnement et servir bien chaud.'], 'mijote');
    add('Navarin d’agneau ' + v[2], 120, 'p', ['reconfort', 'classique'], [['agneau', 180], ing(v), ['oignon', .5], ['tomconc', 60], ['pdt', 200], ['bouillon', 0]],
      ['Couper l’agneau en morceaux et le dorer dans une cocotte.', 'Ajouter l’oignon émincé et les tomates.', 'Mouiller à hauteur de bouillon, couvrir et cuire 1 h à feu doux.', 'Ajouter ' + v[3] + ' et les pommes de terre, cuire encore 35 min.', 'Servir dans des assiettes creuses.'], 'mijote');
  });
  // 5. Galettes de sarrasin et crêpes salées
  const FILL = [['jambon', 'emmental', 'Galette complète'], ['saumonfume', 'fraisfrom', 'Galette au saumon fumé'], ['lardons', 'raclette', 'Galette savoyarde'], ['chorizo', 'mozza', 'Galette au chorizo'],
    ['saucisse', 'emmental', 'Galette saucisse'], ['poulet', 'comte', 'Galette au poulet'], ['jamboncru', 'chevre', 'Galette jambon cru et chèvre']];
  FILL.forEach(f => pick(['champi', 'poireau', 'epinard', 'tomate', 'oignon'], V).forEach(v => {
    add(f[2] + ' ' + v[2], 25, 'p', ['classique', 'rapide'], [['galette', 1.5], ing(P[f[0]]), ing(P[f[1]]), ing(v, .5), ['oeuf', 1], ['beurre', 0]],
      ['Faire revenir ' + v[3] + ' émincés 5 min dans une poêle.', 'Chauffer une galette dans une grande poêle beurrée à feu moyen.', 'Garnir le centre avec ' + P[f[1]][3] + ', ' + P[f[0]][3] + ' et ' + v[3] + ', casser un œuf au milieu.', 'Replier les bords en carré et cuire 3 à 4 min jusqu’à ce que le blanc soit pris.', 'Servir aussitôt avec une salade verte.'], 'galette');
  }));
  // 6. Cakes salés
  pick(['courgette', 'poivron', 'tomate', 'epinard', 'champi', 'poireau'], V).forEach(v => [['olive', 25, 'aux olives', 'les olives'], ['jambon', 40, 'au jambon', 'le jambon'], ['lardons', 35, 'aux lardons', 'les lardons'], ['chevre', 40, 'au chèvre', 'le chèvre'], ['feta', 40, 'à la feta', 'la feta'], ['thon', 40, 'au thon', 'le thon'], ['saumonfume', 30, 'au saumon fumé', 'le saumon fumé']].forEach(x => {
    add('Cake salé ' + v[2] + ' et ' + x[2], 60, 'p', ['classique'], [['farine', 50], ['oeuf', 1], ['lait', 30], ['emmental', 25], ing(v, .6), [x[0], x[1]], ['levure', 0], ['huile', 0], ['salade', .25]],
      ['Préchauffer le four à 180 °C et beurrer un moule à cake.', 'Faire revenir ' + v[3] + ' en petits dés 5 min, laisser tiédir.', 'Fouetter les œufs avec la farine, la levure, le lait et un filet d’huile.', 'Incorporer le fromage râpé, ' + v[3] + ' et ' + x[3] + '.', 'Verser dans le moule et cuire 40 à 45 min : la lame d’un couteau doit ressortir sèche.', 'Servir tiède ou froid avec la salade.'], 'cake');
  }));
  // 7. Tartes fines feuilletées
  pick(['tomate', 'courgette', 'poireau', 'champi', 'oignon', 'epinard'], V).forEach(v => pick(['chevre', 'mozza', 'feta', 'lardons', 'saumon', 'jambon'], P).forEach(x => {
    add('Tarte fine ' + v[2] + ' et ' + x[2], 40, 'p', ['classique', 'leger'], [['feuilletee', .25], ing(v, .8), ing(x, .8), ['moutarde', 0], ['salade', .25], ['huile', 0]],
      ['Préchauffer le four à 200 °C.', 'Dérouler la pâte feuilletée sur une plaque et la piquer à la fourchette.', 'Badigeonner d’une fine couche de moutarde, répartir ' + v[3] + ' en fines tranches et ' + x[3] + '.', 'Arroser d’un filet d’huile, poivrer et cuire 25 min jusqu’à ce que la pâte soit dorée.', 'Servir chaud avec la salade.'], 'tartefine');
  }));
  // 8. Burgers
  [['boeuf', 140, 'Burger classique', 'Former des steaks et les saisir 3 min par face.'], ['poulet', 130, 'Burger au poulet croustillant', 'Paner les filets (œuf puis chapelure) et les cuire 6 min par face.'], ['poischiche', 120, 'Burger végétarien aux pois chiches', 'Écraser les pois chiches avec un peu de farine et d’épices, former des galettes et les dorer 4 min par face.'], ['dinde', 130, 'Burger à la dinde', 'Cuire les escalopes 4 min par face.']].forEach(p => pick(['emmental', 'chevre', 'raclette', 'comte'], P).forEach(f => {
    add(p[2] + ' ' + f[2], 35, 'p', ['enfants'], [['painburger', 1], [p[0], p[1]], ing(f, .7), ['tomate', 50], ['salade', .15], ['oignon', .2], ['pdt', 220], ['huile', 0]].concat(p[0] === 'poulet' ? [['oeuf', .3], ['chapelure', 25]] : p[0] === 'poischiche' ? [['farine', 10], ['epices', 0]] : []),
      ['Couper les pommes de terre en frites, les huiler et les cuire 30 min à 220 °C en les retournant à mi-cuisson.', p[3], 'Déposer ' + f[3] + ' sur la viande en fin de cuisson pour le faire fondre.', 'Toaster les pains, monter avec salade, tomate et oignon.', 'Servir avec les frites.'], 'burger');
  }));
  // 9. Tacos et burrito bowls
  pick(['boeuf', 'poulet', 'haricot', 'crevette', 'dinde'], P).forEach(p => pick(['mais', 'poivron', 'avocat', 'tomate'], V).forEach(v => {
    add('Tacos ' + p[2] + ' ' + v[2], 25, 'p', ['monde', 'rapide', 'enfants'], [['tortilla', 2], ing(p, .9), ing(v, .6), ['salade', .2], ['emmental', 25], ['epices', 0], ['citron', .2]],
      ['Faire revenir ' + p[3] + ' avec les épices (cumin, paprika) 6 à 8 min.', 'Préparer ' + v[3] + ' et la salade.', 'Chauffer les tortillas 30 s à la poêle.', 'Garnir, parsemer de fromage, arroser de citron et servir.'], 'tacos');
    add('Burrito bowl ' + p[2] + ' ' + v[2], 30, 'p', ['monde'], [['riz', 70], ing(p, .9), ing(v, .6), ['haricot', 60], ['mais', 40], ['citron', .25], ['epices', 0], ['coriandre', .1]],
      ['Cuire le riz et le parfumer au citron.', 'Faire revenir ' + p[3] + ' avec les épices.', 'Réchauffer les haricots et le maïs.', 'Dresser dans des bols : riz, ' + p[3] + ', ' + v[3] + ', haricots, maïs et coriandre.'], 'bowl');
  }));
  // 10. Bibimbaps
  pick(['boeuf', 'poulet', 'tofu', 'saumon', 'crevette'], P).forEach(p => [['carotte', 'concombre'], ['epinard', 'champi'], ['courgette', 'radis'], ['chou', 'carotte']].forEach(([a, b]) => {
    add('Bibimbap ' + p[2] + ', ' + V[a][3].replace(/^(les|le|la|l’) /, '') + ' et ' + V[b][3].replace(/^(les|le|la|l’) /, ''), 35, 'p', ['monde'], [['riz', 80], ing(p, .9), ing(V[a], .5), ing(V[b], .5), ['oeuf', 1], ['soja', 0], ['ail', .5]],
      ['Cuire le riz.', 'Faire sauter ' + p[3] + ' avec l’ail et la sauce soja 5 min.', 'Préparer ' + V[a][3] + ' et ' + V[b][3] + ' en julienne, les faire sauter rapidement à part.', 'Cuire un œuf au plat par personne.', 'Dresser le riz dans des bols, disposer chaque garniture en quartiers et l’œuf au centre.'], 'bowl');
  }));
  // 11. Pâtes à l’italienne
  [['pesto', 'au pesto', [['pesto', 35], ['parmesan', 10]], 'Mélanger les pâtes avec le pesto et un peu d’eau de cuisson.'], ['arrabbiata', 'all’arrabbiata', [['tomconc', 140], ['ail', 1], ['epices', 0]], 'Faire mijoter les tomates avec l’ail et le piment 10 min.'], ['alfredo', 'Alfredo', [['cremeliq', 60], ['parmesan', 25], ['beurre', 0]], 'Faire réduire la crème avec le beurre, ajouter le parmesan.'],
    ['puttanesca', 'à la puttanesca', [['tomconc', 130], ['olive', 20], ['ail', 1]], 'Faire mijoter les tomates avec l’ail et les olives 10 min.'], ['norma', 'alla Norma', [['tomconc', 120], ['aubergine', 120], ['ricotta', 40]], 'Dorer l’aubergine en dés, ajouter les tomates et mijoter 15 min ; finir avec la ricotta.'], ['primavera', 'primavera', [['petitpois', 60], ['courgette', 80], ['citron', .25], ['parmesan', 10]], 'Faire sauter les petits pois et la courgette 5 min, ajouter le zeste de citron.']].forEach(sc => [null, 'poulet', 'crevette', 'saucisse', 'jambon'].forEach(pk => {
    const p = pk && P[pk];
    add('Pâtes ' + sc[1] + (p ? ' ' + p[2] : ''), 25, 'p', ['rapide', 'monde'], [['pates', 100]].concat(sc[2], p ? [ing(p, .8)] : []),
      ['Cuire les pâtes al dente dans une grande casserole d’eau bouillante salée.', sc[3]].concat(p ? ['Faire dorer ' + p[3] + ' à part 5 min et l’ajouter à la sauce.'] : []).concat(['Égoutter les pâtes en gardant un peu d’eau de cuisson, mélanger avec la sauce et servir aussitôt.']), 'pates');
  }));
  // 12. Gratins de légumes
  pick(['courgette', 'choufleur', 'brocoli', 'poireau', 'butternut', 'endive', 'patdouce', 'celeri'], V).forEach(v => pick(['emmental', 'comte', 'chevre', 'raclette'], P).forEach(f => {
    add('Gratin ' + v[4] + ' ' + f[2], 50, 'p', ['reconfort', 'leger'], [ing(v, 1.6), ['lait', 120], ['farine', 10], ['beurre', 0], ing(f), ['pdt', 100]],
      ['Préchauffer le four à 200 °C.', 'Cuire ' + v[3] + ' 10 min à la vapeur ou dans l’eau bouillante, bien égoutter.', 'Préparer une béchamel : faire fondre le beurre, ajouter la farine, puis le lait petit à petit en fouettant jusqu’à épaississement.', 'Disposer ' + v[3] + ' et les pommes de terre en rondelles dans un plat, napper de béchamel.', 'Couvrir ' + f[3].replace(/^l’/, 'd’').replace(/^(le|la) /, 'de ') + ' et gratiner 25 min.'], 'gratin');
  }));
  // 13. Sautés minute
  [['miel-soja', 'au miel et au soja', [['miel', 0], ['soja', 0]], 'Laquer avec le miel et la sauce soja 2 min.'], ['citron', 'au citron', [['citron', .5]], 'Arroser de jus de citron et de zeste en fin de cuisson.'], ['moutarde', 'à la moutarde', [['moutarde', 0], ['cremeliq', 40]], 'Ajouter la crème et la moutarde, laisser épaissir 2 min.'], ['creme', 'à la crème', [['cremeliq', 50]], 'Ajouter la crème et laisser réduire 3 min.'], ['tomate', 'à la tomate', [['tomconc', 100]], 'Ajouter les tomates et laisser mijoter 8 min.']].forEach(sc => pick(['poulet', 'dinde', 'porc', 'boeuf', 'tofu'], P).forEach(p => pick(['poivron', 'courgette', 'champi', 'haricotvert'], V).forEach(v => {
    add('Sauté ' + p[4] + ' ' + v[2] + ' ' + sc[1], 25, 'p', ['rapide', sc[0] === 'miel-soja' ? 'monde' : 'classique'], [ing(p), ing(v), ['riz', 70], ['oignon', .25]].concat(sc[2]),
      ['Lancer la cuisson du riz.', 'Couper ' + p[3] + ' en lanières et le saisir à feu vif 5 min, réserver.', 'Faire revenir l’oignon et ' + v[3] + ' 6 min.', 'Remettre ' + p[3] + ', ' + sc[3].charAt(0).toLowerCase() + sc[3].slice(1), 'Servir avec le riz.'], 'saute');
  })));
  // 14. Papillotes de poisson
  pick(['saumon', 'cabillaud', 'colin'], P).forEach(p => pick(['poireau', 'courgette', 'tomate', 'epinard', 'carotte'], V).forEach(v => [['citron', 'au citron'], ['basilic', 'au basilic'], ['coriandre', 'à la coriandre']].forEach(h => {
    add('Papillote ' + p[4] + ' ' + v[2] + ' ' + h[1], 30, 'p', ['leger'], [ing(p), ing(v), [h[0], h[0] === 'citron' ? .25 : .15], ['riz', 60], ['huile', 0]],
      ['Préchauffer le four à 200 °C et lancer la cuisson du riz.', 'Couper ' + v[3] + ' en fines lamelles.', 'Déposer chaque portion sur une feuille de papier cuisson : légumes, poisson, ' + (h[0] === 'citron' ? 'rondelles de citron' : h[0] + ' ciselé') + ', sel, poivre, filet d’huile.', 'Fermer hermétiquement et cuire 15 à 18 min.', 'Ouvrir les papillotes à table et servir avec le riz.'], 'papillote');
  })));
  // 15. Brochettes
  pick(['poulet', 'dinde', 'boeuf', 'crevette', 'tofu'], P).forEach(p => [['citron', 'au citron', [['citron', .5]]], ['paprika', 'au paprika', [['epices', 0]]], ['miel-soja', 'miel et soja', [['miel', 0], ['soja', 0]]], ['curry', 'au curry', [['epices', 0], ['yaourt', 30]]], ['herbes', 'aux herbes', [['basilic', .15], ['citron', .25]]]].forEach(m => {
    add('Brochettes ' + p[4] + ' ' + m[1], 35, 'p', ['classique', 'enfants'], [ing(p, 1.1), ['poivron', .5], ['oignon', .3], ['semoule', 70]].concat(m[2]),
      ['Couper ' + p[3] + ' en cubes et les mariner 15 min avec la marinade ' + m[1].replace(/^(au|aux|à la) /, '') + ' et un filet d’huile.', 'Préparer la semoule.', 'Enfiler sur des piques en alternant avec le poivron et l’oignon.', 'Cuire 10 à 12 min à la plancha, à la poêle ou au four (grill), en retournant.', 'Servir avec la semoule.'], 'brochette');
  }));
  // 16. Bowls de céréales
  [['quinoa', 'Bowl de quinoa'], ['boulgour', 'Bowl de boulgour']].forEach(b => pick(['poischiche', 'feta', 'poulet', 'saumon', 'oeuf', 'tofu'], P).forEach(p => pick(['avocat', 'concombre', 'tomate', 'betterave', 'patdouce'], V).forEach(v => {
    add(b[1] + ' ' + p[2] + ' et ' + v[2], 25, 'p', ['leger'], [[b[0], 65], ing(p, p[0] === 'oeuf' ? .5 : .9), ing(v, .7), ['citron', .25], ['huile', 0], ['roquette', 25]],
      ['Cuire ' + (b[0] === 'quinoa' ? 'le quinoa 12 min' : 'le boulgour 10 min') + ' et le laisser tiédir.', 'Préparer ' + p[3] + ' (cuire si besoin) et ' + v[3] + '.', 'Assaisonner avec le jus de citron et l’huile.', 'Dresser dans des bols sur un lit de roquette.'], 'bowl');
  })));
  // 17. Moules
  [['marinière', 'marinières', [['oignon', .3], ['persil', .2]]], ['crème', 'à la crème', [['cremeliq', 50], ['echalote', 20]]], ['curry', 'au curry', [['coco', 60], ['epices', 0]]], ['chorizo', 'au chorizo', [['chorizo', 25], ['tomconc', 60]]]].forEach(m => {
    add('Moules ' + m[1] + ' et frites', 40, 'p', ['classique'], [['moules', 450], ['pdt', 220]].concat(m[2]),
      ['Gratter et rincer les moules, jeter celles qui restent ouvertes.', 'Préparer les frites au four : 30 min à 220 °C.', 'Faire revenir la garniture aromatique dans un grand faitout.', 'Ajouter les moules, couvrir et cuire 6 à 8 min à feu vif en secouant : elles doivent toutes s’ouvrir.', 'Servir aussitôt avec les frites.'], 'moules');
  });
  // 18. Polentas
  [['champi', 'aux champignons'], ['tomate', 'à la tomate et mozzarella'], ['saucisse', 'et saucisses'], ['poivron', 'aux poivrons'], ['chevre', 'au chèvre']].forEach(x => {
    add('Polenta crémeuse ' + x[1], 25, 'p', ['reconfort', 'monde'], [['polenta', 80], ['lait', 100], ['parmesan', 15], [x[0], x[0] === 'saucisse' ? 120 : x[0] === 'chevre' ? 40 : x[0] === 'poivron' ? .5 : 130]].concat(x[0] === 'tomate' ? [['mozza', 50]] : []),
      ['Porter à ébullition 30 cl d’eau salée et le lait.', 'Verser la polenta en pluie en fouettant, cuire 5 min en remuant.', 'Incorporer le parmesan.', 'Préparer la garniture à la poêle pendant ce temps.', 'Servir la polenta crémeuse surmontée de la garniture.'], 'polenta');
  });

  /* ===================== ENTRÉES ===================== */
  const pairs = a => a.flatMap((x, i) => a.slice(i + 1).map(y => [x, y]));
  pairs(['carotte', 'courgette', 'butternut', 'poireau', 'brocoli', 'choufleur', 'patdouce', 'celeri', 'petitpois']).forEach(([a, b]) => {
    add('Soupe ' + V[a][4] + ' et ' + V[b][4].replace(/^de /, '').replace(/^d’/, ''), 35, 'e', ['leger', 'reconfort'], [ing(V[a], .9), ing(V[b], .9), ['pdt', 60], ['oignon', .25], ['bouillon', 0], ['cremeliq', 15]],
      ['Éplucher et couper ' + V[a][3] + ', ' + V[b][3] + ', la pomme de terre et l’oignon.', 'Faire revenir l’oignon 3 min, ajouter les légumes et couvrir de bouillon.', 'Cuire 25 min à frémissement.', 'Mixer finement avec la crème, rectifier l’assaisonnement.'], 'soupe');
  });
  [['salade', .25, 'Salade verte'], ['roquette', 35, 'Salade de roquette'], ['chou', .15, 'Coleslaw'], ['carotte', 120, 'Carottes râpées'], ['betterave', 120, 'Salade de betteraves'], ['tomate', 150, 'Salade de tomates']].forEach(b => pick(['feta', 'chevre', 'mozza', 'oeuf', 'saumonfume', 'jamboncru', 'fraisfrom'], P).forEach(x => [['vinaigrette', 'vinaigrette', [['huile', 0], ['vinaigre', 0], ['moutarde', 0]]], ['miel-moutarde', 'sauce miel-moutarde', [['miel', 0], ['moutarde', 0], ['huile', 0]]]].forEach(d => {
    add(b[2] + ' ' + x[2] + ', ' + d[1], 15, 'e', ['leger', 'rapide'], [[b[0], b[1]], ing(x, x[0] === 'oeuf' ? .5 : .7)].concat(d[2]),
      ['Préparer ' + (b[0] === 'carotte' ? 'les carottes en les râpant finement' : b[0] === 'chou' ? 'le chou en l’émincant très finement' : b[0] === 'tomate' ? 'les tomates en rondelles' : b[0] === 'betterave' ? 'les betteraves en dés' : 'la salade : la laver et l’essorer') + '.', 'Préparer la ' + d[1] + ' dans le fond du saladier.', 'Ajouter ' + x[3] + (x[0] === 'oeuf' ? ' durs (10 min dans l’eau bouillante) coupés en quartiers' : '') + '.', 'Mélanger au dernier moment et servir frais.'], 'salade');
  })));
  [['tomate', 'Gaspacho de tomates'], ['concombre', 'Gaspacho de concombre à la menthe'], ['poivron', 'Gaspacho de poivrons'], ['melon', 'Gaspacho de melon'], ['betterave', 'Gaspacho de betterave']].forEach(g => {
    add(g[1], 15, 'e', ['leger', 'rapide'], [[g[0], g[0] === 'melon' ? .3 : g[0] === 'poivron' ? .7 : g[0] === 'concombre' ? .5 : 200], ['tomate', g[0] === 'tomate' ? 100 : 60], ['concombre', .15], ['huile', 0], ['vinaigre', 0]].concat(g[0] === 'concombre' ? [['menthe', .15], ['yaourt', 40]] : []),
      ['Couper tous les légumes en morceaux.', 'Mixer longuement avec un filet d’huile, un trait de vinaigre, sel et poivre.', 'Réserver au frais au moins 1 h.', 'Servir bien froid dans des verres.'], 'gaspacho');
  });
  [['avocat', 'crevette', 'Verrine avocat-crevettes'], ['betterave', 'fraisfrom', 'Verrine betterave et fromage frais'], ['concombre', 'yaourt', 'Verrine concombre, yaourt et menthe'], ['tomate', 'mozza', 'Verrine tomate-mozzarella au basilic'], ['saumonfume', 'fraisfrom', 'Verrine saumon fumé et fromage frais'], ['melon', 'jamboncru', 'Verrine melon et jambon cru'], ['mangue', 'crevette', 'Verrine mangue et crevettes'], ['avocat', 'saumonfume', 'Verrine avocat et saumon fumé']].forEach(v => {
    add(v[2], 15, 'e', ['leger', 'rapide'], [[v[0], { avocat: .4, betterave: 80, concombre: .25, tomate: 100, saumonfume: 30, melon: .25, mangue: .3 }[v[0]]], [v[1], { crevette: 50, fraisfrom: 30, yaourt: 60, mozza: 40, jamboncru: 20 }[v[1]]], ['citron', .15]].concat(v[2].includes('menthe') ? [['menthe', .1]] : v[2].includes('basilic') ? [['basilic', .1]] : []),
      ['Couper les ingrédients en petits dés.', 'Assaisonner de citron, sel et poivre.', 'Monter en couches dans des verrines.', 'Réserver au frais jusqu’au service.'], 'verrine');
  });
  pick(['epinard', 'champi', 'tomate', 'poireau', 'courgette', 'poivron'], V).forEach(v => {
    add('Œufs cocotte ' + v[2], 20, 'e', ['rapide'], [['oeuf', 1], ing(v, .4), ['cremeliq', 20], ['baguette', .15]], ['Préchauffer le four à 180 °C.', 'Faire revenir ' + v[3] + ' et les répartir dans des ramequins.', 'Casser un œuf par ramequin, ajouter une cuillère de crème.', 'Cuire au bain-marie 10 à 12 min : le blanc doit être pris, le jaune coulant.', 'Servir avec des mouillettes.'], 'oeufs');
  });
  [['tomate', 'basilic', 'Bruschetta tomate et basilic'], ['chevre', 'miel', 'Toasts chèvre et miel'], ['champi', 'ail', 'Bruschetta aux champignons'], ['saumonfume', 'fraisfrom', 'Toasts saumon fumé et fromage frais'], ['poivron', 'feta', 'Bruschetta poivrons et feta'], ['avocat', 'citron', 'Toasts à l’avocat']].forEach(b => {
    add(b[2], 15, 'e', ['rapide'], [['baguette', .25], [b[0], { tomate: 100, chevre: 40, champi: 80, saumonfume: 30, poivron: .3, avocat: .4 }[b[0]]], [b[1], { basilic: .1, miel: 0, ail: .5, fraisfrom: 30, feta: 30, citron: .15 }[b[1]]], ['huile', 0]],
      ['Couper la baguette en tranches et les griller.', 'Préparer la garniture en petits morceaux.', 'Garnir les tartines, arroser d’un filet d’huile.', 'Servir aussitôt.'], 'toast');
  });
  /* ===================== APÉROS ===================== */
  [['poischiche', 'Houmous', [['poischiche', 80], ['citron', .25], ['ail', .5], ['huile', 0]], 'Mixer les pois chiches avec le citron, l’ail, l’huile et un peu d’eau jusqu’à obtenir une crème lisse.'], ['avocat', 'Guacamole', [['avocat', .6], ['citron', .25], ['tomate', 40], ['oignon', .1], ['coriandre', .1]], 'Écraser les avocats avec le citron, ajouter la tomate et l’oignon en petits dés, la coriandre.'],
    ['yaourt', 'Tzatziki', [['yaourt', 80], ['concombre', .2], ['ail', .3], ['menthe', .1]], 'Râper le concombre, le presser, le mélanger au yaourt avec l’ail et la menthe.'], ['aubergine', 'Caviar d’aubergine', [['aubergine', 150], ['citron', .2], ['ail', .5], ['huile', 0]], 'Rôtir l’aubergine 40 min à 200 °C, récupérer la chair et l’écraser avec le citron, l’ail et l’huile.'],
    ['olive', 'Tapenade', [['olive', 40], ['huile', 0], ['ail', .3]], 'Mixer les olives dénoyautées avec l’ail et l’huile.'], ['thon', 'Rillettes de thon', [['thon', 50], ['fraisfrom', 30], ['citron', .15]], 'Écraser le thon avec le fromage frais et le citron, poivrer.']].forEach(d => [['carotte', 'bâtonnets de carottes'], ['concombre', 'bâtonnets de concombre'], ['baguette', 'pain grillé']].forEach(c => {
    add(d[1] + ' et ' + c[1], 15, 'a', ['rapide'], d[2].concat([[c[0], c[0] === 'carotte' ? 60 : c[0] === 'concombre' ? .2 : .2]]),
      [d[3], 'Couper ' + c[1] + '.', 'Servir frais dans un petit bol avec les ' + c[1].replace(/^pain grillé$/, 'tartines') + ' autour.'], 'dip');
  }));
  [['chevre', 'Feuilletés au chèvre'], ['saumonfume', 'Feuilletés au saumon'], ['champi', 'Feuilletés aux champignons'], ['epinard', 'Feuilletés épinards et feta'], ['jambon', 'Feuilletés jambon-fromage'], ['tomate', 'Feuilletés tomate-mozzarella'], ['merguez', 'Feuilletés aux merguez']].forEach(f => {
    add(f[1], 30, 'a', ['enfants'], [['feuilletee', .25], [f[0], { chevre: 30, saumonfume: 25, champi: 60, epinard: 60, jambon: 30, tomate: 50, merguez: 50 }[f[0]]], ['oeuf', .2]].concat(f[0] === 'epinard' ? [['feta', 25]] : f[0] === 'jambon' ? [['emmental', 20]] : f[0] === 'tomate' ? [['mozza', 25]] : []),
      ['Préchauffer le four à 200 °C.', 'Découper la pâte en carrés ou en bandes.', 'Garnir et refermer, dorer à l’œuf battu.', 'Cuire 15 à 18 min jusqu’à ce qu’ils soient bien gonflés et dorés.'], 'feuillete');
  });
  [['tomate', 'mozza', 'Brochettes tomate-mozzarella'], ['melon', 'jamboncru', 'Brochettes melon et jambon cru'], ['concombre', 'feta', 'Brochettes concombre et feta'], ['chorizo', 'raclette', 'Bouchées chorizo-fromage']].forEach(b => {
    add(b[2], 10, 'a', ['rapide', 'enfants'], [[b[0], { tomate: 80, melon: .2, concombre: .2, chorizo: 25 }[b[0]]], [b[1], { mozza: 50, jamboncru: 20, feta: 30, raclette: 30 }[b[1]]], ['basilic', .05]], ['Couper en cubes ou en billes.', 'Piquer en alternant sur des petites piques.', 'Garder au frais jusqu’au service.'], 'brochette-apero');
  });
  add('Nachos gratinés au fromage', 15, 'a', ['enfants', 'monde'], [['nachos', 50], ['emmental', 30], ['tomate', 40], ['avocat', .2]], ['Préchauffer le four à 200 °C.', 'Étaler les chips dans un plat, parsemer de fromage et de tomate.', 'Gratiner 6 min.', 'Servir avec du guacamole.'], 'nachos');

  /* ===================== DESSERTS ===================== */
  const FR = { pomme: ['pomme', .7, 'aux pommes', 'les pommes', 'pomme'], poire: ['poire', .7, 'aux poires', 'les poires', 'poire'], banane: ['banane', .7, 'à la banane', 'la banane', 'banane'], fruitsrouges: ['fruitsrouges', 80, 'aux fruits rouges', 'les fruits rouges', 'fruits rouges'],
    ananas: ['ananas', .2, 'à l’ananas', 'l’ananas', 'ananas'], mangue: ['mangue', .3, 'à la mangue', 'la mangue', 'mangue'], fraise: ['fraise', 90, 'aux fraises', 'les fraises', 'fraises'], kiwi: ['kiwi', 1, 'aux kiwis', 'les kiwis', 'kiwi'], orange: ['orange', .6, 'à l’orange', 'l’orange', 'orange'] };
  const F = k => FR[k];
  const fruitsC = ['pomme', 'poire', 'banane', 'fruitsrouges', 'ananas', 'mangue', 'fraise'];
  fruitsC.forEach(a => add('Crumble ' + F(a)[2], 45, 's', ['reconfort', 'classique'], [ing(F(a), 1.1), ['farine', 35], ['beurre', 0], ['sucre', 0], ['amande', 10]],
    ['Préchauffer le four à 180 °C.', 'Couper ' + F(a)[3] + ' en morceaux et les répartir dans un plat.', 'Sabler du bout des doigts la farine, le sucre, la poudre d’amande et le beurre froid.', 'Émietter sur les fruits et cuire 30 min jusqu’à ce que le dessus soit doré.', 'Servir tiède, éventuellement avec une boule de glace.'], 'crumble'));
  pairs(fruitsC).forEach(([a, b]) => add('Crumble ' + F(a)[4] + '-' + F(b)[4], 45, 's', ['reconfort'], [ing(F(a), .6), ing(F(b), .6), ['farine', 35], ['beurre', 0], ['sucre', 0], ['amande', 10]],
    ['Préchauffer le four à 180 °C.', 'Couper les fruits en morceaux et les mélanger dans un plat.', 'Sabler la farine, le sucre, la poudre d’amande et le beurre froid.', 'Recouvrir les fruits et cuire 30 min.', 'Servir tiède.'], 'crumble'));
  [['pomme', 'Tarte aux pommes'], ['poire', 'Tarte aux poires amandine'], ['fraise', 'Tarte aux fraises'], ['banane', 'Tarte banane-chocolat'], ['ananas', 'Tarte à l’ananas'], ['fruitsrouges', 'Tarte aux fruits rouges'], ['orange', 'Tarte à l’orange']].forEach(t => {
    add(t[1], 60, 's', ['classique'], [['brisee', .17], ing(F(t[0]), .9), ['oeuf', .4], ['sucre', 0], ['cremeliq', 20]].concat(t[1].includes('amandine') ? [['amande', 20]] : t[1].includes('chocolat') ? [['chocolat', 20]] : []),
      ['Préchauffer le four à 180 °C.', 'Foncer un moule avec la pâte et la piquer.', 'Disposer ' + F(t[0])[3] + ' en tranches ou entiers.', 'Fouetter l’œuf avec le sucre et la crème, verser sur les fruits.', 'Cuire 35 à 40 min, laisser tiédir avant de démouler.'], 'tarte');
  });
  ['pomme', 'poire', 'fruitsrouges', 'banane', 'mangue', 'ananas'].forEach(a => add('Clafoutis ' + F(a)[2], 45, 's', ['classique'], [ing(F(a), .8), ['oeuf', .7], ['lait', 60], ['farine', 15], ['sucre', 0]],
    ['Préchauffer le four à 180 °C et beurrer un plat.', 'Répartir ' + F(a)[3] + ' dans le plat.', 'Fouetter les œufs avec le sucre, la farine puis le lait.', 'Verser sur les fruits et cuire 35 min jusqu’à ce que ce soit pris et doré.'], 'clafoutis'));
  [['nature', 'nature', []], ['citron', 'au citron', [['citron', .25]]], ['chocolat', 'au chocolat', [['chocolat', 25]]], ['pomme', 'aux pommes', [['pomme', .4]]], ['poire', 'aux poires', [['poire', .4]]], ['banane', 'à la banane', [['banane', .4]]], ['fruitsrouges', 'aux fruits rouges', [['fruitsrouges', 40]]], ['coco', 'à la noix de coco', [['cocorapee', 15]]], ['orange', 'à l’orange', [['orange', .25]]]].forEach(g => {
    add('Gâteau au yaourt ' + g[1], 50, 's', ['enfants', 'classique'], [['yaourt', 30], ['farine', 50], ['oeuf', .5], ['sucre', 0], ['huile', 0], ['levure', 0]].concat(g[2]),
      ['Préchauffer le four à 180 °C et huiler un moule.', 'Mélanger le yaourt, le sucre et les œufs (le pot de yaourt sert de mesure : 2 pots de sucre, 3 de farine, ½ d’huile).', 'Ajouter la farine, la levure et l’huile' + (g[2].length ? ', puis ' + (g[0] === 'chocolat' ? 'le chocolat fondu' : g[0] === 'citron' || g[0] === 'orange' ? 'le zeste et le jus' : g[0] === 'coco' ? 'la noix de coco' : 'les fruits en dés') : '') + '.', 'Cuire 35 min : la lame d’un couteau doit ressortir sèche.'], 'gateau');
  });
  [['chocolat', 'au chocolat', [['chocolat', 20]]], ['fruitsrouges', 'aux fruits rouges', [['fruitsrouges', 35]]], ['banane', 'à la banane', [['banane', .3]]], ['pomme', 'pomme-cannelle', [['pomme', .3], ['cannelle', 0]]], ['citron', 'au citron', [['citron', .2]]], ['coco', 'à la noix de coco', [['cocorapee', 12]]]].forEach(m => {
    add('Muffins ' + m[1], 35, 's', ['enfants'], [['farine', 45], ['oeuf', .4], ['lait', 30], ['sucre', 0], ['beurre', 0], ['levure', 0]].concat(m[2]),
      ['Préchauffer le four à 180 °C.', 'Mélanger d’un côté la farine, le sucre et la levure, de l’autre les œufs, le lait et le beurre fondu.', 'Réunir sans trop mélanger, incorporer la garniture.', 'Remplir des moules aux deux tiers et cuire 20 min.'], 'muffin');
  });
  [['chocolat', 'aux pépites de chocolat', [['chocolat', 25]]], ['noix', 'aux noix', [['noix', 15]]], ['coco', 'à la noix de coco', [['cocorapee', 12]]], ['avoine', 'à l’avoine et au chocolat', [['avoine', 20], ['chocolat', 15]]]].forEach(c => {
    add('Cookies ' + c[1], 30, 's', ['enfants'], [['farine', 40], ['beurre', 0], ['sucre', 0], ['oeuf', .25], ['levure', 0]].concat(c[2]),
      ['Préchauffer le four à 180 °C.', 'Mélanger le beurre mou et le sucre, ajouter l’œuf.', 'Incorporer la farine, la levure puis la garniture.', 'Former des petits tas espacés sur une plaque et cuire 10 à 12 min : ils durcissent en refroidissant.'], 'cookie');
  });
  [['nature', 'Mousse au chocolat', []], ['orange', 'Mousse au chocolat et à l’orange', [['orange', .2]]], ['coco', 'Mousse chocolat-coco', [['cocorapee', 8]]], ['menthe', 'Mousse au chocolat et à la menthe', [['menthe', .05]]]].forEach(m => {
    add(m[1], 20, 's', ['classique'], [['chocolat', 40], ['oeuf', 1], ['sucre', 0]].concat(m[2]),
      ['Faire fondre le chocolat au bain-marie.', 'Séparer les blancs des jaunes, mélanger les jaunes au chocolat tiédi.', 'Monter les blancs en neige ferme avec une pincée de sel et le sucre.', 'Incorporer délicatement les blancs au chocolat en soulevant la masse.', 'Réserver au moins 3 h au frais.'], 'mousse');
  });
  ['fruitsrouges', 'fraise', 'mangue', 'ananas', 'banane'].forEach(a => add('Tiramisu ' + F(a)[2], 25, 's', ['classique'], [['mascarpone', 60], ['oeuf', .5], ['biscuit', 25], ing(F(a), .7), ['sucre', 0]],
    ['Fouetter les jaunes avec le sucre, ajouter le mascarpone.', 'Monter les blancs en neige et les incorporer délicatement.', 'Tremper rapidement les biscuits dans un sirop léger et les disposer dans des verres.', 'Alterner biscuits, crème et ' + F(a)[3] + ' en morceaux.', 'Réserver 4 h au frais.'], 'tiramisu'));
  [['fruitsrouges', 'coulis de fruits rouges'], ['fraise', 'coulis de fraises'], ['mangue', 'coulis de mangue'], ['ananas', 'ananas rôti'], ['kiwi', 'kiwi'], ['chocolat', 'sauce chocolat']].forEach(p => {
    add('Panna cotta, ' + p[1], 20, 's', ['classique'], [['cremeliq', 100], ['sucre', 0], ['vanille', 0], [p[0], p[0] === 'chocolat' ? 15 : p[0] === 'kiwi' ? .7 : p[0] === 'mangue' ? .3 : p[0] === 'ananas' ? .15 : 60]],
      ['Chauffer la crème avec le sucre et la vanille sans la faire bouillir.', 'Ajouter un peu de gélifiant (agar-agar ou gélatine) et bien mélanger.', 'Verser dans des verrines et réserver 4 h au frais.', 'Préparer le ' + p[1] + ' et en napper les verrines au moment de servir.'], 'pannacotta');
  });
  [['vanille', 'à la vanille', [['vanille', 0]]], ['cannelle', 'à la cannelle', [['cannelle', 0]]], ['coco', 'au lait de coco', [['coco', 60]]], ['chocolat', 'au chocolat', [['chocolat', 15]]], ['orange', 'à l’orange', [['orange', .2]]]].forEach(r => {
    add('Riz au lait ' + r[1], 45, 's', ['reconfort', 'classique'], [['riz', 30], ['lait', 200], ['sucre', 0]].concat(r[2]),
      ['Porter le lait à frémissement avec le sucre et l’arôme.', 'Verser le riz et cuire 35 à 40 min à feu très doux en remuant souvent.', 'Le riz doit être fondant et crémeux.', 'Servir tiède ou froid.'], 'rizaulait');
    add('Gâteau de semoule ' + r[1], 40, 's', ['reconfort'], [['semoule', 25], ['lait', 200], ['oeuf', .4], ['sucre', 0]].concat(r[2]),
      ['Chauffer le lait avec le sucre et l’arôme.', 'Verser la semoule en pluie et cuire 5 min en remuant.', 'Hors du feu, ajouter les œufs battus.', 'Verser dans un moule et cuire 20 min à 180 °C. Servir froid.'], 'semoule');
  });
  const tri = ['pomme', 'poire', 'banane', 'kiwi', 'orange', 'ananas', 'mangue', 'fraise'];
  tri.forEach((a, i) => [tri[(i + 1) % 8], tri[(i + 3) % 8], tri[(i + 5) % 8]].forEach(b => { const c = tri[(i + 6) % 8]; if (b === c) return;
    add('Salade de fruits ' + F(a)[4] + ', ' + F(b)[4] + ' et ' + F(c)[4], 15, 's', ['leger', 'rapide'], [ing(F(a), .5), ing(F(b), .5), ing(F(c), .5), ['menthe', .05], ['sucre', 0]],
      ['Éplucher et couper tous les fruits en dés.', 'Mélanger avec un trait de jus de citron ou d’orange et un peu de sucre.', 'Parsemer de menthe ciselée et servir bien frais.'], 'saladefruits'); }));
  ['pomme', 'poire', 'banane', 'ananas', 'mangue'].forEach(a => [['miel', 'au miel'], ['cannelle', 'à la cannelle'], ['vanille', 'à la vanille']].forEach(s => add(F(a)[4].charAt(0).toUpperCase() + F(a)[4].slice(1) + (a === 'ananas' || a === 'mangue' ? ' rôtie ' : a === 'banane' ? ' poêlée ' : ' rôtie ') + s[1], 20, 's', ['leger'], [ing(F(a), .8), [s[0], 0], ['beurre', 0], ['sucre', 0]],
    ['Couper les fruits en quartiers ou en tranches épaisses.', 'Les dorer dans une poêle avec le beurre et le sucre, 6 à 8 min.', 'Ajouter ' + (s[0] === 'miel' ? 'le miel' : s[0] === 'cannelle' ? 'la cannelle' : 'le sucre vanillé') + ' et laisser caraméliser 1 min.', 'Servir chaud, avec une boule de glace si vous aimez.'], 'fruitschauds')));
  [['fromblanc', 'fromage blanc'], ['mascarpone', 'crème mascarpone']].forEach(c => fruitsC.concat(['kiwi']).forEach(a => add('Verrine ' + F(a)[4] + ', ' + c[1] + ' et biscuits', 15, 's', ['rapide'], [[c[0], c[0] === 'fromblanc' ? 100 : 50], ing(F(a), .6), ['biscuit', 15], ['sucre', 0]],
    ['Émietter les biscuits au fond des verrines.', 'Fouetter le ' + c[1] + ' avec un peu de sucre.', 'Alterner crème et ' + F(a)[3] + ' en dés.', 'Réserver au frais.'], 'verrine-dessert')));
  [['nature', 'Brownie', []], ['noix', 'Brownie aux noix', [['noix', 10]]], ['fruitsrouges', 'Brownie aux fruits rouges', [['fruitsrouges', 30]]], ['banane', 'Brownie à la banane', [['banane', .3]]]].forEach(b => add(b[1], 40, 's', ['enfants'], [['chocolat', 35], ['beurre', 0], ['sucre', 0], ['oeuf', .5], ['farine', 15]].concat(b[2]),
    ['Préchauffer le four à 180 °C.', 'Faire fondre le chocolat avec le beurre.', 'Ajouter le sucre, les œufs puis la farine' + (b[2].length ? ' et la garniture' : '') + '.', 'Cuire 20 à 25 min : le centre doit rester fondant.'], 'brownie'));
  add('Fondant au chocolat', 35, 's', ['classique'], [['chocolat', 40], ['beurre', 0], ['sucre', 0], ['oeuf', .6], ['farine', 8]], ['Préchauffer le four à 180 °C.', 'Faire fondre le chocolat et le beurre.', 'Fouetter les œufs et le sucre, ajouter le chocolat puis la farine.', 'Cuire 20 min dans un moule beurré : le cœur reste coulant.'], 'fondant');
  [['sucre', 'au sucre', [['sucre', 0]]], ['chocolat', 'au chocolat', [['chocolat', 15]]], ['confiture', 'à la confiture', [['confiture', 25]]], ['banane', 'banane-chocolat', [['banane', .4], ['chocolat', 10]]], ['pomme', 'aux pommes caramélisées', [['pomme', .5], ['sucre', 0]]], ['citron', 'citron-sucre', [['citron', .2], ['sucre', 0]]]].forEach(c => add('Crêpes ' + c[1], 30, 's', ['enfants', 'classique'], [['farine', 50], ['oeuf', .5], ['lait', 100], ['beurre', 0]].concat(c[2]),
    ['Mélanger la farine et les œufs, ajouter le lait petit à petit pour éviter les grumeaux.', 'Laisser reposer la pâte 30 min si possible.', 'Cuire les crêpes dans une poêle beurrée bien chaude, 1 min par face.', 'Garnir ' + c[1].replace(/^(au|aux|à la) /, m => 'de ' + m.slice(m.indexOf(' ') + 1)) + ' et servir.'], 'crepe'));
  ['fruitsrouges', 'chocolat', 'ananas', 'banane', 'mangue', 'fraise'].forEach(a => add('Coupe glacée ' + (a === 'chocolat' ? 'au chocolat chaud' : FR[a][2]), 10, 's', ['rapide', 'enfants'], [['glace', 120], [a, a === 'chocolat' ? 20 : FR[a][1] * .6]],
    ['Préparer la garniture (' + (a === 'chocolat' ? 'faire fondre le chocolat avec un peu de crème' : 'couper les fruits') + ').', 'Disposer deux boules de glace par coupe.', 'Napper et servir aussitôt.'], 'coupe'));
  ['pomme', 'poire', 'banane', 'fruitsrouges', 'mangue'].forEach((a, i, arr) => [null, arr[(i + 1) % 5]].forEach(b => add('Compote ' + (b ? F(a)[4] + '-' + F(b)[4] : F(a)[2].replace(/^(aux|à la) /, 'de ')), 25, 's', ['leger', 'enfants'], [ing(F(a), b ? .6 : 1.1)].concat(b ? [ing(F(b), .6)] : []).concat([['sucre', 0], ['cannelle', 0]]),
    ['Éplucher et couper les fruits.', 'Les cuire à couvert avec un fond d’eau 15 à 20 min.', 'Écraser ou mixer selon la texture voulue.', 'Servir tiède ou froid.'], 'compote')));

  [['nature', 'nature', []], ['citron', 'au citron', [['citron', .25]]], ['chocolat', 'au chocolat', [['chocolat', 20]]], ['pomme', 'aux pommes', [['pomme', .4]]], ['orange', 'à l’orange', [['orange', .25]]], ['marbre', 'marbré au chocolat', [['chocolat', 15]]]].forEach(q => add('Quatre-quarts ' + q[1], 60, 's', ['classique', 'enfants'], [['oeuf', .5], ['farine', 30], ['beurre', 0], ['sucre', 0], ['levure', 0]].concat(q[2]),
    ['Préchauffer le four à 170 °C et beurrer un moule à cake.', 'Peser les œufs : il faut le même poids de beurre, de sucre et de farine.', 'Fouetter le beurre mou et le sucre, ajouter les œufs un à un, puis la farine et la levure.', (q[2].length ? 'Incorporer ' + q[1].replace(/^(au|aux|à l’|marbré au) /, m => m.startsWith('marbré') ? 'le chocolat fondu dans la moitié de la pâte, puis alterner les deux pâtes' : 'la garniture ') + '.' : 'Bien lisser la pâte.'), 'Cuire 45 à 50 min, laisser refroidir avant de démouler.'], 'quatrequarts'));
  [['nature', 'nature', []], ['chocolat', 'au chocolat', [['cacao', 5]]], ['citron', 'au citron', [['citron', .15]]], ['cannelle', 'à la cannelle', [['cannelle', 0]]]].forEach(q => add('Sablés ' + q[1], 35, 's', ['enfants'], [['farine', 40], ['beurre', 0], ['sucre', 0], ['oeuf', .15]].concat(q[2]),
    ['Sabler la farine et le beurre froid du bout des doigts.', 'Ajouter le sucre, l’œuf et l’arôme, former une boule sans trop travailler.', 'Étaler sur 5 mm, découper à l’emporte-pièce.', 'Cuire 12 min à 180 °C : les bords doivent juste blondir.'], 'sable'));
  [['jambon', 'au jambon'], ['chorizo', 'au chorizo'], ['chevre', 'au chèvre'], ['champi', 'aux champignons'], ['olive', 'aux olives'], ['thon', 'au thon']].forEach(m => add('Mini-pizzas ' + m[1], 25, 'a', ['enfants'], [['pizza', .3], ['tomconc', 40], ['mozza', 30], [m[0], { jambon: 25, chorizo: 20, chevre: 25, champi: 40, olive: 15, thon: 30 }[m[0]]]],
    ['Préchauffer le four à 220 °C.', 'Découper des petits disques dans la pâte à pizza.', 'Garnir de tomate, de mozzarella et de la garniture.', 'Cuire 10 à 12 min et servir chaud.'], 'minipizza'));
  [['saumonfume', 'au saumon fumé'], ['jambon', 'au jambon'], ['poulet', 'au poulet'], ['thon', 'au thon'], ['avocat', 'à l’avocat'], ['poivron', 'aux poivrons grillés']].forEach(m => add('Roulés de tortilla ' + m[1], 15, 'a', ['rapide'], [['tortilla', 1], ['fraisfrom', 35], [m[0], { saumonfume: 25, jambon: 30, poulet: 40, thon: 30, avocat: .3, poivron: .3 }[m[0]]], ['roquette', 10]],
    ['Tartiner les tortillas de fromage frais.', 'Répartir la garniture et quelques feuilles de roquette.', 'Rouler serré, filmer et réserver 30 min au frais.', 'Couper en tronçons de 2 cm et piquer de cure-dents.'], 'roule'));
  [['nature', 'Œufs mimosa', []], ['thon', 'Œufs mimosa au thon', [['thon', 20]]], ['saumonfume', 'Œufs mimosa au saumon fumé', [['saumonfume', 15]]], ['avocat', 'Œufs mimosa à l’avocat', [['avocat', .2]]]].forEach(m => add(m[1], 25, 'e', ['classique'], [['oeuf', 1.5], ['moutarde', 0], ['huile', 0], ['salade', .15]].concat(m[2]),
    ['Cuire les œufs 10 min dans l’eau bouillante, les refroidir et les écaler.', 'Les couper en deux et prélever les jaunes.', 'Préparer une petite mayonnaise (jaune, moutarde, huile), y mélanger la moitié des jaunes cuits' + (m[2].length ? ' et la garniture' : '') + '.', 'Garnir les blancs, émietter le reste des jaunes par-dessus et servir sur la salade.'], 'oeufs'));
  [['semoule', 'Taboulé'], ['boulgour', 'Taboulé libanais au boulgour'], ['quinoa', 'Taboulé de quinoa']].forEach(b => [['menthe', 'à la menthe', [['menthe', .15]]], ['tomate', 'tomate-concombre', [['tomate', 60], ['concombre', .15]]], ['poivron', 'aux poivrons', [['poivron', .3]]], ['feta', 'à la feta', [['feta', 30]]], ['poischiche', 'aux pois chiches', [['poischiche', 50]]]].forEach(v => add(b[1] + ' ' + v[1], 20, 'e', ['leger', 'monde'], [[b[0], 45], ['citron', .3], ['persil', .15], ['huile', 0]].concat(v[2]),
    [b[0] === 'semoule' ? 'Hydrater la semoule avec la même quantité d’eau froide citronnée, 30 min.' : 'Cuire ' + (b[0] === 'quinoa' ? 'le quinoa 12 min' : 'le boulgour 10 min') + ' et le refroidir.', 'Ciseler le persil et couper les légumes en petits dés.', 'Mélanger le tout avec le jus de citron et l’huile, saler, poivrer.', 'Réserver au frais au moins 1 h avant de servir.'], 'taboule')));
  /* ===================== PETITS-DÉJEUNERS ===================== */
  const FD = ['banane', 'pomme', 'fruitsrouges', 'fraise', 'kiwi', 'mangue', 'poire', 'orange'];
  [['yaourt', 'Bol de yaourt'], ['fromblanc', 'Bol de fromage blanc']].forEach(b => FD.forEach(a => [['granola', 'granola', 35], ['avoine', 'flocons d’avoine', 30], ['noix', 'noix', 12], ['cocorapee', 'noix de coco', 10]].forEach((t, j) => { if ((FD.indexOf(a) + j) % 2) return;
    add(b[1] + ', ' + F(a)[4] + ' et ' + t[1], 5, 'd', ['rapide', 'leger'], [[b[0], 150], ing(F(a), .5), [t[0], t[2]], ['miel', 0]],
      ['Verser le ' + (b[0] === 'yaourt' ? 'yaourt' : 'fromage blanc') + ' dans un bol.', 'Ajouter ' + F(a)[3] + ' en morceaux et ' + (t[0] === 'avoine' ? 'les flocons' : t[0] === 'granola' ? 'le granola' : 'la ' + t[1]) + '.', 'Finir avec un filet de miel.'], 'bol'); })));
  pairs(FD).forEach(([a, b]) => add('Smoothie ' + F(a)[4] + ' et ' + F(b)[4], 5, 'd', ['rapide', 'leger'], [ing(F(a), .5), ing(F(b), .5), ['yaourt', 60], ['lait', 80]], ['Couper les fruits.', 'Mixer avec le yaourt et le lait jusqu’à ce que ce soit bien lisse.', 'Servir aussitôt.'], 'smoothie'));
  [['brouillés', 'Œufs brouillés'], ['plat', 'Œufs au plat'], ['omelette', 'Omelette']].forEach(o => [['jambon', 'au jambon'], ['saumonfume', 'au saumon fumé'], ['emmental', 'au fromage'], ['champi', 'aux champignons'], ['epinard', 'aux épinards'], ['tomate', 'à la tomate']].forEach(g => {
    add(o[1] + ' ' + g[1] + ' et tartines', 10, 'd', ['rapide'], [['oeuf', 2], [g[0], { jambon: 30, saumonfume: 25, emmental: 20, champi: 50, epinard: 50, tomate: 60 }[g[0]]], ['paindemie', 40], ['beurre', 0]],
      [o[0] === 'plat' ? 'Cuire les œufs au plat 3 min à feu doux, couverts.' : o[0] === 'omelette' ? 'Battre les œufs, les verser dans une poêle beurrée et cuire 3 min.' : 'Cuire les œufs battus à feu très doux en remuant sans cesse, ils doivent rester crémeux.', 'Ajouter la garniture ' + g[1].replace(/^(au|aux|à la) /, '') + ' en fin de cuisson.', 'Servir avec les tartines grillées.'], 'oeufs');
  }));
  FD.forEach(a => [['miel', 'et miel'], ['cannelle', 'et cannelle'], ['amande', 'et amandes']].forEach((t, j) => { if ((FD.indexOf(a) + j) % 2) return; add('Porridge ' + F(a)[4] + ' ' + t[1], 10, 'd', ['reconfort'], [['avoine', 50], ['lait', 200], ing(F(a), .5), [t[0], t[0] === 'amande' ? 8 : 0]], ['Chauffer les flocons et le lait 5 min en remuant.', 'Ajouter ' + F(a)[3] + ' et ' + t[1].replace(/^et /, '') + '.', 'Servir chaud.'], 'porridge'); }));
  return out;
};
