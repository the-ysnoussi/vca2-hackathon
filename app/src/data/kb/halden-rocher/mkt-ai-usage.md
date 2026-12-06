---
id: mkt-ai-usage
title: Où l'IA est utilisée aujourd'hui dans l'équipe Marketing, par personne et par tâche
department: marketing
tags: [ia, usage, assistant, taches, personnes, nora-nguyen, temps-gagne, relecture, sources, geo, moteurs-de-reponse, veille, reporting]
roles: [marketing_head, marketing, marketing_intern]
basis: estimate
updated: 2026-12-06
---

# Où l'IA est utilisée aujourd'hui dans l'équipe Marketing

Cette page dit ce que chacun fait réellement avec l'IA, tâche par tâche, et où cela coince. Cabinet fictif : tout est une estimation de travail, tirée d'un point fait avec l'équipe fin novembre 2026. Les tâches sont celles des fiches de poste du dataset (`mkt-team`) ; les outils et règles sont dans `mkt-ai-tools` et `mkt-ai-policy`. Les temps sont des ordres de grandeur, jamais des mesures.

## Ce qu'il faut retenir
- Les huit personnes ont utilisé l'assistant du cabinet ; six s'en servent chaque semaine. Le CRM et les listes de contacts (données personnelles) sont volontairement restés sans IA.
- L'IA sert surtout à **produire un premier jet** (posts, résumés, plans). Elle sert peu à **vérifier**, alors que ce sont les faits qui sont corrigés par les associés (`mkt-ai-policy`).
- Le temps gagné est réel sur la rédaction (de 25 à 40 %), faible sur la veille et la mesure, à cause de la vérification qui s'ajoute.
- Les trois défauts qui reviennent : un chiffre donné sans source, une conclusion lissée ou inversée, un ton « générique » qui ne ressemble à personne (`mkt-ai-incidents`).

## Tâche par tâche
| Tâche (dataset) | Qui | IA aujourd'hui ? | Outil et façon de faire | Ce qui tourne mal | Temps aujourd'hui / avec l'IA |
|---|---|---|---|---|---|
| Écrire un post pour la page LinkedIn | Valentin Faure | Oui, chaque semaine | Assistant du cabinet, projet « LinkedIn » : il demande un plan et trois accroches, écrit le texte à la main | Les accroches se ressemblent (« Et si… ») ; l'assistant ajoute un chiffre quand on n'en donne pas | 2 h 30 / 1 h 30 |
| Écrire un post d'associé | Valentin Faure | Oui, partiellement | Plan à partir des notes de l'entretien de 20 minutes ; le texte est écrit à la main | La voix de l'associé est lissée ; risque de citation inventée | 3 h / 2 h |
| Rédiger la lettre mensuelle | Hélène Lambert | Oui | Résumé de chaque article en 120 mots, trois objets de mail proposés | Un résumé change un chiffre ou omet une réserve ; les liens ne sont pas vérifiés par l'assistant | 1 jour / 0,6 jour |
| Écrire les articles de blog, SEO | Victor Meunier | Oui | Mots-clés dans Semrush, plan par l'assistant, texte principalement à la main | Plans génériques, identiques à ceux des concurrents ; volumes de Semrush pris pour exacts | 2 jours par article / 1,2 jour |
| Suivre la visibilité dans les moteurs de réponse (GEO) | Victor Meunier | Oui, manuel | Il pose chaque trimestre les 20 questions types à plusieurs assistants et consigne les réponses dans un tableur | Les réponses varient d'un jour à l'autre ; une seule passe donne une fausse certitude | 4 h par test / 2 h |
| Organiser les événements | Nora Nguyen | Oui, intensément | Voir la section Nora ci-dessous | Faits et dates repris sans vérification | 6 semaines de préparation / environ 5 semaines |
| Faire la veille concurrentielle | Mathis Barbier, Valentin Faure | Oui | Résumé d'articles et d'études publics dans l'assistant, partagés dans #veille le jeudi | Un résumé inverse la conclusion d'une étude (`mkt-ai-incidents`) | 1 jour par semaine / 0,6 jour |
| Mesurer l'efficacité des campagnes | Mathis Barbier | Oui, pour le texte | L'assistant rédige le résumé du reporting à partir d'un tableau ; les calculs restent dans Looker Studio | Adjectifs positifs quel que soit le tableau ; un chiffre modifié en passant | 3 jours / 2 jours |
| Rapports et visuels de données | Mathis Barbier, Maya Rousseau | Oui | Mise en forme de tableaux, légendes de graphiques, plan de rapport | Légendes qui disent plus que les données | 2 jours / 1,2 jour |
| Analyser les attentes clients, la position du cabinet, les nouveaux marchés | Mathis Barbier, référents de practice | Un peu | Regroupement de verbatims de l'enquête du Baromètre en thèmes | Les thèmes sont plausibles mais pas comptés ; les cas rares disparaissent | 2 jours / 1,5 jour |
| Mettre à jour le CRM et les listes | Clément Brunet, Maya Rousseau | Non, par règle | Les données de contact ne partent jamais dans un assistant (`mkt-ai-policy`) | Sans objet | 30 % du temps, inchangé |
| Programmer et publier les posts | Clément Brunet | Un peu | Textes alternatifs des visuels, vérification de l'orthographe | Texte alternatif qui décrit ce qui n'est pas dans l'image | 40 % du temps, gain faible |
| Visuels de dernière minute | Clément Brunet, Valentin Faure | Un peu | Fonds abstraits générés dans un modèle Canva verrouillé | Visuel hors charte avec texte déformé (`mkt-ai-incidents`) | 45 min / 25 min |
| Stratégie de contenu, budget, management | Léa Marchand | Un peu | Relecture de briefs et de calendriers avec l'assistant, jamais pour les décisions de budget | Une relecture qui rassure à tort : l'assistant ne connaît pas le contexte | 20 % du temps, gain faible |
| Générer des leads avec le Développement commercial | Léa Marchand | Non | Aucune donnée de contact n'est envoyée | Sans objet | Inchangé |

