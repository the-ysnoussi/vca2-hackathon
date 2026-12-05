# Lane B, wave 2.2: agent prompts

Approved by Ali (Sat): the agent architecture (`docs/engine/tutor-architecture.md`), the switch to the dataset's people
(demo employee **Nora Nguyen**), and a **social feed**: LinkedIn-like posts where the employee can **star** a post, **save it
for later**, and **follow a source**; refreshed **automatically every day**, as **varied** as possible.

Everyone reads first: `docs/engine/agent-prompts.md` § "Shared rules" (binding), the top of `docs/engine/agent-prompts-wave2.md`
(no code from earlier projects; `npx tsx --conditions=react-server` for scripts; the pitch dataset via `git show origin/pitch:…`),
`docs/engine/tutor-architecture.md`, then your section below.

Contract (wave 2.2.0, done by Opus; read, don't edit unless your section says so):
`app/src/lib/types.ts` (FeedItem.sourceId, FeedInteraction, FeedView, LessonPlan, GradeResult, LessonAttempt, CurriculumProposal),
`app/src/lib/data/store.ts` (new methods; both stores implement them in mock-extra.ts / db-extra.ts),
`app/src/lib/db/schema.ts`, signatures in `app/src/lib/kb/index.ts`, `app/src/lib/engine/{context,lessons,curriculum,feed-view}.ts`,
`app/src/components/feed/types.ts`, the agent runner `app/src/lib/agents/{run,registry,types}.ts`, `app/src/lib/ai/index.ts`.

**Fixed ids after C7:** demo employee `user-nora` (Nora Nguyen, Chargé·e de marketing, survey done), employee without survey
`user-clement` (Clément Brunet, Alternant·e marketing), HR `user-clara` (Clara Perret), supplier `user-malik`, admin `user-admin`.
Company id stays `co-halden-rocher`. Company role ids are `role-<dataset role id>` (e.g. `role-marketing`, `role-marketing_head`).
Use these ids in tests and fixtures even if the seed isn't switched yet when you start.

---

## C2: KB loader + learner context builder
```
TASK C2. Your files: app/src/lib/kb/** (implement index.ts, keep signatures), app/scripts/build-kb.ts, app/src/data/kb/kb.json
(generated), app/src/lib/engine/context.ts (implement, keep signatures).
- build-kb.ts: parse every app/src/data/kb/halden-rocher/*.md (YAML frontmatter as specified in agent-prompts-wave2.md C1; a
  small parser, no new package), skip index.md, write kb.json (KbDoc[]). lib/kb/index.ts imports kb.json.
- searchKb: split docs into ## sections; score = tag matches ×3 + title matches ×2 + keyword overlap (accent-insensitive,
  French stopwords removed, simple plural stripping) + role boost (+2 when opts.roles intersects doc.roles) + department boost;
  return top k (default 6) hits.
- buildLearnerContext(userId, topic): uses getStore(), the engine (getEmployeeOverview, getRoadmapForUser, getFeedForUser) and
  the company data files app/src/data/company/roles.json and workflows.json (C7 copies them from the pitch dataset in
  parallel; if absent when you test, read them with git show and fall back gracefully in code when the file is missing is NOT
  allowed: import them; coordinate by creating the folder only if it doesn't exist and tell Opus). Map CompanyRole.id
  "role-<x>" → dataset role "<x>" to get tasks (task_fr + time_share) and the workflow steps whose owner_role is <x>.
  Sections, in French, each with a header line like "## Entreprise", "## Passages de la base de connaissances (id: …)",
  "## L'apprenant·e", "## Ses tâches", "## Ses étapes de workflow", "## Son parcours", "## Le sujet", "## Le fil récent":
  company card (name, sector, positioning in 2 lines, objectives, offers names) · top KB hits for the topic (query = step
  title + description, or feed item title + summary, or the query; roles = the learner's dataset role) · learner (name, role,
  level, survey answers inside <reponses_employe>…</reponses_employe>, strip "<" ">" from free text) · tasks with % · owned
  workflow steps (workflow name › step name, inputs → outputs) · progress (done / in progress titles, last 3 grades from
  store.listAttempts) · the step (title, description, linked feed items with URLs) or the feed item · 5 latest feed items
  (title, source, URL). Budget ≈ 6000 tokens (≈ 4 chars/token): trim KB hits from the lowest score, then older feed.
- Check: tsc + eslint; run build-kb.ts; a throwaway script prints buildLearnerContext("user-nora", { stepId: <a marketing step>
  }) is not possible outside Next if it imports server-only modules: use `npx tsx --conditions=react-server`. Paste the first 60
  lines and the token estimate in your report.
```

## C5: lesson-architect + grader + « Ma leçon »
```
TASK C5. Your files: app/src/lib/engine/lessons.ts (implement, keep signatures), app/src/lib/agents/prompts/lesson-architect.ts,
app/src/lib/agents/prompts/grader.ts, app/src/lib/engine/lesson-schemas.ts (zod schemas of the agents' JSON outputs),
app/src/data/lessons/pregenerated.json (create as [] ; filled later), app/scripts/pregen-lessons.ts,
app/src/app/app/carte/[stepId]/lecon/** (page, actions, loading), app/src/components/lesson/** (placeholder components,
`// placeholder: Lane A restyles`). In app/src/components/app/RoadmapView.tsx ONLY add a link « Ma leçon » in the step panel.
- lesson-architect prompt (French, `export const fragments: string[]`): the job (build ONE lesson for THIS learner from the
  context), the method (from tutor-architecture.md: hook = a prediction on their real situation, explain short with feed
  sources, example on Halden & Rocher material, exercise inside one of THEIR workflow steps with a deliverable they really
  produce, check = one retrieval question for later), depth by survey (novice: example before exercise and more scaffolding;
  expert: shorter explain, harder exercise), the rubric (3–4 criteria from brand voice, AI policy, the objective), grounding
  (company facts only from <contexte>; cite feed items by URL; never invent client names or figures), length (8–15 min),
  and the exact JSON shape of LessonPlan minus id/userId/stepId/model/generatedAt, with one compact example.
- grader prompt: grade the answer against each rubric criterion (0–1, a one-sentence comment), 1–3 strengths, 1–3 fixes that
  QUOTE the learner's text and say what to do instead, the next move, mastery (0–1: ≥ 0.8 only if every criterion ≥ 0.7);
  firm and kind, tutoiement, no flattery; JSON only.
- lessons.ts: access = employee on a step of their own field that is available / in progress / done (admin allowed);
  getLesson = store.getGeneratedLesson ?? pregenerated.json match (same userId + stepId); generateLesson = buildLearnerContext
  (C2) + runJsonAgent("lesson-architect", { step }, schema, { contextAppendix }) → LessonPlan (id lesson-…, model =
  modelForTier("smart")) → store.saveGeneratedLesson; submitExercise = zod (answer 20..4000 chars) + lesson required +
  runJsonAgent("grader", { exercise, rubric, answer }, schema, { contextAppendix: brand voice + AI policy KB hits }) →
  store.addAttempt → engine.setStepProgress(stepId, mastery ≥ 0.8 ? "done" : "in_progress") and keep the score. Map
  failures to EngineError("invalid"| "forbidden"| "not_found") or a typed AiUnavailableError the page turns into French.
- Page /app/carte/[stepId]/lecon: requireAccess(["employee"]); no lesson yet → a button « Préparer ma leçon » (server action,
  pending state "Ta leçon se prépare… (30 à 60 s)"); lesson → objective, « Pourquoi pour toi », sections in order (hook with
  a textarea « Ta prédiction » kept client-side, explain, example, exercise with the deliverable and a form to hand it in,
  check), sources with links; after submit → the grade (scores per criterion, strengths, fixes quoting their text, next move).
  « Regénérer » for admin only.
- pregen-lessons.ts (`npx tsx --conditions=react-server scripts/pregen-lessons.ts --user user-nora --steps a,b,c`): generates
  and writes the lessons into pregenerated.json (merge by userId+stepId). Don't run it (Opus does after C2/C7 land).
- Check: tsc + eslint. Run the lesson-architect once for real ONLY if C2's buildLearnerContext works when you finish (else say so).
```

## C6: curriculum-scout + proposals + tutor v2
```
TASK C6. Your files: app/src/lib/engine/curriculum.ts (implement, keep signatures), app/src/lib/agents/prompts/curriculum-scout.ts,
app/src/lib/agents/prompts/tutor.ts, app/src/lib/engine/tutor/** (rewrite to v2), app/src/app/api/tutor/route.ts,
app/src/app/fournisseur/propositions/** (page, actions, loading), app/src/components/fournisseur/Proposals.tsx (placeholder).
In app/src/app/fournisseur/layout.tsx and app/src/components/fournisseur/ConsoleHome.tsx ONLY add the « Propositions de l'IA » link.
- curriculum-scout prompt: input = the field's last 14 days of feed items (id, title, summary, kind, URL) + the roadmap (id,
  title, description, depth, parents) + company objectives; output 0–3 proposals {title, description, parentIds (existing step
  ids only), feedItemIds (≥ 2 from the input), whyNow}; propose only what is genuinely new in the field and missing from the
  roadmap; no duplicates of existing steps (say none rather than invent); French, concrete titles a marketer understands.
- curriculum.ts: supplier|admin; run = gather inputs → runJsonAgent → validate ids exist (drop invalid) → store.createProposal;
  decide approve = engine.addRoadmapStep (with edits) → store.updateProposal(approved, decidedBy, decidedAt, createdStepId) and
  link the cited feed items' stepId? NO (keep feed items unchanged); reject = updateProposal(rejected).
- /fournisseur/propositions: field picker (default marketing), « Lancer l'analyse du fil » (server action, pending text "L'IA lit le
  fil de la semaine…"), pending proposals as cards: title, description, parents, cited feed items (links), whyNow, buttons
  « Valider et publier » / « Écarter », decided ones listed below.
- Tutor v2: the system prompt = composeSystemPrompt("tutor", learnerContext.text) where the tutor fragments (prompts/tutor.ts) hold:
  who you are (tutor of <company> for this learner), the coaching method (attempt before explaining, a hint ladder: question →
  hint → partial example → full answer only when asked twice, never write their deliverable for them, name a wrong answer
  plainly and kindly, one question at a time, short answers, end with one next action), using the active lesson when the
  learner has one for the step in question, citing feed items by URL, company facts only from the context, saying plainly
  when something is outside the context. Context = buildLearnerContext(userId, { query: message }) (C2). Keep the route's
  contract (POST { message } → streamed text/plain), rate limit, history, saving messages, and the fallback (update its
  wording to v2; remove any hardcoded learner names). Model = modelForTier("smart") through ChatOptions.model.
- Check: tsc + eslint; run the scout once for real if C2 is done (else a dry run printing the composed input); paste output.
```

## C7: switch the demo world to the dataset's people
```
TASK C7. Your files: app/src/data/seed-data.ts, app/src/data/mock/*.json (regenerate), app/scripts/seed.ts,
app/src/data/company/roles.json + workflows.json (copy verbatim from git show origin/pitch:docs/research/data250/…),
app/src/lib/auth/index.ts (ONLY the DEMO_PROFILE_IDS list and its comments).
- Read the KB (app/src/data/kb/halden-rocher/*.md, especially co-objectives-2027, co-org-and-people, mkt-team, mkt-stack,
  mkt-workflow-*, mkt-channels-and-kpis) and make the seed agree with it and with the dataset:
  company (keep id co-halden-rocher; sector, objectives, stack, workflows = wf-content, wf-events, wf-leads, wf-mission, wf-sales
  with the KB's descriptions), company roles with ids role-<dataset role id> for: marketing_head, marketing, marketing_intern
  (field marketing, family creatifs; cards « La Responsable marketing », « La Marketeuse », « L'Alternant·e marketing »… pick
  natural French card names matching style guide §3), plus consultant (conseil), bd (commercial), dev (developpement), pmo
  (operations), hr? NO role for HR users (access hr, roleId null).
- Users = real dataset people: the 8 of Marketing & Communication (Léa Marchand as employee with role-marketing_head, Valentin,
  Hélène, Victor, Nora, Mathis with role-marketing, Clément and Maya with role-marketing_intern), plus 6–8 dataset people from
  other departments (consultants, business developers, a developer, a PMO) so HR sees several fields; HR = Clara Perret
  (user-clara); supplier Malik Benali (user-malik, ours, no company); admin user-admin. Ids user-<firstname> lowercase without
  accents (user-nora, user-clement, user-helene…), emails firstname.lastname@halden-rocher.example. DEMO_PROFILE_IDS =
  ["user-nora", "user-clement", "user-clara", "user-malik", "user-admin"].
- Nora (the hero): survey done (answers fit the KB: 5 years at the firm, owns newsletter + LinkedIn company page per mkt-team),
  ~40% of the marketing roadmap done, one step in progress, done/available/locked mix; Clément: no survey; the rest varied
  (two ahead, two behind) so the HR view tells a story; tutor history for Nora rewritten around her real tasks (6 messages).
- Keep the roadmap, lessons and seed feed (fix any text mentioning old names or the old workflows). Keep assertSeedConsistent.
- seed.ts: also clear the new tables (feed_interactions, source_follows, generated_lessons, lesson_attempts, curriculum_proposals)
  before inserting; regenerate the mock JSON (`npx tsx scripts/seed.ts --json`).
- Check: tsc + eslint; run the JSON generation; grep the whole app/src for "Inès", "user-ines", "Claire", "user-claire",
  "user-hugo", "Camille Fournier", "Thomas Girard" and list any left outside your files (Opus fixes them).
```

## C8: social feed: engine, actions, page
```
TASK C8. Your files: app/src/lib/engine/feed-view.ts (implement, keep signatures), app/src/app/app/fil/** (page.tsx,
actions.ts, loading.tsx). NOT app/src/components/** (C9 builds the UI against app/src/components/feed/types.ts in parallel).
- getFeedView: the user's field (via role) → store.listFeed(field, { limit: 120 }) → interactions (store.listFeedInteractions),
  followed sources (store.listFollowedSources), star counts among the user's company employees (store.countStars) →
  FeedEntryView[]. Filters: saved / starred / following (items whose sourceId is followed) / kind / sourceId. Ranking for
  "all": newest first by day, and inside a day: followed sources first, then items with more stars, then trust; never two
  items of the same source in a row when avoidable (variety). counts for each filter; sources = distinct sourceIds of the
  field's feed with names (from lib/feed/sources.ts allSources(); items without sourceId are "Équipe contenu", not followable);
  lastUpdatedAt = newest publishedAt among items with sourceId.
- toggleStar / toggleSave: actor must be the employee (admin allowed) and the item in their field; flip and return the entry.
  setSourceFollow: the source must exist in allSources() and appear in the user's field feed.
- actions.ts ("use server"): toggleStarAction(feedItemId), toggleSaveAction(feedItemId), setFollowAction(sourceId, follow) →
  requireAccess(["employee"]), zod ids, call the engine, revalidatePath("/app/fil"), return FeedActionResult with French errors.
- page.tsx: requireAccess, parse searchParams (filtre, type, source; zod, unknown → default), getFeedView + getEmployeeOverview
  + company name → render <FeedScreen view me current actions /> from "@/components/feed/FeedScreen" (C9 creates it; until it
  exists tsc fails on that import: that's expected, say it in the report). Keep it under <Suspense> (cacheComponents).
- Check: tsc + eslint on your files; a throwaway react-server tsx script calling getFeedView for user-nora (or user-ines if C7
  isn't done) with each filter; paste counts.
```

## C9: the social feed UI
```
TASK C9. Your files: app/src/components/feed/** (except types.ts, which is the contract). Read docs/design/style-guide.md fully
(binding: palette, Red Hat Display + Inter, IM Fell English SC only for card titles/numerals, white page, mist bands, pill
buttons, motion ease cubic-bezier(.2,.8,.2,1) 250–600 ms, no emoji icons, no stock icon sets, no generic shadcn look),
CLAUDE.md "Non-negotiable design rules", and app/src/components/feed/types.ts.
Build FeedScreen (export function FeedScreen(props: FeedScreenProps)) as a social feed people already know (LinkedIn), done
in our world. Effort: solid but quick; Lane A will polish it later.
Layout (desktop ≥ 1024px: three columns 280 / 1fr (max 600) / 300; tablet: hide the right rail into a filter row; mobile:
single column, filters as a horizontal scroll of pills under the header):
- Left rail: "ma carte" mini: a small antique-card frame (card paper #FBF8F1, thin double ink border, corner notches done with
  CSS) with the card title in IM Fell English SC, the level as a Roman numeral, name, role, company; below it the filter list
  (Tout le fil · Enregistrés (n) · Étoilés (n) · Sources suivies (n)) as links with the active one marked.
- Center: header « Le fil » + « Mis à jour <relative time> » + kind chips (Tout, Actus, Compétences, Outils, Prompts, Dépôts,
  Projets) as links; then posts. A post card: source avatar (a monogram in a circle tinted with the family tint #FBF5E4, ink
  initials), source name + « Suivre » / « Suivi » toggle (text button), relative date, a kind label; the title (Red Hat Display
  700, 19–20px); the summary (Inter 16px, ink soft); the « Pour toi » callout = the item body after "Pourquoi ça compte : "
  (a 3px left rule in Créatifs yellow #D79A1E, label « Pour toi » small caps); prompt items show the prompt in a quiet
  monospace block with a « Copier le prompt » button; a link preview row (domain + « Lire l'article » ↗) opening in a new tab
  (rel noopener noreferrer); the action bar: ★ « Étoile » with the count of colleagues (« 3 collègues »), bookmark
  « Enregistrer » / « Enregistré », and nothing else (no like, no comment). Tags as small text after the summary.
- Right rail: « Tes sources » (sources with item counts and a Suivre/Suivi toggle, followed first), and a quiet note
  « Le fil se met à jour chaque matin à partir de N sources vérifiées. »
- Icons: draw tiny inline SVGs yourself (star outline/filled, bookmark outline/filled, arrow ↗, copy), 1.5px stroke, currentColor.
- Interactions: optimistic toggles with useOptimistic/useTransition, revert + a small inline French error on failure; the star
  fills with a short scale (200ms) and the count updates; respect prefers-reduced-motion; keyboard focus visible (2px ink
  outline offset); aria-pressed on toggles; buttons are <button>.
- Empty states (French, direct): Enregistrés vide → « Rien d'enregistré pour l'instant. Garde un post pour plus tard avec
  Enregistrer. » ; Sources suivies vide → « Tu ne suis aucune source. Suis-en une depuis un post. » ; no item for a kind →
  « Rien dans cette catégorie cette semaine. »
- Fonts: load Red Hat Display, Inter, IM Fell English SC with next/font/google in app/src/components/feed/fonts.ts and apply
  their className on the FeedScreen root (don't touch the root layout). Tailwind 4 utility classes + a few CSS variables on the
  root for the palette; no new packages.
- Check: tsc + eslint on your files. You can't run the dev server (shared); Opus will screenshot it. Keep the code tidy: one
  component per file (FeedScreen, FeedPost, PostActions, SourceAvatar, CardMini, FilterRail, SourcesRail, KindChips, icons).
```

## C10: daily, varied, automatic intake
```
TASK C10. Your files: app/src/lib/feed/** (including types.ts: you may extend EditedFeedEntry), app/src/lib/agents/prompts/feed-editor.ts,
app/scripts/ingest-feed.ts, app/src/data/feed/**, docs/engine/feed-sources.md, app/src/app/api/cron/feed/route.ts,
app/vercel.json, .github/workflows/feed-daily.yml, app/.env.example (add CRON_SECRET).
- Variety: add verified sources of new types (fetch each with curl first; keep only valid feeds with items in the last 30
  days): YouTube channel RSS (marketing / B2B / AI-for-marketing channels: https://www.youtube.com/feeds/videos.xml?channel_id=…),
  podcasts' RSS, Reddit RSS (r/marketing, r/SEO, r/content_marketing, r/LinkedInTips … `.rss` with a generic UA), Product Hunt's
  feed (tools), more French sources, B2B / consulting-marketing newsletters with RSS. Give each source a kindHint
  (news | skill | tool | repo | project | prompt | video | discussion) and use it in selection: per-run quotas so a run yields a
  mix (e.g. at most 40% news; at least 2 tools, 2 skills, 1 repo, 1 video or podcast, 1 discussion when available).
  If you add a FeedKind value that doesn't exist (video, discussion), DON'T: map videos/podcasts to "skill" or "news" and
  discussions to "news", and put the format in tags ("vidéo", "podcast", "discussion").
- Prompts: when an item teaches a technique, the editor may add `promptIdea` (a ready-to-use French prompt applying it to a
  consulting firm's marketing); ingestion turns it into an extra "prompt" FeedItem titled « Prompt à essayer : … », body = the
  prompt, sourceUrl = the original article, tags include "proposé par l'IA". Cap: 3 per run.
- Dedupe better: near-duplicates across and within sources (same story: title token Jaccard ≥ 0.5, or same canonical URL path);
  keep the higher-trust one. Also skip items whose URL already exists in ingested.json / the store.
- Every ingested FeedItem carries sourceId (the source's id). Patch the existing app/src/data/feed/ingested.json to add sourceId
  by matching sourceName to the sources list.
- Automation, two paths, both writing to Postgres (they need DATABASE_URL; in mock mode they only log):
  1) Vercel Cron: app/vercel.json crons [{ path: "/api/cron/feed", schedule: "0 5 * * *" }]; the route (GET) checks
     `Authorization: Bearer ${CRON_SECRET}`, runs fetch → select → edit with the configured AI provider; if no AI is available
     it runs a "light" mode (no AI: original title, excerpt as summary, kind from kindHint, tag "en anglais" for English
     sources, relevance from the keyword prefilter) so the feed still refreshes daily; writes new items through getStore()
     (createFeedItem); returns a JSON summary. Must finish under 60 s: cap items in light mode, skip AI mode if it would exceed.
  2) GitHub Actions: .github/workflows/feed-daily.yml, cron "0 5 * * *" + workflow_dispatch; Node 22; npm ci in app/; installs
     Claude Code (`npm i -g @anthropic-ai/claude-code`), runs `npx tsx --conditions=react-server scripts/ingest-feed.ts --db` with
     AI_PROVIDER=claude-cli and secrets CLAUDE_CODE_OAUTH_TOKEN (from `claude setup-token`) and DATABASE_URL; skips cleanly when
     a secret is missing. Document both in docs/engine/feed-sources.md (what to set, where).
- Check: tsc + eslint; run `ingest-feed.ts --no-ai` and paste the per-source summary + the kind mix of the selection; then run the
  AI mode with `AI_PROVIDER=claude-cli` for real with --limit 40 and paste the kept count per kind. Don't touch mock-store.ts.
```
