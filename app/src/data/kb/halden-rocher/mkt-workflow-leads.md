---
id: mkt-workflow-leads
title: Le passage de relais des leads au Développement commercial (wf-leads)
department: marketing
tags: [workflow, wf-leads, leads, mql, sql, hubspot, bizdev, qualification, scoring]
roles: [marketing_head, marketing, marketing_intern, bd_head, bd]
basis: estimate
updated: 2026-12-05
---

# Le passage de relais des leads (wf-leads)

Ce workflow est une estimation de travail. Il décrit comment un contact généré par le marketing devient un rendez-vous pour un business developer, et rejoint le workflow commercial du dataset (wf-sales, « Du premier contact à la proposition signée », étapes 1 et 2).

Les deux propriétaires : Léa Marchand (Marketing) et Lina Boyer (Développement commercial). Elles se retrouvent chaque lundi à 16 h pour un point pipeline de 30 minutes.

## Les définitions partagées
- **Contact** : une personne qui a laissé ses coordonnées (formulaire, événement, abonnement à la lettre).
- **Compte cible** : une entreprise de 250 à 4 999 salariés dans un secteur prioritaire (`co-clients-and-personas`), listée dans HubSpot.
- **MQL (lead qualifié marketing)** : un contact d'un compte cible, avec un score HubSpot d'au moins 60 (téléchargement d'une étude, inscription à un événement, visites répétées).
- **SQL (lead qualifié commercial)** : un MQL que le business developer a rencontré ou appelé, et qui remplit les quatre critères : un besoin identifié, un décideur ou un influenceur identifié, un calendrier, un budget probable.
- **Proposition** : une proposition commerciale envoyée (wf-sales, étape 3 à 4).

## Les étapes
| # | Étape | Propriétaire | Délai cible | Sortie |
|---|---|---|---|---|
| 1 | Capture | Marketing (HubSpot, formulaires) | Immédiat | Contact créé, source enregistrée |
| 2 | Scoring et tri | Hélène Lambert | 1 jour | MQL identifié |
| 3 | Transmission | Marketing → business developer | 1 jour | Tâche créée dans HubSpot avec contexte (contenu lu, événement suivi) |
| 4 | Première prise de contact | Business developer | 2 jours ouvrés | Appel ou mail, rendez-vous proposé |
| 5 | Qualification | Business developer, associé en appui | 3 jours | SQL confirmé ou lead refusé avec motif |
| 6 | Retour au marketing | Business developer | À chaque statut | Statut et motif dans HubSpot |
| 7 | Point pipeline | Léa Marchand, Lina Boyer | Chaque lundi | Décisions : relance, nouveau contenu, abandon |

## Règles
1. **Un lead transmis a un nom.** La tâche HubSpot est attribuée à un business developer précis, jamais à l'équipe entière.
2. **Le contexte accompagne le lead.** Le business developer reçoit : ce que le contact a lu ou suivi, son poste, la taille de son entreprise, et une phrase sur son problème probable. Sans cela, il appelle à froid.
3. **Deux jours ouvrés** pour la première prise de contact. Au-delà, le lead remonte au point pipeline du lundi.
4. **Chaque refus a un motif** : hors cible, pas de budget, pas de calendrier, déjà accompagné par un concurrent, contact non joignable. Ces motifs nourrissent le calendrier éditorial.
5. **Aucune donnée personnelle hors de HubSpot.** Les listes ne circulent pas par mail ni dans des tableurs partagés.

## Où le temps se perd
- **Transmission sans contexte** : le business developer ne sait pas pourquoi le contact est « chaud ». C'est la première cause d'un délai de réponse de 3,5 jours en moyenne.
- **Statuts non mis à jour** : un SQL traité par téléphone reste « MQL » dans HubSpot pendant une semaine. Le reporting sous-estime alors le travail commun.
- **Désaccord sur la qualité** : le marketing mesure des MQL, le commercial veut des rendez-vous. Le lundi sert à confronter les deux regards sur des cas réels.

## Chiffres de référence (estimations)
38 MQL par mois, 11 SQL (29 %), 5 propositions, 1,5 proposition signée. Objectif 2027 : 60 MQL, 17 SQL, 30 propositions signées issues du marketing sur l'année (`mkt-channels-and-kpis`). Les business developers sont 9, sous la responsabilité de Lina Boyer.

## Ce que le marketing doit à la vente
- Des contenus qui répondent aux objections entendues en rendez-vous (voir `co-clients-and-personas`).
- Une bibliothèque de blocs à jour pour les propositions (objectif 3 de `co-objectives-2027`).
- Un fichier de comptes cibles propre, avec les relations des associés connues.

## Ce que la vente doit au marketing
- Des statuts à jour dans HubSpot.
- Des motifs de refus renseignés.
- Un retour sur les contenus qui aident vraiment en rendez-vous.
