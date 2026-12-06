---
id: it-corpus-revue-de-code-fil
title: Fil de revue de code sur la PR #327 (export des temps passés)
department: it
tags: [corpus, revue-de-code, commentaires, code-genere, tests, dependances]
roles: [dev, it_lead]
basis: estimate
updated: 2026-12-06
---

> Cabinet fictif : document de travail inventé pour la démo.

# Revue de la PR #327 : export des temps passés par practice

**Auteur** : Quentin Lacroix. **Relecteurs** : Lou Dupuis, puis Sonia Gauthier. Description : « IA : assistant utilisé pour le script, relu par l'auteur ».

---
**Lou Dupuis, sur `package.json`, ligne 14** (bloquant)
> Tu ajoutes `xlsx-fast-export`. Je ne le connais pas. Peux-tu mettre en commentaire le nom, la version, la licence, le mainteneur, la date de dernière publication ? Le paquet `xlsx` qu'on a déjà fait le même travail.

**Quentin Lacroix**
> Oui, c'est l'assistant qui l'a proposé, j'ai pas regardé. Je repasse sur `xlsx`.

**Lou Dupuis, sur `export_times.py`, ligne 41** (suggestion)
> Tu fais la jointure sur le nom de la practice. Si Digital & Data change de nom, on perd des lignes. Utilise l'identifiant.

**Quentin Lacroix**
> OK, corrigé.

**Lou Dupuis, sur `test_export_times.py`**
> Je lis les tests d'abord. `test_export_has_rows` vérifie que le fichier n'est pas vide, c'est tout. Aucun test ne vérifie une somme d'heures.

**Quentin Lacroix**
> L'assistant en a généré quatre, ils passent tous. J'ajoute un test avec un jeu de 3 personnes fictives et les totaux calculés à la main.

**Sonia Gauthier, commentaire général**
> LGTM, les tests passent et le code est propre.

**Lou Dupuis**
> Approuvé après le dernier commit.

## Notes pour la formation
Ce fil mélange de bonnes pratiques et un défaut de revue.
1. **Bon réflexe de Lou, ligne 14** : demander les informations d'une dépendance nouvelle suggérée par l'assistant (`it-ai-incidents`, cas 3). L'auteur reconnaît ne pas avoir vérifié : c'est le comportement que la politique cherche à empêcher.
2. **Commentaire sur la jointure, ligne 41** : bon commentaire, classé « suggestion » alors qu'une perte silencieuse de lignes dans un export de Finance devrait être **bloquante**.
3. **« Je lis les tests d'abord »** : règle de l'équipe (`it-stack`, règle 6). Bonne pratique, qui a révélé que les tests générés ne vérifient aucun total.
4. **Commentaire de Sonia, « LGTM, les tests passent »** : défaut. Elle approuve sur le fait que la CI est verte, sans avoir lu les tests ni le diff. C'est précisément la confiance injustifiée dans des tests générés que l'équipe doit éviter.
5. **Description de la PR** : « relu par l'auteur » est contredit par la réponse de Quentin sur le paquet (« j'ai pas regardé »).
6. La PR est approuvée sans que l'on sache si la jointure sur l'identifiant est testée : aucun test ne couvre le renommage d'une practice.
