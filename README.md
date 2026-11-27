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
