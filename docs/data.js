/* Mijote — données : ingrédients (prix moyens indicatifs France 2026) et recettes */
window.MJ_DATA = (function () {
  const AISLES = ['Fruits et légumes', 'Boucherie et volaille', 'Poissonnerie', 'Crèmerie et œufs', 'Épicerie salée', 'Épicerie sucrée', 'Surgelés', 'Boulangerie', 'Mes articles', 'Placard'];
  // id | nom | rayon | unité | contenance | prix du paquet | tags | couleur | placard
  const T = `
oignon|Oignons|Fruits et légumes|pc|8|1.6||#e9c99a
ail|Ail (gousses)|Fruits et légumes|pc|12|0.7||#f1e6d0
tomate|Tomates|Fruits et légumes|g|1000|2.9||#e2452f
courgette|Courgettes|Fruits et légumes|g|1000|2.4||#6f9b3d
aubergine|Aubergines|Fruits et légumes|g|1000|2.9||#5b3462
poivron|Poivrons|Fruits et légumes|pc|3|2.3||#e8562b
carotte|Carottes|Fruits et légumes|g|1000|1.3||#f08a24
pdt|Pommes de terre|Fruits et légumes|g|2500|3.4||#e7c46a
champi|Champignons de Paris|Fruits et légumes|g|500|2.4|champignons|#c9a67f
citron|Citrons|Fruits et légumes|pc|4|1.8||#f6d42d
salade|Salade|Fruits et légumes|pc|1|0.99||#8cc152
brocoli|Brocoli|Fruits et légumes|g|500|1.9||#3f8a3a
choufleur|Chou-fleur|Fruits et légumes|pc|1|2.5||#efe9d8
poireau|Poireaux|Fruits et légumes|g|1000|2.3||#a7c66b
endive|Endives|Fruits et légumes|g|1000|2.6||#efe7b0
avocat|Avocats|Fruits et légumes|pc|2|2.1||#7fa83a
concombre|Concombre|Fruits et légumes|pc|1|0.89||#5e9b4f
patdouce|Patates douces|Fruits et légumes|g|1000|2.8||#e0793a
butternut|Butternut|Fruits et légumes|g|1500|2.9||#ef9a3c
gingembre|Gingembre|Fruits et légumes|g|100|0.9||#d9b46a
persil|Persil|Fruits et légumes|pc|1|0.99||#4f9a3a
banane|Bananes|Fruits et légumes|pc|6|1.7||#f4d35e
pomme|Pommes|Fruits et légumes|pc|6|2.4||#d9473a
boeuf|Bœuf haché 5 %|Boucherie et volaille|g|500|6.4|viande boeuf|#8a3b2a
poulet|Filets de poulet|Boucherie et volaille|g|600|7.6|viande|#f0d2b0
cuisse|Cuisses de poulet|Boucherie et volaille|g|1000|5.4|viande|#d69a5e
lardons|Lardons|Boucherie et volaille|g|200|1.9|viande porc|#d9826f
jambon|Jambon blanc|Boucherie et volaille|g|240|2.7|viande porc|#f2a7a0
saucisse|Saucisses de Toulouse|Boucherie et volaille|g|500|4.3|viande porc|#a9543d
chorizo|Chorizo|Boucherie et volaille|g|200|2.5|viande porc|#c0392b
coteporc|Côtes de porc|Boucherie et volaille|g|600|5.9|viande porc|#e0a084
sauteporc|Sauté de porc|Boucherie et volaille|g|600|6.2|viande porc|#b9683f
saumon|Pavés de saumon|Poissonnerie|g|250|5.6|poisson|#f28c6a
saumonfume|Saumon fumé|Poissonnerie|g|120|3.9|poisson|#f39a7b
cabillaud|Dos de cabillaud|Surgelés|g|400|4.6|poisson|#f4efe6
thon|Thon au naturel|Épicerie salée|g|140|1.7|poisson|#c9a48a
crevette|Crevettes décortiquées|Surgelés|g|200|3.9|crustaces|#f3876a
oeuf|Œufs|Crèmerie et œufs|pc|6|1.9|oeuf|#f7c548
creme|Crème fraîche|Crèmerie et œufs|ml|200|1.2|lactose|#fbf6ea
lait|Lait demi-écrémé|Crèmerie et œufs|ml|1000|1.05|lactose|#fdfbf5
emmental|Emmental râpé|Crèmerie et œufs|g|200|1.9|lactose|#f5d77a
parmesan|Parmesan|Crèmerie et œufs|g|100|2.4|lactose|#f1dc9a
mozza|Mozzarella|Crèmerie et œufs|g|125|0.89|lactose|#fbfaf3
feta|Feta|Crèmerie et œufs|g|200|2.2|lactose|#f8f4e6
chevre|Bûche de chèvre|Crèmerie et œufs|g|180|2.3|lactose|#f6f2e4
ricotta|Ricotta|Crèmerie et œufs|g|250|1.9|lactose|#fbf8ef
reblochon|Reblochon|Crèmerie et œufs|g|450|5.9|lactose|#f0d78f
yaourt|Yaourt nature|Crèmerie et œufs|g|500|1.1|lactose|#fbfaf6
fromblanc|Fromage blanc|Crèmerie et œufs|g|500|1.6|lactose|#fbfaf6
brisee|Pâte brisée|Crèmerie et œufs|pc|1|1.15|gluten|#e8c27a
pizza|Pâte à pizza|Crèmerie et œufs|pc|1|1.6|gluten|#e9c98a
gnocchi|Gnocchis|Crèmerie et œufs|g|500|1.6|gluten|#efd9a4
tofu|Tofu nature|Crèmerie et œufs|g|400|2.4||#efe6cc
pates|Pâtes|Épicerie salée|g|500|0.95|gluten|#f2cf6b
lasagne|Feuilles de lasagne|Épicerie salée|g|500|1.3|gluten|#f0cd78
riz|Riz|Épicerie salée|g|1000|1.9||#f7f3ea
lentcor|Lentilles corail|Épicerie salée|g|500|1.9||#ec8a4b
lentver|Lentilles vertes|Épicerie salée|g|500|1.7||#7d7a45
poischiche|Pois chiches (boîte)|Épicerie salée|g|400|0.95||#e2bf7c
haricot|Haricots rouges (boîte)|Épicerie salée|g|400|0.95||#8e2f2a
tomconc|Tomates concassées|Épicerie salée|g|400|0.79||#d23a26
coco|Lait de coco|Épicerie salée|ml|400|1.5||#fbf8f0
semoule|Semoule|Épicerie salée|g|1000|1.6|gluten|#ecd28f
nouille|Nouilles|Épicerie salée|g|250|1.5|gluten|#f0c96a
tortilla|Tortillas de blé|Épicerie salée|pc|8|1.8|gluten|#ecd5a1
pita|Pains pita|Boulangerie|pc|6|1.5|gluten|#e8c88f
pesto|Pesto|Épicerie salée|g|190|1.9|lactose|#5f8f2f
chapelure|Chapelure|Épicerie salée|g|250|0.9|gluten|#d9a45a
farine|Farine|Épicerie salée|g|1000|0.9|gluten|#fbf6ea
avoine|Flocons d’avoine|Épicerie sucrée|g|500|1.3|gluten|#e6cf9e
granola|Granola|Épicerie sucrée|g|375|2.4|gluten|#c98c4a
cereales|Céréales|Épicerie sucrée|g|375|2.1|gluten|#d99a45
confiture|Confiture|Épicerie sucrée|g|370|1.9||#b5283c
cacahuete|Beurre de cacahuète|Épicerie sucrée|g|350|2.6|arachide|#b9793d
compote|Compote (gourdes)|Épicerie sucrée|pc|4|1.6||#e6c27a
jus|Jus d’orange|Épicerie sucrée|ml|1000|1.9||#f7a531
fruitsrouges|Fruits rouges|Surgelés|g|500|3.2||#a3223f
petitpois|Petits pois|Surgelés|g|1000|1.9||#7fb446
epinard|Épinards hachés|Surgelés|g|1000|2.2||#2f6b2f
haricotvert|Haricots verts|Surgelés|g|1000|2.1||#5c9a3a
baguette|Baguette|Boulangerie|pc|1|0.95|gluten|#dca35a
brioche|Brioche tranchée|Boulangerie|g|500|2.2|gluten oeuf lactose|#e8b45f
paindemie|Pain de mie|Boulangerie|g|500|1.5|gluten|#f1dcae
painburger|Pains à burger|Boulangerie|pc|4|1.6|gluten|#d9a35b
poire|Poires|Fruits et légumes|pc|4|2.6||#d8c24a
orange|Oranges|Fruits et légumes|pc|4|2||#f39a1f
kiwi|Kiwis|Fruits et légumes|pc|6|2.2||#7a9a2e
ananas|Ananas|Fruits et légumes|pc|1|2.2||#f2c03a
mangue|Mangue|Fruits et légumes|pc|1|1.8||#f5a623
melon|Melon|Fruits et légumes|pc|1|2.5||#f4a259
raisin|Raisin|Fruits et légumes|g|500|2.6||#7d3c98
fraise|Fraises|Fruits et légumes|g|250|2.9||#e0303c
radis|Radis (botte)|Fruits et légumes|pc|1|1.3||#e2416f
betterave|Betteraves cuites|Fruits et légumes|g|500|1.6||#8e1b3e
celeri|Céleri-rave|Fruits et légumes|g|800|1.9||#d9d2b0
chou|Chou vert|Fruits et légumes|pc|1|1.8||#8cbf5a
echalote|Échalotes|Fruits et légumes|g|250|1.5||#b9835a
roquette|Roquette|Fruits et légumes|g|125|1.6||#4f8a2e
basilic|Basilic|Fruits et légumes|pc|1|1.2||#3f8a3a
coriandre|Coriandre|Fruits et légumes|pc|1|0.99||#4c9a3c
menthe|Menthe|Fruits et légumes|pc|1|1||#55a650
boeufbraiser|Bœuf à braiser|Boucherie et volaille|g|800|11.9|viande boeuf|#7a2f22
dinde|Escalopes de dinde|Boucherie et volaille|g|500|6.9|viande|#f0cfae
agneau|Épaule d’agneau|Boucherie et volaille|g|600|9.5|viande|#a4463a
merguez|Merguez|Boucherie et volaille|g|400|4.2|viande boeuf|#b8452f
jamboncru|Jambon cru|Boucherie et volaille|g|100|2.5|viande porc|#c45a5a
colin|Filets de colin|Surgelés|g|400|3.9|poisson|#f5efe2
moules|Moules|Poissonnerie|g|1000|4.5|crustaces|#3b3b4f
mascarpone|Mascarpone|Crèmerie et œufs|g|250|2.4|lactose|#fbf6e8
cremeliq|Crème liquide|Crèmerie et œufs|ml|200|1.3|lactose|#fdfaf2
comte|Comté râpé|Crèmerie et œufs|g|150|2.9|lactose|#f2cf72
raclette|Fromage à raclette|Crèmerie et œufs|g|400|5.5|lactose|#f3d27d
fraisfrom|Fromage frais ail et fines herbes|Crèmerie et œufs|g|150|1.7|lactose|#f8f6ee
feuilletee|Pâte feuilletée|Crèmerie et œufs|pc|1|1.2|gluten|#e9c47a
galette|Galettes de sarrasin|Crèmerie et œufs|pc|6|2.3||#8a6a4a
quinoa|Quinoa|Épicerie salée|g|500|2.6||#e8dcb5
boulgour|Boulgour|Épicerie salée|g|500|1.6|gluten|#d8b97a
polenta|Polenta|Épicerie salée|g|500|1.5||#f2d264
pastecurry|Pâte de curry|Épicerie salée|g|70|2.2||#c8452e
cacahuetes|Cacahuètes|Épicerie salée|g|200|1.9|arachide|#c98d4a
olive|Olives|Épicerie salée|g|150|1.6||#5a5a2a
mais|Maïs doux|Épicerie salée|g|300|1.1||#f6d23f
nachos|Chips tortilla|Épicerie salée|g|200|1.6||#e8b23a
chocolat|Chocolat noir|Épicerie sucrée|g|200|2.1||#4a2a1a
cacao|Cacao en poudre|Épicerie sucrée|g|250|2.6||#5b3a26
amande|Poudre d’amande|Épicerie sucrée|g|125|1.9|fruitsacoque|#e6cfa6
noix|Cerneaux de noix|Épicerie sucrée|g|100|2.2|fruitsacoque|#b98a5a
biscuit|Biscuits (boudoirs)|Épicerie sucrée|g|200|1.5|gluten oeuf|#e8c98a
cocorapee|Noix de coco râpée|Épicerie sucrée|g|100|1.3||#f7f2e6
ananasboite|Ananas au sirop|Épicerie sucrée|g|565|1.9||#f2c84a
glace|Glace vanille|Surgelés|ml|1000|2.9|lactose|#fbf0d0
huile|Huile d’olive|Placard|pc|1|0|||1
levure|Levure chimique|Placard|pc|1|0|||1
vanille|Sucre vanillé|Placard|pc|1|0|||1
cannelle|Cannelle|Placard|pc|1|0|||1
vinaigre|Vinaigre|Placard|pc|1|0|||1
epices|Épices (curry, cumin, paprika)|Placard|pc|1|0|||1
bouillon|Bouillon cube|Placard|pc|1|0|||1
soja|Sauce soja|Placard|pc|1|0|gluten||1
beurre|Beurre|Placard|pc|1|0|lactose||1
moutarde|Moutarde|Placard|pc|1|0|||1
miel|Miel|Placard|pc|1|0|||1
sucre|Sucre|Placard|pc|1|0|||1`;
  const I = {};
  T.trim().split('\n').forEach(l => {
    const [id, n, a, u, pq, pp, tags, col, pl] = l.split('|');
    I[id] = { n, a, u, pq: +pq, pp: +pp, tags: (tags || '').split(' ').filter(Boolean), col: col || '#ddd', pl: !!pl };
  });

  // nom | minutes | type (d = petit-déjeuner, p = plat) | goûts | ingrédients par personne | étapes
  const R = `
Spaghetti bolognaise|25|p|classique enfants|pates:100,boeuf:100,tomconc:150,oignon:.25,ail:.5,carotte:40,huile:0|Faire revenir oignon, ail et carotte hachés dans l’huile.;Ajouter le bœuf et le dorer.;Verser les tomates, saler, poivrer et mijoter 15 min.;Cuire les pâtes et servir avec la sauce.
Pâtes carbonara|20|p|rapide classique|pates:100,lardons:50,oeuf:1,parmesan:15|Cuire les pâtes.;Dorer les lardons à sec.;Battre les œufs avec le parmesan et du poivre.;Hors du feu, mélanger pâtes, lardons et œufs avec un peu d’eau de cuisson.
Curry de lentilles corail au coco|30|p|monde reconfort|lentcor:70,coco:100,tomconc:100,oignon:.25,ail:.5,gingembre:5,riz:70,epices:0|Faire revenir oignon, ail et gingembre avec le curry.;Ajouter lentilles, tomates, lait de coco et deux fois leur volume d’eau.;Mijoter 20 min en remuant.;Servir avec le riz.
Chili con carne|35|p|monde reconfort|boeuf:100,haricot:100,tomconc:150,poivron:.3,oignon:.25,riz:70,epices:0|Dorer oignon et poivron, puis le bœuf.;Ajouter épices, tomates et haricots égouttés.;Mijoter 20 min.;Servir avec le riz.
Chili sin carne|30|p|monde leger|haricot:150,poivron:.5,tomconc:150,oignon:.25,riz:70,epices:0|Faire revenir oignon et poivron.;Ajouter épices, tomates et haricots.;Mijoter 20 min et servir avec le riz.
Poulet curry coco|30|p|monde|poulet:130,coco:100,oignon:.25,courgette:100,riz:70,epices:0|Dorer le poulet en morceaux, réserver.;Faire revenir oignon et courgette avec le curry.;Remettre le poulet, verser le lait de coco, mijoter 10 min.;Servir avec le riz.
Saumon, riz et brocoli|20|p|rapide leger|saumon:125,riz:70,brocoli:150,citron:.25|Cuire le riz.;Cuire le brocoli 6 min à la vapeur.;Poêler le saumon 4 min par face.;Arroser de citron et servir.
Cabillaud et purée maison|30|p|leger classique|cabillaud:130,pdt:250,lait:60,citron:.25,beurre:0|Cuire les pommes de terre 20 min à l’eau.;Les écraser avec le lait chaud et le beurre.;Cuire le cabillaud 10 min au four à 200 °C.;Servir avec un filet de citron.
Tortilla de pommes de terre|35|p|classique|oeuf:2,pdt:200,oignon:.25,salade:.25,huile:0|Cuire pommes de terre en dés et oignon à la poêle 15 min.;Verser les œufs battus.;Cuire à feu doux 10 min, retourner.;Servir avec la salade.
Quiche lorraine|45|p|classique enfants|brisee:.25,lardons:50,oeuf:1,creme:50,emmental:25,salade:.25|Étaler la pâte dans un moule.;Répartir les lardons dorés.;Verser œufs, crème et emmental mélangés.;Cuire 35 min à 180 °C, servir avec la salade.
Quiche épinards et feta|45|p|leger|brisee:.25,epinard:100,oeuf:1,creme:50,feta:40|Décongeler et presser les épinards.;Étaler la pâte, ajouter épinards et feta émiettée.;Verser œufs et crème battus.;Cuire 35 min à 180 °C.
Gratin de pâtes au jambon|30|p|enfants reconfort|pates:100,jambon:40,creme:50,emmental:30|Cuire les pâtes.;Mélanger avec le jambon en dés et la crème.;Couvrir d’emmental et gratiner 15 min à 200 °C.
Risotto aux champignons|35|p|reconfort|riz:80,champi:120,oignon:.25,parmesan:20,bouillon:0|Faire revenir oignon et champignons.;Ajouter le riz et le nacrer 2 min.;Verser le bouillon louche par louche pendant 18 min.;Finir avec le parmesan.
Fajitas de poulet|25|p|monde rapide|tortilla:2,poulet:120,poivron:.5,oignon:.25,avocat:.25,epices:0|Émincer poulet, poivron et oignon.;Les saisir avec les épices 10 min.;Garnir les tortillas chaudes avec l’avocat.
Tacos aux haricots|20|p|monde rapide|tortilla:2,haricot:100,avocat:.5,tomate:80,emmental:25,epices:0|Chauffer les haricots écrasés avec les épices.;Couper tomates et avocat.;Garnir les tortillas et parsemer de fromage.
Pizza jambon champignons|30|p|enfants|pizza:.5,jambon:40,mozza:60,tomconc:70,champi:40|Étaler la pâte et la couvrir de tomates.;Ajouter jambon, champignons et mozzarella.;Cuire 15 min à 240 °C.
Pizza margherita|25|p|enfants classique|pizza:.5,mozza:80,tomconc:80,huile:0|Étaler la pâte et la couvrir de tomates.;Ajouter la mozzarella et un filet d’huile.;Cuire 12 min à 240 °C.
Velouté de butternut|35|p|leger reconfort|butternut:300,pdt:80,oignon:.25,creme:20,bouillon:0|Éplucher et couper la courge et la pomme de terre.;Cuire 25 min dans le bouillon avec l’oignon.;Mixer avec la crème.
Soupe poireaux pommes de terre|35|p|leger classique|poireau:150,pdt:150,creme:20,bouillon:0|Émincer les poireaux et couper les pommes de terre.;Cuire 25 min dans le bouillon.;Mixer avec la crème.
Couscous poulet et légumes|50|p|monde reconfort|cuisse:200,semoule:80,carotte:80,courgette:100,poischiche:70,oignon:.25,epices:0|Dorer le poulet avec l’oignon et les épices.;Ajouter les carottes et 1 L d’eau, cuire 25 min.;Ajouter courgettes et pois chiches, cuire 10 min.;Préparer la semoule et servir.
Poulet rôti et pommes de terre|55|p|classique|cuisse:250,pdt:250,ail:1,huile:0|Disposer poulet et pommes de terre en quartiers dans un plat.;Ajouter l’ail, l’huile, sel et poivre.;Cuire 45 min à 200 °C.
Saucisses aux lentilles|40|p|reconfort|saucisse:120,lentver:70,carotte:50,oignon:.25|Dorer les saucisses.;Ajouter oignon, carottes, lentilles et trois fois leur volume d’eau.;Cuire 25 min à couvert.
Hachis parmentier|50|p|classique enfants|boeuf:100,pdt:250,lait:50,emmental:20,oignon:.25,beurre:0|Cuire les pommes de terre et en faire une purée.;Dorer le bœuf avec l’oignon.;Monter viande puis purée dans un plat et parsemer de fromage.;Gratiner 20 min à 200 °C.
Burgers maison et frites au four|35|p|enfants|painburger:1,boeuf:125,emmental:20,tomate:50,salade:.15,pdt:200,huile:0|Couper les pommes de terre en frites et cuire 30 min à 220 °C.;Former et cuire les steaks.;Monter les burgers avec fromage, tomate et salade.
Wok de nouilles aux crevettes|20|p|monde rapide|nouille:80,crevette:90,poivron:.3,carotte:50,gingembre:3,soja:0|Cuire les nouilles.;Sauter légumes et gingembre 5 min.;Ajouter les crevettes, puis les nouilles et le soja.
Wok de nouilles aux légumes|20|p|monde rapide leger|nouille:80,oeuf:1,carotte:60,courgette:80,gingembre:3,soja:0|Cuire les nouilles.;Sauter les légumes en bâtonnets.;Ajouter l’œuf brouillé, les nouilles et le soja.
Salade de pâtes au thon|20|p|rapide leger|pates:80,thon:50,tomate:100,concombre:.25,huile:0|Cuire et refroidir les pâtes.;Couper tomates et concombre.;Mélanger avec le thon et une vinaigrette.
Bowl patate douce et pois chiches|35|p|leger monde|patdouce:200,poischiche:100,avocat:.25,yaourt:40,riz:50,epices:0|Rôtir patate douce et pois chiches épicés 25 min à 200 °C.;Cuire le riz.;Assembler avec l’avocat et une sauce au yaourt.
Shakshuka|25|p|monde rapide|oeuf:2,tomconc:200,poivron:.5,oignon:.25,feta:20,epices:0|Faire revenir oignon et poivron avec les épices.;Ajouter les tomates et mijoter 10 min.;Casser les œufs dessus, couvrir 6 min et finir avec la feta.
Gratin de courgettes et riz|40|p|leger enfants|courgette:250,creme:40,emmental:30,riz:60|Cuire le riz.;Faire revenir les courgettes en rondelles.;Mélanger avec la crème, couvrir d’emmental et gratiner 20 min.
Croque-monsieur et salade|20|p|rapide enfants|paindemie:100,jambon:40,emmental:30,salade:.25,beurre:0|Garnir le pain beurré de jambon et d’emmental.;Cuire 10 min au four à 220 °C.;Servir avec la salade.
Poulet au citron et semoule|25|p|rapide leger|poulet:130,citron:.5,semoule:70,courgette:150,huile:0|Mariner le poulet au citron.;Le poêler avec les courgettes 12 min.;Servir avec la semoule.
Papillote de saumon aux poireaux|35|p|leger|saumon:125,poireau:150,creme:30,pdt:200|Faire fondre les poireaux 10 min.;Les déposer avec le saumon et la crème dans du papier cuisson.;Cuire 15 min à 200 °C et servir avec des pommes de terre vapeur.
Riz façon paella|40|p|monde|riz:80,poulet:80,chorizo:30,poivron:.3,petitpois:60,oignon:.25,bouillon:0|Dorer poulet et chorizo.;Ajouter oignon, poivron et riz.;Mouiller au bouillon et cuire 20 min, ajouter les petits pois à la fin.
Pâtes à la tomate et au thon|20|p|rapide|pates:100,thon:50,tomconc:120,oignon:.25,huile:0|Faire revenir l’oignon.;Ajouter tomates et thon, mijoter 10 min.;Mélanger avec les pâtes.
Dahl de lentilles et épinards|30|p|monde leger|lentcor:70,epinard:80,coco:60,oignon:.25,ail:.5,riz:60,epices:0|Faire revenir oignon, ail et épices.;Ajouter lentilles, coco et eau, cuire 15 min.;Ajouter les épinards 5 min et servir avec le riz.
Lasagnes à la bolognaise|60|p|classique reconfort enfants|lasagne:80,boeuf:100,tomconc:150,lait:120,emmental:25,oignon:.25,farine:10,beurre:0|Préparer une bolognaise avec le bœuf, l’oignon et les tomates.;Faire une béchamel avec beurre, farine et lait.;Alterner feuilles, sauce et béchamel dans un plat.;Couvrir de fromage et cuire 35 min à 180 °C.
Lasagnes courgettes et ricotta|55|p|leger|lasagne:80,courgette:200,ricotta:60,tomconc:120,mozza:40|Faire revenir les courgettes en dés.;Alterner feuilles, tomates, courgettes et ricotta.;Finir par la mozzarella.;Cuire 35 min à 180 °C.
Pâtes au pesto et haricots verts|20|p|rapide leger|pates:100,pesto:30,haricotvert:100,parmesan:10|Cuire les pâtes avec les haricots verts.;Égoutter en gardant un peu d’eau.;Mélanger avec le pesto et le parmesan.
Pâtes crème et champignons|20|p|rapide reconfort|pates:100,champi:120,creme:50,ail:.5,parmesan:10|Dorer les champignons avec l’ail.;Ajouter la crème et laisser réduire 3 min.;Mélanger avec les pâtes et le parmesan.
Pâtes courgettes et feta|20|p|rapide leger|pates:100,courgette:150,feta:40,citron:.25,huile:0|Cuire les pâtes.;Poêler les courgettes en demi-rondelles.;Mélanger avec la feta émiettée et le zeste de citron.
One pot pasta tomate mozza|20|p|rapide enfants|pates:100,tomate:150,mozza:50,oignon:.25,ail:.5|Mettre pâtes, tomates, oignon, ail et eau dans une sauteuse.;Cuire 12 min en remuant jusqu’à absorption.;Ajouter la mozzarella en morceaux.
Pâtes au saumon fumé|20|p|rapide|pates:100,saumonfume:40,creme:50,citron:.25|Cuire les pâtes.;Chauffer la crème avec le zeste de citron.;Ajouter le saumon en lanières hors du feu et mélanger.
Gnocchis poêlés tomates et mozza|20|p|rapide enfants|gnocchi:200,tomate:120,mozza:50,huile:0|Poêler les gnocchis dans l’huile 6 min.;Ajouter les tomates en dés 3 min.;Finir avec la mozzarella.
Gnocchis crème et épinards|20|p|rapide reconfort|gnocchi:200,epinard:100,creme:50,parmesan:10|Faire dorer les gnocchis.;Ajouter les épinards et la crème.;Laisser réduire 5 min et parsemer de parmesan.
Tartiflette|50|p|reconfort|pdt:300,lardons:50,reblochon:110,oignon:.25,creme:30|Cuire les pommes de terre et les couper en rondelles.;Dorer lardons et oignon.;Mélanger dans un plat avec la crème et couvrir de reblochon.;Cuire 25 min à 200 °C.
Gratin dauphinois et salade|60|p|classique reconfort|pdt:300,creme:60,lait:80,ail:.5,salade:.25|Couper les pommes de terre en fines rondelles.;Les cuire 10 min dans le lait avec l’ail.;Verser dans un plat avec la crème.;Cuire 45 min à 180 °C et servir avec la salade.
Omelette aux champignons|15|p|rapide leger|oeuf:2,champi:100,salade:.25,beurre:0|Faire revenir les champignons.;Verser les œufs battus.;Cuire à feu doux, plier et servir avec la salade.
Crêpes complètes|30|p|classique enfants|farine:60,oeuf:1.5,lait:120,jambon:40,emmental:30|Préparer une pâte avec la farine, un œuf et le lait.;Cuire les crêpes.;Garnir de jambon, fromage et casser un œuf au centre.;Replier et cuire 2 min.
Blanquette de poulet|45|p|classique reconfort|poulet:130,carotte:80,champi:60,creme:40,riz:70,bouillon:0|Cuire le poulet en morceaux et les carottes 25 min dans le bouillon.;Ajouter les champignons 10 min.;Lier avec la crème.;Servir avec le riz.
Poulet basquaise|45|p|classique monde|cuisse:200,poivron:.6,tomconc:120,oignon:.25,riz:70|Dorer les cuisses de poulet.;Ajouter oignon et poivrons en lanières.;Verser les tomates et mijoter 30 min.;Servir avec le riz.
Poulet tikka masala|35|p|monde|poulet:130,yaourt:50,tomconc:120,oignon:.25,riz:70,epices:0|Mariner le poulet dans le yaourt et les épices.;Le dorer puis ajouter oignon et tomates.;Mijoter 15 min et servir avec le riz.
Poulet teriyaki et brocoli|25|p|monde rapide|poulet:130,riz:70,brocoli:120,soja:0,miel:0|Cuire le riz et le brocoli.;Dorer le poulet en morceaux.;Laquer avec soja et miel 3 min.
Nuggets maison et frites au four|40|p|enfants|poulet:120,chapelure:30,oeuf:.5,pdt:200,huile:0|Couper les frites et les cuire 30 min à 220 °C.;Paner les morceaux de poulet dans l’œuf puis la chapelure.;Les cuire 15 min au four.
Escalopes de poulet à la crème|25|p|classique|poulet:130,creme:50,champi:80,pates:80|Dorer les escalopes.;Ajouter champignons et crème, mijoter 8 min.;Servir avec les pâtes.
Poulet et patates douces rôties|45|p|leger|cuisse:200,patdouce:200,oignon:.25,epices:0,huile:0|Couper les patates douces en cubes.;Les disposer avec le poulet et l’oignon.;Assaisonner et cuire 40 min à 200 °C.
Salade César|25|p|leger|poulet:110,salade:.5,parmesan:15,paindemie:40,yaourt:30,citron:.25|Griller le poulet et le couper en lanières.;Dorer le pain en croûtons.;Mélanger salade, poulet, croûtons, parmesan et sauce yaourt citron.
Wraps poulet et crudités|20|p|rapide leger|tortilla:2,poulet:100,salade:.25,tomate:80,yaourt:30|Poêler le poulet en lanières.;Garnir les tortillas de salade, tomate et poulet.;Ajouter la sauce au yaourt et rouler.
Boulettes de bœuf sauce tomate|35|p|enfants reconfort|boeuf:110,oeuf:.25,tomconc:150,pates:80,oignon:.25|Mélanger bœuf, œuf et oignon haché, former des boulettes.;Les dorer à la poêle.;Ajouter les tomates et mijoter 15 min.;Servir avec les pâtes.
Moussaka|60|p|monde reconfort|aubergine:200,boeuf:100,tomconc:100,lait:100,emmental:25,farine:10,beurre:0|Rôtir les aubergines en tranches.;Préparer la viande à la tomate.;Alterner aubergines et viande, couvrir de béchamel et de fromage.;Cuire 35 min à 180 °C.
Bœuf sauté façon thaï|20|p|monde rapide|boeuf:110,poivron:.3,riz:70,gingembre:3,ail:.5,soja:0|Cuire le riz.;Saisir le bœuf avec ail et gingembre.;Ajouter le poivron et le soja 3 min.
Tomates farcies|60|p|classique|tomate:250,boeuf:90,riz:60,oignon:.25|Évider les tomates.;Les farcir de bœuf assaisonné et d’oignon.;Cuire 40 min à 180 °C sur le riz cru avec un peu d’eau.
Courgettes farcies|55|p|classique leger|courgette:250,boeuf:90,riz:50,emmental:15|Couper les courgettes en deux et les évider.;Les farcir de bœuf mélangé à la chair.;Parsemer de fromage et cuire 35 min à 180 °C.;Servir avec le riz.
Poivrons farcis végétariens|50|p|leger monde|poivron:1,riz:50,haricot:80,tomconc:60,emmental:20|Cuire le riz.;Le mélanger aux haricots et aux tomates.;Farcir les poivrons, parsemer de fromage et cuire 30 min à 190 °C.
Bolognaise de lentilles|35|p|leger enfants|pates:100,lentver:50,tomconc:150,carotte:50,oignon:.25|Faire revenir oignon et carotte.;Ajouter lentilles, tomates et eau, cuire 25 min.;Servir sur les pâtes.
Saucisses purée|35|p|enfants classique|saucisse:120,pdt:250,lait:60,beurre:0|Cuire les pommes de terre et en faire une purée.;Poêler les saucisses 15 min.;Servir ensemble.
Rougail saucisse|45|p|monde reconfort|saucisse:120,tomconc:150,oignon:.25,riz:70,epices:0|Couper et dorer les saucisses.;Ajouter oignon, épices et tomates.;Mijoter 25 min et servir avec le riz.
Côtes de porc et haricots verts|25|p|classique rapide|coteporc:150,haricotvert:150,pdt:150,beurre:0|Cuire haricots verts et pommes de terre.;Poêler les côtes 5 min par face.;Servir avec une noisette de beurre.
Porc au caramel et riz|35|p|monde|sauteporc:120,riz:70,oignon:.25,soja:0,sucre:0|Faire un caramel avec le sucre.;Ajouter le porc et l’oignon, dorer.;Déglacer au soja et cuire 20 min.;Servir avec le riz.
Endives au jambon|50|p|classique reconfort|endive:250,jambon:60,lait:120,emmental:25,farine:10,beurre:0|Cuire les endives 15 min.;Les rouler dans le jambon.;Napper de béchamel et de fromage.;Gratiner 25 min à 200 °C.
Quiche aux poireaux|50|p|leger classique|brisee:.25,poireau:150,oeuf:1,creme:50,emmental:20|Faire fondre les poireaux.;Les répartir sur la pâte.;Couvrir d’œufs, crème et fromage.;Cuire 35 min à 180 °C.
Tarte à la tomate et moutarde|45|p|leger|brisee:.25,tomate:150,emmental:25,moutarde:0,salade:.25|Tartiner la pâte de moutarde.;Parsemer de fromage et couvrir de rondelles de tomates.;Cuire 35 min à 180 °C.
Pizza chorizo poivrons|30|p|enfants monde|pizza:.5,chorizo:30,poivron:.3,mozza:60,tomconc:70|Étaler la pâte et la couvrir de tomates.;Ajouter chorizo, poivron et mozzarella.;Cuire 15 min à 240 °C.
Flammekueche|30|p|classique|pizza:.5,creme:60,lardons:50,oignon:.5|Étaler la pâte finement.;Couvrir de crème, d’oignons émincés et de lardons.;Cuire 12 min à 250 °C.
Pizza courgette et chèvre|30|p|leger|pizza:.5,courgette:100,chevre:45,creme:30|Étaler la pâte et la couvrir de crème.;Ajouter courgettes fines et rondelles de chèvre.;Cuire 15 min à 240 °C.
Salade de lentilles et feta|25|p|leger|lentver:70,feta:40,tomate:100,concombre:.25,oignon:.15,huile:0|Cuire les lentilles 20 min et les refroidir.;Couper tomate, concombre et oignon.;Mélanger avec la feta et une vinaigrette.
Taboulé|20|p|leger rapide|semoule:70,tomate:120,concombre:.3,citron:.5,persil:.25,huile:0|Hydrater la semoule à l’eau froide.;Ajouter tomates, concombre et persil hachés.;Assaisonner de citron et d’huile.
Salade niçoise|25|p|leger classique|thon:50,oeuf:1,tomate:120,haricotvert:80,pdt:120,salade:.25|Cuire œufs, haricots verts et pommes de terre.;Disposer sur la salade avec tomates et thon.;Assaisonner.
Salade grecque et pita|15|p|leger rapide|feta:50,tomate:120,concombre:.3,poivron:.25,oignon:.15,pita:1|Couper tomates, concombre, poivron et oignon.;Ajouter la feta en dés.;Servir avec la pita grillée.
Poke bowl au saumon|25|p|monde leger|saumon:110,riz:70,avocat:.5,concombre:.25,soja:0|Cuire et refroidir le riz.;Couper le saumon cuit, l’avocat et le concombre.;Assembler et arroser de soja.
Tofu sauté aux légumes|25|p|monde leger|tofu:120,brocoli:100,carotte:60,riz:70,soja:0|Cuire le riz.;Dorer le tofu en cubes.;Ajouter les légumes et le soja, sauter 6 min.
Curry de pois chiches et épinards|30|p|monde leger|poischiche:130,epinard:80,coco:80,tomconc:80,riz:70,epices:0|Faire revenir les épices.;Ajouter pois chiches, tomates et coco, mijoter 15 min.;Ajouter les épinards et servir avec le riz.
Curry de légumes|35|p|monde leger|pdt:120,carotte:80,courgette:100,coco:80,riz:60,epices:0|Couper les légumes en dés.;Les faire revenir avec le curry.;Ajouter le coco et cuire 20 min, servir avec le riz.
Soupe de lentilles corail et carottes|30|p|leger reconfort|lentcor:60,carotte:120,oignon:.25,coco:40,bouillon:0|Faire revenir l’oignon.;Ajouter carottes, lentilles et bouillon, cuire 20 min.;Mixer avec le lait de coco.
Minestrone|40|p|leger classique|pates:40,carotte:60,courgette:80,haricot:60,tomconc:100,poireau:50,bouillon:0|Faire revenir les légumes en dés.;Ajouter tomates et bouillon, cuire 20 min.;Ajouter pâtes et haricots, cuire 10 min.
Soupe à l’oignon gratinée|50|p|reconfort classique|oignon:1,baguette:.25,emmental:30,bouillon:0,beurre:0|Faire fondre les oignons au beurre 20 min.;Ajouter le bouillon et cuire 15 min.;Couvrir de pain et de fromage, gratiner.
Velouté de carottes au coco|30|p|leger|carotte:200,coco:60,oignon:.25,gingembre:3,bouillon:0|Cuire carottes, oignon et gingembre dans le bouillon 20 min.;Mixer avec le lait de coco.
Ramen express|20|p|monde rapide|nouille:80,oeuf:1,champi:60,poireau:40,soja:0,bouillon:0|Cuire l’œuf 6 min 30.;Chauffer le bouillon avec le soja et les légumes.;Ajouter les nouilles et servir avec l’œuf.
Pad thaï au poulet|25|p|monde|nouille:80,poulet:90,oeuf:1,carotte:50,citron:.25,soja:0|Cuire les nouilles.;Sauter le poulet puis la carotte.;Ajouter œuf, nouilles, soja et citron.
Riz cantonais|20|p|rapide enfants|riz:80,oeuf:1,jambon:40,petitpois:50,soja:0|Cuire le riz la veille si possible.;Faire une omelette et la couper.;Sauter riz, jambon, petits pois et omelette avec le soja.
Riz frit aux légumes|20|p|rapide leger|riz:80,oeuf:1,carotte:50,petitpois:50,soja:0|Cuire le riz.;Sauter les légumes.;Ajouter riz, œuf brouillé et soja.
Curry de crevettes au coco|25|p|monde|crevette:90,coco:100,poivron:.3,riz:70,epices:0|Faire revenir le poivron avec les épices.;Ajouter le lait de coco et les crevettes 5 min.;Servir avec le riz.
Pâtes aux crevettes et à l’ail|20|p|rapide|pates:100,crevette:80,ail:1,citron:.25,huile:0|Cuire les pâtes.;Dorer l’ail et les crevettes dans l’huile.;Mélanger avec les pâtes et le citron.
Poisson pané maison et purée|35|p|enfants|cabillaud:130,chapelure:25,oeuf:.5,pdt:250,lait:50|Cuire les pommes de terre pour la purée.;Paner le cabillaud dans l’œuf puis la chapelure.;Le cuire 15 min au four à 200 °C.
Cabillaud au coco et riz|25|p|monde leger|cabillaud:130,coco:80,tomate:80,riz:70,epices:0|Faire chauffer le lait de coco avec les épices et les tomates.;Pocher le cabillaud 8 min dans la sauce.;Servir avec le riz.
Lasagnes saumon et épinards|55|p|reconfort|lasagne:80,saumon:90,epinard:100,creme:50,lait:80|Mélanger épinards, crème et lait.;Alterner feuilles, saumon émietté et épinards.;Cuire 35 min à 180 °C.
Burritos au bœuf|30|p|monde|tortilla:2,boeuf:90,haricot:60,riz:40,emmental:20,epices:0|Cuire le riz.;Dorer le bœuf avec les épices et les haricots.;Garnir les tortillas, ajouter le fromage et rouler.
Enchiladas végétariennes|40|p|monde leger|tortilla:2,haricot:100,tomconc:100,poivron:.3,emmental:30|Mélanger haricots et poivron.;Garnir et rouler les tortillas.;Napper de tomates et de fromage, cuire 20 min.
Quesadillas poulet fromage|20|p|rapide enfants|tortilla:2,poulet:90,emmental:40,poivron:.25|Garnir une tortilla de poulet, poivron et fromage.;Couvrir d’une seconde tortilla.;Dorer 3 min de chaque côté.
Röstis et salade|30|p|classique|pdt:250,oeuf:.5,farine:10,salade:.25,huile:0|Râper les pommes de terre et les presser.;Mélanger avec œuf et farine.;Cuire en galettes à la poêle et servir avec la salade.
Œufs cocotte aux épinards|20|p|rapide leger|oeuf:2,epinard:80,creme:30,paindemie:50|Répartir épinards et crème dans des ramequins.;Casser les œufs dessus.;Cuire 12 min au four à 180 °C et servir avec des mouillettes.
Frittata courgettes et feta|25|p|leger rapide|oeuf:2,courgette:150,feta:30,salade:.25|Faire revenir les courgettes.;Verser les œufs battus et la feta.;Finir 10 min au four.
Gratin de chou-fleur|45|p|reconfort|choufleur:.4,lait:120,emmental:30,farine:10,beurre:0|Cuire le chou-fleur 10 min.;Préparer une béchamel.;Napper, couvrir de fromage et gratiner 25 min.
Ratatouille et riz|50|p|leger classique|courgette:120,aubergine:120,poivron:.3,tomate:120,oignon:.25,riz:60,huile:0|Couper les légumes en dés.;Les faire revenir séparément puis ensemble.;Mijoter 30 min et servir avec le riz.
Couscous végétarien|40|p|monde leger|semoule:80,poischiche:100,carotte:80,courgette:100,oignon:.25,epices:0|Faire revenir oignon et épices.;Ajouter carottes et eau, cuire 15 min.;Ajouter courgettes et pois chiches 10 min et servir avec la semoule.
Falafels maison et pita|35|p|monde|poischiche:130,farine:15,oignon:.25,pita:1,yaourt:40,tomate:60,epices:0|Mixer pois chiches, oignon, épices et farine.;Former des boulettes et les cuire à la poêle.;Garnir les pitas avec tomate et sauce au yaourt.
Kebab maison au poulet|25|p|monde enfants|poulet:120,pita:1,tomate:60,salade:.2,yaourt:40,epices:0|Mariner le poulet en lanières dans les épices.;Le poêler 8 min.;Garnir les pitas de crudités et sauce au yaourt.
Spaghetti ail et huile|15|p|rapide|pates:110,ail:1,persil:.1,huile:0|Cuire les pâtes.;Dorer doucement l’ail émincé dans l’huile.;Mélanger avec les pâtes et le persil.
Mac and cheese|30|p|enfants reconfort|pates:100,lait:120,emmental:50,farine:10,beurre:0|Cuire les pâtes.;Préparer une sauce avec beurre, farine, lait et fromage.;Mélanger et gratiner 10 min.
Pommes de terre sautées, lardons et œuf|30|p|reconfort|pdt:250,lardons:50,oeuf:1,salade:.25|Faire sauter les pommes de terre en dés 20 min.;Ajouter les lardons.;Servir avec un œuf au plat et la salade.
Porridge banane et miel|10|d|rapide|avoine:50,lait:200,banane:.5,miel:0|Chauffer flocons et lait 5 min en remuant.;Ajouter la banane en rondelles et le miel.
Tartines beurre et confiture|5|d|rapide classique enfants|baguette:.25,confiture:25,beurre:0,jus:150|Couper et griller la baguette.;Tartiner de beurre et de confiture.;Servir avec le jus d’orange.
Yaourt, granola et fruits rouges|5|d|rapide leger|yaourt:125,granola:40,fruitsrouges:50|Verser le yaourt dans un bol.;Ajouter le granola et les fruits rouges décongelés.
Pancakes|20|d|enfants|farine:50,oeuf:.5,lait:70,confiture:15,sucre:0|Mélanger farine, œuf, lait et un peu de sucre.;Cuire de petites crêpes épaisses à la poêle.;Servir avec la confiture.
Œufs brouillés et tartines|10|d|classique|oeuf:2,paindemie:50,beurre:0,jus:150|Battre les œufs et les cuire doucement au beurre.;Griller le pain.;Servir avec le jus d’orange.
Smoothie banane et fruits rouges|5|d|rapide leger|banane:.5,fruitsrouges:60,yaourt:60,lait:100|Mixer tous les ingrédients.;Servir bien frais.
Pain perdu|15|d|enfants reconfort|brioche:70,oeuf:.5,lait:60,sucre:0,beurre:0|Battre l’œuf avec le lait et le sucre.;Tremper les tranches de brioche.;Les dorer au beurre.
Céréales et lait|3|d|rapide enfants|cereales:40,lait:200,banane:.25|Verser les céréales et le lait.;Ajouter quelques rondelles de banane.
Crêpes du matin|25|d|classique enfants|farine:50,oeuf:.5,lait:100,confiture:20,sucre:0|Préparer la pâte et la laisser reposer.;Cuire les crêpes finement.;Garnir de confiture ou de sucre.
Fromage blanc, pomme et miel|5|d|rapide leger|fromblanc:150,pomme:.5,miel:0|Couper la pomme en dés.;Mélanger au fromage blanc avec le miel.
Overnight oats|5|d|rapide leger|avoine:50,lait:120,yaourt:50,fruitsrouges:40|La veille, mélanger flocons, lait et yaourt.;Laisser au frais toute la nuit.;Ajouter les fruits rouges le matin.
Tartine avocat et œuf|10|d|leger|paindemie:50,avocat:.5,oeuf:1,citron:.1|Griller le pain.;Écraser l’avocat avec le citron.;Ajouter un œuf poché ou au plat.
Tartines beurre de cacahuète et banane|5|d|rapide|paindemie:50,cacahuete:20,banane:.5|Griller le pain.;Tartiner de beurre de cacahuète.;Couvrir de rondelles de banane.
Brioche et compote|3|d|rapide enfants|brioche:60,compote:1,lait:150|Servir la brioche avec une compote et un verre de lait.
Omelette au fromage|10|d|classique|oeuf:2,emmental:20,paindemie:30,beurre:0|Battre les œufs et les cuire au beurre.;Ajouter le fromage et plier.;Servir avec du pain grillé.
Muesli maison aux pommes|5|d|leger|avoine:50,pomme:.5,lait:150,miel:0|Mélanger les flocons avec la pomme râpée.;Verser le lait et un filet de miel.Lasagnes maison|75|p|classique reconfort enfants|lasagne:60,boeuf:100,tomconc:150,oignon:.25,ail:.5,carotte:30,lait:100,farine:10,beurre:0,emmental:30,parmesan:10|Faire revenir oignon, ail et carotte hachés, puis dorer le bœuf.;Ajouter les tomates et laisser mijoter 25 min.;Préparer la béchamel : fondre le beurre, ajouter la farine puis le lait chaud en fouettant.;Alterner sauce, feuilles de lasagne et béchamel dans un plat.;Couvrir d’emmental et de parmesan, cuire 40 min à 180 °C.
Gratin dauphinois et jambon|80|p|classique reconfort|pdt:300,creme:100,lait:100,ail:.5,emmental:30,jambon:60,salade:.25|Éplucher et trancher finement les pommes de terre.;Frotter le plat à l’ail, étaler les pommes de terre en couches.;Verser crème et lait salés et poivrés, parsemer d’emmental.;Cuire 1 h à 170 °C, servir avec le jambon et la salade.
Lasagnes épinards et ricotta|65|p|leger classique|lasagne:60,epinard:120,ricotta:60,tomconc:150,oignon:.25,parmesan:15,mozza:30|Faire revenir l’oignon, ajouter les tomates et mijoter 15 min.;Mélanger épinards décongelés, ricotta et poivre.;Alterner sauce, lasagnes et farce dans un plat.;Couvrir de mozzarella et de parmesan, cuire 35 min à 180 °C.
Sauté de porc mijoté aux légumes|75|p|classique reconfort|sauteporc:140,carotte:100,pdt:150,oignon:.25,tomconc:50,ail:.5|Dorer le porc avec oignon et ail.;Ajouter tomates, carottes et pommes de terre en morceaux.;Couvrir d’eau et mijoter 1 h à feu doux.
Ratatouille mijotée et riz|60|p|leger classique|courgette:100,aubergine:100,poivron:.4,tomconc:150,oignon:.25,ail:.5,riz:70,huile:0|Couper tous les légumes en dés.;Les faire revenir séparément à l’huile d’olive.;Réunir avec les tomates et mijoter 35 min.;Servir avec le riz.
Curry pois chiches et patate douce|55|p|monde leger|poischiche:100,patdouce:150,coco:100,tomconc:80,oignon:.25,gingembre:5,riz:70,epices:0|Faire revenir oignon, gingembre et épices.;Ajouter patate douce en cubes, tomates, pois chiches et lait de coco.;Mijoter 30 min jusqu’à ce que la patate douce soit fondante.;Servir avec le riz.
Tajine de poulet et semoule|75|p|monde reconfort|cuisse:200,carotte:80,courgette:80,poischiche:60,oignon:.25,semoule:70,epices:0,citron:.1|Dorer les cuisses avec l’oignon et les épices.;Ajouter carottes, courgettes, pois chiches et un verre d’eau.;Couvrir et mijoter 50 min.;Servir sur la semoule avec un filet de citron.
Pizza maison garnie|60|p|classique enfants|pizza:.5,tomconc:80,mozza:60,jambon:40,champi:50,oignon:.15,salade:.25|Étaler la pâte sur une plaque.;Napper de tomates concassées assaisonnées.;Garnir de jambon, champignons, oignon et mozzarella.;Cuire 20 min à 220 °C, servir avec la salade.
Gratin de chou-fleur et lardons|60|p|classique reconfort|choufleur:.4,lardons:40,creme:60,emmental:35,lait:60,pdt:100|Cuire le chou-fleur en fleurettes et les pommes de terre en rondelles 10 min.;Dorer les lardons à sec.;Disposer le tout dans un plat avec crème et lait.;Couvrir d’emmental et gratiner 30 min à 190 °C.
Cabillaud et légumes rôtis|55|p|leger|cabillaud:130,pdt:200,courgette:100,carotte:60,citron:.2,huile:0|Couper pommes de terre, courgettes et carottes en morceaux.;Les rôtir 35 min à 200 °C avec l’huile.;Ajouter le cabillaud et cuire 12 min.;Servir avec le citron.
Burger maison et pommes de terre au four|55|p|enfants classique|painburger:1,boeuf:120,emmental:20,salade:.15,tomate:60,oignon:.15,pdt:200,huile:0|Couper les pommes de terre en bâtonnets, les cuire 35 min à 220 °C.;Former les steaks et les poêler 4 min par face.;Toaster les pains, garnir de steak, fromage, tomate, oignon et salade.
Parmentier de lentilles corail|65|p|reconfort leger|lentcor:80,pdt:250,carotte:60,oignon:.25,lait:50,emmental:20,beurre:0|Cuire les lentilles 15 min avec oignon et carottes.;Écraser les pommes de terre cuites avec lait et beurre.;Étaler les lentilles dans un plat, recouvrir de purée et d’emmental.;Gratiner 20 min à 200 °C.
Quiche poireaux et saumon fumé|60|p|classique|brisee:.25,poireau:100,saumonfume:30,oeuf:1,creme:50,emmental:20,salade:.25|Faire fondre les poireaux émincés 10 min à la poêle.;Étaler la pâte, garnir de poireaux et de saumon fumé.;Verser œufs, crème et emmental mélangés.;Cuire 35 min à 180 °C, servir avec la salade.
Salade de pâtes, thon et tomate|20|p|rapide leger|pates:80,thon:50,tomate:100,concombre:.2,huile:0|Cuire les pâtes et les refroidir.;Couper tomate et concombre en dés.;Mélanger avec le thon émietté, l’huile et du poivre.
Riz crémeux aux champignons|30|p|classique reconfort|riz:80,champi:100,oignon:.25,parmesan:20,creme:30,bouillon:0|Faire revenir oignon et champignons.;Ajouter le riz, puis le bouillon petit à petit en remuant.;Finir avec la crème et le parmesan.
Gratin de courgettes et chèvre|45|p|leger classique|courgette:250,chevre:40,creme:40,oeuf:1,emmental:20|Couper les courgettes en rondelles et les précuire 5 min.;Les disposer dans un plat avec le chèvre en morceaux.;Verser œuf et crème battus, ajouter l’emmental.;Cuire 30 min à 180 °C.
Omelette aux champignons et salade|15|p|rapide|oeuf:3,champi:80,salade:.25,beurre:0|Faire sauter les champignons.;Verser les œufs battus et cuire à feu moyen.;Plier l’omelette et servir avec la salade.
Omelette jambon fromage|15|p|rapide enfants|oeuf:3,jambon:40,emmental:25,salade:.25|Battre les œufs avec du poivre.;Les cuire à la poêle, garnir de jambon et d’emmental.;Plier et servir avec la salade.
Croque-monsieur maison|20|p|rapide enfants|paindemie:120,jambon:50,emmental:40,lait:30,farine:5,beurre:0,salade:.25|Préparer une béchamel légère avec beurre, farine et lait.;Garnir le pain de jambon, béchamel et emmental.;Gratiner 12 min à 200 °C.
Wraps thon et avocat|15|p|rapide leger|tortilla:2,thon:50,avocat:.5,tomate:50,salade:.2|Écraser l’avocat à la fourchette.;Étaler sur les tortillas, ajouter thon, tomate et salade.;Rouler et couper en deux.
Pitas poulet et yaourt|20|p|monde rapide|pita:2,poulet:100,yaourt:60,concombre:.2,tomate:60,citron:.1|Poêler le poulet en dés.;Mélanger yaourt, citron et concombre.;Garnir les pitas chauds.
Pitas pois chiches et feta|15|p|rapide monde|pita:2,poischiche:100,feta:40,tomate:80,concombre:.2,citron:.1|Égoutter les pois chiches et les écraser grossièrement.;Ajouter feta émiettée, tomate, concombre et citron.;Garnir les pitas.
Soupe de poireaux et pommes de terre|35|p|reconfort leger|poireau:150,pdt:150,oignon:.25,creme:30,bouillon:0|Faire revenir oignon et poireaux émincés.;Ajouter pommes de terre en dés, bouillon et eau, cuire 25 min.;Mixer et finir avec la crème.
Soupe de carottes et coco|35|p|monde leger|carotte:200,coco:80,oignon:.25,gingembre:5,bouillon:0|Faire revenir oignon et gingembre.;Ajouter carottes et bouillon, cuire 25 min.;Mixer avec le lait de coco.
Velouté de champignons|30|p|reconfort|champi:150,oignon:.25,creme:50,pdt:80,bouillon:0|Faire revenir oignon et champignons.;Ajouter pomme de terre et bouillon, cuire 20 min.;Mixer et ajouter la crème.
Soupe de lentilles corail|30|p|leger reconfort|lentcor:70,carotte:100,oignon:.25,tomconc:60,epices:0,bouillon:0|Faire revenir oignon et carottes avec les épices.;Ajouter lentilles, tomates et bouillon.;Cuire 20 min puis mixer.
Pâtes pesto et poulet|20|p|rapide enfants|pates:100,pesto:30,poulet:100,tomate:60,parmesan:10|Cuire les pâtes.;Poêler le poulet en dés.;Mélanger avec le pesto, la tomate et le parmesan.
Pâtes aux courgettes et chèvre|20|p|rapide leger|pates:100,courgette:150,chevre:40,huile:0|Cuire les pâtes.;Faire sauter les courgettes en dés.;Mélanger avec le chèvre émietté.
Pâtes thon et tomate|20|p|rapide classique|pates:100,thon:60,tomconc:120,oignon:.25,ail:.5|Faire revenir oignon et ail.;Ajouter tomates et thon, mijoter 10 min.;Mélanger aux pâtes cuites.
Pâtes aux champignons et à la crème|20|p|rapide reconfort|pates:100,champi:100,creme:50,oignon:.15,persil:.05|Faire dorer les champignons avec l’oignon.;Ajouter la crème.;Mélanger aux pâtes et parsemer de persil.
Pâtes saumon et épinards|25|p|rapide|pates:100,saumon:100,epinard:100,creme:40|Cuire les pâtes.;Poêler le saumon en dés avec les épinards.;Ajouter la crème et mélanger aux pâtes.
Pâtes ricotta et épinards|20|p|rapide leger|pates:100,ricotta:60,epinard:100,parmesan:10,ail:.5|Cuire les pâtes.;Faire revenir ail et épinards.;Mélanger avec ricotta et parmesan.
Pâtes chorizo et poivron|25|p|classique monde|pates:100,chorizo:40,poivron:.3,tomconc:100,oignon:.25|Faire revenir oignon, poivron et chorizo.;Ajouter les tomates, mijoter 10 min.;Mélanger aux pâtes.
Pâtes tomate et mozzarella|20|p|rapide enfants|pates:100,tomconc:130,mozza:50,ail:.5,oignon:.15|Faire revenir oignon et ail, ajouter les tomates.;Mijoter 10 min.;Mélanger aux pâtes et ajouter la mozzarella en dés.
Spaghettis crevettes et ail|20|p|rapide|pates:100,crevette:100,ail:1,citron:.15,persil:.05,huile:0|Cuire les pâtes.;Faire sauter ail et crevettes à l’huile.;Mélanger avec citron et persil.
Gnocchis poêlés aux champignons|20|p|rapide reconfort|gnocchi:200,champi:100,creme:40,parmesan:10|Dorer les gnocchis à la poêle.;Ajouter les champignons puis la crème.;Parsemer de parmesan.
Gnocchis gratinés tomate mozzarella|35|p|classique enfants|gnocchi:200,tomconc:120,mozza:60,oignon:.15|Faire revenir l’oignon, ajouter les tomates.;Mélanger avec les gnocchis dans un plat.;Couvrir de mozzarella et gratiner 20 min à 200 °C.
Gnocchis jambon et épinards|25|p|rapide|gnocchi:200,jambon:50,epinard:100,creme:40|Dorer les gnocchis.;Ajouter jambon, épinards et crème.;Mijoter 5 min.
Gratin de gnocchis au chèvre et lardons|35|p|reconfort|gnocchi:200,chevre:40,creme:50,lardons:30|Dorer les lardons.;Mélanger avec gnocchis, chèvre et crème dans un plat.;Gratiner 20 min à 200 °C.
Riz sauté aux légumes et à l’œuf|20|p|rapide monde|riz:80,oeuf:1,carotte:60,petitpois:60,soja:0,huile:0|Cuire le riz et le laisser refroidir.;Sauter carottes et petits pois.;Ajouter le riz, l’œuf battu et la sauce soja.
Riz sauté au poulet|25|p|monde rapide|riz:80,poulet:100,poivron:.3,oignon:.15,soja:0|Poêler le poulet en dés.;Ajouter oignon et poivron.;Mélanger au riz cuit avec la sauce soja.
Riz sauté aux crevettes|20|p|monde rapide|riz:80,crevette:100,haricotvert:80,ail:.5,soja:0,gingembre:3|Sauter ail, gingembre et haricots verts.;Ajouter les crevettes.;Mélanger au riz cuit avec la sauce soja.
Nouilles sautées au poulet|20|p|monde rapide|nouille:80,poulet:100,carotte:60,poivron:.3,soja:0|Cuire les nouilles.;Sauter poulet, carotte et poivron.;Ajouter les nouilles et la sauce soja.
Nouilles sautées au tofu|20|p|monde leger rapide|nouille:80,tofu:100,brocoli:100,soja:0,gingembre:3|Cuire les nouilles.;Dorer le tofu en cubes avec le brocoli.;Mélanger avec gingembre et sauce soja.
Nouilles crevettes et coco|25|p|monde|nouille:80,crevette:100,coco:80,carotte:50,gingembre:3|Faire revenir carotte et gingembre.;Ajouter le lait de coco et les crevettes, cuire 5 min.;Servir sur les nouilles cuites.
Soupe de nouilles au poulet|25|p|monde reconfort|nouille:80,poulet:80,oeuf:1,carotte:50,bouillon:0,soja:0|Chauffer le bouillon avec carotte et poulet en lamelles.;Ajouter les nouilles et l’œuf.;Assaisonner de sauce soja.
Ramen aux légumes et à l’œuf|25|p|monde leger|nouille:80,oeuf:1,champi:60,epinard:60,bouillon:0,soja:0|Chauffer le bouillon avec la sauce soja.;Y cuire champignons, épinards et nouilles.;Servir avec l’œuf cuit dur coupé en deux.
Bœuf sauté aux nouilles|25|p|monde|nouille:80,boeuf:100,poivron:.3,carotte:50,soja:0,ail:.5|Cuire les nouilles.;Dorer le bœuf avec ail, poivron et carotte.;Ajouter nouilles et sauce soja.
Semoule aux légumes et pois chiches|30|p|monde leger|semoule:80,poischiche:80,courgette:80,carotte:60,tomconc:60,epices:0|Faire revenir carotte et courgette avec les épices.;Ajouter tomates et pois chiches, mijoter 15 min.;Servir sur la semoule.
Semoule poulet et citron|25|p|monde|semoule:70,poulet:120,citron:.2,courgette:80,epices:0|Poêler poulet et courgette avec les épices.;Arroser de citron.;Servir sur la semoule.
Boulettes de bœuf et spaghettis|35|p|classique enfants|boeuf:120,tomconc:150,oignon:.25,chapelure:15,oeuf:.5,pates:80|Mélanger bœuf, chapelure, œuf et oignon haché.;Former des boulettes et les dorer.;Mijoter dans les tomates 15 min, servir sur les pâtes.
Boulettes de bœuf et semoule|35|p|monde|boeuf:120,semoule:70,tomconc:100,oignon:.25,epices:0|Former les boulettes avec bœuf, oignon et épices.;Les dorer puis les mijoter dans les tomates.;Servir sur la semoule.
Steak haché et pommes de terre sautées|30|p|rapide enfants|boeuf:120,pdt:250,haricotvert:100,beurre:0|Cuire les pommes de terre en dés à la poêle 20 min.;Cuire les haricots verts.;Poêler le steak 4 min par face.
Gratin de pommes de terre et saucisses|50|p|reconfort classique|saucisse:150,pdt:250,creme:60,emmental:30,oignon:.15|Trancher pommes de terre et oignon.;Disposer avec les saucisses en tronçons dans un plat.;Napper de crème, couvrir d’emmental, cuire 40 min à 190 °C.
Saucisses et purée|35|p|classique enfants|saucisse:150,pdt:250,lait:60,beurre:0,moutarde:0|Cuire les pommes de terre, les écraser avec lait et beurre.;Poêler les saucisses 15 min.;Servir avec la moutarde.
Saucisses, haricots rouges et tomates|35|p|reconfort|saucisse:150,haricot:100,tomconc:100,oignon:.25|Dorer les saucisses avec l’oignon.;Ajouter tomates et haricots.;Mijoter 20 min.
Cassoulet express|60|p|reconfort classique|saucisse:100,lardons:40,haricot:150,tomconc:100,oignon:.25,ail:.5|Dorer saucisses et lardons avec oignon et ail.;Ajouter tomates et haricots.;Mijoter 40 min à couvert.
Poulet à la crème et aux champignons|35|p|classique reconfort|poulet:130,champi:100,creme:60,oignon:.25,riz:70|Dorer le poulet avec l’oignon.;Ajouter champignons puis crème, mijoter 15 min.;Servir avec le riz.
Poulet à la moutarde et pommes de terre|40|p|classique|cuisse:200,pdt:250,moutarde:0,creme:40,oignon:.15|Dorer les cuisses avec l’oignon.;Ajouter pommes de terre en dés et un verre d’eau, cuire 25 min.;Lier avec moutarde et crème.
Poulet au citron et riz|30|p|rapide classique|poulet:130,citron:.25,riz:70,ail:.5,huile:0|Poêler le poulet avec l’ail.;Arroser de jus de citron et laisser mijoter 5 min.;Servir avec le riz.
Poulet tomate et poivron|35|p|classique|poulet:130,poivron:.4,tomconc:100,oignon:.25,riz:70|Dorer le poulet, réserver.;Faire revenir oignon et poivron, ajouter les tomates.;Remettre le poulet, mijoter 15 min, servir avec le riz.
Poulet pané et purée|30|p|enfants|poulet:130,chapelure:30,oeuf:.5,pdt:250,lait:50,beurre:0|Tremper le poulet dans l’œuf puis la chapelure.;Le poêler 5 min par face.;Servir avec une purée de pommes de terre.
Nuggets maison et haricots verts|30|p|enfants|poulet:130,chapelure:30,oeuf:.5,haricotvert:120,pdt:150|Couper le poulet en morceaux, les paner.;Cuire 15 min à 200 °C.;Servir avec haricots verts et pommes de terre.
Brochettes de poulet et semoule|30|p|monde|poulet:130,poivron:.3,oignon:.15,semoule:70,yaourt:40,epices:0|Enfiler poulet, poivron et oignon sur des piques.;Cuire 15 min en les retournant.;Servir sur la semoule avec le yaourt.
Cuisses de poulet et légumes au four|60|p|classique reconfort|cuisse:250,courgette:100,poivron:.3,pdt:150,huile:0,epices:0|Disposer cuisses et légumes en morceaux dans un plat.;Huiler et épicer.;Cuire 45 min à 200 °C.
Poulet coco et gingembre|35|p|monde|poulet:130,coco:100,gingembre:5,carotte:60,riz:70|Dorer le poulet avec le gingembre.;Ajouter carottes et lait de coco.;Mijoter 20 min, servir avec le riz.
Poulet rôti et patates douces|45|p|leger|cuisse:200,patdouce:200,ail:.5,epices:0,huile:0|Couper les patates douces en cubes.;Disposer avec les cuisses, l’ail et les épices.;Cuire 40 min à 200 °C.
Tacos de bœuf|25|p|monde enfants|tortilla:2,boeuf:100,tomate:80,salade:.2,emmental:25,epices:0,haricot:40|Dorer le bœuf avec les épices et les haricots.;Garnir les tortillas avec salade et tomate.;Ajouter la viande et l’emmental.
Burritos aux haricots rouges|25|p|monde|tortilla:2,haricot:100,riz:50,poivron:.3,emmental:25,epices:0|Faire revenir le poivron avec les épices.;Ajouter haricots et riz cuit.;Garnir les tortillas, ajouter l’emmental et rouler.
Quesadillas poulet et fromage|20|p|rapide enfants|tortilla:2,poulet:80,emmental:40,poivron:.2|Poêler le poulet et le poivron.;Garnir une tortilla de fromage et de poulet, couvrir.;Dorer 3 min par face.
Quesadillas champignons et chèvre|20|p|rapide|tortilla:2,champi:80,chevre:40,oignon:.15|Faire sauter champignons et oignon.;Garnir une tortilla avec chèvre et champignons, couvrir.;Dorer 3 min par face.
Pizza chèvre et miel|50|p|classique|pizza:.5,chevre:50,oignon:.15,miel:0,tomconc:60,salade:.25|Étaler la pâte et la napper de tomates.;Ajouter oignon et chèvre.;Cuire 20 min à 220 °C, ajouter un filet de miel.
Pizza chorizo et poivron|50|p|classique|pizza:.5,chorizo:40,poivron:.25,mozza:50,tomconc:80|Étaler la pâte et la napper de tomates.;Garnir de chorizo, poivron et mozzarella.;Cuire 20 min à 220 °C.
Pizza saumon fumé et crème|45|p|classique|pizza:.5,saumonfume:40,creme:40,mozza:30,citron:.1|Étaler la pâte et la napper de crème.;Ajouter la mozzarella et cuire 18 min à 220 °C.;Garnir de saumon fumé et de citron.
Tarte tomate, moutarde et chèvre|55|p|classique|brisee:.25,tomate:150,moutarde:0,chevre:40,salade:.25|Étaler la pâte et la tartiner de moutarde.;Disposer tomates en rondelles et chèvre.;Cuire 35 min à 190 °C.
Tarte poireaux et lardons|55|p|classique|brisee:.25,poireau:120,lardons:40,creme:50,oeuf:1|Faire revenir poireaux et lardons.;Étaler la pâte, garnir, verser œuf et crème.;Cuire 35 min à 180 °C.
Tarte courgettes et chèvre|55|p|classique leger|brisee:.25,courgette:150,chevre:40,oeuf:1,creme:40|Étaler la pâte et ajouter les courgettes en rondelles.;Parsemer de chèvre, verser œuf et crème.;Cuire 35 min à 180 °C.
Tarte aux champignons|55|p|classique|brisee:.25,champi:120,creme:50,oeuf:1,emmental:20,salade:.25|Faire sauter les champignons.;Étaler la pâte, garnir, verser œuf, crème et emmental.;Cuire 35 min à 180 °C.
Quiche saumon et brocoli|55|p|classique|brisee:.25,saumon:70,brocoli:100,oeuf:1,creme:50,salade:.2|Précuire le brocoli 5 min.;Étaler la pâte, garnir de saumon en dés et de brocoli.;Verser œuf et crème, cuire 35 min à 180 °C.
Quiche thon et tomate|50|p|classique|brisee:.25,thon:50,tomate:100,oeuf:1,creme:40,emmental:20|Étaler la pâte, répartir thon et tomate.;Verser œuf, crème et emmental.;Cuire 35 min à 180 °C.
Tarte épinards et ricotta|55|p|leger|brisee:.25,epinard:100,ricotta:60,oeuf:1,parmesan:10|Décongeler et presser les épinards.;Mélanger avec ricotta et œuf, verser sur la pâte.;Parsemer de parmesan, cuire 35 min à 180 °C.
Tarte à l’oignon|60|p|classique|brisee:.25,oignon:.8,lardons:30,creme:50,oeuf:1|Faire fondre les oignons émincés 20 min.;Étaler la pâte, garnir d’oignons et de lardons.;Verser œuf et crème, cuire 35 min à 180 °C.
Gratin de brocoli et jambon|45|p|classique|brocoli:200,jambon:50,creme:50,emmental:30,lait:50|Cuire le brocoli 8 min.;Le disposer dans un plat avec le jambon.;Napper de crème et lait, couvrir d’emmental, gratiner 25 min.
Gratin de courgettes et jambon|45|p|classique|courgette:200,jambon:50,creme:50,emmental:30,oeuf:1|Couper courgettes en rondelles et les précuire 5 min.;Disposer avec le jambon dans un plat.;Verser œuf et crème, ajouter l’emmental, cuire 30 min à 180 °C.
Gratin d’endives au jambon|50|p|classique reconfort|endive:250,jambon:80,lait:100,farine:10,beurre:0,emmental:30,pdt:100|Cuire endives et pommes de terre 15 min.;Préparer la béchamel, enrouler les endives dans le jambon.;Napper de béchamel, ajouter l’emmental, gratiner 25 min.
Gratin de butternut et lardons|55|p|reconfort|butternut:300,lardons:40,creme:40,emmental:30|Couper le butternut en cubes et le précuire 10 min.;Mélanger avec lardons dorés et crème dans un plat.;Couvrir d’emmental, cuire 30 min à 190 °C.
Gratin de patates douces|55|p|reconfort|patdouce:300,creme:50,emmental:30,ail:.5|Trancher finement les patates douces.;Les disposer avec ail et crème dans un plat.;Couvrir d’emmental, cuire 40 min à 180 °C.
Aubergines farcies|65|p|reconfort|aubergine:250,boeuf:100,tomconc:80,oignon:.25,emmental:25,riz:40|Cuire les aubergines coupées en deux 20 min.;Vider la chair et la mélanger au bœuf, à l’oignon, aux tomates et au riz.;Garnir, couvrir d’emmental, gratiner 25 min.
Poivrons farcis au riz|65|p|reconfort|poivron:1,boeuf:90,riz:50,tomconc:100,oignon:.25|Faire revenir oignon et bœuf, ajouter riz cuit et tomates.;Garnir les poivrons évidés.;Cuire 40 min à 190 °C.
Ratatouille et saucisses|50|p|classique|saucisse:150,courgette:100,aubergine:100,poivron:.3,tomconc:100,oignon:.25|Dorer les saucisses.;Ajouter légumes en dés et tomates.;Mijoter 35 min.
Tian de légumes et chèvre|60|p|leger classique|courgette:150,aubergine:100,tomate:150,chevre:40,huile:0|Trancher les légumes et les ranger en rosace.;Huiler, ajouter le chèvre.;Cuire 45 min à 190 °C.
Légumes rôtis et feta|45|p|leger|poivron:.4,courgette:150,aubergine:100,feta:60,semoule:50,huile:0|Couper les légumes en morceaux et les rôtir 30 min à 200 °C.;Ajouter la feta les 10 dernières minutes.;Servir avec la semoule.
Curry de légumes et coco|35|p|monde leger|patdouce:150,carotte:80,petitpois:60,coco:100,riz:70,epices:0,oignon:.25|Faire revenir oignon et épices.;Ajouter patate douce, carotte, coco et un peu d’eau, cuire 20 min.;Ajouter les petits pois, servir avec le riz.
Dahl de lentilles corail et épinards|35|p|monde leger|lentcor:80,tomconc:100,coco:60,oignon:.25,ail:.5,epinard:60,riz:60,epices:0|Faire revenir oignon, ail et épices.;Ajouter lentilles, tomates, coco et eau, cuire 20 min.;Ajouter les épinards, servir avec le riz.
Chili de patate douce|40|p|monde leger|patdouce:150,haricot:100,tomconc:120,oignon:.25,epices:0,riz:60|Faire revenir oignon et épices.;Ajouter patate douce, haricots et tomates.;Mijoter 25 min, servir avec le riz.
Salade de lentilles et chèvre|25|p|leger|lentver:70,chevre:40,tomate:80,oignon:.15,moutarde:0,salade:.15|Cuire les lentilles 20 min.;Mélanger avec tomate, oignon et moutarde.;Ajouter le chèvre émietté.
Salade de pois chiches et feta|15|p|rapide leger|poischiche:100,feta:50,concombre:.25,tomate:100,citron:.15|Égoutter les pois chiches.;Couper concombre, tomate et feta.;Mélanger avec le citron.
Salade de riz au thon|20|p|rapide|riz:70,thon:60,tomate:100,concombre:.2,petitpois:40,huile:0|Cuire le riz et les petits pois, laisser refroidir.;Ajouter tomate, concombre et thon.;Assaisonner d’huile et de poivre.
Salade de pommes de terre, jambon et œuf|30|p|classique|pdt:250,jambon:50,oeuf:1,moutarde:0,salade:.2|Cuire pommes de terre et œuf dur.;Mélanger avec jambon en lanières et moutarde.;Servir sur la salade.
Salade de chèvre chaud|20|p|rapide classique|chevre:60,baguette:.25,salade:.5,tomate:80,miel:0|Couper le chèvre sur des tranches de baguette.;Les passer 8 min au four à 200 °C.;Servir sur la salade avec la tomate et un filet de miel.
Salade de poulet croustillant|25|p|rapide|poulet:120,chapelure:20,oeuf:.5,salade:.5,tomate:80,avocat:.3|Paner le poulet à l’œuf et à la chapelure.;Le poêler 5 min par face.;Servir sur salade, tomate et avocat.
Salade de saumon fumé et avocat|15|p|rapide leger|saumonfume:50,avocat:.5,salade:.4,citron:.15,baguette:.25|Disposer salade, avocat et saumon fumé.;Arroser de citron.;Servir avec la baguette.
Salade de crevettes et avocat|15|p|rapide leger|crevette:100,avocat:.5,salade:.4,citron:.15,concombre:.2|Couper avocat et concombre.;Ajouter salade et crevettes.;Assaisonner de citron.
Bowl de poulet, riz et avocat|25|p|monde leger|poulet:100,riz:70,avocat:.5,concombre:.25,soja:0|Cuire le riz.;Poêler le poulet en lamelles.;Dresser avec avocat et concombre, ajouter la sauce soja.
Bowl de tofu et légumes|25|p|monde leger|tofu:100,riz:70,carotte:60,brocoli:80,soja:0,cacahuete:10|Cuire riz et brocoli.;Dorer le tofu en cubes.;Dresser avec carotte râpée, sauce soja et beurre de cacahuète.
Buddha bowl patate douce et pois chiches|35|p|leger monde|patdouce:150,poischiche:80,riz:50,avocat:.3,citron:.1,epices:0|Rôtir patate douce et pois chiches épicés 25 min à 200 °C.;Cuire le riz.;Dresser avec avocat et citron.
Tofu sauté, sauce cacahuète|25|p|monde|tofu:120,cacahuete:20,nouille:70,brocoli:80,soja:0|Dorer le tofu et le brocoli.;Mélanger cacahuète, soja et un peu d’eau chaude.;Servir sur les nouilles.
Curry de tofu et coco|30|p|monde leger|tofu:120,coco:100,poivron:.4,riz:70,epices:0|Dorer le tofu en cubes.;Ajouter poivron, épices et coco, mijoter 15 min.;Servir avec le riz.
Tofu pané et purée|35|p|enfants leger|tofu:120,chapelure:25,pdt:250,lait:50,beurre:0|Paner le tofu à la chapelure.;Le poêler 4 min par face.;Servir avec une purée maison.
Cabillaud, sauce citron et riz|30|p|leger|cabillaud:130,riz:70,citron:.2,creme:30,haricotvert:100|Cuire riz et haricots verts.;Poêler le cabillaud 4 min par face.;Napper de crème citronnée.
Cabillaud au four et brocoli|30|p|leger|cabillaud:130,brocoli:150,pdt:150,citron:.2,huile:0|Cuire pommes de terre et brocoli.;Cuire le cabillaud 12 min à 200 °C.;Arroser de citron.
Saumon à la crème et pâtes|25|p|rapide|saumon:120,creme:50,pates:90,citron:.15|Cuire les pâtes.;Poêler le saumon en dés.;Ajouter crème et citron, mélanger aux pâtes.
Saumon au four et pommes de terre|35|p|classique|saumon:125,pdt:250,haricotvert:100,citron:.2|Rôtir les pommes de terre 25 min à 200 °C.;Ajouter le saumon 12 min.;Servir avec les haricots verts et le citron.
Crevettes sautées et nouilles|20|p|monde rapide|crevette:100,nouille:70,carotte:50,soja:0,ail:.5|Cuire les nouilles.;Sauter ail, carotte et crevettes.;Ajouter nouilles et sauce soja.
Crevettes à l’ail et riz|20|p|rapide|crevette:100,riz:70,ail:1,persil:.05,citron:.15|Cuire le riz.;Sauter les crevettes avec l’ail.;Ajouter persil et citron.
Curry de crevettes et coco|30|p|monde|crevette:110,coco:100,tomconc:60,riz:70,epices:0|Faire revenir les épices, ajouter tomates et coco.;Mijoter 10 min, ajouter les crevettes 5 min.;Servir avec le riz.
Thon, pommes de terre et haricots verts|25|p|rapide leger|thon:70,pdt:200,haricotvert:120,oeuf:1,moutarde:0|Cuire pommes de terre, haricots verts et œuf.;Assembler avec le thon.;Assaisonner de moutarde.
Croquettes de thon et pommes de terre|40|p|enfants|thon:70,pdt:250,oeuf:1,chapelure:25,salade:.2|Écraser pommes de terre cuites avec thon et œuf.;Former des croquettes, les paner.;Les cuire 20 min à 200 °C, servir avec la salade.
Hamburger de poulet|30|p|enfants|painburger:1,poulet:100,emmental:20,salade:.15,tomate:60|Poêler le poulet.;Toaster les pains.;Garnir de poulet, fromage, tomate et salade.
Tartines chèvre et jambon|15|p|rapide|baguette:.5,chevre:50,jambon:30,salade:.25,miel:0|Garnir les tranches de baguette de chèvre.;Passer 8 min au four.;Ajouter jambon, miel et salade.
Œufs au plat, pommes de terre et lardons|25|p|rapide classique|oeuf:2,pdt:200,lardons:40,salade:.2|Faire sauter les pommes de terre en dés.;Ajouter les lardons.;Cuire les œufs au plat, servir avec la salade.
Frittata courgettes et chèvre|30|p|leger|oeuf:3,courgette:150,chevre:30,oignon:.15|Faire revenir courgettes et oignon.;Verser les œufs battus et ajouter le chèvre.;Cuire 10 min, puis passer 5 min au gril.
Galettes de pommes de terre et saumon fumé|35|p|classique|pdt:250,oeuf:1,saumonfume:40,creme:30,salade:.2|Râper les pommes de terre et les mélanger à l’œuf.;Former des galettes et les dorer 5 min par face.;Servir avec saumon fumé et crème.
Purée de patate douce et saucisses|35|p|reconfort|saucisse:150,patdouce:250,lait:40,beurre:0|Cuire les patates douces et les écraser avec lait et beurre.;Poêler les saucisses 15 min.;Servir ensemble.
Soupe de légumes et croûtons au fromage|40|p|leger reconfort|carotte:100,pdt:100,poireau:100,courgette:80,emmental:25,baguette:.25,bouillon:0|Cuire les légumes en dés dans le bouillon 25 min.;Mixer grossièrement.;Servir avec des croûtons gratinés à l’emmental.
Sauté de porc moutarde et riz|50|p|classique|sauteporc:140,moutarde:0,creme:40,champi:80,riz:70|Dorer le porc, ajouter les champignons.;Ajouter crème et moutarde, mijoter 30 min.;Servir avec le riz.
Côtes de porc aux pommes|40|p|classique|coteporc:180,pomme:.5,oignon:.15,pdt:200,creme:30|Dorer les côtes.;Ajouter oignon, pomme en quartiers et crème, mijoter 15 min.;Servir avec des pommes de terre vapeur.
Porc au curry et coco|45|p|monde|sauteporc:140,coco:100,poivron:.3,riz:70,epices:0|Dorer le porc avec les épices.;Ajouter poivron et coco, mijoter 30 min.;Servir avec le riz.
Porc caramélisé et brocoli|40|p|monde|sauteporc:140,soja:0,miel:0,gingembre:3,riz:70,brocoli:100|Dorer le porc en dés.;Ajouter soja, miel et gingembre, laisser caraméliser 20 min.;Servir avec riz et brocoli vapeur.
Chorizo, pommes de terre et œufs|30|p|monde|chorizo:50,pdt:200,oeuf:2,poivron:.25|Faire sauter les pommes de terre en dés 15 min.;Ajouter chorizo et poivron.;Poêler les œufs, servir ensemble.
Paëlla express|45|p|monde|riz:90,poulet:80,chorizo:30,crevette:60,poivron:.25,petitpois:40,oignon:.15|Dorer poulet et chorizo avec l’oignon et le poivron.;Ajouter riz et deux fois son volume d’eau, cuire 15 min.;Ajouter crevettes et petits pois 5 min avant la fin.
Riz crémeux petits pois et jambon|30|p|reconfort|riz:80,petitpois:80,jambon:40,parmesan:15,creme:30,bouillon:0|Faire nacrer le riz.;Ajouter le bouillon petit à petit.;Finir avec petits pois, jambon, crème et parmesan.
Lasagnes au saumon et aux épinards|65|p|classique|lasagne:60,saumon:80,epinard:100,creme:80,lait:60,emmental:30,farine:8|Préparer une béchamel avec farine, lait et crème.;Alterner pâtes, saumon en dés, épinards et béchamel.;Couvrir d’emmental, cuire 35 min à 180 °C.
Gratin de pâtes thon et tomate|45|p|classique enfants|pates:100,thon:60,tomconc:120,mozza:50,oignon:.15|Cuire les pâtes 2 min de moins.;Mélanger avec thon, tomates et oignon.;Couvrir de mozzarella, gratiner 20 min à 200 °C.
Porridge aux pommes|10|d|rapide reconfort|avoine:50,lait:200,pomme:.5,miel:0|Chauffer avoine et lait 5 min en remuant.;Ajouter la pomme en dés et le miel.
Porridge aux fruits rouges|10|d|rapide leger|avoine:50,lait:200,fruitsrouges:60,miel:0|Chauffer avoine et lait 5 min.;Ajouter les fruits rouges et le miel.
Porridge banane et cacahuète|10|d|rapide|avoine:50,lait:200,banane:.5,cacahuete:10|Chauffer avoine et lait 5 min.;Ajouter banane en rondelles et beurre de cacahuète.
Fromage blanc, miel et banane|5|d|rapide leger|fromblanc:150,banane:.5,miel:0,granola:20|Verser le fromage blanc dans un bol.;Ajouter banane, miel et granola.
Pain de mie, cacahuète et banane|5|d|rapide|paindemie:60,cacahuete:20,banane:.5|Tartiner le pain de beurre de cacahuète.;Ajouter la banane en rondelles.
Crêpes|25|d|enfants classique|farine:60,oeuf:1,lait:150,confiture:25,beurre:0|Battre farine, œuf et lait en pâte lisse.;Cuire les crêpes à la poêle beurrée.;Garnir de confiture.
Overnight oats à la compote|5|d|rapide leger|avoine:50,yaourt:100,compote:.5,lait:50|Mélanger avoine, yaourt, lait et compote la veille.;Laisser au frais toute la nuit.
Œufs au plat et toasts|10|d|rapide|oeuf:2,paindemie:60,beurre:0|Cuire les œufs au plat.;Griller le pain de mie.
Tartine d’avocat et œuf|10|d|rapide leger|baguette:.5,avocat:.5,oeuf:1,citron:.05|Écraser l’avocat avec le citron.;Tartiner la baguette, ajouter l’œuf au plat.
Tartine saumon fumé et fromage blanc|10|d|rapide|paindemie:60,saumonfume:40,fromblanc:40,citron:.05|Tartiner le pain de fromage blanc.;Ajouter le saumon fumé et un trait de citron.
Müesli, lait et pomme|5|d|rapide|avoine:40,granola:30,lait:150,pomme:.5|Mélanger avoine et granola dans un bol.;Ajouter le lait et la pomme en dés.
Toast jambon fromage|10|d|rapide enfants|paindemie:60,jambon:30,emmental:20|Garnir le pain de jambon et d’emmental.;Passer 5 min au four.
`;
  const BASES = ['pates', 'lasagne', 'gnocchi', 'riz', 'pdt', 'semoule', 'nouille', 'tortilla', 'pita', 'pizza', 'brisee', 'lentcor', 'lentver', 'paindemie', 'painburger'];
  function mk(id, n, t, type, likes, L, steps, extra) {
    const tags = new Set();
    L.forEach(([k]) => (I[k] ? I[k].tags : []).forEach(x => tags.add(x)));
    const diet = tags.has('viande') ? 'viande' : (tags.has('poisson') || tags.has('crustaces')) ? 'poisson' : 'vege';
    const b = L.find(([k]) => BASES.includes(k));
    return Object.assign({ id, n, t: +t, type, likes, ing: L, steps, tags, diet, base: b ? b[0] : 'autre' }, extra || {});
  }
  const recipes = R.trim().split('\n').map((l, i) => {
    const [n, t, type, likes, ing, steps] = l.split('|');
    const L = ing.split(',').map(s => { const [k, q] = s.split(':'); if (!I[k]) throw new Error('Ingrédient inconnu ' + k + ' dans ' + n); return [k, +q]; });
    return mk('r' + i, n, t, type, likes.split(' '), L, steps.split(';'), { hand: true });
  });
  return { AISLES, I, recipes, mk };
})();
