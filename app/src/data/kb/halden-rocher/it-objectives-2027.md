---
id: it-objectives-2027
title: Ce que l'IT doit livrer en 2027
department: it
tags: [objectifs, 2027, generateur-propositions, ia, agents, recherche, securite, objectif-5-jours]
roles: [dev, it_lead]
basis: estimate
updated: 2026-12-06
---

# Ce que l'IT doit livrer en 2027

> Cabinet fictif. Les quatre objectifs du cabinet sont ceux de `co-objectives-2027`. Les cibles de l'IT sont des estimations de travail, arrêtées par Clément Moulin avec Julie Girard en novembre 2026.

## Le fil rouge : passer de dix à cinq jours entre un brief client et une première proposition
C'est l'objectif 3 du cabinet, piloté par Lina Boyer. Dans wf-sales, le délai est aujourd'hui de **10 jours ouvrés** : qualification du besoin 3 jours, rédaction de la proposition 5 jours, validation et prix 2 jours. **L'IT possède le levier principal : l'étape de rédaction.**

| Étape (wf-sales) | Aujourd'hui | Cible fin 2027 | Levier |
|---|---|---|---|
| Qualification du besoin | 3 j | 2 j | Notes de rendez-vous structurées, saisies dans HubSpot (Lina Boyer) |
| **Rédaction de la proposition** | **5 j** | **2 j** | **Générateur de propositions avec un modèle intégré (Laure Brunet)** |
| Validation et prix | 2 j | 1 j | Chiffrage calculé et contrôlé, circuit d'approbation dans l'outil (Mathis Garnier) |
| **Total** | **10 j** | **5 j** | |

Indicateur : temps médian de rédaction mesuré dans HubSpot (suivi mensuel par Laure Brunet).

## Livrables de l'IT, trimestre par trimestre
**T1 2027 : socle et mesure**
- Tests de bout en bout du générateur de propositions (aujourd'hui : calcul seulement).
- Alerte sur les échecs de synchronisation HubSpot.
- Jeu d'évaluation de 40 propositions anonymisées, fourni par Lina Boyer, pour juger toute sortie d'un modèle.
- Première tâche d'agent bornée, en bac à sable (migration de l'API HubSpot), pour tester le cadre de `it-ai-policy`.

**T2 2027 : le modèle dans l'outil**
- Section « Compréhension du besoin » proposée par un modèle à partir des notes de qualification, avec citation des blocs de la bibliothèque et lien vers chaque source. **Jamais de chiffre ni de référence client inventés** : les crédentiales viennent de la bibliothèque, pas du modèle.
- Budget : moins de 1,50 € de coût de modèle par proposition (cible), mesuré par appel.
- Relecture humaine tracée dans l'outil : qui a validé quel passage, quand.
- Cible : 12 propositions de l'offre Transformation IA servies par l'outil avant le 30 juin (objectif 2 du cabinet).

**T3 2027 : recherche et connaissance**
- Recherche de la base documentaire améliorée (Lou Dupuis) : réponses citées, droits respectés, mesure du taux de bonnes réponses sur 100 questions (cible : 80 %).
- Fiches de retour d'expérience exploitables par l'outil de propositions (avec Idriss Leclerc).

**T4 2027 : industrialiser**
- Évaluation automatique à chaque modification de prompt, comme un test.
- Tableau de bord des coûts et de la qualité.

## Autres engagements
- **Objectif 1 (clients ETI)** : site et intégrations HubSpot fiables pour que les MQL passent de 38 à 60 par mois (Hélène Diallo, Laure Brunet) ; formulaires rapides (moins de 2 s).
- **Objectif 4 (exigence éditoriale)** : aucune publication liée au site sans validation tracée ; mêmes règles d'IA que `mkt-ai-policy`.
- **Sécurité** : zéro fuite de secret par prompt ; 100 % des PR avec la ligne « IA : » ; 100 % des dépendances nouvelles justifiées.
- **Compétences** : chaque développeur·se a mené une tâche d'agent bornée d'ici fin juin et a relu au moins cinq PR générées en binôme.

## Indicateurs suivis chaque mois
| Indicateur | Aujourd'hui | Cible fin 2027 |
|---|---|---|
| Délai médian brief → proposition | 10 j | 5 j |
| Rédaction d'une proposition | 5 j | 2 j |
| Délai de première revue d'une PR | 1,3 j | 0,7 j |
| PR avec ligne « IA : » | environ 70 % | 100 % |
| Incidents IA de gravité 1 | 1 en 12 mois | 0 |

## Risques
Un modèle qui invente une référence client dans une proposition envoyée : c'est le risque numéro un, il bloque la mise en production tant que le jeu d'évaluation n'est pas passé. Deuxième risque : un coût par proposition qui dérive sans que personne ne le voie.
