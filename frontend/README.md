# GeoAssist — Frontend (React / React Router / Leaflet)

Interface web du projet **GeoAssist** : espace **Client** et espace
**Technicien**, avec cartographie Leaflet.

> État : **initialisation (GEOAS-12)**. Le projet Vite/React, le routeur,
> le contexte d'authentification, la carte Leaflet et les écrans squelettes
> sont en place. Les fonctionnalités métier arrivent dans les sous-tâches
> GEOAS-68 à GEOAS-78.

## Prérequis

- Node.js **18+**
- Le backend démarré sur `http://localhost:5000` (ou une URL d'API distante)

## Installation

```bash
cd frontend
npm install
cp .env.example .env
```

## Démarrage

```bash
npm run dev
```

L'application est servie sur `http://localhost:5173`. Le proxy Vite redirige
`/api` vers `http://localhost:5000`.

## Build de production

```bash
npm run build
npm run preview
```

## Structure

```text
frontend/
├── package.json
├── vite.config.js
├── index.html
├── .env.example
└── src/
    ├── main.jsx                # point d'entrée + providers
    ├── App.jsx                 # routes React Router
    ├── index.css               # styles globaux responsive
    ├── api/
    │   └── client.js           # instance axios + gestion du 401
    ├── context/
    │   └── AuthContext.jsx     # session JWT (localStorage)
    ├── components/
    │   ├── Layout.jsx          # en-tête + navigation par rôle
    │   ├── ProtectedRoute.jsx  # routes privées et contrôle de rôle
    │   └── MapView.jsx         # carte Leaflet réutilisable
    └── pages/
        ├── LoginPage.jsx
        ├── HomeRedirect.jsx
        ├── NotFoundPage.jsx
        ├── client/
        │   ├── ClientSitesPage.jsx
        │   ├── ClientInterventionsPage.jsx
        │   ├── ClientInterventionDetailPage.jsx
        │   └── ClientStatsPage.jsx
        └── technicien/
            ├── TechnicienPositionPage.jsx
            ├── TechnicienProximityPage.jsx
            ├── TechnicienMissionsPage.jsx
            └── TechnicienMissionDetailPage.jsx
```

## Routes

| Espace | Route | Écran |
|---|---|---|
| Public | `/login` | Connexion |
| Client | `/client/sites` | Sites sur carte |
| Client | `/client/interventions` | Signalements + filtres |
| Client | `/client/interventions/:id` | Détail + journal |
| Client | `/client/statistiques` | Tableau de bord |
| Technicien | `/technicien/position` | Position + disponibilité |
| Technicien | `/technicien/proximite` | Recherche de proximité |
| Technicien | `/technicien/missions` | Mes missions |
| Technicien | `/technicien/missions/:id` | Détail d'une mission |

## Dépendances principales

| Dépendance | Rôle |
|---|---|
| `react` / `react-dom` | Interface utilisateur |
| `react-router-dom` | Routage et routes protégées |
| `leaflet` / `react-leaflet` | Cartographie |
| `axios` | Client HTTP vers l'API |
| `vite` | Serveur de développement et build |

## Notes

- Le jeton JWT est stocké dans `localStorage` et injecté via l'intercepteur
  axios. Une réponse `401` déclenche la déconnexion côté client.
- La carte utilise OpenStreetMap ; les marqueurs seront alimentés par l'API
  (`GET /api/sites`, `GET /api/interventions/proches`).
- `navigator.geolocation` est utilisé pour la position du technicien, avec
  une sélection manuelle sur la carte prévue en GEOAS-76.
