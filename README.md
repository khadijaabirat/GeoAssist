# GeoAssist

Application web de gestion d'interventions techniques de proximité.

GeoAssist permet aux **clients** de déclarer des pannes sur leurs sites géolocalisés, et aux **techniciens** de rechercher, prendre en charge et suivre les interventions proches de leur position.

- **Frontend** : React + Vite + React Router + Leaflet
- **Backend** : Node.js + Express + MongoDB / Mongoose
- **Authentification** : JWT, mots de passe hachés avec bcrypt
- **Géolocalisation** : GeoJSON `Point`, index `2dsphere`, agrégation `$geoNear`

---

## Sommaire

1. [Architecture](#architecture)
2. [Prérequis](#prérequis)
3. [Installation](#installation)
4. [Variables d'environnement](#variables-denvironnement)
5. [Initialisation de la base (seed)](#initialisation-de-la-base-seed)
6. [Démarrage](#démarrage)
7. [Tests](#tests)
8. [Modèles de données](#modèles-de-données)
9. [GeoJSON et index géospatiaux](#geojson-et-index-géospatiaux)
10. [Contrat d'API](#contrat-dapi)
11. [Agrégations MongoDB](#agrégations-mongodb)
12. [Règles métier](#règles-métier)
13. [Dépendances](#dépendances)
14. [Structure du projet](#structure-du-projet)

---

## Architecture

Le backend suit une architecture en couches :

```
routes → middlewares (auth, rôles, Zod) → contrôleurs → services → repositories → modèles Mongoose
```

- **routes** : définition des URLs, des méthodes HTTP et des middlewares.
- **contrôleurs** : lecture de la requête, appel du service, réponse HTTP.
- **services** : règles métier, validations métier, autorisations.
- **repositories** : accès aux données et agrégations MongoDB.
- **modèles** : schémas Mongoose, validations, index.
- **middlewares** : authentification JWT, contrôle de rôle, validation Zod des requêtes, gestion centralisée des erreurs.
- **validators** : schémas **Zod** des corps/query et validation GeoJSON centralisée.

Le frontend est organisé en `pages`, `components`, `context` et `api` ; la session utilisateur est conservée via `AuthContext` et un token JWT stocké dans le navigateur.

---

## Prérequis

- **Node.js** ≥ 18
- **npm** ≥ 9
- **MongoDB** local ou distant (MongoDB Atlas possible)

---

## Installation

```bash
# 1. Cloner le dépôt
git clone https://github.com/khadijaabirat/GeoAssist.git
cd GeoAssist

# 2. Installer le backend
cd backend
npm install
cp .env.example .env    # Windows : copy .env.example .env

# 3. Installer le frontend
cd ../frontend
npm install
cp .env.example .env    # si un fichier exemple est fourni
```

> Sur Windows PowerShell, remplacer `cp` par `Copy-Item`.

### Démarrer MongoDB

Trois options, au choix :

1. **MongoDB Atlas** (aucune installation) : créer un cluster gratuit et coller sa chaîne de connexion dans `MONGO_URI`.
2. **MongoDB Community Server** : l'installateur officiel installe `mongod` comme service Windows, démarré automatiquement.
3. **Archive ZIP + `npm run db`** : décompresser l'archive dans `%USERPROFILE%\mongodb`, puis lancer :

```bash
cd backend
npm run db
```

Le script `npm run db` cherche `mongod` dans `%USERPROFILE%\mongodb\bin`, dans `%ProgramFiles%\MongoDB\Server\<version>\bin` ou dans `MONGOD_BIN`, puis démarre une instance locale sur `127.0.0.1:27017`. Les données sont stockées dans `%LOCALAPPDATA%\GeoAssist\mongodb-data` (hors du dépôt, pour ne pas synchroniser la base avec OneDrive ou Git).

> MongoDB Compass, Studio 3T ou l'extension MongoDB de VS Code sont des **clients graphiques** : ils ne remplacent pas le serveur `mongod`.

---

## Variables d'environnement

Le fichier `backend/.env.example` fournit un modèle complet :

| Variable | Description | Exemple |
|---|---|---|
| `NODE_ENV` | Environnement d'exécution | `development` |
| `PORT` | Port du serveur Express | `5000` |
| `MONGO_URI` | Chaîne de connexion MongoDB | `mongodb://127.0.0.1:27017/geoassist` |
| `JWT_SECRET` | Secret de signature des JWT | chaîne longue et aléatoire |
| `JWT_EXPIRES_IN` | Durée de validité du token | `1d` |
| `CORS_ORIGIN` | Origine(s) autorisée(s) pour le frontend | `http://localhost:5173` |

En l'absence de `MONGO_URI`, le serveur démarre quand même et expose `/api/health`, mais les routes métier échoueront faute de base de données.

---

## Initialisation de la base (seed)

Le script d'initialisation crée un jeu de données complet :

- **2 comptes clients**
- **3 comptes techniciens** (un libre, deux avec une mission active)
- **3 secteurs** (2 actifs, 1 inactif)
- **6 sites géolocalisés**
- **10 interventions** avec différents statuts (5 ouvertes, 1 affectée, 1 en cours, 3 terminées)

```bash
cd backend
npm run seed
```

Comptes de démonstration (mot de passe : `Password123!`) :

| Rôle | E-mail | État |
|---|---|---|
| Client | `client.alpha@geoassist.test` | 5 interventions |
| Client | `client.beta@geoassist.test` | 5 interventions |
| Technicien | `tech.youssef@geoassist.test` | libre, à 1 km des demandes |
| Technicien | `tech.salma@geoassist.test` | mission `en_cours` |
| Technicien | `tech.karim@geoassist.test` | mission `affectee` |

> `tech.youssef` est libre et peut servir à démontrer la recherche de proximité et la prise en charge. `tech.salma` et `tech.karim` ont déjà une mission active : ils illustrent le blocage d'un technicien déjà occupé (un technicien ne peut avoir qu'une seule mission active, le jeu de données respecte cette règle).

Les sites sont répartis de **1 km à 60 km** de la position du technicien Youssef, ce qui permet de tester :

- le tri par distance croissante ;
- l'exclusion par rayon (0,1 à 50 km) ;
- l'exclusion des interventions déjà prises ;
- l'isolation des données entre les deux clients ;
- les statistiques par secteur.

---

## Démarrage

```bash
# Backend (port 5000)
cd backend
npm run dev

# Frontend (port 5173)
cd ../frontend
npm run dev
```

API disponible sur `http://localhost:5000/api`.

Vérification rapide :

```bash
curl http://localhost:5000/api/health
```

---

## Tests

Deux niveaux de tests sont exécutés avec **Jest** :

- **tests unitaires** (`tests/unit`) : repositories simulés, aucune base nécessaire ;
- **tests d'intégration** (`tests/e2e`) : un vrai serveur **MongoDB en mémoire** (`mongodb-memory-server`), l'application Express réelle et **supertest** — routes, middlewares, services, modèles et agrégations sont réellement exécutés.

```bash
cd backend
npm test
```

Résultat attendu : **5 suites, 78 tests**.

```text
PASS tests/unit/geo.validator.test.js
PASS tests/unit/request.validator.test.js
PASS tests/unit/intervention.service.test.js
PASS tests/e2e/seed.test.js
PASS tests/e2e/api.e2e.test.js

Test Suites: 5 passed, 5 total
Tests:       78 passed, 78 total
```

Couverture :

1. **Unitaires métier** : prise en charge valide (statut, technicien, historique), refus d'un technicien indisponible / sans position / déjà occupé, refus de clôture d'une intervention encore `affectee`, validation GeoJSON centralisée.
2. **Validation des requêtes (Zod)** : schémas de connexion, sites, interventions, notes, position, disponibilité, rayon, filtres et statistiques ; middleware `valider` et format des erreurs 400.
3. **Intégration API** : authentification et rôles, isolation des données entre clients, filtres statut/secteur, validation GeoJSON, recherche `$geoNear` (tri et rayon), prise en charge concurrente, cycle de vie complet, notes, statistiques par secteur.
4. **Intégration du seed** : volumes, cohérence des statuts, verrou `missionActive`, distances et exemple de statistiques du cahier des charges (2 clôtures à 30 et 90 min + 1 ouverte → total 3, moyenne 60 min).

> `mongodb-memory-server` télécharge un binaire `mongod` au premier lancement (environ 80 Mo). Les lancements suivants utilisent le cache local. Aucune installation de MongoDB n'est nécessaire pour `npm test`.

### Vérification sur un vrai serveur MongoDB

En complément des tests automatisés, un scénario de fumée valide l'API réelle connectée à MongoDB :

```bash
cd backend
npm run db       # terminal 1 : démarre mongod sur 127.0.0.1:27017
npm run seed     # terminal 2 : jeu de données de démonstration
npm start        # terminal 3 : API sur http://localhost:5000
npm run smoke    # terminal 4 : 44 vérifications de bout en bout
```

Résultat attendu : `[smoke] Résultat : 44 OK, 0 échec(s)`. Le scénario couvre la santé de l'API, l'authentification et les rôles, l'isolation des sites, la validation GeoJSON, le filtrage des interventions, la recherche `$geoNear` triée par distance avec exclusion par rayon, la prise en charge concurrente, le cycle de vie complet avec historique et notes, les statistiques par secteur et le refus des requêtes non autorisées.

---

## Modèles de données

### User

| Champ | Type | Détails |
|---|---|---|
| `nom` | String | requis, max 100 |
| `email` | String | requis, unique, normalisé en minuscules |
| `password` | String | requis, min 8, haché avec bcrypt, `select: false` |
| `role` | String | `client` ou `technicien` |
| `disponible` | Boolean | disponibilité déclarée par le technicien |
| `missionActive` | Boolean | verrou d'unicité de mission active |
| `location` | GeoJSON Point | dernière position du technicien |
| `positionUpdatedAt` | Date | horodatage de la dernière position |

### Secteur

| Champ | Type | Détails |
|---|---|---|
| `code` | String | requis, unique, normalisé en majuscules |
| `libelle` | String | requis |
| `actif` | Boolean | défaut `true` |

### Site

| Champ | Type | Détails |
|---|---|---|
| `nom` | String | requis |
| `adresse` | String | requis |
| `client` | ObjectId → User | requis |
| `secteur` | ObjectId → Secteur | requis |
| `location` | GeoJSON Point | requis, `[longitude, latitude]` |

### Intervention

| Champ | Type | Détails |
|---|---|---|
| `titre` | String | requis |
| `description` | String | requis |
| `client` | ObjectId → User | requis |
| `site` | ObjectId → Site | requis |
| `secteur` | ObjectId → Secteur | requis |
| `technicien` | ObjectId → User | `null` tant que non prise en charge |
| `location` | GeoJSON Point | copie de la position du site |
| `statut` | String | `a_prendre_en_charge`, `affectee`, `en_cours`, `terminee` |
| `dateCreation` | Date | date du signalement |
| `dateCloture` | Date | renseignée à la clôture |
| `historique` | Array | `{ statut, date, auteur }` |
| `notes` | Array | `{ auteur, contenu, date }` |

---

## GeoJSON et index géospatiaux

Toutes les positions sont enregistrées au format GeoJSON `Point` avec l'ordre **`[longitude, latitude]`** :

```json
{
  "type": "Point",
  "coordinates": [-7.5898, 33.5731]
}
```

Le serveur valide :

- le type de géométrie (`Point`) ;
- le nombre de coordonnées (2) ;
- les bornes : longitude ∈ [-180, 180], latitude ∈ [-90, 90].

Cette validation est **centralisée dans `backend/src/validators/geo.validator.js`** et réutilisée partout :

- les schémas sont construits avec **Zod** (`coordonneesSchema`, `pointGeoJSONSchema`) puis exposés via `validerGeoJSONPoint` / `validerCoordonnees` ;
- les modèles `User`, `Site` et `Intervention` utilisent la même définition de champ `location` ;
- les services (`site`, `technicien`, `intervention`) appellent `validerGeoJSONPoint` / `validerCoordonnees` avant d'enregistrer une position ;
- aucun contrôle de bornes n'est dupliqué dans les modèles ou les services.

### Validation des requêtes avec Zod

Toutes les entrées HTTP (corps JSON et query strings) sont validées par des schémas **Zod** déclarés dans `backend/src/validators/request.validator.js`. Le middleware `valider(schema, source)` :

- nettoie et transforme les données (`trim`, conversion du rayon en nombre) ;
- rejette les champs manquants ou invalides en **400**, avec un message lisible et le détail `error.details` (`champ` + `message`) ;
- s'exécute après l'authentification et le contrôle de rôle, juste avant le contrôleur.

Exemple d'application sur une route :

```js
router.post(
  "/",
  authMiddleware,
  roleGuard(["client"]),
  valider(creerSiteSchema),
  creerSite
);
```

Les index géospatiaux `2dsphere` sont déclarés sur :

```js
interventionSchema.index({ location: "2dsphere" });
siteSchema.index({ location: "2dsphere" });
userSchema.index({ location: "2dsphere" });
```

Chaque intervention contient une **copie de la position de son site**, ce qui permet d'exécuter directement la recherche géospatiale sans jointure préalable.

---

## Contrat d'API

### Authentification

Toutes les routes (sauf login) exigent l'en-tête :

```
Authorization: Bearer <token>
```

| Méthode | Route | Accès | Description |
|---|---|---|---|
| `POST` | `/api/auth/login` | Public | Connexion, retourne un JWT |
| `GET` | `/api/auth/me` | Authentifié | Profil du compte courant |
| `GET` | `/api/secteurs?actif=` | Client | Secteurs **actifs** par défaut ; `actif=false` ou `actif=all` pour élargir |
| `GET` | `/api/sites` | Client | Sites du compte connecté |
| `POST` | `/api/sites` | Client | Création d'un site localisé |
| `PATCH` | `/api/sites/:id` | Client propriétaire | Modification du nom et de l'adresse |
| `GET` | `/api/interventions?statut=&secteur=` | Authentifié | Interventions du client ou missions du technicien |
| `POST` | `/api/interventions` | Client | Signalement d'une panne |
| `GET` | `/api/interventions/proches?rayon=` | Technicien disponible | Jusqu'à 5 demandes triées par distance |
| `GET` | `/api/interventions/:id` | Client auteur / technicien affecté | Détail, notes et historique |
| `PATCH` | `/api/interventions/:id/prise-en-charge` | Technicien disponible | Prise en charge avec contrôle du rayon |
| `PATCH` | `/api/interventions/:id/statut` | Technicien affecté | Passage à `en_cours` puis `terminee` |
| `POST` | `/api/interventions/:id/notes` | Client auteur / technicien affecté | Ajout d'une note (1 à 1000 caractères) |
| `PATCH` | `/api/techniciens/me/position` | Technicien | Enregistrement de la position |
| `PATCH` | `/api/techniciens/me/disponibilite` | Technicien | Déclaration de disponibilité |
| `GET` | `/api/statistiques/secteurs?dateDebut=&dateFin=` | Client | Indicateurs par secteur |

### Exemples

Connexion :

```bash
curl -X POST http://localhost:5000/api/auth/login \
  -H "Content-Type: application/json" \
  -d "{\"email\":\"client.alpha@geoassist.test\",\"password\":\"Password123!\"}"
```

Création d'un site :

```bash
curl -X POST http://localhost:5000/api/sites \
  -H "Authorization: Bearer $TOKEN" \
  -H "Content-Type: application/json" \
  -d "{
    \"nom\":\"Nouvel atelier\",
    \"adresse\":\"10 rue Exemple\",
    \"secteurId\":\"<id-secteur>\",
    \"location\":{\"type\":\"Point\",\"coordinates\":[-7.59,33.57]}
  }"
```

Recherche de proximité :

```bash
curl "http://localhost:5000/api/interventions/proches?rayon=10" \
  -H "Authorization: Bearer $TOKEN_TECHNICIEN"
```

Statistiques :

```bash
curl "http://localhost:5000/api/statistiques/secteurs?dateDebut=2026-12-01&dateFin=2026-12-11" \
  -H "Authorization: Bearer $TOKEN_CLIENT"
```

### Codes HTTP utilisés

| Code | Cas |
|---|---|
| `200` | Succès |
| `201` | Création réussie |
| `400` | Donnée invalide (champ requis, GeoJSON, rayon, dates, note vide…), message + `error.details` |
| `401` | Token absent, invalide ou expiré |
| `403` | Rôle non autorisé ou ressource d'un autre utilisateur |
| `404` | Ressource introuvable |
| `409` | Conflit métier (transition invalide, mission déjà prise, technicien occupé) |

---

## Agrégations MongoDB

### 1. Recherche de proximité (`$geoNear`)

Implémentée dans `backend/src/repositories/intervention.repository.js`.

```js
Intervention.aggregate([
  {
    $geoNear: {
      near: { type: "Point", coordinates: [longitude, latitude] },
      distanceField: "distance",
      maxDistance: rayonKm * 1000,
      spherical: true,
      query: { statut: "a_prendre_en_charge", technicien: null },
    },
  },
  { $limit: 5 },
  // $lookup vers les sites et les secteurs
  // $project : identifiant, titre, nom du site, secteur, distance en km
]);
```

Points respectés :

- `$geoNear` est la **première étape** du pipeline ;
- utilisation de l'index `2dsphere` ;
- distance maximale = rayon choisi (0,1 à 50 km) ;
- exclusion des interventions déjà prises, en cours ou terminées ;
- limite à **5 résultats** ;
- tri naturel par distance croissante ;
- conversion de la distance en **kilomètres** ;
- projection limitée aux champs utiles (dont le libellé du secteur).

### 2. Statistiques par secteur

Implémentée dans `backend/src/repositories/statistique.repository.js`.

Pipeline :

```js
[
  { $match: { site: { $in: siteIds }, dateCreation: { $gte: debut, $lte: fin } } },
  { $lookup: { from: "sites", ... } },
  { $unwind: "$siteInfo" },
  {
    $group: {
      _id: "$siteInfo.secteur",
      total: { $sum: 1 },
      terminees: { $sum: { $cond: [{ $eq: ["$statut", "terminee"] }, 1, 0] } },
      delaiMoyen: { $avg: { /* (dateCloture - dateCreation) / 60000 */ } },
    },
  },
  { $lookup: { from: "secteurs", ... } },
  { $project: { secteur: "$secteurInfo.libelle", total: 1, terminees: 1, delaiMoyen: 1 } },
]
```

- `$match` filtre les interventions du client connecté et la période ;
- `$group` calcule le total, le nombre de terminées et le délai moyen en minutes ;
- `$avg` ignore les interventions non terminées : sans clôture, la moyenne n'est pas renseignée ;
- `$lookup` inclut aussi les secteurs **inactifs** qui ont des interventions sur la période ;
- `dateFin` seule (sans heure) est interprétée jusqu'à `23:59:59.999` pour inclure toute la journée.

---

## Règles métier

- **Comptes** : email unique et normalisé, mot de passe haché, rôle `client` ou `technicien`. Le serveur déduit l'auteur et le propriétaire de la session JWT.
- **Secteurs** : seuls les secteurs actifs peuvent être sélectionnés pour un nouveau site ou un nouveau signalement. Les dossiers existants restent traitables et comptent dans les statistiques.
- **Sites** : un client ne gère que ses propres sites. Le point et le secteur sont figés dès le premier signalement ; seuls le nom et l'adresse restent modifiables.
- **Signalement** : titre et description obligatoires ; le site doit appartenir au client et son secteur doit être actif.
- **Proximité** : le technicien doit être disponible, avoir enregistré une position et ne traiter aucune mission active. La recherche utilise sa dernière position et un rayon de 0,1 à 50 km, et retourne au plus 5 demandes triées par distance.
- **Prise en charge** : la proximité, le statut et l'éligibilité sont revérifiés. Un verrou atomique (`missionActive`) garantit qu'un technicien ne peut avoir qu'une seule mission active. Une seule prise en charge concurrente réussit pour une même intervention.
- **Cycle de vie** : `a_prendre_en_charge` → `affectee` → `en_cours` → `terminee`. Seul le technicien affecté peut démarrer puis clôturer. Une transition invalide renvoie `409`.
- **Clôture** : enregistre la date de clôture et libère le technicien.
- **Journal** : le client auteur et le technicien affecté peuvent ajouter des notes avant la clôture. Chaque transition réussie enregistre l'acteur et la date dans la même écriture que le statut.
- **Hors périmètre** : inscription, changement de rôle, suppression de site, abandon, transfert et réouverture.

---

## Dépendances

### Backend

| Dépendance | Rôle |
|---|---|
| `express` | Framework HTTP et routage |
| `zod` | Validation et nettoyage des corps/query HTTP et des coordonnées GeoJSON |
| `mongoose` | Modélisation MongoDB, validation, index, agrégations |
| `jsonwebtoken` | Création et vérification des JWT |
| `bcryptjs` | Hachage des mots de passe |
| `dotenv` | Chargement des variables d'environnement |
| `cors` | Autorisation des requêtes du frontend |
| `helmet` | En-têtes HTTP de sécurité |
| `morgan` | Journalisation des requêtes |

### Développement / tests

| Dépendance | Rôle |
|---|---|
| `nodemon` | Rechargement automatique en développement |
| `jest` | Framework de tests unitaires et d'intégration |
| `supertest` | Appels HTTP sur l'application Express dans les tests |
| `mongodb-memory-server` | Serveur MongoDB réel en mémoire pour les tests, sans installation |

### Frontend

| Dépendance | Rôle |
|---|---|
| `react`, `react-dom` | Interface utilisateur |
| `react-router-dom` | Navigation et routes protégées |
| `axios` | Appels HTTP vers l'API |
| `leaflet`, `react-leaflet` | Cartographie, marqueurs et sélection de position |
| `vite` | Serveur de développement et build |

---

## Structure du projet

```
GeoAssist/
├── backend/
│   ├── src/
│   │   ├── config/          # env, connexion MongoDB, spec OpenAPI
│   │   ├── controllers/     # couche HTTP
│   │   ├── middlewares/     # auth, rôles, validation Zod, erreurs, 404
│   │   ├── models/          # schémas Mongoose
│   │   ├── repositories/    # accès données et agrégations
│   │   ├── routes/          # définition des endpoints
│   │   ├── scripts/         # seed.js, start-db.js, smoke-test.js
│   │   ├── services/        # règles métier
│   │   ├── utils/           # ApiError, helpers
│   │   ├── validators/      # schémas Zod (requêtes + GeoJSON)
│   │   ├── app.js           # configuration Express
│   │   └── server.js        # démarrage
│   ├── tests/
│   │   ├── unit/            # tests unitaires (mocks)
│   │   └── e2e/             # tests d'intégration (MongoDB en mémoire)
│   ├── .env.example
│   ├── jest.config.js
│   └── package.json
├── frontend/
│   ├── src/
│   │   ├── api/             # client Axios
│   │   ├── components/      # carte, layout, composants
│   │   ├── context/         # AuthContext
│   │   └── pages/           # pages client et technicien
│   └── package.json
├── docs/                    # documentation Jira
├── cahierDeCharge.txt
└── README.md
```

---

## Auteur

Projet pédagogique **GeoAssist** — brief full stack React / Node.js / Express / MongoDB.
