/**
 * What the feed knows about each field: the profile the editor agent is told, and the terms the cheap prefilter looks for.
 * Add a field here (and sources with its id in sources.ts) to give it a feed. Marketing stays the default everywhere.
 */

export interface FieldFeedProfile {
  /** French text handed to the editor as `profil_du_champ`: who the readers are, what matters, what to drop */
  profile: string;
  /** Lowercase substrings (the haystack is padded with spaces, so " ai " matches a whole word) */
  terms: string[];
}

export const DEFAULT_FIELD_ID = "marketing";

const MARKETING_TERMS = [
  // strategy and content
  "marketing", "content", "contenu", "copywriting", "rédaction", "newsletter", "e-mail", "email", "blog", "storytelling",
  "thought leadership", "b2b", "lead", "prospect", "funnel", "entonnoir", "brand", "marque", "campagne", "campaign",
  // channels
  "linkedin", "social media", "réseaux sociaux", "reseaux sociaux", "community", "instagram", "youtube", "tiktok", "facebook",
  "x (twitter)", "threads", "bluesky", "podcast", "webinar", "webinaire", "event", "événement", "evenement", "salon",
  // search and answer engines
  "seo", "sem", "référencement", "referencement", "search", "google", "serp", "geo ", "generative engine", "ai overview",
  "ai mode", "chatgpt", "perplexity", "gemini", "llm", "claude", "copilot",
  // ai and martech
  "ai ", " ia ", "ia ", "intelligence artificielle", "artificial intelligence", "generative", "générative", "agent", "automation",
  "automatisation", "martech", "crm", "hubspot", "analytics", "attribution", "measurement", "mesure", "roi", "kpi", "dashboard",
  "personalization", "personnalisation", "cdp", "consent", "cookie", "rgpd", "gdpr", "privacy", "ads", "publicité", "advertising",
  "influence", "creator", "créateur", "ugc", "pr ", "relations presse", "communication", "engagement", "audience", "conversion",
];

const DEVELOPMENT_TERMS = [
  // assistants and agents
  " ai ", " ia ", "intelligence artificielle", "artificial intelligence", "generative", "générative", "llm", "copilot", "claude",
  "codex", "cursor", "gpt", "gemini", "openai", "anthropic", "mistral", "agent", "agentic", "vibe coding", "coding assistant",
  "assistant de code", "assistant", "ai-assisted", "ai-generated", "prompt", "mcp", "model context protocol",
  // review, tests, quality
  "code review", "revue de code", "pull request", " pr ", "refactor", " test", "unit test", "tdd", "evaluation", "évaluation",
  " eval", "benchmark", "debug", "bug", "technical debt", "dette technique",
  // security and supply chain
  "security", "sécurité", "securite", "secret", "credential", "supply chain", "dependency", "dependencies", "dépendance",
  "vulnerab", "vulnérab", "sandbox", "prompt injection", "hallucinat",
  // building with models
  "rag", "retrieval", "embedding", "vector", "fine-tun", "inference", "inférence", "token", "latency", "cost", "coût",
  "guardrail", "observability", "langsmith", "sdk", " api", "open source", "open-source", "typescript", "python", "github",
  "ci/cd", "devops", "developer", "développeur", "developpeur", "programming", "programmation", "software", "logiciel",
];

const MARKETING_PROFILE =
  "Équipe Marketing & Communication d'un cabinet de conseil de 250 personnes (Paris, Lyon) : LinkedIn des associés et page entreprise, newsletter, site et SEO, événements et webinaires, reporting des leads, premiers usages d'outils d'IA. " +
  "Pertinent : un changement concret sur un canal ou un outil de l'équipe (LinkedIn, newsletter, SEO et GEO, mesure de campagne), une méthode applicable, un usage d'outils d'IA en marketing. " +
  "À écarter : communiqués (levée de fonds, nomination, rachat), offres commerciales, e-commerce grand public, recrutement, finance, politique, contenus trop vagues. " +
  "Contexte des prompts proposés : cabinet de conseil, dirigeants d'ETI et de grandes entreprises, ton sobre ; ce que la personne complète : [sujet du post], [associé·e qui signe], [chiffre clé de l'étude]. " +
  "Exemples de « pourquoi ça compte » : un post LinkedIn, la newsletter, un webinaire, un reporting.";

const DEVELOPMENT_PROFILE =
  "Développeuses et développeurs d'un cabinet de conseil de 250 personnes (Paris, Lyon) qui construisent des outils internes : un générateur de propositions clients, la recherche dans la base documentaire, des intégrations HubSpot, des exports de données pour les practices. Ils utilisent déjà un assistant de code au quotidien et veulent mieux s'en servir. " +
  "Pertinent : travailler avec un assistant de code ou un agent (donner le contexte du dépôt, cadrer une tâche), relire et tester du code généré (y compris des tests générés qui valident le bug), sécurité du code généré (secrets collés dans un prompt, dépendances inventées ou piégées), agents sur des tâches bornées en sandbox, MCP et outils, intégrer un modèle dans un produit (RAG sur une base documentaire, évaluation, coût et latence), gouvernance de l'IA dans les pull requests. " +
  "À écarter : articles de recherche sans usage pratique, levées de fonds et valorisations, annonces de partenariat, bruit et promesses sans contenu (« l'IA va remplacer les développeurs »), actualités sans lien avec le travail de code ou l'intégration de modèles. " +
  "Contexte des prompts proposés : développeur d'un cabinet de conseil, dépôt TypeScript, revue par un pair avant mise en production, aucune donnée client ni secret dans le prompt ; ce que la personne complète : [nom du module], [fichier concerné], [comportement attendu]. " +
  "Exemples de « pourquoi ça compte » : une revue de code, un test, un ticket, une pull request, l'outil de propositions.";

export const FIELD_PROFILES: Record<string, FieldFeedProfile> = {
  marketing: { profile: MARKETING_PROFILE, terms: MARKETING_TERMS },
  developpement: { profile: DEVELOPMENT_PROFILE, terms: DEVELOPMENT_TERMS },
};

export function fieldProfile(fieldId: string): FieldFeedProfile {
  return FIELD_PROFILES[fieldId] ?? FIELD_PROFILES[DEFAULT_FIELD_ID];
}
