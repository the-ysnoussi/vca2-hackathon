# Decision log
One line per decision: `Sat 10:12 · decision · why`.

Sat · Theme: Arena 1 Education of tomorrow · team choice
Sat · Product pivot: B2B continuous training platform per role (keep employees valuable as AI executes) · team decision
Sat · Demo: fictional consulting firm, Marketing role, HR sees progress · jury relatability
Sat · Paid model: FDE setup per company + per-seat subscription · team decision
Sat · Siwar (SiwarJerbii) joins: 3 members, Arena 1 registered
Sat · Lanes: Youssef = design of the platform · Ali = learning engine (courses, use cases, modules from the profile) · Siwar = pitch/market (to confirm) · contract = app/src/lib/types.ts
Sat · Business model: FDE installs and configures per company; company brings its own AI keys or local models (sovereignty); we charge installation + maintenance + support
Sat · Git: one branch per lane (design/engine/pitch), main = live demo, merge via PR with green build check
Sat · Art direction A chosen: hand-coloured woodcut tarot deck "Le Jeu des Métiers" (docs/design/style-guide.md) · Youssef
Sat · Roles are card classes: Marketing = Le Héraut, Dev = L'Artificier, Conseil = La Stratège, Sales = Le Marchand, Ops = Le Bâtisseur, RH = La Gardienne
Sat · Progress = level I–V (Roman numeral) + the card gets hand-coloured as skills are mastered; new month = new empty slot
REQUEST → Ali: in types.ts, give Role a `card` ({ title, numeral/level, imageKey }) and EmployeeProfile a `level` (1–5) + per-skill mastery (0–1), so the card colouring and the HR deck can be driven by the engine
Sat · Art direction FINAL: faceted 16personalities-style characters doing their real job × clean antique tarot frame, one colour per role family (style guide rewritten) · replaces the woodcut direction
Sat · Card names are the real jobs (La Marketeuse, Le Développeur, La Consultante…), families: Créatifs yellow, Tech violet, Conseil green, Terrain blue
REQUEST → Ali (updated): Role needs `family` ('creatifs'|'tech'|'conseil'|'terrain'), `card` ({ title, imageKey }); EmployeeProfile needs `level` (1–5) and per-skill mastery (0–1)
Sat · PLAN v2 (Ali + Youssef): product = 3 windows per role: Le fil (daily field feed), Ma carte (roadmap tree, steps unlock as the field moves), Le tuteur (AI tutor with company + role + survey context) · old core module dropped
Sat · Access levels: admin (everything) · supplier/fournisseur (FDE: company setup, publishes feed items, roadmap steps, lessons per field) · hr (own company's progress) · employee
Sat · Data: Postgres on Railway + Drizzle, mock-mode fallback from app/src/data/mock when DATABASE_URL is missing · several roles write live data
Sat · Ownership: Lane B (Ali) now owns page structure (routes, data loading, guards); Lane A owns components + look; pages stay thin and render app/src/components/<area>/
Sat · Youssef's type requests (Role.family, Role.card, level 1–5, per-skill mastery) go into types.ts v1
Sat · Contract v1 on engine: lib/types.ts (4 access levels, Field, CompanyRole.family/card, EmployeeOverview.level/skills), db schema, DataStore, engine/auth/AI signatures
Sat · Wave 1 merged on engine: full demo path works in mock mode (publish as supplier → item in Inès's feed + new step on her map → tutor answers with company context → HR table)
Sat · Wave 2.1: KB of Halden & Rocher (26 docs, follows the pitch dataset) · agents run on the local Claude CLI (AI_PROVIDER=claude-cli, dev only) · real feed: npx tsx --conditions=react-server scripts/ingest-feed.ts (19/59 kept) · tutor architecture proposed in docs/engine/tutor-architecture.md, waiting for Ali
Sat · types.ts changed: FeedItem.sourceId (optional), FeedInteraction/FeedView, LessonPlan/GradeResult/LessonAttempt, CurriculumProposal · Lane A: the feed screen contract is app/src/components/feed/types.ts
Sat 20:30 · Wave 2.2 integrated: Nora (dataset) is the demo employee · social feed (star/save/follow) · Ma leçon generated live (~60 s) + grading (~25 s) · AI proposals approved by the supplier · tutor v2 · C10 (daily cron + more varied sources) not done yet: cut by the subscription limit
Sat 21:00 · C10 done: daily refresh (app/vercel.json cron 05:00 UTC + .github/workflows/feed-daily.yml), 38 sources, kind quotas, prompts à essayer · 3 lessons pre-generated for Nora
