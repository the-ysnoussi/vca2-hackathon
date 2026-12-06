---
id: mkt-ai-tools
title: Les outils d'IA approuvés pour l'équipe Marketing et la bibliothèque de prompts
department: marketing
tags: [ia, outils-approuves, assistant, claude, projets-partages, hubspot, notion, google-workspace, canva, semrush, figma, prompts, bibliotheque-de-prompts, acces, limites]
roles: [marketing_head, marketing, marketing_intern, it_lead]
basis: estimate
updated: 2026-12-06
---

# Les outils d'IA approuvés pour l'équipe Marketing et la bibliothèque de prompts

Cabinet fictif : cette page est une estimation de travail, écrite pour la démo. Elle détaille `mkt-ai-policy` (version 1.2) côté outils. Les outils sont décrits en termes généraux : pour le détail d'une fonction, on consulte l'aide officielle de l'outil. Un outil qui n'est pas dans cette page n'est pas approuvé. Pour en proposer un : Clément Moulin, avec le cas d'usage et les données concernées.

## L'assistant IA du cabinet
- **Ce que c'est** : un assistant (Claude) branché sur la clé API du cabinet, ouvert à toute l'équipe Marketing, aux alternant·es et aux prestataires autorisés. Le contrat exclut l'entraînement des modèles sur nos données ; l'IT le revérifie à chaque renouvellement.
- **Projets partagés** : l'équipe dispose de projets qui contiennent déjà le contexte du cabinet, pour ne pas le recoller à chaque fois : la charte éditoriale, la politique IA, le glossaire, le calendrier éditorial et les fiches d'offre. Projets en place : « LinkedIn », « Lettre et blog », « Événements », « Veille ».
- **Ce qu'on peut y coller** : un brief, un texte déjà validé, des notes d'entretien d'associé non confidentielles, des documents publics (études, articles), des chiffres d'équipe tirés de `mkt-channels-and-kpis`.
- **Ce qu'on n'y colle jamais** : un nom de client ou d'interlocuteur, un chiffre de mission, un contact HubSpot, un contrat, un document marqué confidentiel. En cas de doute, on anonymise (`mkt-ai-policy`) ou on demande à Clément Moulin.
- **Limites** : l'assistant ne connaît pas l'actualité du cabinet au-delà de ce qu'on lui donne, il peut inventer un chiffre ou une source, et il se trompe volontiers sur les dates et les jours de la semaine. Un texte qui en sort se relit comme un texte d'un stagiaire brillant mais pressé.
- **Accès** : par l'identifiant du cabinet. La demande d'un nouveau projet partagé passe par Léa Marchand, puis l'IT.

## Les fonctions IA des outils du cabinet
Elles ne sont utilisables que si l'IT les a activées. Ce tableau décrit l'état de fin novembre 2026.

| Outil | Fonction IA activée | Utilisée pour | Accès | Limites | À qui demander |
|---|---|---|---|---|---|
| HubSpot | Aide à la rédaction de mails et de textes de formulaires | Variantes d'objets de la lettre, brouillons de mails de suivi | Équipe Marketing, Développement commercial | Jamais sur des données de contact ; le texte final est relu avant envoi | Hélène Lambert (propriétaire) |
| Notion | Résumé et reformulation d'une page | Résumer un brief, un comité éditorial, une page de veille | Équipe Marketing | Le résumé n'est pas la page : on relit la source ; ne s'applique pas aux pages contenant des données client | Léa Marchand |
| Google Workspace | Aide à la rédaction et au résumé dans les documents | Reformuler un texte validé, préparer des diapositives de webinaire | Tous les collaborateurs | Pas de résumé de réunions activé ; pas sur les dossiers contenant des données client | Clément Moulin |
| Canva | Génération de fonds et d'éléments graphiques dans un modèle verrouillé | Fonds abstraits pour des visuels de dernière minute | Chargé·es de marketing et alternant·es | Ni personnes, ni texte généré ; mention « visuel généré par IA » ; visuel hors modèle relu par Léa Marchand | Léa Marchand |
| Figma | Fonctions IA non activées pour le cabinet | Aucun : on part des modèles validés | Équipe Marketing, prestataires | Tout visuel passe par les modèles | Clément Moulin |
| Semrush | Regroupement de mots-clés et suggestions de sujets | Plan de blog, comparaison de sujets | Victor Meunier, Mathis Barbier | Les volumes sont des estimations ; une suggestion n'est pas une preuve de demande | Victor Meunier |

## La bibliothèque de prompts de l'équipe
Elle est dans Notion. Règle de `mkt-ai-policy` : chaque prompt a un nom, un propriétaire et une date de dernière révision, et on y garde les consignes qui marchent. Les prompts ci-dessous sont ceux réellement utilisés ; le bloc de contexte est ce qu'on donne à l'assistant en plus de la consigne.

### 1. Premier jet de post pour la page
- **Quand** : un post de la page de 600 à 1 000 caractères à partir d'un brief et d'une source.
- **Propriétaire** : Valentin Faure. **Dernière révision** : 2 novembre 2026.
- **Contexte donné** : charte éditoriale, brief d'une page, source citée avec date et échantillon.
- **Consigne** : « Écris trois accroches de deux lignes puis un post de 800 caractères. Vouvoie le lecteur. Utilise uniquement les chiffres du brief, avec leur source. Si un chiffre manque, écris [SOURCE ?] au lieu d'en proposer un. »
- **Faiblesse connue** : les trois accroches commencent presque toujours par une question rhétorique ; quand le brief est mince, l'assistant invente un chiffre malgré la consigne.

