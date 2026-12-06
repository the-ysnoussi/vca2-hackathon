---
id: it-stack
title: Les produits internes et la pile technique
department: it
tags: [stack, generateur-propositions, recherche, site, hubspot, ci, environnements, revue-de-code, typescript, postgres]
roles: [dev, it_lead]
basis: estimate
updated: 2026-12-06
---

# Les produits internes et la pile technique

> Cabinet fictif : les produits et choix techniques ci-dessous sont inventés pour la démo, avec des technologies décrites en termes généraux. Pour le détail d'un outil, on consulte sa documentation officielle.

## Les cinq produits que l'IT maintient
| Produit | Propriétaire | Utilisateurs | Rôle |
|---|---|---|---|
| **Générateur de propositions** | Laure Brunet (doublure : Sonia Gauthier) | 10 business developers, 14 associés | Assemble une première proposition à partir d'une opportunité HubSpot et de la bibliothèque de blocs |
| **Recherche de la base documentaire** | Lou Dupuis | 250 personnes | Recherche plein texte et par sens dans les fiches du cabinet (Knowledge) |
| **Site du cabinet** | Hélène Diallo | public, Marketing | Site vitrine, pages d'offres, formulaires |
| **Intégrations HubSpot** | Laure Brunet | Marketing, Développement commercial | Synchronisation des comptes cibles, statuts, scoring |
| **Exports de données** | Quentin Lacroix | practices, Finance | Staffing, temps passés, pipeline, vers tableurs et Looker Studio |

## Le générateur de propositions, de l'intérieur
- **Entrée** : l'identifiant d'une opportunité HubSpot (besoin qualifié à l'étape 2 de wf-sales).
- **Traitement** : lecture de l'opportunité par l'API HubSpot, choix des blocs dans la bibliothèque Notion (présentation, crédentiales du secteur, fiche d'offre, biographies), assemblage dans un modèle, calcul d'un chiffrage indicatif à partir du barème fourni par la Finance.
- **Sortie** : un document de proposition modifiable et un journal des blocs utilisés. Le prix n'est jamais publié sans la validation de Lina Boyer et de Mathis Garnier (étape 4 de wf-sales).
- **Aujourd'hui** : le temps de rédaction médian est de 5 jours. L'objectif est de le ramener à 2 jours (voir `it-objectives-2027`). Aucun modèle de langage n'est encore intégré dans l'outil.

## Pile technique
- **Langages** : TypeScript pour les applications web et les intégrations, Python pour les exports de données et les scripts d'analyse, SQL pour tout ce qui touche aux données.
- **Front** : React avec un framework de rendu côté serveur, un système de composants maison. **Back** : API Node en TypeScript, validation systématique des entrées par un schéma typé.
- **Données** : une base PostgreSQL gérée, hébergée dans une région européenne ; sauvegardes quotidiennes, restauration testée chaque trimestre.
- **Hébergement** : plateforme de déploiement managée pour les applications web, fonctions planifiées pour les exports, stockage objet chiffré pour les fichiers générés.
- **Secrets** : un coffre-fort géré par l'IT. Aucun secret dans le dépôt ni dans une variable d'environnement locale partagée (voir `it-ai-policy`).
- **Identité** : authentification unique par le fournisseur d'identité du cabinet ; les droits viennent des groupes (practice, Marketing, IT).

## Environnements
| Environnement | Usage | Données |
|---|---|---|
| Local | développement | jeux de données **fictifs** générés (jamais de copie de production) |
| Prévisualisation | une par pull request, détruite à la fusion | fictives |
| Recette | validation par l'utilisateur référent | anonymisées |
| Production | utilisateurs | réelles |

## Intégration continue
Chaque pull request déclenche : installation à froid, vérification de types, lint, tests unitaires, tests d'intégration contre une base de test, audit des dépendances, recherche de secrets, construction. **Rien n'est fusionné tant que ces contrôles ne sont pas verts.** Le pipeline dure en moyenne 6 minutes. La fusion dans la branche principale déploie en recette ; la mise en production se fait par un clic de l'auteur après approbation.

## Règles de revue de code
1. **Une revue obligatoire**, par une personne qui n'est pas l'auteur. Deux revues pour tout ce qui touche aux droits d'accès, aux secrets, aux prix ou aux données personnelles (Lou Dupuis en est une).
2. Une pull request fait **moins de 400 lignes de diff** ; au-delà, on la découpe.
3. La description dit **pourquoi** (ticket), **quoi**, **comment tester**, et **si l'IA a servi** (voir `it-ai-policy`).
4. Tout bug corrigé arrive avec un test qui échoue avant la correction.
5. Une dépendance ajoutée est justifiée dans la PR : nom, version, licence, mainteneur, date de dernière publication.
6. Le relecteur lit les tests **avant** le code.

## Dette connue
- Le générateur n'a pas de tests de bout en bout : seulement des tests unitaires sur le calcul du chiffrage.
- Les synchronisations HubSpot échouent silencieusement quand l'API limite le débit ; l'alerte est à ajouter.
- Deux exports de Quentin Lacroix dépendent encore d'un tableur modifié à la main par la Finance.
