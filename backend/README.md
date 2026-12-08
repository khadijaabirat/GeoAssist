# GeoAssist — Backend (Node.js / Express / MongoDB)

API REST du projet **GeoAssist** : signalement de pannes sur sites géolocalisés,
recherche d'interventions à proximité, prise en charge et suivi terrain.

> État : **initialisation (GEOAS-11)**. Le socle Express, la configuration,
> la gestion d'erreurs et l'arborescence MVC/Services sont en place.
> Les modèles, middlewares de sécurité et endpoints métier arrivent dans les
> sous-tâches suivantes (GEOAS-14 à GEOAS-66).

## Prérequis

- Node.js **18+**
- MongoDB **6+** (local ou Atlas)

## Installation

```bash
cd backend
npm install
cp .env.example .env
# Renseigner MONGO_URI, JWT_SECRET, etc. dans .env
```

## Démarrage

```bash
npm run dev    # rechargement automatique (nodemon)
npm start      # exécution simple
```

L'API écoute par défaut sur `http://localhost:5000`.

## Vérification

```bash
curl http://localhost:5000/api/health
curl http://localhost:5000/api
```

`GET /api` renvoie le contrat d'API prévu ; `GET /api/health` renvoie l'état
du serveur et de la connexion MongoDB.

## Structure

```text
backend/
├── package.json
├── .env.example
└── src/
    ├── server.js              # point d'entrée (connexion DB + écoute HTTP)
    ├── app.js                 # configuration Express (CORS, JSON, erreurs)
    ├── config/
    │   ├── env.js             # chargement/validation des variables d'env
    │   └── db.js              # connexion Mongoose
    ├── routes/                # déclaration des routes REST
    │   ├── index.js
    │   ├── auth.routes.js
    │   ├── secteur.routes.js
    │   ├── site.routes.js
    │   ├── intervention.routes.js
    │   ├── technicien.routes.js
    │   └── statistique.routes.js
    ├── controllers/           # couche HTTP (req/res) — à venir
    ├── services/              # règles métier — à venir
    ├── models/                # schémas Mongoose — à venir
    ├── middlewares/           # erreurs 404/500, auth, rôles — à venir
    ├── validators/            # validation GeoJSON et entrées — à venir
    └── utils/                 # ApiError, asyncHandler
```

## Contrat d'API prévu (CDC)

| Méthode | Route | Accès |
|---|---|---|
| POST | `/api/auth/login` | Public |
| GET | `/api/auth/me` | Authentifié |
| GET | `/api/secteurs` | Client |
| GET | `/api/sites` | Client |
| POST | `/api/sites` | Client |
| PATCH | `/api/sites/:id` | Client propriétaire |
| GET | `/api/interventions` | Authentifié |
| POST | `/api/interventions` | Client |
| GET | `/api/interventions/proches` | Technicien disponible |
| GET | `/api/interventions/:id` | Client auteur / technicien affecté |
| PATCH | `/api/interventions/:id/prise-en-charge` | Technicien disponible |
| PATCH | `/api/interventions/:id/statut` | Technicien affecté |
| POST | `/api/interventions/:id/notes` | Client auteur / technicien affecté |
| PATCH | `/api/techniciens/me/position` | Technicien |
| PATCH | `/api/techniciens/me/disponibilite` | Technicien |
| GET | `/api/statistiques/secteurs` | Client |

## Dépendances principales

| Dépendance | Rôle |
|---|---|
| `express` | Framework HTTP / routage |
| `mongoose` | Modélisation MongoDB, schémas, index `2dsphere` |
| `bcryptjs` | Hachage des mots de passe |
| `jsonwebtoken` | Émission et vérification des JWT |
| `cors` | Autorisation du frontend React |
| `helmet` | En-têtes HTTP de sécurité |
| `morgan` | Journalisation des requêtes |
| `dotenv` | Chargement du fichier `.env` |
| `jest` + `supertest` | Tests unitaires et d'intégration |

## Règles de conception

- Séparation stricte **routes → controllers → services → models**.
- Gestion centralisée des erreurs avec codes **400, 401, 403, 404, 409**.
- Validation systématique des entrées, notamment les points **GeoJSON**
  (`[longitude, latitude]`).
- Aucun secret en dur : tout passe par `.env` (`.env.example` versionné).
