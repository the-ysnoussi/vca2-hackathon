---
id: it-workflows
title: Trois workflows de l'IT : fonctionnalité, revue de code, incident
department: it
tags: [workflow, ticket, production, revue-de-code, incident, post-mortem, ia, astreinte]
roles: [dev, it_lead]
basis: estimate
updated: 2026-12-06
---

# Trois workflows de l'IT

> Contrairement aux workflows des autres équipes, ceux-ci ne figurent pas dans le dataset : ils sont écrits dans le même format (propriétaire, entrées, sorties, durée, approbation) et restent des estimations de travail pour cabinet fictif.

## 1. Une fonctionnalité, du ticket à la production (wf-it-feature)
**Déclencheur** : une demande qualifiée dans le kanban. **Propriétaire** : le·la développeur·se du produit. **Durée prévue** : 5 à 8 jours ouvrés pour une évolution moyenne.

| # | Étape | Propriétaire | Entrées | Sorties | Durée | Approbation |
|---|---|---|---|---|---|---|
| 1 | Qualification | Développeur·se du produit | Demande de l'utilisateur | Ticket avec critères d'acceptation | 0,5 j | Clément Moulin si > 5 jours |
| 2 | Cadrage technique | Développeur·se | Ticket | Note de conception (une page) | 0,5 à 1 j | |
| 3 | Développement et tests | Développeur·se | Note, dépôt | Branche, tests qui passent | 2 à 4 j | |
| 4 | Pull request et revue | Développeur·se + relecteur | Branche | PR approuvée | 0,5 à 1 j | Relecteur (deux pour les zones sensibles) |
| 5 | Recette | Utilisateur référent | Version en recette | Retour écrit | 1 j | Utilisateur référent |
| 6 | Mise en production | Auteur | PR fusionnée | Version en production, note de version | 0,25 j | Auteur, une fois la CI verte |

**Où l'IA sert ou pourrait servir** : à l'étape 2, pour explorer des options de conception et lister les cas limites ; à l'étape 3, pour écrire du code et des tests, avec le contexte du dépôt (voir `it-ai-policy`) ; à l'étape 4, pour un premier passage de relecture (jamais le seul) ; à l'étape 6, pour rédiger la note de version. Elle ne sert pas à l'étape 5 : l'utilisateur teste lui-même.

**Où le temps se perd** : la recette (attendre le retour de l'utilisateur référent, parfois 3 jours) et les PR trop grosses qui attendent un relecteur.

## 2. Une revue de code (wf-it-review)
**Déclencheur** : une PR ouverte avec la CI verte. **Propriétaire** : le relecteur désigné. **Durée prévue** : moins de 1 jour ouvré (constaté : 1,3 jour).

1. **Lecture de la description** (5 minutes) : pourquoi, quoi, comment tester, mention IA. Une description sans « pourquoi » est renvoyée.
2. **Lecture des tests d'abord** (15 minutes) : ils décrivent-ils le comportement attendu ? Un test qui ne pourrait pas échouer est un défaut.
3. **Lecture du code** (20 à 40 minutes) : lisibilité, erreurs, entrées non validées, secrets, dépendances nouvelles.
4. **Essai local ou en prévisualisation** pour tout changement visible.
5. **Décision** : approuver, demander des changements, ou commenter. Les demandes sont classées « bloquant » / « suggestion ».
6. **Fusion** par l'auteur.

**Pour du code généré par IA** : le relecteur applique les mêmes règles, avec trois vérifications supplémentaires : les dépendances existent (registre officiel), les tests ne recopient pas l'implémentation, et la PR ne touche que les fichiers de la tâche (voir `it-ai-incidents`).

## 3. Un incident de production (wf-it-incident)
**Déclencheur** : une alerte, ou un signalement d'un utilisateur au support. **Propriétaire** : l'astreinte de la semaine. **Approbation** : Clément Moulin pour tout incident de gravité 1 ou 2.

| Gravité | Définition | Délai de prise en charge |
|---|---|---|
| 1 | Données exposées ou outil critique à l'arrêt | 15 minutes |
| 2 | Fonction principale dégradée | 1 heure |
| 3 | Gêne contournable | Le jour ouvré suivant |

1. **Accuser réception** dans le canal d'incident et nommer un·e responsable (5 min).
2. **Contenir** : désactiver, revenir à la version précédente, révoquer un secret (30 min).
3. **Comprendre** : journaux, dernier déploiement, derniers changements.
4. **Corriger** avec une PR de revue accélérée (une revue, jamais zéro).
5. **Communiquer** aux utilisateurs concernés, en clair.
6. **Post-mortem sans reproche** dans les 5 jours ouvrés : chronologie, cause, ce qui a bien marché, actions avec propriétaire et date.

**Où l'IA sert** : résumer des journaux (sans y coller de données de production), proposer des hypothèses, rédiger le brouillon du post-mortem à partir de la chronologie. **Où elle ne sert pas** : décider d'un retour arrière, ni recevoir un secret ou une donnée client. Une fuite par prompt est un incident de gravité 1 (voir `it-ai-policy`).
