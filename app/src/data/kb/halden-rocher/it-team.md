---
id: it-team
title: L'équipe IT et développement, qui fait quoi
department: it
tags: [it, equipe, developpeurs, perimetres, support, outil-propositions, hubspot, site, base-documentaire]
roles: [dev, it_lead, it_support]
basis: mixed
updated: 2026-12-06
---

# L'équipe IT et développement

> Halden & Rocher Conseil est un cabinet fictif créé pour la démo. Les noms, titres, rattachements et ancienneté viennent du dataset du cabinet ; les périmètres, rituels et chiffres ci-dessous sont des estimations de travail. Ce fichier approfondit `ops-it`.

## Qui est dans l'équipe
Onze personnes à Paris, rattachées à Julie Girard (directrice des opérations) par l'intermédiaire de **Clément Moulin**, Responsable IT (2 ans au cabinet). Il arbitre les priorités, signe les approbations d'outils (dont les outils d'IA) et tient la relation avec les fournisseurs.

| Personne | Rôle | Ancienneté | Périmètre principal |
|---|---|---|---|
| Clément Moulin | Responsable IT | 2 ans | Sécurité, accès, choix des outils, budget, politique IA côté technique |
| Lou Dupuis | Développeur·se | 4 ans | Moteur de recherche de la base documentaire, tech lead informel, relecture finale des changements sensibles |
| Hélène Diallo | Développeur·se | 4 ans | Site web du cabinet, intégration continue, environnements et déploiements |
| Quentin Lacroix | Développeur·se | 2 ans | Exports de données pour les practices, tableaux de bord (Looker Studio), tâches planifiées |
| **Laure Brunet** | Développeur·se | 3 ans | **Générateur de propositions clients** et **intégrations HubSpot** |
| Sonia Gauthier | Développeur·se | 2 ans | Petits outils internes, automatisations d'accès avec le support, doublure de Laure sur le générateur |
| Mathis Dupuis, Nora Lacroix, Julie Navarro, Gabriel Boyer, Mathis Lopez | Technicien·nes support | 2 à 5 ans | Assistance, postes, licences et accès |

Le dataset répartit le temps d'un·e développeur·se ainsi : 40 % à corriger et faire évoluer les outils internes, 25 % à analyser les besoins, 25 % à tester et documenter, 10 % à rendre compte de l'avancement. Ces proportions se retrouvent dans l'agenda de l'équipe.

## Ce que fait chacun·e, concrètement
- **Laure Brunet** possède le générateur de propositions : l'application web qui, à partir d'une opportunité HubSpot et de la bibliothèque de blocs (Notion), assemble une première proposition pour les business developers. Elle maintient aussi les synchronisations HubSpot (comptes cibles, statuts de leads, champs de scoring). Elle reçoit les demandes de Lina Boyer et de Léa Marchand.
- **Lou Dupuis** garde le moteur de recherche de la base documentaire avec Idriss Leclerc (Knowledge & Recherche) : indexation des fiches, droits de lecture, qualité des résultats.
- **Hélène Diallo** fait vivre le site avec le marketing (modèles de pages, formulaires reliés à HubSpot, performance) et le pipeline de déploiement de tous les projets.
- **Quentin Lacroix** produit les exports que les practices réclament (staffing, temps passés, pipeline) et les tableaux de bord qui en découlent.
- **Sonia Gauthier** écrit les petits scripts (création de comptes, attribution de licences) avec le support, et reprend le générateur quand Laure est absente.

## Comment l'équipe travaille
- **Kanban unique** avec cinq colonnes (À qualifier, Prêt, En cours, En revue, En production). Limite de 3 tickets « en cours » par personne.
- **Point d'équipe** le lundi (30 minutes) et le jeudi (15 minutes, bloquants uniquement). Une revue de code est attendue dans la journée ouvrée (voir `it-workflows`).
- **Astreinte** : un·e développeur·se par semaine en rotation, joignable pour les incidents de production (8 h à 19 h). Pas d'astreinte de nuit : les outils internes ne l'exigent pas.
- **Documentation** : un fichier `README` et un `docs/decisions.md` par dépôt. Un changement d'architecture sans note de décision n'est pas fusionné.

## Avec les autres équipes
- **Marketing** (Léa Marchand, Hélène Lambert) : demandes de site et de formulaires via un ticket, jamais en message direct ; point mensuel d'une heure avec Hélène Diallo et Laure Brunet sur HubSpot. Délai de qualification : 2 jours ouvrés.
- **Développement commercial** (Lina Boyer) : utilisatrice principale du générateur de propositions. Un business developer référent par trimestre teste les versions avant diffusion.
- **Knowledge & Recherche** (Idriss Leclerc) : propriétaire du contenu de la base documentaire, l'IT propriétaire du moteur. Les analystes signalent les résultats de recherche faux dans un canal dédié.
- **Practices** (Digital & Data en particulier) : demandent des exports ; chaque export a un demandeur nommé et une date de péremption.
- **Support IT** : le support trie, les développeurs reçoivent seulement les tickets qualifiés « bug » ou « évolution ». Un incident de sécurité va directement à Clément Moulin.

## Ce que l'équipe fait de l'IA
Tous les développeurs utilisent un assistant de code, avec des pratiques très différentes (voir `it-ai-usage`). Les règles sont dans `it-ai-policy`, les accidents dans `it-ai-incidents`. L'objectif 2027 de l'équipe est détaillé dans `it-objectives-2027`.
