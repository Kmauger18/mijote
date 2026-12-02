# Mijote

Menus de la semaine et liste de courses chiffrée avec de **vrais prix** de magasins, 100 % gratuit, sans pub.

- 1 330 recettes (271 écrites à la main + 1 059 générées à partir d’associations d’ingrédients cohérentes), recherche, création de vos propres recettes
- Prix réels : tickets de caisse [Open Prices](https://prices.openfoodfacts.org/) (Open Food Facts, licence ODbL) et prix moyens officiels de l’INSEE, avec marge de sécurité réglable
- Compte par e-mail et mot de passe (Firebase Authentication), données synchronisées dans Cloud Firestore

## Structure

- `docs/` : le site (servi par GitHub Pages) (HTML, CSS, JavaScript sans build)
  - `app.js` : l’application · `data.js` : ingrédients et recettes · `gen.js` : générateur de recettes · `real.js` : prix réels · `auth.js` : connexion et synchronisation
- `firebase.json`, `firestore.rules` : hébergement et règles de sécurité (projet Firebase commun « KMAUGER Apps » : un seul compte pour toutes mes apps ; chaque compte n’accède qu’à `users/{uid}/…`, Mijote dans `users/{uid}/apps/mijote`)

## Déployer

```
firebase deploy --only hosting,firestore
```

## Version 3.0
- Planning sur calendrier (semaine / mois), repas à n'importe quelle date, planification de plusieurs semaines.
- Événements (anniversaire, Noël, brunch…) avec menu apéritif / entrée / plat / dessert et nombre d'invités.
- Plusieurs magasins : chaque article va dans l'enseigne la moins chère, comparaison des paniers.
- Prix au produit exact (Open Prices) : la photo affichée est celle du paquet relevé à ce prix.
- Frigo : ingrédients écrits ou pris en photo (code-barres Open Food Facts, reconnaissance MobileNet), avec ou sans achats en plus.
- 2 660 recettes (plats, entrées, desserts, apéros, petits-déjeuners) et fiches complètes.
- Code source de l'application dans `src/`, assemblé par `tools/build.sh` ; prix mis à jour par `tools/products.py`.
