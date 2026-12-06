---
id: it-ai-usage
title: Où l'IA est utilisée aujourd'hui dans l'équipe de développement
department: it
tags: [ia, usage, assistant, tests, agents, laure-brunet, temps, tableau, pratiques]
roles: [dev, it_lead]
basis: estimate
updated: 2026-12-06
---

# Où l'IA est utilisée aujourd'hui dans l'équipe de développement

> Cabinet fictif. Photographie de novembre 2026, établie par Clément Moulin à partir d'un entretien de 20 minutes avec chaque développeur·se et des mentions « IA : » des pull requests des trois derniers mois. Les temps sont des estimations. Les tâches sont celles de la fiche de poste du dataset (analyser, corriger et faire évoluer, tester et documenter, rendre compte).

## Vue d'ensemble
Les cinq développeur·ses utilisent un assistant tous les jours (l'assistant du cabinet ou celui de l'éditeur de code). **Aucun n'a utilisé un agent sur une tâche bornée en production**, un seul (Lou Dupuis) l'a essayé en bac à sable. 31 PR sur 64 fusionnées en septembre à novembre portent la mention « IA : assistant ». Le temps gagné est réel sur l'écriture ; il est surtout perdu quand le code généré est accepté sans lecture.

## Tableau : tâche × personne
| Tâche | Lou Dupuis | Hélène Diallo | Quentin Lacroix | Laure Brunet | Sonia Gauthier |
|---|---|---|---|---|---|
| Analyser un besoin | Assistant pour lister les cas limites ; confronte au ticket | Peu | Reformule la demande des practices | Résume les échanges avec Lina Boyer | Peu |
| Écrire du code | Complétion + discussion, refuse les blocs > 30 lignes sans lecture | Complétion surtout | Génère des requêtes SQL et scripts Python | **Assistant tous les jours**, fonctions entières | Scripts d'accès générés puis réécrits |
| Écrire des tests | Écrit les cas lui-même, laisse l'IA compléter | Tests générés puis relus | Peu de tests | **Génère les tests à partir du code** | Génère puis relit |
| Relire une PR | Assistant en second regard | Non | Non | Demande un résumé du diff | Non |
| Documenter | README et notes de version générés | Génère les notes de version | Commentaires générés | Génère le README | Génère |
| Déboguer | Colle l'erreur (sans données) | Oui | Oui | Colle des traces d'erreur, parfois avec des identifiants d'opportunités | Oui |
| Agents | Essai en bac à sable, une fois | Non | Non | **Jamais** | Non |

## Temps aujourd'hui et avec l'assistant (par tâche, estimation)
| Tâche | Sans IA | Avec IA aujourd'hui | Ce qui est perdu à la relecture |
|---|---|---|---|
| Fonction de 50 lignes avec ses tests | 3 h | 1 h 15 | 30 min si les tests sont relus, 0 si ils ne le sont pas |
| Requête SQL ou export | 1 h 30 | 40 min | Vérifier les jointures sur un jeu fictif |
| README et notes de version | 1 h | 15 min | Corriger les commandes inventées |
| Débogage d'une erreur d'intégration | 2 h | 1 h | Essayer chaque hypothèse proposée |

## Laure Brunet, précisément
Trois ans au cabinet, propriétaire du générateur de propositions et des intégrations HubSpot.
- **Ce qu'elle fait avec l'IA** : elle écrit presque toutes ses fonctions avec l'assistant du cabinet, dans l'éditeur, et génère les tests associés dans la même session. Elle estime gagner 40 % de son temps de développement.
- **Ce qui se passe mal** :
  - Elle **fait confiance aux tests générés** : l'assistant les écrit à partir du code qu'il vient de produire, ils passent au premier essai, et elle ne vérifie pas qu'ils échouent quand le comportement est faux (cas du calcul du chiffrage, voir `it-ai-incidents`).
  - Elle colle des traces d'erreur brutes, qui contiennent parfois des identifiants d'opportunités HubSpot.
  - Elle n'indique pas toujours la ligne « IA : » dans ses PR.
- **Ce qu'elle n'a jamais fait** : confier une tâche bornée à un agent dans un bac à sable (migrer la lecture de l'API HubSpot vers la nouvelle version est le candidat idéal : ticket clair, fichiers connus, tests existants).
- **Ce qu'elle veut** : **intégrer un modèle dans le générateur de propositions**, pour qu'il propose le texte de la section « Compréhension du besoin » à partir des notes de qualification, en citant les blocs de la bibliothèque. Elle ne sait pas encore comment évaluer la qualité des sorties, ni combien cela coûtera par proposition.
- **Ce qu'elle vient chercher ici** : relire un code généré comme un relecteur, écrire des tests qui décident, et cadrer un premier agent.

## Ce que l'équipe en tire
1. Écrire est devenu bon marché ; **lire et décider** sont devenus le travail.
2. La confiance dans les tests générés est le premier risque, avant les secrets.
3. Personne ne maîtrise encore les agents ni l'intégration d'un modèle dans un produit : c'est le chantier 2027 (`it-objectives-2027`).
