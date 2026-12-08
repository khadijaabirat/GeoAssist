# Models (Mongoose)

Ce dossier accueillera les schémas Mongoose :

- `User.js` — nom, e-mail normalisé unique, mot de passe haché, rôle,
  disponibilité, position GeoJSON, horodatage (GEOAS-15)
- `Secteur.js` — code normalisé unique, libellé, actif (GEOAS-16)
- `Site.js` — nom, adresse, client, secteur, localisation GeoJSON (GEOAS-16)
- `Intervention.js` — copie de la localisation, index `2dsphere`, statuts,
  historique et notes (GEOAS-17)

Le validateur GeoJSON partagé sera ajouté en GEOAS-18.
