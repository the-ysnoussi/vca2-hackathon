# Knowledge base v2 + a second persona (La Développeuse): agent prompts (E1–E4)

Approved by Ali (Sun). Two goals:
1. **Make the company base usable for AI training** (marketing first): real working documents to practise on, who uses
   AI for what today, the approved AI tools and the team's prompt library, AI incidents and near-misses.
2. **Do for a developer what we did for Nora**: **Laure Brunet**, Développeur·se in the IT department (dataset emp-244,
   3 years at the firm), card « La Développeuse ». Her world in the base, a real AI-for-developers feed, a full roadmap,
   a login code, and a lesson ready for the demo.

The platform's point (Ali, binding): **it trains people to USE AI in their job**. Every document you write must serve
that: what the person does with AI tools on their real tasks, what goes wrong, what the firm allows.

Everyone reads first: `docs/engine/agent-prompts.md` § "Shared rules" (binding: stay in your files, no git, no next
build/dev/npm install, French content / English code, report ≤ 25 lines), the top of `docs/engine/agent-prompts-wave2.md`
(no code from earlier projects; `npx tsx --conditions=react-server` for scripts; the pitch dataset via
`git show origin/pitch:docs/research/data250/<file>`), and `docs/engine/tutor-architecture.md`.

Existing base: `app/src/data/kb/halden-rocher/*.md` (read `index.md` first, then the files you need). Frontmatter format
(exact, every new file): `id`, `title`, `department`, `tags` (list), `roles` (dataset role ids, [] = everyone), `basis`
(dataset | estimate | mixed), `updated: 2026-12-06`. Body in French, `##` sections. Everything invented is fictional and
marked `basis: estimate` (one line in the body says the firm is fictional). Keep numbers and names consistent with the
existing files (team, KPIs, offers, calendar, AI policy v1.2, stack: Claude on the firm's API key, HubSpot, Notion, Google
Workspace, Figma, Canva, Semrush). Never name a real company as a client; never invent features of real products (name
real tools only in general terms).

---

## E1: marketing knowledge for AI training + documents in the lesson context
```
Your files: new files in app/src/data/kb/halden-rocher/ (names below), app/src/data/kb/halden-rocher/index.md (add your
files), app/scripts/build-kb.ts (only if needed to read a subfolder), app/src/lib/engine/context.ts (one addition, below).
1. corpus/ subfolder: 6–8 real-looking working documents of the Marketing team, one file each, frontmatter as above with
   department: marketing and tags including "corpus" and the document type. Each body = the document itself (as the team
   would have it in Notion), then a "## Notes pour la formation" section (not shown as part of the document) listing its
   known flaws with the line where each sits. Write: 3 LinkedIn posts (company page and a partner's), the November
   newsletter, the January webinar invitation email, the Transformation IA landing-page section, the campaign brief
   template filled for the webinar, the monthly reporting summary. 2–3 documents carry deliberate, realistic flaws: an
   unsourced figure, a client named without written consent, an off-brand superlative, a promise the AI policy forbids,
   a first draft clearly written by AI and pasted without checking. Others are good examples.
2. mkt-ai-usage.md: where AI is used today in Marketing, per person and per task (use mkt-team.md and the dataset tasks):
   a table task × person: AI used today? which tool, how, what goes wrong, time today vs with AI (estimates). Include
   Nora Nguyen precisely (she drafts with the firm's Claude assistant but rarely checks sources; owns events/webinars).
3. mkt-ai-tools.md: the approved AI tools in detail: the firm's Claude assistant (shared "projects" with the firm's
   context, what may be pasted), the AI features of HubSpot / Notion / Google Workspace / Canva / Semrush as enabled by IT
   (general terms only), what each is used for in Marketing, access, limits, who to ask. Then the team's prompt library:
   6–8 prompts actually used by the team, each with its context block, when to use it, owner, last review date, and one
   known weakness.
4. mkt-ai-incidents.md: 4 realistic incidents and near-misses with AI in the last 12 months (date, what happened, how it
   was caught, cost, rule added): an invented statistic caught by a partner, a client name pasted into a prompt, a
   generated visual off-charter, an AI summary of a study that reversed its conclusion.
5. context.ts (buildLearnerContext): add a section "## Documents de travail (id: …)" with the 1–2 corpus documents most
   relevant to the topic (searchKb restricted to docs tagged "corpus", same department as the learner's role; include the
   document body but NOT its "Notes pour la formation" section), within the existing token budget (trim them before other
   sections if needed). Also make sure mkt-ai-usage / mkt-ai-tools / mkt-ai-incidents can be retrieved (tags).
Check: run `npx tsx scripts/build-kb.ts` (kb.json must include the new docs, ids unique), tsc + eslint on your files, and a
react-server tsx script printing buildLearnerContext("user-nora", { stepId: "step-mkt-geo" }) section headers + token
estimate (delete it after). Report the files and word counts.
```

