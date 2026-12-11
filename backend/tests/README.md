# Tests

Les tests unitaires métier couvrent les trois exigences du cahier des charges :

1. une prise en charge valide affecte le technicien et prépare la mise à jour du statut et de l'historique ;
2. un technicien indisponible, sans position ou déjà occupé ne peut pas prendre une nouvelle intervention ;
3. le technicien affecté ne peut pas clôturer une intervention encore au statut `affectee`.

Les dépendances de base de données (repositories) sont simulées avec Jest : les tests s'exécutent sans MongoDB.

Lancement :

```bash
npm test
```
