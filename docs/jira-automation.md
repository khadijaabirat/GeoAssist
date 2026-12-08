# Jira — Automatisation des statuts parent / sous-tâches

Document de référence pour la sous-tâche **GEOAS-5** :
« Configurer la règle d’automatisation Jira (assignation & transition auto) ».

Projet : `GEOAS` — identifiant projet **10170** — tableau **171**.
Instance : <https://abiratkhadija-1788780331877.atlassian.net>

> **État actuel :** les règles sont spécifiées ci-dessous et doivent être créées
> dans **Paramètres du projet → Automatisation**. L’API REST publique de Jira
> Cloud n’expose aucun endpoint de gestion des règles d’automatisation
> (tous les chemins testés renvoient `404`). La création se fait donc en 2 minutes
> via l’interface, puis le fonctionnement est vérifiable via l’API REST.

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

**Nom suggéré :** `GEOAS – Parent En cours si sous-tâche démarrée`

### Définition

1. **Déclencheur** : *Transition de work item* (ou *Un élément de travail change de statut*)
   - **Vers le statut** : `En cours`
2. **Condition** : *Champs de l’élément de travail*
   - **Type d’élément de travail** = `Sous-tâche`
3. **Branche** : *Brancher la règle* → *Éléments liés* → **Parent**
   - Optionnel mais recommandé : condition **Statut** du parent ≠ `En cours`
     et ≠ `Terminé` (évite de rouvrir un parent déjà avancé ou clos).
4. **Action** : *Transitionner l’élément de travail* → **En cours**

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

**Nom suggéré :** `GEOAS – Parent Terminé si toutes les sous-tâches terminées`

### Définition

1. **Déclencheur** : *Transition de work item* → **Vers le statut** : `Terminé`
2. **Condition** : *Champs de l’élément de travail*
   - **Type d’élément de travail** = `Sous-tâche`
3. **Branche** : *Éléments liés* → **Parent**
4. **Condition dans la branche** : *Éléments liés*
   - **Type de lien** : `Sous-tâches`
   - **Condition** : **Tous**
   - **Statut** = `Terminé`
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
3. **Condition** → **Champs de l’élément de travail** → **Type** = `Sous-tâche`.
4. **Branche** → **Éléments liés** → **Parent**.
5. Dans la branche : **Condition** → **Éléments liés** → **Sous-tâches** →
   **Tous** → **Statut** = `Terminé`.
6. **Action** → **Transitionner l’élément de travail** → `Terminé`.
7. Nommer la règle, puis **Activer**.

---

## 4. Règle C — Assignation automatique des nouveaux tickets

**Nom suggéré :** `GEOAS – Assigner automatiquement les nouveaux tickets`

Le ticket GEOAS-5 couvre aussi l’**assignation automatique**. Objectif : ne
laisser aucun ticket sans responsable.

### Définition

1. **Déclencheur** : *Création de work item* (ou *Un élément de travail est créé*)
2. **Condition** : *Projet* = `GEOAS`
   - Optionnel : **Assigné** est vide
3. **Action** : *Assigner l’élément de travail*
   - **Utilisateur** : `Abirat Khadija`
     (ou **Responsable du projet** pour rester générique)

### Variante pour les sous-tâches

Pour que chaque sous-tâche reprenne l’assigné de son parent :

1. **Déclencheur** : *Création de work item*
2. **Condition** : **Type d’élément de travail** = `Sous-tâche`
3. **Action** : *Assigner l’élément de travail*
   - **Utilisateur** : valeur intelligente `{{issue.parent.assignee}}`

> Une seule des deux variantes suffit. La variante « sous-tâche » est utile si
> les parents sont déjà assignés ; la règle générale garantit qu’aucun ticket
> ne reste orphelin.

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

Après activation des deux règles, exécuter ce scénario :

1. Créer un ticket de test `TEST – automatisation` avec deux sous-tâches.
   → vérifier qu’il est **assigné automatiquement** (règle C).
2. Passer la **sous-tâche 1** à `En cours`.
   → le parent doit passer à `En cours` (règle A).
3. Passer la **sous-tâche 1** à `Terminé`.
   → le parent reste `En cours` (il reste une sous-tâche non terminée).
4. Passer la **sous-tâche 2** à `Terminé`.
   → le parent passe à `Terminé` (règle B).
5. Consulter **Automatisation → Journal d’audit** pour confirmer les exécutions.
6. Supprimer le ticket de test.

La vérification peut aussi être faite via l’API REST Jira
(`GET /rest/api/3/issue/{key}?fields=status,parent,subtasks`).

---

## 7. Rappel : smart commits GitHub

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

## 8. Références

- Documentation Atlassian — *Add conditions to an automation flow* :
  <https://support.atlassian.com/cloud-automation/docs/add-conditions-to-an-automation-rule/>
- Documentation Atlassian — *What is rule branching?* :
  <https://support.atlassian.com/cloud-automation/docs/what-is-rule-branching/>
- Documentation Atlassian — *Smart commits* :
  <https://support.atlassian.com/jira-software-cloud/docs/process-issues-with-smart-commits/>
