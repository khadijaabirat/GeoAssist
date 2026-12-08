# Jira — Automatisation des statuts parent / sous-tâches

Document de référence pour la sous-tâche **GEOAS-5** :
« Configurer la règle d’automatisation Jira (assignation & transition auto) ».

Projet : `GEOAS` — identifiant projet **10170** — tableau **171**.
Instance : <https://abiratkhadija-1788780331877.atlassian.net>

> **État actuel (2026-12-08) :** les règles A, B et C sont **créées, activées et
> vérifiées** dans le projet GEOAS. La règle A a été créée via l’API interne
> d’automatisation (l’API REST publique n’expose pas cet endpoint) ; les règles B
> et C sont également visibles dans **Paramètres du projet → Automatisation**.
> Voir le tableau des règles et les preuves de test au § 6. Les étapes
> d’interface ci-dessous sont conservées pour référence ou recréation manuelle ;
> les règles sont déjà en place.

---

## 1. Objectif

Faire suivre automatiquement le statut du **parent** (Tâche, Story ou Epic)
en fonction de ses **sous-tâches** :

| Situation | Effet attendu |
|---|---|
| Une sous-tâche passe à **En cours** | Le parent passe à **En cours** |
| Toutes les sous-tâches sont **Terminé** | Le parent passe à **Terminé** |

Cela évite de mettre à jour manuellement chaque parent et garde le tableau
Jira (board 171) cohérent.

---

## 2. Règle A — Parent « En cours » dès qu’une sous-tâche démarre

**Nom réel :** `Lorsqu'une sous-tâche passe En cours → mettre le parent En cours`
**État :** ✅ créée et activée — UUID `01a255a7-148d-7157-94cb-b208b08c7ca9` —
id `495057780061062`

### Définition

1. **Déclencheur** : *Transition de work item* (ou *Un élément de travail change de statut*)
   - **Vers le statut** : `En cours`
2. **Condition** : *Champs de l’élément de travail*
   - **Type d’élément de travail** = `Sous-tâche`
3. **Branche** : *Brancher la règle* → *Éléments liés* → **Parent**
   - Condition **Statut** du parent ≠ `En cours` (évite une transition inutile
     lorsque le parent est déjà dans le bon statut).
4. **Action** : *Transitionner l’élément de travail* → **En cours**

> **Point critique vérifié le 2026-12-08 :** sans la condition
> **Type = Sous-tâche**, la branche **Parent** s’applique aussi aux Stories
> (leur parent est l’Epic) et fait passer l’**Epic** à `En cours`. La condition
> a été ajoutée et testée : une Story passée à `En cours` ne modifie plus son
> Epic, alors qu’une Sous-tâche met bien son parent à `En cours`.

### Étapes dans l’interface

1. Ouvrir le projet **GEOAS**.
2. **Paramètres du projet** → **Automatisation** → **Créer une règle**.
3. Choisir le déclencheur **Transition de work item**, puis **Vers le statut** = `En cours`.
4. Ajouter une **Condition** → **Champs de l’élément de travail** :
   **Type d’élément de travail** = `Sous-tâche`.
5. Ajouter une **Branche** → **Éléments liés** → **Parent**.
6. Dans la branche, ajouter l’action **Transitionner l’élément de travail** → `En cours`.
7. Nommer la règle, puis **Activer** (interrupteur en haut à droite).

---

## 3. Règle B — Parent « Terminé » quand toutes les sous-tâches le sont

**Nom réel :** `Lorsque toutes les stories sont terminées → fermer le parent`
**État :** ✅ activée — UUID `01a25060-2bc2-7d9a-9aae-770af2fa64c1`

> Cette règle fonctionne pour les **Stories** comme pour les **Sous-tâches** :
> elle vérifie que tous les enfants du parent sont à `Terminé` avant de
> transitionner le parent.

### Définition

1. **Déclencheur** : *Transition de work item* → **Vers le statut** : `Terminé`
2. **Branche** : *Éléments liés* → **Parent**
3. **Condition dans la branche** : statut du parent ≠ `Terminé`
4. **Condition dans la branche** : *Éléments liés* → *Sous-tâches* →
   **Tous** → **Statut** = `Terminé`
