---
id: it-corpus-prompt-revue-pr
title: Prompt de l'équipe, premier passage de relecture d'une PR avec l'assistant
department: it
tags: [corpus, prompt, assistant, revue-de-code, bibliotheque-de-prompts, contexte]
roles: [dev, it_lead]
basis: estimate
updated: 2026-12-06
---

> Cabinet fictif : document de travail inventé pour la démo.

# Prompt « Premier passage de revue » (bibliothèque de prompts de l'IT)

**Propriétaire** : Lou Dupuis. **Dernière révision** : 12 octobre 2026. **Usage** : avant de relire une PR, en second regard. **Ne remplace jamais** la relecture par un humain.

## Contexte à joindre
- Le README du dépôt et `docs/decisions.md`.
- La description de la PR et le ticket.
- Le diff (maximum 400 lignes).
- Les fichiers de test concernés.

## Le prompt
```
Tu es un relecteur de code senior dans une équipe qui construit des outils internes
d'un cabinet de conseil (TypeScript, Node, PostgreSQL). Voici le contexte du dépôt,
le ticket, la description de la PR et le diff.

Fais une revue en trois temps :
1. Lis d'abord les tests. Dis ce que chaque test vérifie réellement et signale
   tout test qui ne pourrait pas échouer, ou qui recopie l'implémentation.
2. Lis ensuite le code. Cherche : entrées non validées, secrets ou données personnelles
   dans les journaux, boucles ou appels sans limite, erreurs avalées, dépendances nouvelles.
3. Compare avec le ticket : liste ce qui manque et ce qui dépasse la demande.

Pour chaque remarque donne : le fichier et la ligne, la gravité (bloquant / suggestion),
et une correction proposée. Si tu n'es pas sûr, écris « à vérifier » : n'invente rien.
Pour toute dépendance nouvelle, ne dis pas qu'elle existe ou non : demande qu'un humain
la vérifie dans le registre officiel.
Termine par les trois points les plus importants pour l'humain qui fera la vraie revue.
```

## Quand l'utiliser
Sur des PR de moins de 400 lignes, avant la revue humaine. Joindre uniquement des fichiers sans secret ni donnée réelle.

## Faiblesse connue
L'assistant ne voit que le diff et le contexte fourni : il ne peut pas deviner qu'un fichier hors diff est cassé par le changement. Il approuve souvent des tests qui lui semblent corrects alors qu'ils dérivent de l'implémentation.

## Notes pour la formation
Prompt globalement bon : contexte, rôle, ordre des étapes (tests d'abord), format de sortie, permission de dire « à vérifier », instruction sur les dépendances. À garder comme exemple positif.
1. **Section « Contexte à joindre »** : n'indique pas d'exclure les fichiers de configuration ni de vérifier l'absence de secret **avant** d'envoyer le diff. C'est la précaution de `it-ai-policy`, seulement évoquée dans « Quand l'utiliser ».
2. **Prompt, point 1** : demander à l'assistant de juger les tests ne remplace pas de vérifier qu'un test échoue quand le code est cassé. Le prompt ne demande pas de proposer une mutation (changer une valeur et dire quel test échoue).
3. **Dernière ligne du prompt** : « les trois points les plus importants » est un bon garde-fou contre la dispersion, mais le prompt ne demande pas de dire ce qu'il **n'a pas pu vérifier** (fichiers hors diff).
4. **Faiblesse connue** : l'équipe la sait et l'écrit ; c'est une bonne pratique que d'inscrire la faiblesse dans la bibliothèque, comme le demande la politique.
