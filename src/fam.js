/* Mijote — étapes rédigées pour les familles de recettes générées (même niveau de détail que les recettes écrites à la main). */
window.MJ_FAM = (function () {
  const PROT = ['poulet', 'dinde', 'cuisse', 'boeuf', 'sauteporc', 'coteporc', 'saumon', 'cabillaud', 'colin', 'crevette', 'tofu', 'poischiche', 'haricot', 'lentcor', 'oeuf', 'thon', 'jambon', 'lardons', 'chorizo', 'saucisse', 'merguez', 'saumonfume', 'feta', 'chevre', 'mozza'];
  const PC = { poulet: x => 'Coupez ' + x + ' en morceaux et faites-les dorer 6 à 8 min à feu moyen-vif, jusqu’à ce que la chair soit blanche à cœur.', dinde: x => 'Coupez ' + x + ' en morceaux et faites-les dorer 6 à 7 min à feu moyen-vif, jusqu’à ce qu’ils soient cuits à cœur.',
    cuisse: x => 'Faites dorer ' + x + ' 8 min à feu moyen-vif en les retournant.', boeuf: x => 'Faites dorer ' + x + ' 5 min à feu vif en l’émiettant, jusqu’à ce qu’il ne reste plus de rose.', sauteporc: x => 'Coupez ' + x + ' en fines lanières et saisissez-les 5 à 6 min à feu vif.',
    saumon: x => 'Coupez ' + x + ' en cubes et faites-les cuire 3 à 4 min à feu moyen en les retournant délicatement.', cabillaud: x => 'Coupez ' + x + ' en morceaux et faites-les cuire 4 min à feu moyen, sans trop remuer pour qu’ils ne s’émiettent pas.', colin: x => 'Coupez ' + x + ' en morceaux et faites-les cuire 4 min à feu moyen.',
    crevette: x => 'Faites sauter ' + x + ' 2 à 3 min à feu vif : elles sont cuites dès qu’elles deviennent roses.', tofu: x => 'Pressez ' + x + ' 10 min dans un torchon, coupez-le en cubes et faites-le dorer 8 min en le retournant, jusqu’à ce que toutes les faces soient croustillantes.',
    lardons: x => 'Faites dorer ' + x + ' à sec 4 à 5 min.', chorizo: x => 'Coupez ' + x + ' en rondelles et faites-le dorer 2 min à sec : il rend une huile parfumée.', saucisse: x => 'Piquez ' + x + ' et faites-les dorer 12 à 15 min à feu moyen en les retournant.',
    merguez: x => 'Faites dorer ' + x + ' 10 min à feu moyen en les retournant.', poischiche: x => 'Égouttez et rincez ' + x + ', puis faites-les revenir 3 min.', haricot: x => 'Égouttez et rincez ' + x + ', puis faites-les réchauffer 3 min.' };
  const VC = { courgette: ['en demi-rondelles', 7], poivron: ['en lanières, sans les graines', 6], champi: ['en lamelles', 6], epinard: ['', 5], carotte: ['en fines rondelles', 8], brocoli: ['en petits bouquets', 5], patdouce: ['en cubes de 1,5 cm, sans la peau', 12],
    butternut: ['en cubes de 1,5 cm, sans peau ni graines', 12], choufleur: ['en petits bouquets', 8], petitpois: ['', 4], aubergine: ['en dés de 2 cm', 10], haricotvert: ['en tronçons', 6], poireau: ['en fines rondelles, après les avoir bien rincés', 8], tomate: ['en dés', 3], avocat: ['en lamelles', 0], concombre: ['en dés', 0] };
  return function (r, q) {
    const has = k => r.ing.some(([x]) => x === k), N = k => q(k);
    const ks = r.ing.map(([k]) => k), prot = ks.find(k => PROT.includes(k) && k !== 'oeuf') || (/^(Quiche|Omelette|Pancakes|Crêpes)/.test(r.n) ? null : ks.find(k => k === 'oeuf')), vegs = ks.filter(k => VC[k]);
    const v = vegs[0], vt = v ? N(v) + (VC[v][0] ? ' ' + VC[v][0] : '') : '';
    const cookV = (k, how) => !k ? '' : (VC[k][0] ? 'Coupez ' + N(k) + ' ' + VC[k][0] + ' et faites-les cuire' : 'Faites cuire ' + N(k)) + ' ' + (how || 'à feu moyen avec 1 cuillère d’huile') + ', ' + VC[k][1] + ' min environ' + (k === 'champi' ? ' : ils rendent d’abord leur eau puis dorent.' : k === 'epinard' ? ', jusqu’à ce qu’ils aient rendu leur eau.' : ' : les légumes doivent être tendres mais garder un peu de tenue.');
    const protStep = p => p && PC[p] ? PC[p](N(p)) : '';
    const n = r.n;
    if (/^Curry /.test(n)) return [
      'Hachez l’oignon ({oignon}). ' + (['poulet', 'dinde', 'saumon', 'cabillaud', 'colin', 'tofu'].includes(prot) ? 'Coupez ' + N(prot) + ' en morceaux de 2 à 3 cm. ' : '') + (v && VC[v][0] ? 'Coupez ' + vt + '.' : ''),
      'Rincez le riz ({riz}) et faites-le cuire dans 2 fois son volume d’eau salée : à ébullition, couvrez et laissez 12 min à feu très doux, puis 5 min hors du feu.',
      'Dans une sauteuse, faites revenir l’oignon dans 1 cuillère à soupe d’huile à feu moyen, 4 à 5 min, jusqu’à ce qu’il soit translucide. Ajoutez 2 cuillères à café de curry et remuez 1 min pour torréfier les épices.',
      prot === 'lentcor' ? 'Ajoutez les lentilles corail rincées ({lentcor}), ' + N(v) + ', le lait de coco ({coco}) et 2 fois le volume des lentilles en eau. Laissez mijoter 18 à 20 min en remuant souvent.' : prot === 'crevette' || prot === 'cabillaud' ? 'Ajoutez ' + N(v) + ' et faites revenir 4 min, puis versez le lait de coco ({coco}). Salez et laissez frémir ' + Math.max(6, VC[v][1]) + ' min.' : 'Ajoutez ' + N(prot) + ', laissez dorer 5 min, puis ajoutez ' + N(v) + '. Versez le lait de coco ({coco}), salez et laissez mijoter 15 min à feu doux : tout doit être tendre et la sauce légèrement épaissie.',
      prot === 'crevette' ? 'Ajoutez les crevettes et laissez cuire 3 min seulement : elles sont prêtes dès qu’elles sont roses.' : prot === 'cabillaud' ? 'Posez le cabillaud en morceaux dans la sauce, couvrez et laissez pocher 6 à 8 min : la chair doit être blanche et se détacher en lamelles.' : 'Goûtez et ajustez le sel ; un trait de citron réveille les saveurs.',
      'Servez le curry bien chaud avec le riz, parsemé de coriandre si vous en avez.'];
    if (/^Wok /.test(n)) return [
      'Faites cuire les nouilles ({nouille}) selon le paquet (souvent 3 à 4 min dans l’eau bouillante), égouttez-les et passez-les sous l’eau froide pour qu’elles ne collent pas.',
      'Préparez tout avant de commencer, la cuisson au wok est très rapide : ' + vegs.map(k => N(k) + (VC[k][0] ? ' ' + VC[k][0] : '')).join(', ') + ', l’ail et le gingembre râpés.',
      'Faites chauffer le wok (ou une grande poêle) à feu très vif avec 1 cuillère d’huile. ' + (protStep(prot) || '') + ' Réservez.',
      'Remettez un peu d’huile, faites sauter l’ail et le gingembre 30 secondes, puis les légumes 4 à 5 min en remuant sans arrêt : ils doivent rester croquants.',
      'Ajoutez les nouilles, ' + (prot ? 'remettez ' + N(prot).replace(/ \(.*\)/, '') + ', ' : '') + 'versez 3 cuillères à soupe de sauce soja (et 1 cuillère à café de miel ou de sucre si vous aimez) et faites sauter encore 2 min.',
      'Servez aussitôt, avec des graines de sésame ou des cacahuètes concassées.'];
    if (/^Pâtes à la (crème|tomate)/.test(n)) { const cr = has('creme'); return [
      'Portez à ébullition une grande casserole d’eau salée (10 g de gros sel par litre).',
      'Hachez l’oignon ({oignon}). ' + (VC[v] && VC[v][0] ? 'Coupez ' + vt + '.' : ''),
      'Dans une sauteuse, faites revenir l’oignon dans 1 cuillère d’huile, 4 min à feu moyen. ' + (prot ? (PC[prot] ? PC[prot](N(prot)) : 'Gardez ' + N(prot) + ' pour la fin.') : ''),
      'Ajoutez ' + N(v).replace(/ \(.*\)/, '') + ' et faites cuire ' + VC[v][1] + ' min en remuant.',
      cr ? 'Versez la crème ({creme}), poivrez et laissez frémir 3 min : la sauce doit napper la cuillère.' : 'Versez les tomates ({tomconc}), salez, poivrez, ajoutez une pincée d’origan et laissez mijoter 10 min à feu doux.',
      'Pendant ce temps, faites cuire les pâtes ({pates}) al dente selon le paquet. Gardez une louche d’eau de cuisson, égouttez.',
      'Mélangez les pâtes à la sauce avec un peu d’eau de cuisson' + (prot && !PC[prot] ? ', ajoutez ' + N(prot) : '') + (cr ? ' et le parmesan ({parmesan})' : '') + '. Servez aussitôt.'] ; }
    if (/^Gratin de (pâtes|pommes de terre|riz)/.test(n)) { const b = has('pates') ? 'pates' : has('pdt') ? 'pdt' : 'riz'; return [
      'Préchauffez le four à 200 °C (thermostat 6-7).',
      b === 'pates' ? 'Faites cuire les pâtes ({pates}) dans l’eau bouillante salée 2 min de moins que le temps du paquet : elles finiront de cuire au four. Égouttez.' : b === 'pdt' ? 'Épluchez les pommes de terre ({pdt}), coupez-les en rondelles de 5 mm et faites-les cuire 12 min dans l’eau salée frémissante : elles doivent rester un peu fermes.' : 'Faites cuire le riz ({riz}) 10 min dans 2 fois son volume d’eau salée : il finira de cuire au four.',
      v ? cookV(v) : '',
      prot ? (PC[prot] ? protStep(prot) : 'Coupez ' + N(prot) + ' en morceaux.') : '',
      'Dans un plat à gratin, mélangez ' + (b === 'pdt' ? 'les pommes de terre' : b === 'riz' ? 'le riz' : 'les pâtes') + ', les légumes' + (prot ? ', ' + N(prot).replace(/ \(.*\)/, '') : '') + ' et la crème ({creme}) détendue avec 5 cl de lait. Poivrez, salez légèrement.',
      'Couvrez de fromage râpé ({emmental}) et enfournez 20 à 25 min : le dessus doit être doré et bouillonnant. Laissez reposer 5 min avant de servir.'].filter(Boolean); }
    if (/^Salade de (pâtes|riz|lentilles|pommes de terre)|^Taboulé/.test(n)) { const b = r.base; return [
      b === 'pates' ? 'Faites cuire les pâtes ({pates}) al dente dans l’eau bouillante salée, égouttez-les et passez-les sous l’eau froide.' : b === 'riz' ? 'Faites cuire le riz ({riz}) 12 min dans 2 fois son volume d’eau salée, puis étalez-le pour qu’il refroidisse vite.' : b === 'semoule' ? 'Versez la semoule ({semoule}) dans un saladier, arrosez-la de jus de citron, de 2 cuillères d’huile et du même volume d’eau froide salée. Laissez gonfler 30 min en égrainant à la fourchette.' : b === 'pdt' ? 'Faites cuire les pommes de terre ({pdt}) 20 min dans l’eau salée, départ à froid. Épluchez-les tièdes et coupez-les en dés.' : 'Faites cuire les lentilles ({lentver}) 25 min à frémissement dans 3 fois leur volume d’eau, salez en fin de cuisson et égouttez.',
      has('oeuf') ? 'Faites cuire les œufs ({oeuf}) 10 min dans l’eau bouillante, refroidissez-les dans l’eau froide, écalez-les et coupez-les en quartiers.' : prot ? 'Préparez ' + N(prot) + (prot === 'poulet' ? ' : faites-le cuire 6 min de chaque côté à la poêle et coupez-le en lanières.' : ' : égouttez, émiettez ou coupez en dés.') : '',
      vegs.length ? 'Coupez ' + vegs.map(N).join(' et ') + ' en petits dés.' : '',
      'Préparez la vinaigrette : 3 cuillères à soupe d’huile, 1 de vinaigre, 1 cuillère à café de moutarde, sel et poivre.',
      'Mélangez le tout' + (b === 'lentver' || b === 'pdt' ? ' pendant que la base est encore tiède : elle absorbe mieux la sauce' : '') + '. Réservez au moins 30 min au frais avant de servir.'].filter(Boolean); }
    if (/^Bowl /.test(n)) return [
      r.base === 'riz' ? 'Rincez le riz ({riz}) et faites-le cuire 12 min à couvert dans 2 fois son volume d’eau salée, puis 5 min hors du feu.' : r.base === 'quinoa' ? 'Rincez le quinoa ({quinoa}) et faites-le cuire 12 min dans 2 fois son volume d’eau salée.' : 'Faites cuire la base du bol selon le paquet.',
      prot === 'oeuf' ? 'Faites cuire les œufs ({oeuf}) 6 min 30 dans l’eau bouillante pour un jaune coulant, refroidissez-les et écalez-les.' : protStep(prot),
      vegs.map(k => VC[k][1] ? cookV(k) : 'Coupez ' + N(k) + ' ' + VC[k][0] + '.').join(' '),
      'Préparez une sauce : 2 cuillères de sauce soja, 1 cuillère d’huile, 1 cuillère à café de miel et un trait de citron.',
      'Dressez dans des bols : la base, puis chaque ingrédient en sections. Nappez de sauce et parsemez de graines de sésame.'].filter(Boolean);
    if (/^Poêlée de pommes de terre/.test(n)) return [
      'Épluchez les pommes de terre ({pdt}), coupez-les en dés de 2 cm et faites-les précuire 8 min dans l’eau bouillante salée. Égouttez et séchez-les bien.',
      'Dans une grande poêle, faites chauffer 2 cuillères d’huile à feu moyen-vif. Faites dorer les pommes de terre 12 à 15 min en les retournant de temps en temps : elles doivent être croustillantes.',
      v ? 'Ajoutez ' + N(v) + (VC[v][0] ? ' (' + VC[v][0] + ')' : '') + ' et poursuivez ' + VC[v][1] + ' min.' : '',
      has('oeuf') ? 'Creusez des emplacements, cassez les œufs ({oeuf}) et couvrez 4 min : le blanc doit être pris et le jaune coulant.' : prot ? 'Ajoutez ' + N(prot) + ' et faites dorer 5 min' + (prot === 'poulet' ? ', jusqu’à ce qu’il soit cuit à cœur.' : '.') : '',
      'Salez, poivrez, parsemez de persil ou de thym et servez bien chaud.'].filter(Boolean);
    if (/^Risotto /.test(n)) return [
      'Faites chauffer 1 litre de bouillon (1 cube) et gardez-le frémissant.',
      v ? cookV(v, 'dans une poêle avec 1 cuillère d’huile à feu vif') + ' Salez et réservez.' : '',
      prot && PC[prot] ? protStep(prot) + ' Réservez.' : '',
      'Dans une casserole à fond épais, faites suer l’oignon haché ({oignon}) 4 min dans un peu d’huile et de beurre. Ajoutez le riz ({riz}) et remuez 2 min jusqu’à ce qu’il devienne translucide.',
      'Versez une louche de bouillon chaud et remuez jusqu’à ce qu’elle soit absorbée. Recommencez pendant 17 à 18 min : le riz doit être tendre avec un léger croquant.',
      'Hors du feu, ajoutez les garnitures, le parmesan ({parmesan}) et une noix de beurre. Mélangez vivement 1 min, couvrez 2 min et servez.'].filter(Boolean);
    if (/^Gnocchis poêlés/.test(n)) return [
      'Faites chauffer 2 cuillères d’huile dans une grande poêle à feu moyen-vif. Ajoutez les gnocchis ({gnocchi}) crus en une seule couche et laissez-les dorer 4 min sans y toucher, puis retournez-les et poursuivez 4 min.',
      v ? 'Ajoutez ' + N(v) + (VC[v][0] ? ' (' + VC[v][0] + ')' : '') + ' et faites cuire ' + VC[v][1] + ' min en remuant.' : '',
      prot ? (PC[prot] ? 'Dans une autre poêle : ' + PC[prot](N(prot)).replace(/^./, c => c.toLowerCase()) + ' Ajoutez aux gnocchis.' : 'Ajoutez ' + N(prot) + ' en fin de cuisson.') : '',
      has('creme') ? 'Versez la crème ({creme}), poivrez et laissez frémir 2 min.' : 'Arrosez d’un filet d’huile d’olive, salez et poivrez.',
      'Parsemez de parmesan ou d’herbes fraîches et servez aussitôt.'].filter(Boolean);
    if (/^Riz sauté/.test(n)) return [
      'Utilisez de préférence du riz cuit la veille et bien froid ({riz}) : il ne collera pas. Sinon, faites-le cuire 12 min et étalez-le sur une plaque pour qu’il refroidisse vite.',
      vegs.length ? 'Préparez ' + vegs.map(k => N(k) + (VC[k][0] ? ' (' + VC[k][0] + ')' : '')).join(' et ') + '.' : '',
      'Faites chauffer un wok à feu très vif avec 1 cuillère d’huile. ' + (prot === 'oeuf' ? 'Brouillez les œufs ({oeuf}) 1 min, réservez.' : protStep(prot) + ' Réservez.'),
      'Faites sauter les légumes 3 à 4 min, ajoutez le riz et faites-le sauter 3 min en l’égrainant.',
      'Remettez ' + (prot === 'oeuf' ? 'les œufs' : N(prot).replace(/ \(.*\)/, '')) + ', ajoutez 2 à 3 cuillères de sauce soja et mélangez 1 min. Servez avec de la ciboule.'].filter(Boolean);
    if (/^Quiche /.test(n)) return [
      'Préchauffez le four à 200 °C (thermostat 6-7). Déroulez la pâte brisée ({brisee}) dans un moule de 24 cm, piquez le fond à la fourchette et faites-la précuire 10 min : elle ne détrempera pas.',
      v ? cookV(v, 'dans une poêle avec une noix de beurre') + ' Salez.' : '',
      prot && PC[prot] ? protStep(prot) : '',
      'Dans un saladier, fouettez les œufs ({oeuf}) avec la crème ({creme}), une pincée de muscade, du poivre et peu de sel.',
      'Répartissez la garniture' + (prot && !PC[prot] ? ' et ' + N(prot) : '') + ' sur la pâte, versez l’appareil' + (has('emmental') ? ' et parsemez de fromage ({emmental})' : '') + '.',
      'Baissez le four à 180 °C (thermostat 6) et faites cuire 30 à 35 min : la quiche doit être dorée et le centre juste pris. Laissez reposer 10 min et servez avec la salade ({salade}).'].filter(Boolean);
    if (/^Pizza /.test(n)) return [
      'Préchauffez le four à 240 °C (thermostat 8), le plus chaud possible, avec la plaque à l’intérieur.',
      'Déroulez la pâte à pizza ({pizza}) sur une feuille de papier cuisson.',
      'Étalez la sauce tomate ({tomconc}) en laissant 1 cm de bord, salez légèrement et ajoutez une pincée d’origan.',
      'Répartissez ' + [v ? N(v) + ' en fines lamelles' : '', prot ? N(prot) : ''].filter(Boolean).join(', ') + ' et la mozzarella ({mozza}) égouttée et coupée en dés.',
      'Faites glisser la pizza sur la plaque chaude et enfournez 10 à 12 min : les bords doivent être dorés et le fromage bouillonnant.',
      'Arrosez d’un filet d’huile d’olive à la sortie du four et coupez en parts.'];
    if (/^Omelette /.test(n)) return [
      v ? cookV(v, 'dans une poêle avec une noix de beurre') + ' Salez et réservez.' : '',
      prot && PC[prot] ? protStep(prot) + ' Réservez.' : '',
      'Battez les œufs ({oeuf}) à la fourchette avec sel et poivre, sans les faire mousser.',
      'Faites fondre une noix de beurre dans la poêle à feu moyen. Versez les œufs et ramenez les bords vers le centre avec une spatule pendant 1 à 2 min.',
      'Quand l’omelette est presque prise mais encore baveuse au centre, répartissez la garniture' + (prot && !PC[prot] ? ' et ' + N(prot) : '') + ', repliez-la en deux et faites-la glisser dans l’assiette.',
      has('salade') ? 'Servez avec la salade ({salade}) assaisonnée.' : ''].filter(Boolean);
    if (/^Velouté /.test(n)) return [
      'Épluchez et coupez en morceaux ' + vegs.map(N).join(', ') + ', l’oignon ({oignon})' + (has('pdt') ? ' et la pomme de terre ({pdt}), qui donnera de l’onctuosité' : '') + '.',
      'Dans une grande casserole, faites revenir l’oignon dans 1 cuillère d’huile, 4 min à feu moyen.',
      'Ajoutez les légumes et couvrez à hauteur de bouillon (1 cube pour 1 litre d’eau). Portez à ébullition puis laissez cuire 20 à 25 min à frémissement : la pointe d’un couteau doit s’enfoncer facilement.',
      'Mixez longuement jusqu’à obtenir un velouté lisse' + (has('creme') ? ', ajoutez la crème ({creme})' : '') + (has('coco') ? ', ajoutez le lait de coco ({coco})' : '') + '. Salez, poivrez, ajoutez une pincée de muscade.',
      'Servez bien chaud avec un filet de crème, des croûtons ou un peu de fromage râpé.'];
    if (/^Wraps /.test(n)) return [
      prot && PC[prot] ? protStep(prot) : prot ? 'Préparez ' + N(prot) + ' : égouttez ou coupez en morceaux.' : '',
      'Préparez la sauce : mélangez le yaourt ({yaourt}) avec sel, poivre, un trait de citron et des herbes.',
      'Préparez les crudités : ' + vegs.map(k => N(k) + (VC[k][0] ? ' (' + VC[k][0] + ')' : '')).join(', ') + (has('salade') ? ', la salade ({salade}) lavée et émincée' : '') + '.',
      'Réchauffez les tortillas ({tortilla}) 20 secondes de chaque côté dans une poêle sèche : elles se rouleront sans se casser.',
      'Tartinez de sauce, garnissez au centre, repliez le bas puis roulez bien serré. Coupez en deux en biais.'].filter(Boolean);
    if (/mijoté(e)?s? /.test(n)) { const base = has('riz') ? 'riz' : has('pdt') ? 'pdt' : 'semoule'; return [
      has('oeuf') && prot === 'boeuf' ? 'Mélangez le bœuf ({boeuf}) avec l’œuf ({oeuf}), un peu d’oignon râpé, sel et poivre. Formez des boulettes de la taille d’une noix avec les mains mouillées.' : '',
      'Dans une cocotte, faites chauffer 1 cuillère d’huile à feu moyen-vif et faites dorer ' + N(prot) + ' 6 à 8 min en les retournant pour colorer toutes les faces. Réservez.',
      'Dans la même cocotte, faites revenir l’oignon émincé ({oignon}) 4 min, puis ' + N(v) + (VC[v] && VC[v][0] ? ' (' + VC[v][0] + ')' : '') + ' 5 min.',
      'Ajoutez les tomates ({tomconc}), un demi-verre d’eau, du thym, une feuille de laurier, sel et poivre. Remettez la viande.',
      'Couvrez et laissez mijoter 30 min à feu doux en remuant de temps en temps' + (prot === 'cuisse' ? ' : la chair doit se détacher facilement de l’os' : '') + '. Retirez le couvercle les 5 dernières minutes si la sauce est trop liquide.',
      base === 'riz' ? 'Pendant ce temps, faites cuire le riz ({riz}) 12 min à couvert dans 2 fois son volume d’eau salée.' : base === 'pdt' ? 'Pendant ce temps, faites cuire les pommes de terre ({pdt}) 20 à 25 min à la vapeur ou à l’eau salée.' : 'Préparez la semoule ({semoule}) : même volume d’eau bouillante salée, 5 min à couvert, puis égrainez à la fourchette.',
      'Servez bien chaud avec la sauce.'].filter(Boolean); }
    if (/^Dahl /.test(n)) return [
      'Rincez les lentilles corail ({lentcor}) jusqu’à ce que l’eau soit claire. Hachez l’oignon ({oignon}).',
      'Faites revenir l’oignon 5 min dans 1 cuillère d’huile, ajoutez 2 cuillères à café de curry ou de garam masala et remuez 1 min.',
      'Ajoutez les lentilles, ' + N(v) + ', le lait de coco ({coco}) et 2 fois le volume des lentilles en eau. Salez légèrement.',
      'Laissez mijoter 18 à 20 min à feu doux en remuant souvent : les lentilles doivent être fondues. Ajoutez de l’eau si le dahl épaissit trop.',
      'Faites cuire le riz ({riz}) 12 min à couvert et servez avec un trait de citron.'];
    if (/^Porridge /.test(n)) return ['Versez les flocons d’avoine ({avoine}) et le lait ({lait}) dans une petite casserole avec une pincée de sel.', 'Faites chauffer à feu moyen 4 à 5 min en remuant sans arrêt, jusqu’à ce que ce soit crémeux.', 'Versez dans un bol et ajoutez les fruits et un filet de miel.'];
    if (/^Pancakes /.test(n)) return ['Mélangez la farine ({farine}), 1 cuillère à soupe de sucre, 1 cuillère à café de levure et une pincée de sel.', 'Ajoutez l’œuf ({oeuf}) battu avec le lait ({lait}) et mélangez juste assez pour qu’il n’y ait plus de farine sèche. Laissez reposer 10 min.', 'Faites cuire de petites louches de pâte dans une poêle légèrement beurrée à feu moyen : retournez quand des bulles apparaissent (2 min), puis 1 min de l’autre côté.', 'Servez chaud avec les fruits.'];
    if (/^Crêpes /.test(n)) return ['Mettez la farine ({farine}) dans un saladier, ajoutez l’œuf ({oeuf}) et fouettez en versant le lait ({lait}) petit à petit jusqu’à une pâte lisse. Laissez reposer 30 min si possible.', 'Faites cuire les crêpes dans une poêle légèrement beurrée bien chaude, 1 min de chaque côté.', 'Garnissez avec les fruits et un peu de sucre.'];
    return null;
  };
})();
