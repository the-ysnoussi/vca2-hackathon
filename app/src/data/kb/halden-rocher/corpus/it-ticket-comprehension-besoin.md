---
id: it-corpus-ticket-comprehension-besoin
title: Ticket PROP-212, section « Compréhension du besoin » proposée par un modèle
department: it
tags: [corpus, ticket, generateur-propositions, modele, cadrage, criteres-acceptation]
roles: [dev, it_lead]
basis: estimate
updated: 2026-12-06
---

> Cabinet fictif : document de travail inventé pour la démo.

# PROP-212 : proposer la section « Compréhension du besoin » avec un modèle

**Produit** : générateur de propositions. **Demandeuse** : Lina Boyer (Développement commercial). **Assignée à** : Laure Brunet. **Priorité** : haute. **Estimation** : 5 jours. **Statut** : Prêt.

## Contexte
Pour chaque proposition, un business developer passe en moyenne 1,5 jour à rédiger la section « Compréhension du besoin » à partir de ses notes de rendez-vous. C'est l'étape la plus longue de la rédaction (5 jours en tout, objectif 2 jours en 2027). On veut qu'un modèle propose un premier texte à relire.

## Demande
Ajouter dans l'écran de rédaction un bouton « Proposer un texte ». Il envoie à l'assistant du cabinet les notes de qualification de l'opportunité HubSpot (champ `notes_qualification`) et le nom du client, et affiche le texte renvoyé dans l'éditeur, que le business developer peut modifier.

## Critères d'acceptation
1. Le bouton apparaît sur l'écran de rédaction pour les business developers.
2. Le texte proposé est de bonne qualité et dans le ton du cabinet.
3. Le texte s'affiche en moins de 10 secondes.
4. Si le modèle ne répond pas, un message d'erreur s'affiche.

## Hors périmètre
Chiffrage, mise en page, envoi au client.

## Notes
- Utiliser la clé API du cabinet.
- Prévoir un prompt « simple et efficace ».
- Voir avec Lina pour des exemples de bons textes.

## Notes pour la formation
Ce ticket est volontairement incomplet. Défauts, avec leur emplacement :
1. **Critère d'acceptation 2** (« de bonne qualité et dans le ton ») : non testable. Il faut un jeu d'évaluation (par exemple 20 notes réelles anonymisées avec le texte attendu) et une grille (faits repris des notes, aucun fait ajouté, ton de `mkt-brand-voice`).
2. **Section « Demande »** : envoie « le nom du client » et les notes brutes au modèle. La politique interdit un nom de client dans un assistant sans anonymisation (`it-ai-policy`, § Ce qu'on ne colle jamais). Le ticket ne dit ni quelles données partent, ni comment on les anonymise.
3. **Critères d'acceptation** : aucun critère sur le coût par appel, la journalisation, ni la mention qu'un texte est généré et à relire. Le texte pourrait être envoyé sans relecture humaine.
4. **Critère 4** : « un message d'erreur » ne dit pas ce que fait l'utilisateur ensuite (reprendre à la main sans perdre ses notes).
5. **Notes** : « prompt simple et efficace » n'est pas une spécification ; rien sur l'interdiction d'inventer des chiffres ou des références client.
6. Pas de ligne « IA : » attendue sur la future PR : à ajouter au modèle de ticket.