5. **Action** : *Transitionner l’élément de travail* → **Terminé**

> Si l’interface ne propose pas la condition « Éléments liés → Sous-tâches → Tous »,
> utiliser une **Condition de comparaison avancée** avec la valeur intelligente :
>
> - Première valeur : `{{issue.subtasks.status.name.distinct}}`
> - Condition : **égal à**
> - Seconde valeur : `Terminé`
>
> (le parent n’a alors qu’un seul statut distinct parmi ses sous-tâches : `Terminé`).

### Étapes dans l’interface

1. **Paramètres du projet** → **Automatisation** → **Créer une règle**.
2. Déclencheur **Transition de work item** → **Vers le statut** = `Terminé`.
3. **Branche** → **Éléments liés** → **Parent**.
4. Dans la branche : **Condition** → **Statut** du parent ≠ `Terminé`.
5. Dans la branche : **Condition** → **Éléments liés** → **Sous-tâches** →
   **Tous** → **Statut** = `Terminé`.
6. **Action** → **Transitionner l'élément de travail** → `Terminé`.
7. Nommer la règle, puis **Activer**.

> **Règle complémentaire active :** `Lorsque le parent est terminé → fermer tous
> les tickets enfant présents` (UUID `01a25060-3000-70f9-ba51-7084a7be7b3e`).
> Elle ferme les enfants encore ouverts lorsqu’un parent passe à `Terminé`.

---

## 4. Règle C — Assignation automatique

Le ticket GEOAS-5 couvre aussi l’**assignation automatique**. Objectif : ne
laisser aucun ticket sans responsable.

### Règle réellement active

**Nom réel :** `Lorsqu'un ticket est transitionné → l'assigner automatiquement`
**État :** ✅ activée — UUID `01a25060-2e32-7515-a453-a49b802c4b22`

1. **Déclencheur** : *Transition de work item* → **Vers le statut** = `En cours`
2. **Action** : *Assigner l’élément de travail* → **Assigné à l’initiateur**
   (la personne qui a déclenché la transition).

### Règle complémentaire active

**Nom réel :** `assigné` — UUID `01a25069-6f7d-7da0-99b9-30f5f00d06c2`

- **Déclencheur** : *Un ticket est assigné* (événement `issue_assigned`, à
  l’échelle du site).
- **Branche** : *Sous-tâches*.
- **Action** : *Assigner l’élément de travail* → **copier l’assigné du parent**.

Ainsi, lorsqu’un parent reçoit un responsable, ses sous-tâches reprennent le
même utilisateur.

### Assignation des nouveaux tickets

Le projet GEOAS est configuré avec **Abirat Khadija** comme assigné par défaut :
tout nouveau ticket est déjà assigné à la création. Vérifié le **2026-12-08**
avec le ticket temporaire `GEOAS-100` (assigné à *Abirat Khadija* dès sa
création, puis après passage à `En cours`), supprimé ensuite.

> Si le projet n’avait pas d’assigné par défaut, il faudrait ajouter une règle
> *Création de work item* → *Assigner à Abirat Khadija* (ou au responsable du
> projet). Ce n’est pas nécessaire dans la configuration actuelle.

---

## 5. Point de vigilance : acteur de la règle

Une règle d’automatisation agit avec les droits de son **acteur**
(*Détails de la règle → Acteur*). Pour que les transitions soient autorisées :

- l’acteur doit être **Abirat Khadija** (administratrice du projet) ou un compte
  disposant de la permission **Transitionner les tickets** ;
- vérifier que la règle est bien **activée** (interrupteur vert) et que le journal
  d’exécution ne remonte pas d’erreur de permission.

---

## 6. Vérification de bout en bout

### Preuves des tests réalisés le 2026-12-08

