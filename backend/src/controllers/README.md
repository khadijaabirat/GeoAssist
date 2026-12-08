# Controllers

Couche HTTP : validation des entrées, appel des services, choix du code de
réponse. Un contrôleur par ressource :

- `auth.controller.js` (GEOAS-24 à GEOAS-26)
- `secteur.controller.js` (GEOAS-29)
- `site.controller.js` (GEOAS-30 à GEOAS-36)
- `intervention.controller.js` (GEOAS-39 à GEOAS-62)
- `technicien.controller.js` (GEOAS-45 / GEOAS-46)
- `statistique.controller.js` (GEOAS-64 à GEOAS-66)

Les contrôleurs ne contiennent pas de règle métier : celle-ci vit dans
`src/services`.
