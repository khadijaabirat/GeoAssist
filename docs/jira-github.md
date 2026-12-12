# Liaison Jira ↔ GitHub — GeoAssist

## 1. Projet Jira

| Élément | Valeur |
|---|---|
| Projet | `GEOAS` — GeoAssist |
| Instance | `https://abiratkhadija-1788780331877.atlassian.net` |
| Board | `171` |
| Hiérarchie | 7 Epics, 11 Tâches, 13 User Stories, 59 Sous-tâches |

## 2. Dépôt GitHub

| Élément | Valeur |
|---|---|
| Dépôt | `https://github.com/khadijaabirat/GeoAssist` |
| Branche par défaut | `main` |
| Branche de travail | `Dev` |
| Intégration | Application GitHub pour Jira connectée au dépôt `GeoAssist` |

Le suivi des tickets est assuré depuis le panneau **Development** des tickets Jira
(branches, commits et pull requests liés).

## 3. Convention de nommage des commits

Format imposé :

```
<type>(<scope>): GEOAS-<numéro> #Terminé <description courte>
```

- **type** : `feat`, `fix`, `docs`, `chore`, `refactor`, `test`
- **scope** : `uml`, `jira`, `backend`, `frontend`, `api`, `db`, `auth`, `seed`, `docs`…
- **clé Jira** : `GEOAS-<numéro>` → crée le lien entre le commit et le ticket.
- **mot-clé** : `#Terminé` → déclenche la transition du ticket vers *Terminé*
  (smart commit).

### Exemples utilisés dans le dépôt

| Commit | Ticket |
|---|---|
| `docs(uml): GEOAS-7 #Terminé finaliser le diagramme de cas d'utilisation UML` | GEOAS-7 |
| `docs(uml): GEOAS-8 #Terminé finaliser le diagramme de classes UML` | GEOAS-8 |
| `chore(jira): GEOAS-3 #Terminé structurer le tableau Jira GeoAssist` | GEOAS-3 |

## 4. Vérifications

- Tous les tickets du projet sont assignés (90/90).
- Les commits référencent systématiquement une clé `GEOAS-<numéro>`.
- En cas de panneau *Development* vide : vérifier dans **Jira → Paramètres →
  Applications → GitHub** que le dépôt `GeoAssist` est bien sélectionné et que
  les webhooks sont actifs.

## 5. Automatisation des statuts

La propagation automatique des statuts parent ↔ sous-tâches est décrite dans
[`jira-automation.md`](./jira-automation.md) (règles A et B, procédure UI,
acteur de la règle et scénario de vérification).
