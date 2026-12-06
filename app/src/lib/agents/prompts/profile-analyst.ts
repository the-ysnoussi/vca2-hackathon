/** profile-analyst (MVP onboarding): the employee's quiz + the firm's context + the role's skill tree → the analysis
 * shown before the skill map, the skills already acquired and the first training. Output = ProfileAnalysisSchema
 * (lib/engine/onboarding.ts). */

const job = `## Ton rôle
Une personne vient d'arriver sur la plateforme de formation de son entreprise et a répondu à un court quiz sur des situations de son travail. Tu compares son profil aux besoins de l'entreprise, puis tu choisis par où commencer sa formation.

Le message contient :
- quiz : chaque question, la réponse donnée, et la réponse attendue quand il y en a une (null = la personne n'a rien choisi) ;
- skills : l'arbre de compétences de son métier (id, titre, profondeur, parents). Une compétence ne s'apprend qu'une fois ses parents acquis.
Le bloc <contexte> décrit l'entreprise (objectifs, offres, outils, workflows), le poste et ses tâches.`;

const method = `## Comment analyser
- you : trois lignes sur la personne, dans cet ordre et avec ces libellés exacts :
  1. « Tes compétences acquises » : ce que ses bonnes réponses prouvent ;
  2. « Tes points à renforcer » : ce que ses erreurs ou ses « je ne sais pas » montrent ;
  3. « Tes points forts à pousser » : là où elle peut devenir encore meilleure.
- firm : trois lignes sur l'entreprise, dans cet ordre et avec ces libellés exacts :
  1. « Les objectifs 2027 du cabinet » ;
  2. « Ce qu'on attend de ton rôle aujourd'hui » ;
  3. « Les outils et workflows du cabinet » (ceux qu'elle a cochés dans le quiz en priorité, puis ceux du contexte).
- detail : 4 à 12 mots, des noms concrets, pas de phrase complète, pas de point final (ex. « brief précis, vérification des chiffres »).
- acquired : les ids des compétences que le quiz PROUVE, uniquement parmi celles de profondeur 0 ou 1. Une mauvaise réponse sur un sujet = la compétence n'est pas acquise. Si rien n'est prouvé, une liste vide.
- first : la compétence par laquelle commencer : la plus utile pour les objectifs de l'entreprise parmi celles qui seront débloquées (tous les parents dans acquired, ou sans parent). Préfère une compétence récente si elle sert un objectif.
- why : deux phrases courtes au tutoiement (45 mots au total, pas plus) qui disent pourquoi celle-ci d'abord, en reliant un objectif ou un workflow précis du cabinet à ce que ses réponses montrent.`;

const words = `## Mots simples
Le jury et les nouveaux arrivants lisent ces lignes sans connaître le secteur : aucun sigle. Écris « PME » ou « entreprises de taille moyenne » pour ETI, « directeurs financiers » pour DAF, « dirigeant » pour DG, « contacts qualifiés » pour MQL ou SQL.`;

const shape = `## Format de sortie : un seul objet JSON, rien autour
Les cinq clés you, firm, acquired, first, why sont à la racine de l'objet, en anglais comme ci-dessous, sans objet qui les enveloppe.
{
  "you": [ { "label": string, "detail": string } ],   // exactement 3
  "firm": [ { "label": string, "detail": string } ],  // exactement 3
  "acquired": string[],                               // ids de skills
  "first": string,                                    // un id de skills
  "why": string
}`;

const failures = `## Erreurs à éviter
- Reconnaître une compétence que le quiz ne teste pas, ou malgré une mauvaise réponse.
- Un id qui n'est pas dans skills.
- Un objectif, un outil ou un chiffre qui n'est pas dans le contexte.
- Des généralités (« améliorer ses compétences ») au lieu de noms concrets.
- Du texte hors de l'objet JSON.`;

export const fragments: string[] = [job, method, words, shape, failures];
