---
id: it-ai-policy
title: Règles d'usage de l'IA pour les développeur·ses
department: it
tags: [ia, politique, code, secrets, dependances, tests, agents, licences, pull-request, divulgation, revue]
roles: [dev, it_lead]
basis: estimate
updated: 2026-12-06
---

# Règles d'usage de l'IA pour les développeur·ses

**Statut** : annexe technique version 1.0 de la politique d'usage de l'IA du cabinet (`mkt-ai-policy`, version 1.2). Rédigée par Clément Moulin avec Lou Dupuis, validée par Julie Girard. Cabinet fictif : texte écrit pour la démo. Là où cette annexe est plus stricte que la politique générale, c'est elle qui s'applique à l'IT.

## Principe
L'IA écrit vite, elle ne répond de rien. **L'auteur de la pull request répond de chaque ligne qu'il ou elle soumet, qu'elle ait été tapée ou générée.** Un code généré est relu, testé et accepté comme n'importe quel autre code, et on ne demande pas moins d'attention parce que « ça marche au premier essai ».

## Les outils approuvés
- **L'assistant IA du cabinet**, branché sur la clé API du cabinet, avec des projets partagés contenant le contexte des dépôts (README, notes de décision, conventions). Le fournisseur n'entraîne pas ses modèles sur les données envoyées (vérifié par l'IT à chaque renouvellement).
- **Les assistants intégrés à l'éditeur de code** (complétion, discussion, édition), uniquement dans les versions et avec les réglages approuvés par l'IT : conservation des données désactivée, filtre sur le code public correspondant activé. La liste à jour est dans le canal #it-outils.
- **Les fonctions IA des outils déjà approuvés** (forge de code, outils de bureautique), seulement si l'IT les a activées.
- Tout autre outil, extension ou compte personnel est interdit pour le travail du cabinet. Pour en proposer un : demande à Clément Moulin avec le cas d'usage, les données concernées et le coût.

## Ce qu'on ne colle jamais
1. **Un secret** : clé d'API, jeton, mot de passe, certificat, chaîne de connexion. Ni dans un prompt, ni dans un fichier ouvert dans l'éditeur sans exclusion. Les fichiers `.env` sont exclus de l'indexation de l'assistant.
2. **Une donnée client** : nom, chiffre de mission, contenu d'une proposition réelle.
3. **Une donnée de production** : contacts HubSpot, lignes d'export, journaux contenant des données personnelles. On génère des données fictives.
4. **Le code d'un tiers sous licence restrictive**, ou un code dont on ne connaît pas l'origine.

Un secret collé par erreur est **un incident de gravité 1** : on prévient Clément Moulin immédiatement et on révoque le secret avant toute autre chose (`it-workflows`).

## Le code généré
- **Relu comme tout code** : une revue par une personne qui n'est pas l'auteur, deux pour les zones sensibles. L'auteur lit d'abord lui-même le diff complet avant d'ouvrir la PR.
- **Tests obligatoires** : tout code généré arrive avec des tests. **L'auteur vérifie que les tests échouent quand le code est cassé** (changer une valeur, relancer). Un test généré à partir de l'implémentation, sans la spécification, ne prouve rien.
- **Dépendances** : une dépendance suggérée par un assistant est vérifiée dans le registre officiel (existence, mainteneur, date de dernière publication, nombre de téléchargements, licence) avant d'être ajoutée. Un nom qui « ressemble » à un paquet connu est suspect.
- **Licences** : seules les licences permissives et le copyleft faible sont acceptés sans avis ; toute autre va à Clément Moulin. Si l'assistant signale du code correspondant à un dépôt public, on réécrit.
- **Sécurité** : validation de toutes les entrées, requêtes paramétrées, pas de désactivation d'un contrôle pour « faire passer » un test.

## Les agents
Un agent est un assistant qui lit, écrit et exécute seul. Il est autorisé sous quatre conditions :
1. **Tâche bornée** décrite par un ticket : un objectif, la liste des fichiers autorisés, un critère de fin.
2. **Bac à sable** : une copie du dépôt, une branche dédiée, pas d'accès au coffre-fort ni à la production, un réseau limité.
3. **Pas de poussée directe** : l'agent propose une PR, un humain relit le diff **fichier par fichier** et vérifie qu'aucun fichier hors tâche n'est modifié.
4. **Journal conservé** : la session est enregistrée et jointe à la PR.

Un agent n'a jamais la main sur : le pipeline de déploiement, les droits d'accès, les migrations de base de données, les secrets.

## Divulgation dans la pull request
Chaque description de PR contient une ligne **« IA : »** :
- `IA : aucune`
- `IA : assistant utilisé pour le code et les tests ; relu intégralement par l'auteur`
- `IA : agent sur tâche bornée, session jointe`

Cette mention n'est pas un aveu, elle indique au relecteur où regarder. Une PR sans cette ligne est renvoyée.

## Si ça tourne mal
Un incident signalé immédiatement ne donne lieu à aucun reproche ; un incident caché en donne. Le post-mortem est sans reproche et ajoute, si besoin, une règle à cette page (voir `it-ai-incidents`).

## Révision
Revue tous les six mois avec la politique générale, ou plus tôt à chaque changement d'outil. Prochaine révision : juin 2027.
