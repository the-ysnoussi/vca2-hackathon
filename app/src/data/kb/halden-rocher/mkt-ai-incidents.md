---
id: mkt-ai-incidents
title: Incidents et presque-incidents liés à l'IA dans l'équipe Marketing, douze derniers mois
department: marketing
tags: [ia, incidents, presque-incidents, erreurs, chiffre-invente, donnees-client, visuel, etude, resume, relecture, regles, journal-des-erreurs]
roles: [marketing_head, marketing, marketing_intern, partner, it_lead]
basis: estimate
updated: 2026-12-06
---

# Incidents et presque-incidents liés à l'IA dans l'équipe Marketing

Cabinet fictif : ces quatre cas sont des estimations de travail, écrits pour la démo dans la forme du journal des erreurs de l'équipe (Notion). Aucun n'a donné lieu à un reproche, comme le veut `mkt-ai-policy` : un incident signalé tout de suite est une information, caché c'est une faute. Les noms des personnes sont ceux de `mkt-team` ; aucun client n'est nommé.

Avant ces quatre cas, un incident a fondé la règle de recalcul : en mai 2026, une synthèse du Baromètre ETI préparée avec un assistant avait inversé un chiffre (36 % lu 63 %), repéré par l'associé relecteur après que le chiffre était dans trois visuels (`mkt-past-campaigns`).

## Incident 1 : un chiffre qui n'existait pas, repéré par une associée
- **Date** : 14 septembre 2026.
- **Ce qui s'est passé** : un post pour Sonia Meunier sur les risques d'un premier cas d'usage IA contenait la phrase « 62 % des directeurs financiers d'ETI ont déjà renoncé à un projet IA en cours de route ». Le chiffre avait été proposé par l'assistant, sans source, et avait été gardé parce qu'il « sonnait juste ».
- **Comment c'est repéré** : Sonia Meunier a demandé la source en validant le post. Il n'y en avait pas : aucune étude connue de Knowledge & Recherche ne donne ce chiffre.
- **Coût** : près nul, car le post n'était pas publié (presque-incident). Un jour de réécriture, et le post a glissé de cinq jours dans le calendrier. S'il était sorti, c’était un chiffre inventé au nom d'une associée devant les abonnés de son profil.
- **Règle ajoutée** : chaque chiffre d'un brief a une ligne « source » (nom, date, échantillon) ; le prompt « Premier jet de post pour la page » impose [SOURCE ?] quand elle manque (`mkt-ai-tools`). Le rédacteur ne peut pas être la seule personne à vérifier un chiffre.

## Incident 2 : un nom de client collé dans un prompt
- **Date** : 23 juin 2026.
- **Ce qui s'est passé** : pour préparer un cas anonymisé, Maya Rousseau (alternante) a collé dans l'assistant la fiche de retour d'expérience d'une mission, avec le nom du client, le site industriel et les chiffres de gain, en demandant « anonymise ce texte ».
- **Comment c'est repéré** : par elle, vingt minutes plus tard, en relisant la politique. Elle a prévenu aussitôt Clément Moulin et Léa Marchand, sans rien supprimer, et noté ce qui avait été envoyé.
- **Coût** : deux heures de traitement par l'IT (vérification de ce qui est conservé, contrat avec le fournisseur) ; aucune diffusion extérieure constatée. Le risque réel était contractuel : un nom de client est une donnée confidentielle.
- **Règle ajoutée** : l'anonymisation se fait **avant**, à la main, avec la liste de `mkt-ai-policy` ; un cas anonymisé est demandé à Knowledge & Recherche, qui livre une fiche déjà nettoyée. Le projet partagé « Lettre et blog » affiche un rappel en tête de conversation.

## Incident 3 : un visuel généré hors charte
- **Date** : 19 août 2026.
- **Ce qui s'est passé** : pour un post sur la présence lyonnaise, Clément Brunet a généré avec la fonction d'images de l'outil de visuels une scène de réunion. Le texte sur l'image était déformé, la palette n'était pas celle du cabinet, et l'un des visages ressemblait à un présentateur connu.
- **Comment c'est repéré** : par Léa Marchand, à la relecture d'un visuel hors modèle, vendredi, avant la programmation (presque-incident).
- **Coût** : une heure pour refaire le visuel dans le modèle validé. Publié, il aurait entraîné une demande de retrait, et une atteinte à l'image dans une période de lancement.
- **Règle ajoutée** : la génération d'images est limitée à des fonds abstraits, sans personne et sans texte, dans un modèle verrouillé ; tout visuel généré porte la mention « visuel généré par IA » ; un visuel hors modèle est relu par Léa Marchand avant programmation (`mkt-stack`).

## Incident 4 : le résumé d'une étude qui dit le contraire
- **Date** : 12 octobre 2026.
- **Ce qui s'est passé** : Mathis Barbier a fait résumer par l'assistant une étude publique sur l'adoption de l'IA dans les ETI, pour #veille. Le résumé indiquait « l'adoption s'accélère dans les ETI ». La conclusion de l'étude disait le contraire : l'adoption **stagne après la phase pilote**. L'assistant n'avait eu que le titre et le résumé de l'éditeur, qui allait dans le sens positif.
- **Comment c'est repéré** : une analyste de Knowledge & Recherche a lu l'étude complète le lendemain, après avoir vu la phrase reprise dans un brouillon de brief.
- **Coût** : environ quatre heures (corriger #veille, le brief et un projet de post) ; l'erreur n'était pas sortie du cabinet. Elle aurait contredit directement le message de l'offre Transformation IA.
- **Règle ajoutée** : une étude se résume à partir de son texte intégral, et la conclusion est citée mot pour mot avec la page (prompt « Résumé d'une étude publique pour la veille », `mkt-ai-tools`). Une étude utilisée dans un contenu publié passe par Knowledge & Recherche.

## Ce que ces cas ont en commun
| | Chiffre inventé | Nom de client | Visuel | Étude inversée |
|---|---|---|---|---|
| Venait de | l'assistant | une personne | l'assistant | l'assistant, avec trop peu de matière |
| Repéré par | une associée | la personne elle-même | la Responsable marketing | Knowledge & Recherche |
| Avant publication ? | oui | sans objet | oui | oui |

- Dans trois cas sur quatre, **ce n'est pas la relecture du rédacteur qui a trouvé l'erreur**, c'est celle de quelqu'un d'autre. La relecture croisée n'est pas une formalité.
- Le défaut est presque toujours un **fait** (chiffre, nom, conclusion), pas le style. Lire d'abord les faits.
- Le cabinet n'a pas interdit l'assistant après ces incidents : il a changé les consignes et ajouté des vérifications là où elles manquaient.
- Le plus coûteux n'est pas l'erreur : c'est qu'elle soit publiée au nom d'un associé ou d'un client.
