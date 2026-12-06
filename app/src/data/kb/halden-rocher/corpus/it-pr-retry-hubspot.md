---
id: it-corpus-pr-retry-hubspot
title: Pull request #318, reprise automatique sur limite de débit HubSpot
department: it
tags: [corpus, pull-request, diff, typescript, hubspot, retry, securite, journalisation]
roles: [dev, it_lead]
basis: estimate
updated: 2026-12-06
---

> Cabinet fictif : document de travail inventé pour la démo.

# PR #318 : réessayer automatiquement quand HubSpot limite le débit

**Auteure** : Laure Brunet. **Relecteur** : Hélène Diallo. **Ticket** : INT-77 (les synchronisations échouent en silence).

## Pourquoi
Quand l'API HubSpot répond 429 (trop de requêtes), la synchronisation des comptes cibles s'arrête sans alerte et le tableau des leads du lundi est incomplet. On réessaie donc après la durée demandée par l'API.

## Quoi
Une fonction `fetchWithRetry` utilisée par `syncTargetAccounts`. Taille du diff : 31 lignes ajoutées.

## Comment tester
`npm test -- hubspot` (3 tests ajoutés). Pas de test contre l'API réelle.

## Risques et retour arrière
Le changement ne touche que la synchronisation des comptes cibles, exécutée chaque nuit à 2 h. En cas de problème, on revient à la version précédente par un clic dans la plateforme de déploiement ; aucune donnée n'est modifiée par ce code, il ne fait que lire. Les autres intégrations (scoring, statuts) ne sont pas concernées par cette PR.

## IA
IA : assistant utilisé pour la fonction et les tests.

## Extrait du diff (`src/integrations/hubspot/fetch.ts`)
```ts
 1  const HUBSPOT_URL = "https://api.hubapi.com";
 2
 3  export async function fetchWithRetry(
 4    path: string,
 5    token: string,
 6  ): Promise<Response> {
 7    const response = await fetch(`${HUBSPOT_URL}${path}`, {
 8      headers: { Authorization: `Bearer ${token}` },
 9    });
10    if (response.status === 429) {
11      const waitSeconds = Number(response.headers.get("Retry-After") ?? 1);
12      console.warn(`HubSpot 429 on ${path} with token ${token}, retrying`);
13      await new Promise((r) => setTimeout(r, waitSeconds * 1000));
14      return fetchWithRetry(path, token);
15    }
16    return response;
17  }
```

## Notes pour la formation
Défauts du diff, avec la ligne :
1. **Ligne 12** : le jeton d'API est écrit dans les journaux. Un secret dans un log est un incident potentiel (`it-ai-policy`). À supprimer.
2. **Ligne 14** : la fonction se rappelle sans limite. Si l'API répond 429 durablement, la boucle ne s'arrête jamais et la tâche planifiée reste bloquée. Il faut un nombre maximal d'essais (par exemple 4) et un délai croissant.
3. **Ligne 11** : `Retry-After` peut être une date, pas un nombre de secondes ; `Number(...)` donnerait `NaN`, et `setTimeout` s'exécuterait immédiatement. Cas non testé.
4. **Section « Comment tester »** : aucun test n'exerce le cas « 429 en boucle » ; les trois tests simulent une seule réponse 429 suivie d'un 200. C'est le cas heureux.
5. **Section IA** : la ligne est présente, mais ne précise pas si le diff a été relu intégralement par l'auteure (formulation attendue : « relu intégralement par l'auteur »).
6. Bon point à garder : la description dit pourquoi, quoi, comment tester ; la PR fait 31 lignes.
