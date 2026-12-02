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
  /* ----- étapes détaillées : feu, température, temps, quantités, repères de cuisson ----- */
  const th = c => Math.round(c / 30);
  const STEM = { pdt: 'pommes? de terre', boeuf: 'bœuf', boeufbraiser: 'bœuf', cuisse: 'poulet', tomconc: 'tomates?', tomate: 'tomates?', creme: 'crème', cremeliq: 'crème', brisee: 'pâte', pizza: 'pâte', feuilletee: 'pâte', galette: 'galettes?', pates: 'pâtes', nouille: 'nouilles', lasagne: 'lasagnes?', oeuf: 'œufs?', ail: 'ail', lentcor: 'lentilles', lentver: 'lentilles', poischiche: 'pois chiches', haricot: 'haricots', haricotvert: 'haricots verts', petitpois: 'petits pois', saumonfume: 'saumon fumé', jamboncru: 'jambon cru', sauteporc: 'porc', coteporc: 'côtes?', fromblanc: 'fromage blanc', fraisfrom: 'fromage frais', fruitsrouges: 'fruits rouges', champi: 'champignons?', patdouce: 'patates? douces?', choufleur: 'chou-fleur', mozza: 'mozzarella', painburger: 'pains?', paindemie: 'pain', cocorapee: 'noix de coco', coco: 'lait de coco', pastecurry: 'pâte de curry', emmental: 'emmental|fromage', parmesan: 'parmesan', mascarpone: 'mascarpone', biscuit: 'biscuits' };
  const GENERIC = /^(poudre|feuilles?|filets?|pavés?|dos|pâte|sauté|côtes?|escalopes?|cuisses?|blancs?|tranches?|bûche|sachet)$/;
  const stemOf = k => { if (STEM[k]) return STEM[k]; const w = I[k].n.toLowerCase().replace(/\(.*\)/, '').trim().split(/[ ,’']+/).filter(x => !/^(de|d|du|des|la|le|à|au|aux)$/.test(x)); const b = GENERIC.test(w[0]) && w[1] ? w[1] : w[0]; return b.replace(/[sx]$/, '') + 's?'; };
  function qtyTxt(k, q) {
    const x = I[k];
    if (x.u === 'g') return q >= 1000 ? (q / 1000).toLocaleString('fr-FR', { maximumFractionDigits: 1 }) + ' kg' : Math.round(q / (q > 50 ? 10 : 1)) * (q > 50 ? 10 : 1) + ' g';
    if (x.u === 'ml') return q >= 100 ? (q >= 1000 ? (q / 1000).toLocaleString('fr-FR', { maximumFractionDigits: 1 }) + ' L' : Math.round(q / 10) + ' cl') : Math.round(q) + ' ml';
    const c = Math.max(.5, Math.round(q * 2) / 2), cs = c === .5 ? '½' : String(c).replace('.5', ' ½');
    if (k === 'ail') return cs + ' gousse' + (c > 1 ? 's' : '');
    return cs;
  }
  const mlTxt = q => q >= 100 ? (Math.round(q / 10)).toLocaleString('fr-FR') + ' cl' : Math.round(q) + ' ml';
  function enrich(r, n) {
    const out = [], txt = r.steps.join(' ').toLowerCase(), done = new Set();
    const oven = /four|enfourner|gratiner|°c/.test(txt), bake = /gâteau|cake|muffin|cookie|brownie|quatre-quarts|sablé|fondant|clafoutis|crumble|tarte|quiche|flan/i.test(r.n);
    const temp = bake ? 180 : /gratin|lasagne|pizza|frites|rôti/i.test(r.n + txt) ? 200 : 200;
    if (oven && !/préchauff/.test(txt)) out.push('Préchauffer le four à ' + temp + ' °C (thermostat ' + th(temp) + '), chaleur tournante si possible.');
    r.steps.forEach((s0, i) => {
      let s = s0.trim(); const lo = s.toLowerCase(), hasT = /\d+\s*(?:à\s*\d+\s*)?(min|h\b|heure)/.test(lo), hasC = /°\s*c/.test(lo);
      // thermostat à côté des degrés
      s = s.replace(/(\d{3})\s*°\s*C(?!\s*\(th)/g, (m, c) => c + ' °C (th. ' + th(+c) + ')');
      // quantités dans le texte, à la première mention de chaque ingrédient
      r.ing.forEach(([k, q]) => {
        if (done.has(k) || !I[k] || I[k].pl || !(q > 0)) return;
        const re = new RegExp('(^|[^\\p{L}])(' + stemOf(k) + ')(?![\\p{L}]| \\()', 'iu');
        if (re.test(s)) { s = s.replace(re, (m, a, w) => a + w + ' (' + qtyTxt(k, q * n) + ')'); done.add(k); }
      });
      s = s.replace(/dans l[’']huile/i, 'dans 1 à 2 cuillères à soupe d’huile').replace(/un filet d[’']huile/i, 'un filet d’huile (1 cuillère à soupe)');
      const add = [];
      if (!hasT) {
        if (/faire (revenir|suer)|fondre l[’']oignon|faire blondir/.test(lo)) add.push('à feu moyen, 5 min environ en remuant, jusqu’à ce que ce soit tendre et translucide');
        else if (/pâtes/.test(lo) && /cuire|cuisson/.test(lo)) add.push('dans une grande casserole d’eau bouillante salée (1 litre d’eau et 10 g de gros sel pour 100 g de pâtes), 9 à 11 min selon le paquet, puis égoutter en gardant une louche d’eau de cuisson');
        else if (/\briz\b/.test(lo) && /cuire|cuisson/.test(lo)) add.push('dans 2 fois son volume d’eau salée : porter à ébullition, couvrir et laisser 12 min à feu doux, puis 5 min hors du feu');
        else if (/semoule/.test(lo) && /cuire|préparer|gonfler/.test(lo)) add.push(': verser le même volume d’eau bouillante salée, couvrir 5 min hors du feu puis égrainer à la fourchette avec un peu de beurre');
        else if (/quinoa|boulgour/.test(lo) && /cuire/.test(lo)) add.push('dans 2 fois son volume d’eau salée, 10 à 12 min à feu doux, puis égoutter');
        else if (/lentilles/.test(lo) && /cuire/.test(lo)) add.push(/corail/.test(txt) || r.ing.some(([k]) => k === 'lentcor') ? '15 min à feu doux dans 3 fois leur volume d’eau, sans saler au début' : '25 min à frémissement dans 3 fois leur volume d’eau froide, saler en fin de cuisson');
        else if (/pommes? de terre/.test(lo) && /cuire|bouillir/.test(lo) && !/poêle|four/.test(lo)) add.push('20 à 25 min dans l’eau salée, départ à froid : la pointe d’un couteau doit s’enfoncer sans résistance');
        else if (/œufs? durs?/.test(lo)) add.push('10 min dans l’eau bouillante, puis les plonger dans l’eau froide');
        else if (/bœuf/.test(lo) && /dorer|saisir|cuire/.test(lo)) add.push('à feu vif, 5 à 6 min en l’émiettant, jusqu’à ce qu’il ne soit plus rosé');
        else if (/poulet|dinde/.test(lo) && /dorer|saisir|cuire|griller|revenir/.test(lo)) add.push('à feu moyen-vif, 6 à 8 min en retournant : la chair doit être blanche à cœur, sans trace rosée');
        else if (/saumon|cabillaud|colin|poisson/.test(lo) && /cuire|poêler|dorer/.test(lo)) add.push('à feu moyen, 3 à 4 min de chaque côté : la chair doit se détacher en lamelles nacrées');
        else if (/crevettes?/.test(lo) && /cuire|sauter|dorer/.test(lo)) add.push('à feu vif, 2 à 3 min : elles sont cuites dès qu’elles deviennent roses');
        else if (/mijoter/.test(lo)) add.push('à feu doux, à couvert, 20 min en remuant de temps en temps');
        else if (/dorer|saisir|sauter|griller/.test(lo) && !/four/.test(lo)) add.push('à feu vif, 4 à 6 min en remuant');
        else if (/gratiner/.test(lo)) add.push('5 min sous le gril du four, en surveillant : le dessus doit être doré');
        else if (/enfourner|au four|cuire au four/.test(lo)) add.push(bake ? '30 à 35 min : la lame d’un couteau doit ressortir sèche' : '20 à 25 min, jusqu’à ce que le dessus soit bien doré');
        else if (/réchauffer|faire chauffer/.test(lo) && !/four/.test(lo)) add.push('à feu moyen, 3 à 5 min');
      } else if (/mijoter|frémi/.test(lo) && !/feu/.test(lo)) add.push('à feu doux');
      if (!hasC && /enfourner|au four|cuire au four/.test(lo) && oven) add.push('à ' + temp + ' °C (th. ' + th(temp) + ')');
      if (add.length) s = s.replace(/[.\s]*$/, '') + ' ' + add.join(', ') + '.';
      out.push(s.charAt(0).toUpperCase() + s.slice(1));
    });
    // les ingrédients pas encore cités, ajoutés au bon moment
    const left = r.ing.filter(([k, q]) => I[k] && !I[k].pl && !done.has(k) && q > 0);
    if (left.length && out.length) out.splice(Math.max(0, out.length - 1), 0, 'Ajouter ' + left.map(([k, q]) => I[k].n.toLowerCase() + ' (' + qtyTxt(k, q * n) + ')').join(', ') + (r.type === 's' || r.type === 'd' ? '.' : ' et laisser cuire encore 2 à 3 min si besoin.'));
    return out;
  }
  const FEM = /^(feta|mozzarella|butternut|salade|crème|semoule|aubergine|dinde|tomate|pâte|ricotta|courgette|carotte|mangue|patate|bûche|galette|polenta|viande|chapelure|farine)/i;
  const art = k => { const nm = I[k].n.toLowerCase().replace(/\s*\(.*\)/, ''); return /^[aeiouyéèœh]/.test(nm) ? (/s$/.test(nm.split(' ')[0]) ? 'les ' : 'l’') : /^[^ ]+[sx]( |$)/.test(nm) ? 'les ' : FEM.test(nm) ? 'la ' : 'le '; };
  const FULL = () => window.MJ_FULL || {};
  const fill = (str, r, n) => str.replace(/\{(\w+)\}/g, (m, k) => { const e = r.ing.find(([x]) => x === k); return e && I[k] ? qtyTxt(k, e[1] * n) : ''; }).replace(/\s*\(\)/g, '');
  return function details(r, n) {
    n = n || 2;
    const F = FULL()[r.n];
    let fam = null;
    if (!F && window.MJ_FAM) { try { fam = window.MJ_FAM(r, k => art(k) + I[k].n.toLowerCase().replace(/\s*\(.*\)/, '') + (r.ing.find(([x]) => x === k && x[1] !== 0) && r.ing.find(([x]) => x === k)[1] > 0 ? ' (' + qtyTxt(k, r.ing.find(([x]) => x === k)[1] * n) + ')' : ''), n); } catch (e) { fam = null; } }
    const steps = F ? F.s.map(x => fill(x, r, n)) : fam ? fam.map(x => fill(x, r, n).replace(/\s+/g, ' ').trim()).filter(Boolean) : enrich(r, n), text = steps.join(' ');
    let cook = 0; (text.match(/(\d+)\s*(?:à\s*(\d+)\s*)?min/g) || []).forEach(m => { const x = m.match(/(\d+)\s*(?:à\s*(\d+))?/); cook += +(x[2] || x[1]); });
    (text.match(/(\d+)\s*h\b(?:\s*(\d+))?/g) || []).forEach(m => { const x = m.match(/(\d+)\s*h(?:\s*(\d+))?/); cook += +x[1] * 60 + +(x[2] || 0); });
    cook = Math.min(cook, Math.round(r.t * .8));
    const prep = Math.max(5, r.t - cook);
    const mise = (F || fam) ? [] : r.ing.map(([k]) => PREP[k]).filter(Boolean).filter((x, i, a) => a.indexOf(x) === i);
    const tools = TOOLS.filter(([re]) => re.test(text)).map(([, x]) => x);
    const tips = F && F.t ? F.t.concat(TIPS.filter(([re]) => re.test(r.n + ' ' + text)).map(([, t]) => t)).slice(0, 3) : TIPS.filter(([re]) => re.test(r.n + ' ' + text)).map(([, t]) => t).slice(0, 2);
    const keep = (KEEP_RE.find(([re]) => re.test(r.n)) || [0, KEEP[r.type] || KEEP.p])[1];
    const diff = r.t <= 25 && r.steps.length <= 4 ? 'Facile' : r.t <= 60 ? 'Moyen' : 'Élaboré';
    const salty = r.type === 'p' || r.type === 'e' || r.type === 'a';
    if (!F && !fam && salty && !/rectifi|assaisonn|saler|poivrer/i.test(text)) {
      const last = steps[steps.length - 1] || '';
      if (/servir/i.test(last)) steps.splice(steps.length - 1, 0, 'Goûter et rectifier l’assaisonnement en sel et en poivre.'); else steps.push('Goûter, rectifier l’assaisonnement (sel, poivre) et servir aussitôt.');
    }
    return { prep, cook, diff, mise, tools, tips, keep, steps, intro: F ? F.i : '', full: !!(F || fam) };
  };
};
