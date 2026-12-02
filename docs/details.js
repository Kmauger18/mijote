/* Mijote — fiche recette complète : mise en place, ustensiles, temps, difficulté, astuces, conservation. */
window.MJ_DETAILS = function (I) {
  const PREP = {
    oignon: 'Éplucher et émincer l’oignon', ail: 'Éplucher et hacher finement l’ail', echalote: 'Éplucher et ciseler l’échalote',
    tomate: 'Laver les tomates et les couper en dés', courgette: 'Laver les courgettes et les couper en rondelles ou en dés', aubergine: 'Laver l’aubergine et la couper en dés',
    poivron: 'Épépiner le poivron et le couper en lanières', carotte: 'Éplucher les carottes et les couper en rondelles', pdt: 'Éplucher les pommes de terre et les couper en morceaux réguliers',
    champi: 'Nettoyer les champignons avec un papier humide et les émincer', citron: 'Presser le citron (prélever un peu de zeste avant)', salade: 'Laver et essorer la salade',
    roquette: 'Rincer et essorer la roquette', brocoli: 'Détailler le brocoli en petits bouquets', choufleur: 'Détailler le chou-fleur en bouquets', chou: 'Émincer finement le chou',
    poireau: 'Fendre les poireaux, les rincer soigneusement et les émincer', endive: 'Retirer le cône amer des endives et les émincer', avocat: 'Ouvrir l’avocat, retirer le noyau et couper la chair',
    concombre: 'Laver le concombre et le couper en dés', patdouce: 'Éplucher les patates douces et les couper en cubes', butternut: 'Éplucher la butternut, retirer les graines et la couper en cubes',
    celeri: 'Éplucher le céleri et le couper en cubes', betterave: 'Couper les betteraves en dés', radis: 'Laver les radis et les couper en rondelles', gingembre: 'Éplucher et râper le gingembre',
    persil: 'Laver et ciseler le persil', basilic: 'Effeuiller et ciseler le basilic', coriandre: 'Laver et ciseler la coriandre', menthe: 'Effeuiller et ciseler la menthe',
    banane: 'Éplucher et couper les bananes en rondelles', pomme: 'Éplucher les pommes, retirer le trognon et les couper', poire: 'Éplucher les poires et les couper en morceaux',
    kiwi: 'Éplucher les kiwis et les couper', orange: 'Éplucher les oranges à vif ou les presser', ananas: 'Éplucher l’ananas et le couper en morceaux', mangue: 'Éplucher la mangue et couper la chair en dés',
    melon: 'Ouvrir le melon, retirer les graines et couper la chair', fraise: 'Laver et équeuter les fraises', raisin: 'Laver et égrapper le raisin',
    poulet: 'Couper le poulet en morceaux ou en lanières si la recette le demande', dinde: 'Couper la dinde en morceaux si besoin', sauteporc: 'Couper le porc en cubes', boeufbraiser: 'Couper le bœuf en gros cubes',
    agneau: 'Couper l’agneau en morceaux', saumon: 'Retirer les éventuelles arêtes du saumon', cabillaud: 'Décongeler le cabillaud au réfrigérateur et l’éponger', colin: 'Décongeler le colin et l’éponger',
    crevette: 'Décongeler et égoutter les crevettes', moules: 'Gratter et rincer les moules', fruitsrouges: 'Décongeler les fruits rouges', epinard: 'Décongeler les épinards et les presser',
    haricotvert: 'Décongeler les haricots verts ou les équeuter s’ils sont frais', petitpois: 'Sortir les petits pois du congélateur', poischiche: 'Égoutter et rincer les pois chiches',
    haricot: 'Égoutter et rincer les haricots rouges', mais: 'Égoutter le maïs', thon: 'Égoutter le thon', olive: 'Égoutter les olives', lentcor: 'Rincer les lentilles corail', lentver: 'Rincer les lentilles',
    quinoa: 'Rincer le quinoa', mozza: 'Égoutter et couper la mozzarella', feta: 'Émietter la feta', chevre: 'Couper le chèvre en rondelles', tofu: 'Égoutter le tofu et le presser dans un torchon',
    chocolat: 'Concasser le chocolat', oeuf: 'Sortir les œufs à l’avance', beurre: 'Sortir le beurre pour qu’il ramollisse'
  };
  const TOOLS = [[/four|°C|gratiner/i, 'Four'], [/poêle|poêler|sauter|saisir|dorer/i, 'Poêle'], [/casserole|bouillante|frémi/i, 'Casserole'], [/cocotte|mijoter/i, 'Cocotte'], [/mixer|mixeur/i, 'Mixeur'],
    [/plat\b|plat à gratin|dans un plat/i, 'Plat à four'], [/moule/i, 'Moule'], [/wok/i, 'Wok ou grande poêle'], [/fouet/i, 'Fouet'], [/papier cuisson|papillote/i, 'Papier cuisson'], [/râpe|râper/i, 'Râpe'],
    [/saladier|mélanger/i, 'Saladier'], [/verrine|verres/i, 'Verrines'], [/piques|brochettes/i, 'Piques à brochette'], [/bain-marie/i, 'Bain-marie'], [/vapeur/i, 'Cuit-vapeur ou passoire']];
  const TIPS = [[/pâtes|spaghetti|lasagne|gnocchi/i, 'Gardez une louche d’eau de cuisson : son amidon lie la sauce et la rend plus nappante.'],
    [/curry|tikka|dahl/i, 'Dosez les épices selon vos goûts : il vaut mieux en ajouter à la fin qu’en mettre trop au début.'],
    [/gratin|quiche|tarte|cake/i, 'Laissez reposer 5 à 10 min après la cuisson : la découpe sera plus nette.'],
    [/soupe|velouté|gaspacho/i, 'Se congèle très bien en portions : pratique pour les soirs pressés.'],
    [/riz/i, 'Rincez le riz avant cuisson pour des grains bien séparés.'], [/salade|taboulé|bowl/i, 'Ajoutez la sauce au dernier moment pour garder le croquant.'],
    [/mijot|tajine|navarin|bourguignon|blanquette/i, 'Encore meilleur réchauffé le lendemain : les saveurs ont le temps de se développer.'],
    [/burger|frites/i, 'Pour des frites croustillantes, séchez bien les pommes de terre et ne surchargez pas la plaque.'],
    [/crumble|clafoutis|gâteau|muffin|cookie|brownie|quatre-quarts|sablé/i, 'Tous les fours sont différents : vérifiez la cuisson 5 min avant la fin avec la lame d’un couteau.'],
    [/mousse|tiramisu|panna/i, 'Préparez-le la veille : il sera bien pris au moment de servir.'], [/papillote/i, 'Ouvrez la papillote à table : le parfum fait partie du plaisir.'],
    [/brochette/i, 'Si vos piques sont en bois, faites-les tremper 30 min dans l’eau pour qu’elles ne brûlent pas.'], [/smoothie/i, 'Utilisez des fruits bien mûrs : pas besoin d’ajouter de sucre.'],
    [/œuf|omelette/i, 'Cuisez les œufs à feu doux : ils restent moelleux.']];
  const KEEP = { p: 'Se garde 2 jours au réfrigérateur dans une boîte hermétique.', e: 'À consommer dans la journée, ou le lendemain bien couvert au frais.', s: 'Se garde 2 à 3 jours au réfrigérateur (sauf les glaces, à servir aussitôt).', a: 'À préparer peu avant de recevoir, gardé au frais.', d: 'À préparer et à déguster sur le moment.' };
  const KEEP_RE = [[/soupe|velouté/i, 'Se garde 3 jours au réfrigérateur, ou 3 mois au congélateur.'], [/salade|taboulé|bowl/i, 'Se garde 1 jour au réfrigérateur, sauce à part.'], [/mijot|tajine|navarin|curry|chili|dahl|bolognaise|lasagne|hachis/i, 'Se garde 3 jours au réfrigérateur et se congèle très bien.'],
    [/gâteau|cake|quatre-quarts|cookie|sablé|brownie|muffin/i, 'Se garde 3 à 4 jours dans une boîte, à température ambiante.']];
  return function details(r) {
    const text = r.steps.join(' ');
    let cook = 0; (text.match(/(\d+)\s*(?:à\s*(\d+)\s*)?min/g) || []).forEach(m => { const n = m.match(/(\d+)\s*(?:à\s*(\d+))?/); cook += +(n[2] || n[1]); });
    (text.match(/(\d+)\s*h(?:\s*(\d+))?/g) || []).forEach(m => { const n = m.match(/(\d+)\s*h(?:\s*(\d+))?/); cook += +n[1] * 60 + +(n[2] || 0); });
    cook = Math.min(cook, Math.round(r.t * .8));
    const prep = Math.max(5, r.t - cook);
    const mise = r.ing.map(([k]) => PREP[k]).filter(Boolean).filter((x, i, a) => a.indexOf(x) === i);
    const tools = TOOLS.filter(([re]) => re.test(text)).map(([, n]) => n);
    const tips = TIPS.filter(([re]) => re.test(r.n + ' ' + text)).map(([, t]) => t).slice(0, 2);
    const keep = (KEEP_RE.find(([re]) => re.test(r.n)) || [0, KEEP[r.type] || KEEP.p])[1];
    const diff = r.t <= 25 && r.steps.length <= 4 ? 'Facile' : r.t <= 60 ? 'Moyen' : 'Élaboré';
    const steps = r.steps.slice();
    const salty = r.type === 'p' || r.type === 'e' || r.type === 'a';
    if (salty && !/rectifi|assaisonn|sel/i.test(text)) steps.push('Goûter, rectifier l’assaisonnement (sel, poivre) et servir.');
    return { prep, cook, diff, mise, tools, tips, keep, steps };
  };
};