| Scénario | Tickets temporaires | Résultat observé |
|---|---|---|
| Règle A — sous-tâche | `GEOAS-98` (Tâche) + `GEOAS-99` (Sous-tâche) | Sous-tâche → `En cours` ; parent `GEOAS-98` → **`En cours`** ✅ |
| Règle A — garde-fou Story/Epic | `GEOAS-96` (Epic) + `GEOAS-97` (Story) | Story → `En cours` ; Epic `GEOAS-96` reste **`À faire`** ✅ |
| Règle B — parent Terminé | `GEOAS-91` + `GEOAS-92/93` (test antérieur) | Toutes les sous-tâches → `Terminé` ; parent → **`Terminé`** ✅ |
| Assignation | `GEOAS-100` | Assigné à *Abirat Khadija* dès la création, puis après transition ✅ |
| Journal d’exécution | Règle A | `SUCCESS` enregistré dans `rule/execution/states` ✅ |

Tous les tickets de test ont été **supprimés** (`GEOAS-91` à `GEOAS-100` selon
les campagnes ; `deleteSubtasks=true` pour les parents). Aucun ticket de test ne
reste dans le projet.

### Procédure de re-vérification

1. Créer un ticket parent `TEST – automatisation` et une sous-tâche.
2. Passer la **sous-tâche** à `En cours` → le parent doit passer à `En cours`.
3. Passer la **sous-tâche** à `Terminé` → si c’est la dernière, le parent doit
   passer à `Terminé` (règle B).
4. Vérifier le statut par API :
   `GET /rest/api/3/issue/{key}?fields=status,parent,subtasks`.
5. Supprimer le ticket de test (`DELETE /rest/api/3/issue/{key}?deleteSubtasks=true`).

---

## 7. Création de la règle A via l’API interne

L’API REST publique de Jira Cloud n’expose pas la gestion des règles
d’automatisation. La règle A a donc été créée via l’API interne utilisée par
l’interface d’automatisation :

- Base : `/gateway/api/automation/internal-api/jira/{cloudId}/pro/rest/{projectId}`
  (ici `cloudId = d4ba52cb-41a0-4b4c-91e6-30217b4c2135`, `projectId = 10170`).
- Création : `POST .../rule` avec le corps `{ "ruleConfigBean": { ... } }`.
- Activation : `PATCH .../rule/{uuid}` avec un patch JSON :
  `[{ "op": "replace", "path": "/state", "value": "ENABLED" }]`.
- Lecture : `GET .../rule/{uuid}` ; états d’exécution :
  `GET .../rule/execution/states`.

Points d’attention validés :

- `ruleConfigBean` doit contenir `authorAccountId` (et non `author`) ;
  `actor` reste un objet `{ "type": "ACCOUNT_ID", "value": "..." }`.
- Les valeurs de comparaison sont `EQUALS`, `NOT_EQUAL`, etc.
- La condition **Type = Sous-tâche** utilise
  `selectedFieldType: "issuetype"` et `compareValue.value = "10206"` (id du type
  `Subtask` dans GEOAS).
- La branche **Parent** utilise `relatedType: "parent"` et l’action
  `jira.issue.transition` avec `destinationStatus.value = "10190"` (`En cours`).

---

## 8. Rappel : smart commits GitHub

La convention de commit du projet est décrite dans
[`docs/jira-github.md`](./jira-github.md) :

```text
<type>(<scope>): <GEOAS-XX> #Terminé <description>
```

Les **smart commits** Jira acceptent la syntaxe `#<nom_de_transition>`.
Deux points à contrôler dans **Jira → Applications → GitHub** :

1. l’option **Smart commits** est activée ;
2. la transition porte exactement le nom `Terminé` (accent compris).

En cas de doute, `#close` ou `#Termine` peuvent être testés. L’automatisation
ci-dessus reste la solution fiable pour la propagation parent ↔ sous-tâches.

---

## 9. Références

- Documentation Atlassian — *Add conditions to an automation flow* :
  <https://support.atlassian.com/cloud-automation/docs/add-conditions-to-an-automation-rule/>
- Documentation Atlassian — *What is rule branching?* :
  <https://support.atlassian.com/cloud-automation/docs/what-is-rule-branching/>
- Documentation Atlassian — *Smart commits* :
  <https://support.atlassian.com/jira-software-cloud/docs/process-issues-with-smart-commits/>
