/** The skill's painted object (public/skills/<stepId>.webp), or the open-book icon until one is painted. */
const PAINTED = new Set(
  ['brief-ia', 'voix', 'verifier', 'variantes', 'veille', 'donnees', 'visuels', 'persona', 'calendrier', 'prompts', 'geo', 'pipeline', 'agents', 'mesure', 'gouvernance'].map(
    (k) => `step-mkt-${k}`,
  ),
);
export const stepArt = (stepId: string) => (PAINTED.has(stepId) ? `/skills/${stepId}.webp` : '/icons/kind-skill.webp');
