# Tests

Les tests unitaires métier seront ajoutés en GEOAS-84 à GEOAS-86 :

1. prise en charge valide : statut, technicien et entrée d'historique ;
2. refus si technicien indisponible ou déjà occupé (test paramétré) ;
3. refus de clôture d'une intervention encore au statut `affectee`.

Lancement : `npm test` (Jest).