### 2. Post d'associé à partir d'un entretien
- **Quand** : le programme « Voix des associés », après les 20 minutes d'entretien.
- **Propriétaire** : Valentin Faure. **Dernière révision** : 18 novembre 2026.
- **Contexte donné** : notes brutes de l'entretien, un ancien post de l'associé pour sa voix.
- **Consigne** : « Écris un plan en quatre points au « je » : situation vécue, position, enseignement, question. Ne reformule que ce qui est dans les notes. N'invente aucune citation. »
- **Faiblesse connue** : la voix est lissée, tous les associés finissent par parler de la même façon ; la tentation de faire écrire le texte entier est forte.

### 3. Résumé d'un article pour la lettre
- **Quand** : les quatre articles de la lettre mensuelle (120 mots chacun).
- **Propriétaire** : Hélène Lambert. **Dernière révision** : 4 octobre 2026.
- **Contexte donné** : l'article complet, la charte, le format « titre, une phrase de contexte, un lien ».
- **Consigne** : « Résume en 120 mots maximum. Reprends les chiffres tels qu'ils sont dans le texte, sans les arrondir. Garde les réserves de l'auteur. »
- **Faiblesse connue** : le résumé supprime les nuances et arrondit un chiffre ; il faut comparer chiffre par chiffre avec l'article.

### 4. Plan d'article de blog
- **Quand** : un article de 700 à 900 mots, trois sous-titres.
- **Propriétaire** : Victor Meunier. **Dernière révision** : 9 novembre 2026.
- **Contexte donné** : mots-clés de Semrush, interlocuteur cible de `co-clients-and-personas`, une offre de `co-offers`.
- **Consigne** : « Propose trois plans possibles, chacun avec un titre qui nomme le problème, trois sous-titres, et la liste des chiffres à sourcer. »
- **Faiblesse connue** : les plans sont génériques et ressemblent à ceux que l'assistant propose à n'importe quel cabinet ; sans angle fourni, aucun point de vue.

### 5. Résumé d'une étude publique pour la veille
- **Quand** : une étude ou un livre blanc partagé dans #veille le jeudi.
- **Propriétaire** : Mathis Barbier. **Dernière révision** : 12 octobre 2026 (après l'incident du même mois).
- **Contexte donné** : le texte intégral de l'étude, ou ses pages de méthode et de conclusion.
- **Consigne** : « Donne en cinq points : question posée, échantillon et date, méthode, résultat principal, limites. Cite la conclusion des auteurs mot pour mot, entre guillemets, avec le numéro de page. »
- **Faiblesse connue** : sans le texte intégral, l'assistant résume le titre et le résumé ; c'est ainsi qu'une conclusion a été inversée (`mkt-ai-incidents`).

### 6. Invitation à un événement
- **Quand** : mail de 80 à 120 mots pour un webinaire ou un petit-déjeuner.
- **Propriétaire** : Hélène Lambert, avec Nora Nguyen. **Dernière révision** : 23 novembre 2026.
- **Contexte donné** : fiche de l'événement (date, heure, lieu, intervenants), cible, charte.
- **Consigne** : « Écris trois objets de mail de 50 caractères maximum et un corps de mail : qui, quand, pourquoi vous, comment s'inscrire. Aucune promesse de résultat. Répète la date avec son jour de la semaine. »
- **Faiblesse connue** : l'assistant se trompe sur le jour de la semaine ; et il remplit les variables de personnalisation avec des exemples.

### 7. Résumé du reporting mensuel
- **Quand** : le paragraphe « L'essentiel » du reporting.
- **Propriétaire** : Mathis Barbier. **Dernière révision** : 30 novembre 2026.
- **Contexte donné** : le tableau des chiffres du mois, le mois précédent, les références de `mkt-channels-and-kpis`.
- **Consigne** : « Écris cinq lignes : deux points qui progressent, deux qui coincent, une décision demandée. N'emploie aucun adjectif. Ne reprends que les chiffres du tableau. »
- **Faiblesse connue** : conclusion trop optimiste malgré la consigne ; un chiffre peut être recopié avec un décimal en moins.

### 8. Relecture contre la charte
- **Quand** : avant la relecture croisée, sur un texte presque final.
- **Propriétaire** : Léa Marchand. **Dernière révision** : 27 octobre 2026.
- **Contexte donné** : la charte éditoriale et la politique IA, le texte.
- **Consigne** : « Liste, ligne par ligne, tout ce qui contredit la charte : chiffre sans source, promesse, superlatif, nom de client, vocabulaire à éviter. Ne réécris pas. »
- **Faiblesse connue** : elle laisse passer des défauts (faux négatifs) et rassure ; elle ne remplace jamais la relecture humaine puis celle de l'associé.

## Ce que montre la bibliothèque
Les consignes qui marchent ont trois points communs : elles disent à l'assistant **ce qu'il n'a pas le droit d'inventer**, elles lui donnent **le texte source** plutôt que de lui demander de le retrouver, et elles prévoient **une marque visible** quand il manque une information ([SOURCE ?]). Les faiblesses connues sont des points de relecture : elles se lisent comme une liste de choses à vérifier.
