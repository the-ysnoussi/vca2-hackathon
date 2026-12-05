---
id: mkt-workflow-content
title: Le workflow de publication d'un contenu (wf-content)
department: marketing
tags: [workflow, wf-content, publication, relecture, associe, linkedin, newsletter, delais]
roles: [marketing_head, marketing, marketing_intern, partner, analyst]
basis: mixed
updated: 2026-12-05
---

# Le workflow de publication d'un contenu (wf-content)

**Nom dans le dataset :** « Publication d'un contenu (post LinkedIn, article, newsletter) ». **Déclencheur :** le calendrier éditorial mensuel. **Équipe propriétaire :** Marketing & Communication. **Durée prévue :** 8 jours ouvrés jusqu'à la publication, puis 30 jours de mesure (38 jours au total).

Les six étapes, leurs propriétaires, entrées, sorties et durées sont celles du dataset. La colonne « Où le temps se perd » est une estimation issue des échanges de l'équipe.

## Vue d'ensemble
| # | Étape | Propriétaire | Appui | Durée prévue | Durée constatée |
|---|---|---|---|---|---|
| 1 | Choix du sujet | Responsable marketing | Associé·e | 1 jour | 1 jour |
| 2 | Recherche et données | Chargé·e de marketing | Analyste recherche | 2 jours | 3 jours |
| 3 | Rédaction | Chargé·e de marketing | | 2 jours | 3 jours |
| 4 | Relecture par un associé | Associé·e (validation) | Responsable marketing | 2 jours | 5 jours |
| 5 | Programmation et publication | Alternant·e marketing | Chargé·e de marketing | 1 jour | 1 jour |
| 6 | Mesure des résultats | Chargé·e de marketing | Alternant·e, Business developer | 30 jours | 30 jours |

Sujet validé → publication : **8 jours prévus, 13 constatés**.

## Étape 1 : Choix du sujet
- **Qui** : Léa Marchand (Responsable marketing), avec l'associé concerné.
- **Entrées** : stratégie de contenu, offres du cabinet. **Sortie** : sujet validé.
- **Ce qui se passe** : le sujet est choisi lors du comité éditorial mensuel (premier mercredi), avec un angle, un interlocuteur cible et un associé relecteur.
- **Où le temps se perd** : environ un sujet sur cinq est rouvert après coup, quand l'associé change d'avis sur l'angle. Cela décale tout le reste.

## Étape 2 : Recherche et données
- **Qui** : un·e chargé·e de marketing, avec un·e analyste de Knowledge & Recherche en appui.
- **Entrées** : le sujet validé. **Sortie** : notes et chiffres sourcés.
- **Ce qui se passe** : collecte d'études, de benchmarks, d'exemples, et veille sur ce que disent les concurrents.
- **Où le temps se perd** : la file d'attente de Knowledge (un jour de plus en moyenne) et la vérification des sources, faite à la main. Un chiffre sans source retourne à l'analyste.

## Étape 3 : Rédaction
- **Qui** : un·e chargé·e de marketing. **Entrée** : les notes sourcées. **Sortie** : un brouillon.
- **Ce qui se passe** : écriture selon la charte (`mkt-brand-voice`), relecture croisée entre deux membres de l'équipe.
- **Où le temps se perd** : l'angle de l'associé, que le texte doit refléter, est mal capté sans entretien. Pour un post d'associé, un entretien de 20 minutes est prévu mais souvent reporté.

## Étape 4 : Relecture par un associé
- **Qui** : l'associé qui porte le sujet (l'un des 14 associés de practice), avec Léa Marchand en appui. **Validation requise** : associé.
- **Entrée** : le brouillon. **Sortie** : contenu approuvé.
- **Ce qui se passe** : l'associé relit, commente, valide. La validation est consignée (date, nom, version).
- **Où le temps se perd** : c'est la principale perte du workflow. Les associés sont en mission, la relecture attend en moyenne 5 jours au lieu de 2. Les commentaires arrivent en plusieurs tours, par mail et par messagerie, et une version se perd parfois.
- **Règle à retenir** : rien ne sort sans cette étape. Même en cas d'urgence, on ne publie pas un contenu non validé.

## Étape 5 : Programmation et publication
- **Qui** : l'alternant·e marketing (Clément Brunet ou Maya Rousseau), appuyé·e par le ou la chargé·e de marketing du canal.
- **Entrée** : le contenu approuvé. **Sortie** : contenu publié.
- **Où le temps se perd** : un mauvais format, un lien non vérifié, un paramètre de suivi oublié. Une publication corrigée après coup coûte plus qu'une relecture supplémentaire.

## Étape 6 : Mesure des résultats
- **Qui** : un·e chargé·e de marketing, avec l'alternant·e et, pour les leads, un business developer.
- **Entrée** : le contenu publié. **Sorties** : reporting mensuel et leads générés.
- **Ce qui se passe** : sur 30 jours, on regarde impressions, engagement, clics, contacts créés, rendez-vous obtenus (indicateurs : `mkt-channels-and-kpis`).
- **Où le temps se perd** : le reporting est assemblé à la main depuis les exports LinkedIn, HubSpot et Looker Studio. Environ 1,5 jour par mois pour l'équipe.

## Ce qui marche, ce qui bloque
**Ça marche** : un seul propriétaire par étape, une validation obligatoire, des sujets décidés tous ensemble au comité éditorial.

**Ça bloque** : l'attente de la relecture associée, les chiffres à sourcer, le reporting manuel. Ce sont les trois endroits où un outil bien utilisé fait gagner du temps. Un outil ne remplace jamais la validation de l'associé.

## Lien avec la formation
Les étapes 2 (recherche), 3 (rédaction) et 6 (mesure) sont celles où un assistant IA aide le plus, dans les limites de `mkt-ai-policy`. L'étape 4 reste humaine.