## Nora Nguyen en détail
Nora Nguyen, chargée de marketing depuis cinq ans, est propriétaire du canal événements et webinaires, référente de la practice Stratégie & Opérations et suppléante de Léa Marchand. C'est la personne de l'équipe qui s'appuie le plus sur l'assistant du cabinet, et elle en tire un vrai gain de temps. Mais la qualité de ses contenus tient encore à la relecture des autres.

**Ce qu'elle fait avec l'assistant**
- Elle demande un programme de webinaire à partir du thème et de la liste des intervenants, puis le réécrit.
- Elle fait écrire trois versions d'un mail d'invitation et en choisit une (`corpus-mail-webinaire-janvier`).
- Elle colle la liste des questions posées en salle (une trentaine à la Matinée ETI) pour les regrouper en thèmes et nourrir le calendrier éditorial.
- Elle demande une biographie courte pour chaque intervenant à partir d'un texte qu'elle fournit.
- Elle fait remplir le brief de campagne (`corpus-brief-webinaire-janvier`) à partir du calendrier et du workflow `mkt-workflow-events`.

**Ce qui coince**
- **Elle vérifie rarement les sources.** Elle demande peu à l'assistant d'où vient un fait, et ouvre rarement le lien quand il en donne un.
- Elle accepte souvent la première version. Deux fois cet automne, c'est la relecture de Hélène Lambert qui a repéré un jour de la semaine faux pour une date d'événement, et un intitulé de poste d'intervenant périmé dans une biographie.
- Elle n'indique pas toujours dans le brief que le premier jet est assisté par IA (la mention est obligatoire, `mkt-ai-policy`).
- Elle n'a pas de prompt à elle dans la bibliothèque de l'équipe : elle réécrit sa consigne à chaque fois, donc la qualité varie.

**Ce qui marche bien chez elle** : elle gagne environ une demi-journée par semaine sur la préparation, elle est rapide pour produire des variantes, et elle garde toujours la main sur le choix final. Ses regroupements de questions de salle ont directement alimenté trois sujets du calendrier éditorial.

**Ce qu'il faudrait lui apprendre** : demander les sources et les ouvrir ; vérifier tout fait daté (jour, titre, chiffre) avant de l'envoyer ; garder une consigne dans la bibliothèque de prompts ; déclarer le recours à l'IA dans chaque brief.

## Et ensuite
Mathis Barbier et Valentin Faure testent un projet partagé « Veille » avec une consigne qui impose de citer la conclusion de l'étude mot pour mot. Victor Meunier voudrait automatiser le test trimestriel de visibilité dans les moteurs de réponse : l'IT n'a pas encore donné son accord.
