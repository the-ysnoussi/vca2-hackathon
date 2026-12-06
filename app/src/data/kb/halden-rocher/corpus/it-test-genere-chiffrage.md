---
id: it-corpus-test-genere-chiffrage
title: Tests unitaires générés pour computeQuote (générateur de propositions)
department: it
tags: [corpus, test, code-genere, typescript, chiffrage, test-miroir, generateur-propositions]
roles: [dev, it_lead]
basis: estimate
updated: 2026-12-06
---

> Cabinet fictif : document de travail inventé pour la démo.

# Tests générés pour `computeQuote`

Fichier `src/quote/computeQuote.test.ts`, généré par l'assistant à partir de `computeQuote.ts` dans la même session. La spécification de la Finance : taux journalier de 700 €, remise de volume de 5 % à partir de 10 jours facturés, arrondi à l'euro, TVA non incluse.

```ts
 1  import { describe, it, expect } from "vitest";
 2  import { computeQuote, DAILY_RATE, VOLUME_DISCOUNT } from "./computeQuote";
 3
 4  describe("computeQuote", () => {
 5    it("returns zero for zero days", () => {
 6      expect(computeQuote(0).total).toBe(0);
 7    });
 8
 9    it("applies the daily rate below the volume threshold", () => {
10      expect(computeQuote(5).total).toBe(5 * DAILY_RATE);
11    });
12
13    it("applies the volume discount from 10 days", () => {
14      const days = 12;
15      const expected = Math.round(days * DAILY_RATE * (1 - VOLUME_DISCOUNT));
16      expect(computeQuote(days).total).toBe(expected);
17    });
18
19    it("returns a quote object for 12 days", () => {
20      expect(computeQuote(12)).toMatchSnapshot();
21    });
22
23    it("does not throw for negative days", () => {
24      expect(() => computeQuote(-3)).not.toThrow();
25    });
26  });
```

Résultat : 5 tests passent, couverture de lignes 100 %.

## Notes pour la formation
Les cinq tests passent et la couverture est maximale, mais ils ne protégeraient pas la Finance. Défauts, avec la ligne :
1. **Lignes 13 à 17** : le test **recopie l'implémentation**. La valeur attendue est recalculée avec les mêmes constantes importées (`DAILY_RATE`, `VOLUME_DISCOUNT`) et la même formule. Si la remise était appliquée deux fois, ou si la constante était fausse (0,5 au lieu de 0,05), le test passerait quand même. Il faut écrire la valeur attendue en dur à partir de la spécification : 12 jours donnent 8 400 € puis 7 980 €.
2. **Ligne 10** : même défaut, plus faible : `DAILY_RATE` est importée. Si le tarif est faux, le test valide le tarif faux.
3. **Lignes 19 à 21** : `toMatchSnapshot()` enregistre la sortie actuelle comme référence. Il ne dit pas qu'elle est juste ; au premier lancement, il passe toujours.
4. **Lignes 23 à 25** : un montant négatif ne devrait pas produire un devis. `not.toThrow()` valide l'absence d'erreur, donc le comportement incorrect. Le test attendu : une erreur claire pour des jours négatifs.
5. **Absent** : le seuil lui-même (9 jours sans remise, 10 jours avec), les jours non entiers, et l'arrondi. Ce sont les cas où l'on se trompe.
6. **Couverture 100 %** : mesure les lignes exécutées, pas les valeurs vérifiées. Pour détecter ces tests, on casse volontairement le code (changer 0,05 en 0,5) et on regarde si un test échoue.
