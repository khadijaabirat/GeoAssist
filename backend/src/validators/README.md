# Validators

Validateurs d'entrées réutilisables :

- `geo.validator.js` — type `Point`, tableau de 2 coordonnées
  `[longitude, latitude]`, bornes longitude `[-180, 180]` et latitude
  `[-90, 90]` (GEOAS-18) ;
- validation des identifiants MongoDB ;
- validation des périodes et du rayon de recherche (0,1–50 km).

Les validations sont appelées dans les contrôleurs avant l'appel des services.
