# Tests

```bash
npm test
```

Deux niveaux de tests sont exécutés avec **Jest** :

## `tests/unit` — tests unitaires métier

Les repositories sont simulés : aucune base de données n'est nécessaire.

1. une prise en charge valide affecte le technicien et prépare le statut, le technicien et l'entrée d'historique ;
2. un technicien indisponible, sans position ou déjà occupé ne peut pas prendre une nouvelle intervention ;
3. le technicien affecté ne peut pas clôturer une intervention encore au statut `affectee` ;
4. la validation GeoJSON centralisée (`geo.validator.js`, schémas Joi) ;
5. les schémas Joi des requêtes et le middleware `valider` (`request.validator.js`).

## `tests/e2e` — tests d'intégration

Un vrai serveur **MongoDB en mémoire** (`mongodb-memory-server`) et **supertest** exécutent l'application Express complète : routes, middlewares, services, modèles, index `2dsphere` et agrégations `$geoNear` / statistiques.

- `api.e2e.test.js` : authentification et rôles, secteurs, sites, signalements, isolation entre clients, filtres statut/secteur, recherche de proximité, prise en charge concurrente, cycle de vie, notes, statistiques.
- `seed.test.js` : volumes et cohérence du script `npm run seed`, verrou `missionActive`, distances, exemple de statistiques du cahier des charges.

> Le premier lancement télécharge un binaire `mongod` (environ 80 Mo) puis le met en cache. Aucune installation de MongoDB n'est requise pour lancer les tests.

Résultat attendu : **5 suites, 78 tests**.

## `npm run smoke` — vérification sur un vrai serveur

Après `npm run db`, `npm run seed` et `npm start`, le script `src/scripts/smoke-test.js` exécute **44 vérifications** contre l'API réelle et la base MongoDB locale : santé, authentification, rôles, isolation des sites, validation GeoJSON, filtres, proximité `$geoNear`, prise en charge concurrente, cycle de vie, notes et statistiques.
