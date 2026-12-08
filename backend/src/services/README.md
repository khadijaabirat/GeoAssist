# Services

Couche métier indépendante d'Express :

- éligibilité d'un technicien (disponible, position, aucune mission active) ;
- calcul de proximité (`$geoNear`, rayon 0,1–50 km, limite 5) ;
- prise en charge atomique et transitions de statut (409 si invalide) ;
- journal, notes (1–1000 caractères) et historique ;
- agrégations statistiques par secteur et période (`$match`, `$group`,
  `$avg`, `$project`).

Cette séparation permet de tester les règles avec Jest sans serveur HTTP
(GEOAS-84 à GEOAS-86).