## E2: the developer's world (IT department) in the base
```
Your files: new files in app/src/data/kb/halden-rocher/ named it-*.md and corpus/it-*.md, and app/src/data/kb/halden-rocher/
index.md (add your files in an "IT" section). Do not edit ops-it.md (keep it; your files go deeper).
Read first: the dataset (roles.json role "dev" and "it_lead", "it_support"; employees.csv IT rows: Clément Moulin
(Responsable IT), developers Lou Dupuis, Hélène Diallo, Quentin Lacroix, Laure Brunet, Sonia Gauthier, 5 support
technicians), ops-it.md, mkt-stack.md, mkt-ai-policy.md, co-overview.md, co-offers.md.
Write (each 400–900 words):
- it-team.md: the IT department, who does what (the 5 developers: Laure Brunet owns the internal client-proposal tool
  and the HubSpot integrations; give each developer a credible scope), how they work with practices, Marketing (site,
  HubSpot), Knowledge (base documentaire), and the support team.
- it-stack.md: the internal products and stack of a 250-person consulting firm (fictional but credible): the client
  proposal generator (internal web app), the knowledge base search, the website, HubSpot integrations, data exports for
  practices; languages, frameworks, hosting, CI, environments, code review rules. Real technologies named in general terms.
- it-workflows.md: 3 workflows with steps like the dataset's (owner, inputs, outputs, durations, approval): a feature from
  ticket to production; a code review; an incident. Include where AI is used or could be.
- it-ai-policy.md: the AI rules for developers (consistent with mkt-ai-policy v1.2): approved coding assistants (the firm's
  Claude key; IDE assistants as approved by IT, general terms), never paste secrets / client data / production data,
  generated code is reviewed like any code, licences, tests required, agents only on bounded tasks in a sandbox,
  disclosure in PRs.
- it-ai-usage.md: AI use today per developer and per task (like E1's mkt-ai-usage): Laure precisely (uses an assistant to
  write code and tests, trusts generated tests too much, has never used an agent on a bounded task, wants to integrate a
  model into the proposal tool).
- it-ai-incidents.md: 3–4 realistic incidents: an API key pasted into a prompt, a generated test that asserted the bug, a
  dependency suggested by the assistant that did not exist (package hallucination), an agent that changed files outside
  its task.
- it-objectives-2027.md: what IT must deliver in 2027 tied to the firm's objectives (e.g. the proposal tool cutting the
  brief-to-proposal time from 10 to 5 days, objective already in co-objectives-2027.md).
- corpus/it-*.md: 5–6 working documents with a "## Notes pour la formation" section (as E1): a ticket for the proposal
  tool, a pull-request description with a diff excerpt (short, readable, TypeScript), a code-review comment thread, an
  incident post-mortem, a prompt the team uses with the coding assistant, an AI-generated unit test with a subtle flaw.
Frontmatter department: it; roles: ["dev"] (and "it_lead" where relevant). Check: frontmatter valid (a tiny node check,
deleted after). Report files + word counts. Don't run build-kb (E1 or Opus does it).
```

