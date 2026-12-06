---
id: it-corpus-post-mortem-cle-api
title: Post-mortem, clé d'API HubSpot collée dans un prompt (14 février 2026)
department: it
tags: [corpus, post-mortem, incident, secrets, hubspot, prompt, gravite-1]
roles: [dev, it_lead]
basis: estimate
updated: 2026-12-06
---

> Cabinet fictif : document de travail inventé pour la démo.

# Post-mortem : clé d'API HubSpot de production envoyée à l'assistant

**Gravité** : 1. **Rédigé par** : Clément Moulin. **Relu par** : Lou Dupuis, Laure Brunet. **Date de l'incident** : samedi 14 février 2026, 10 h 12 à 12 h 20. **Format** : sans reproche.

## Résumé
Pendant l'astreinte, un développeur a collé dans l'assistant du cabinet un fichier de configuration complet pour comprendre pourquoi une synchronisation HubSpot échouait. Le fichier contenait la clé d'API du compte de production. La clé a été révoquée et remplacée en 68 minutes. Aucun usage frauduleux n'a été constaté.

## Chronologie
| Heure | Événement |
|---|---|
| 10 h 12 | Message à l'assistant avec le fichier `config.prod.json` |
| 10 h 25 | Le développeur relit son message et remarque la clé |
| 10 h 27 | Appel à Clément Moulin |
| 10 h 40 | Décision : révoquer, avant toute autre action |
| 11 h 20 | Clé révoquée, nouvelle clé dans le coffre-fort, trois intégrations reconfigurées |
| 12 h 20 | Synchronisation rétablie, journaux d'accès de l'ancienne clé examinés : aucune requête inconnue |

## Cause
Le fichier était ouvert dans l'éditeur et l'assistant l'avait comme contexte ; rien n'excluait les fichiers de configuration. Le développeur voulait « montrer tout le contexte ». La clé de production vivait dans un fichier du poste, et pas uniquement dans le coffre-fort.

## Ce qui a bien marché
Le développeur a signalé dans les quinze minutes. Clément a choisi de révoquer avant d'enquêter. Les journaux de l'ancienne clé existaient.

## Ce qui a mal marché
La clé de production était présente sur un poste. Aucune règle d'exclusion de fichiers n'était configurée dans l'éditeur. Le délai de reconfiguration est long : trois intégrations utilisaient la même clé.

## Actions
| Action | Propriétaire | Échéance |
|---|---|---|
| Exclure `*.env`, `config.*.json` et les dossiers de secrets de l'indexation de l'assistant | Hélène Diallo | 20 février |
| Une clé par intégration, rotation trimestrielle | Laure Brunet | 31 mars |
| Lancer la détection de secrets aussi sur les commits locaux | Hélène Diallo | 6 mars |
| Sensibiliser l'équipe aux risques liés à l'IA | L'équipe | Bientôt |

## Notes pour la formation
Bon document dans l'ensemble : chronologie précise, cause expliquée sans nommer de coupable, décision de contenir avant d'enquêter, actions avec propriétaires.
1. **Dernière ligne du tableau des actions** : défaut. « Sensibiliser l'équipe », propriétaire « L'équipe », échéance « Bientôt » : personne n'est responsable, aucune date. Une action de post-mortem doit avoir une personne et un jour, et être mesurable (par exemple : « 30 minutes de démonstration, lundi 2 mars, Clément Moulin »).
2. **Section Cause** : s'arrête à l'éditeur et ne nomme pas la cause de fond, qui est la présence de la clé de production sur un poste ; elle n'est reprise que dans « Ce qui a mal marché ».
3. **Chronologie, 10 h 12 à 10 h 25** : l'envoi à l'assistant n'est pas confirmé par une trace côté fournisseur. Le post-mortem ne dit pas si le fournisseur a été contacté pour demander la suppression de la conversation (la politique générale dit de ne rien supprimer de son côté).
4. Bon exemple de ton sans reproche : aucune phrase ne désigne la personne, et la règle « signaler tout de suite ne donne lieu à aucun reproche » est appliquée.