## E3: a real AI-for-developers feed, multi-field intake
```
Your files: app/src/lib/feed/** , app/src/lib/agents/prompts/feed-editor.ts, app/scripts/ingest-feed.ts,
app/src/data/feed/**, docs/engine/feed-sources.md.
- Make intake multi-field: sources already carry fieldIds; the editor's field profile is hardcoded for marketing
  (MARKETING_FIELD_PROFILE in lib/feed/edit.ts): add a profile per field (at least "marketing" and "developpement"), the
  editor prompt takes the field profile from the input, and ingest-feed.ts gets `--field <id>` (default: all fields that
  have sources). Each FeedItem gets the right fieldId. Selection quotas and dedupe stay per field.
- Add 10–14 verified sources for "developpement" about AI in software development (curl each first, keep only valid feeds
  with items in the last 30 days, generic User-Agent "VCA-feed-bot/0.1"): e.g. the GitHub blog (AI / Copilot sections),
  Anthropic news, OpenAI news, Hugging Face blog, Simon Willison's weblog, Latent Space, The Pragmatic Engineer (if RSS),
  InfoQ AI/ML, Martin Fowler's site, LangChain blog, JetBrains blog (AI), Google Developers blog (AI), French: Journal du
  Net développeurs, Developpez.com (only if valid); Hacker News queries (AI coding, LLM agents, code review AI) and GitHub
  search (trending AI dev tools / agent frameworks). kindHint for each. Record checks in docs/engine/feed-sources.md.
- Field profile "developpement" for the editor: developers of a 250-person consulting firm who build internal tools (a
  client-proposal generator, knowledge search, HubSpot integrations); relevant = coding assistants and agents, code review
  of generated code, testing with AI, security of generated code (secrets, dependencies), integrating a model into a
  product (RAG, evaluation, cost), MCP and tooling; drop pure research papers with no practical use, funding news, hype.
- Run for real: `AI_PROVIDER=claude-cli npx tsx --conditions=react-server scripts/ingest-feed.ts --field developpement --limit 40`
  (uses the fast tier = Sonnet; allowed) and paste the kept count per kind. Don't touch mock-store.ts (it already merges
  ingested.json by id / URL).
- Check: tsc + eslint on your files.
```

## E4: Laure, la Développeuse: persona, roadmap, login code
```
Your files: app/src/data/seed-data.ts, app/src/data/mock/*.json (regenerate with `npx tsx scripts/seed.ts --json`),
app/src/lib/auth/index.ts (DEMO_PROFILE_IDS only), app/src/components/flow/content.ts (ONLY: add one person entry and,
if the onboarding needs it for the dev role, the dev-specific content entries; copy the exact shape of the marketing
ones; Youssef agreed we follow his style), docs/LOG.md (one line for Youssef).
- Persona: add Laure Brunet (`user-laure`, Développeur·se, role-dev, IT, 3 years) to the seed users (keep Lou Dupuis), with
  a completed survey whose answers fit E2's it-ai-usage.md (uses an AI assistant daily for code, trusts generated tests,
  never used an agent, goal: integrate a model into the proposal tool), progress ≈ 30 % of the dev roadmap, one step in
  progress, and 4–6 earlier tutor messages about her real work.
- Roadmap "developpement": replace the 7 dev steps with 12–14 steps (4 levels deep, parents consistent, each with 1–3
  lessons like the marketing ones) entirely about using AI as a developer: work with a coding assistant, give it the
  repo's context, review generated code, tests that decide (and generated tests that lie), secrets and dependencies
  (package hallucination), refactor with AI, bounded agents in a sandbox, MCP / tool use, integrate a model into a
  product (RAG over the knowledge base, evaluation, cost), AI governance in PRs. One step "new this month" (available 3
  days ago). Keep step ids stable where a step stays (step-dev-assistant, step-dev-revue, step-dev-contexte,
  step-dev-tests…) and fix every progress row that points to a removed step (assertSeedConsistent must pass).
- Login: add the code `F-4096` → Laure Brunet (gender "F", userId "user-laure") in content.ts PEOPLE and in DEMO_CODES, so
  the access-code login opens her. Walk the onboarding code path for the dev role by reading the screens
  (src/components/screens/*, src/app/{cartes,quiz,analyse,parcours,pret}/**): if anything is marketing-only (quiz
  questions, analysis copy, modules), add the dev equivalent in content.ts with the same shape, French, about AI for
  developers. Don't restyle anything.
- DEMO_PROFILE_IDS: add "user-laure" after "user-nora".
- LOG line: "Sun · REQUEST → Youssef: code F-4096 opens Laure Brunet (La Développeuse); dev onboarding content added in
  content.ts by Lane B, please review".
Check: tsc + eslint on your files; run the JSON generation; a react-server tsx script that prints getRoadmapForUser("user-laure")
statuses and getEmployeeOverview level (delete it after).
```

---

## After the agents (Opus): rebuild kb.json, restart, pre-generate Laure's lesson on her in-progress step and Nora's GEO lesson
again on the new base (`scripts/pregen-sessions.ts`), test both in the browser, commit, push, PR.
