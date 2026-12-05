# Plan: the team's single source of truth

Arena 1 · Education of tomorrow · track "Se former et se reconvertir tout au long de la vie".
Team: Youssef (`the-ysnoussi`, captain), Ali (`alichelly37`), Siwar (`SiwarJerbii`).
Claude writes the code; each of us drives a Claude session in our own lane (below).
**Read this file before starting anything.** Each lane works on its own branch (`design`, `engine`, `pitch`) and merges into `main` through a pull request with a green build. Rules: `CLAUDE.md`, "Working together". Any change to the plan goes here, plus one line in `docs/LOG.md`.

> **v2 (Sat, Ali + Youssef agreed):** the product is now three windows per role (feed, roadmap, tutor), four access
> levels (admin, supplier, HR, employee), and a real Postgres database. The old core module « L'IA exécute, toi tu décides »
> is replaced. Ali's lane now also owns the app's page structure (section 6).

---

## 1. The product in one breath
**AI changes every job, every week. We keep each employee ahead of it, inside their own company's context.**

The company deploys the platform for all its employees. Each employee gets three windows, built around their role:

| Window | Route | What it is | Question it answers |
|---|---|---|---|
| **Le fil** (feed) | `/app/fil` | A small daily blog for their field: trending skills, repos, prompts, tools, real projects shipped in that field | "What's new in my job today?" |
| **Ma carte** (roadmap) | `/app/carte` | A tree of skills for their field: done, available, locked, and **new steps that unlock as the field moves** | "Where am I, what do I learn next?" |
| **Le tuteur** (tutor) | `/app/tuteur` | An AI tutor that knows the company (objectives, workflows, stack), the role, the employee's onboarding survey and progress | "How do I apply this here, in my company?" |

- **Buyer:** the company (HR / L&D). **User:** every employee.
- **Scope:** all skills, not only AI skills. The common thread: the skills that keep a human valuable when AI executes
  (judgment, briefing, verifying, client context, decision), plus the new tools and practices of the field.

### Access levels
| Level | Who | Can do |
|---|---|---|
| **admin** | Us, platform owners | **Everything**: every area below, every company, users and access levels |
| **supplier** (fournisseur) | Our FDE / content team | **Sets up each company** (objectives, roles, workflows, stack, AI provider) = the FDE's work · **publishes feed items** per field · **adds roadmap steps and lessons** per field |
| **hr** | HR / L&D inside a client company | Follows the progress of every employee **of their company**: team overview, gaps, who is ahead / behind, one employee's detail |
| **employee** | Every employee of a client company | The three windows + the onboarding survey. Sees only their own data |

### Business model
1. **A forward deployed engineer (FDE) goes into the company,** learns how it works (roles, processes, tools, goals) and
   **configures the platform** (as a `supplier` user): roles, objectives, workflows, stack.
2. **The company powers the platform with its own AI:** its own API keys (Claude, OpenAI, Mistral…) **or local /
   on-premise models**. Sovereignty: company data never has to leave its infrastructure; the company controls its AI costs.
3. **We get paid for:** the **installation and configuration** (FDE mission), then a recurring **maintenance** fee (the daily
   feed, new roadmap steps and lessons as each field evolves, platform updates) and **customer service / support**.
   We resell no AI usage; our margin is the service and the content.
- **Our line:** « Ton métier évolue. Ta carte aussi. » / « L'IA exécute. Toi, tu décides. »

Product name: **to find together** (short, French-friendly, not "AI-something").

## 2. Key concepts (the data model)
- **Company**: name, sector, objectives, stack (tools), workflows. Set up once by the supplier (FDE).
- **Field**: a shared job area (Marketing, Développement, Conseil, Commercial, Opérations…). **Feed items, roadmap steps
  and lessons belong to a field**, so one update reaches that field in every client company.
- **Company role**: a job title at one company ("Chargée de marketing" at Halden & Rocher). Points to a field, adds the
  company's own workflows and tools. Carries the card info from the style guide: `family` (creatifs | tech | conseil | terrain)
  and `card` (title, imageKey).
- **User**: access level (admin | supplier | hr | employee), company (none for admin / supplier), company role (employees).
- **Survey response**: the employee's onboarding answers (experience, tools, goals, comfort with AI). Feeds the tutor and
  sets where they start on the roadmap.
- **Feed item**: field, kind (skill · repo · prompt · tool · project · news), title, summary, source URL, publish date, tags.
  May point to a roadmap step it introduced.
- **Roadmap step**: field, title, description, parent steps (the tree), the date it became available, its lessons.
- **Lesson**: belongs to a step; kind demo | case | tutorial; written by a supplier.
- **Progress**: one row per (user, step): locked | available | in_progress | done, completion date, score (0–1 = mastery).
  The employee's **level (1–5)** and per-skill mastery are computed from it (drives the card colouring and the HR deck).
- **Tutor conversation**: messages between the employee and the tutor.

**How "new things" spread:** a supplier publishes a feed item in Marketing → it can create a new roadmap step → the step
unlocks for every Marketing employee in every client company → the tutor knows it → HR sees who took it on.

## 3. The demo world
- **Company (fictional):** a top-tier consulting firm, **Halden & Rocher Conseil**. Never a real firm's name, logo or branding.
- **Demo employee:** Inès, **Chargée de marketing** (field Marketing, family Créatifs, card « La Marketeuse »).
- **Pre-configured by our FDE:** objectives ("win more mid-market clients", "launch the AI-transformation offer"),
  roles (Consultant, Marketing, Dev, Sales, Ops), workflows, stack.
- **Other employees are seeded** (varied progress) so the HR view looks alive.

## 4. What we build (MVP, in priority order)
| # | Piece | Demo-critical |
|---|---|---|
| 1 | Data model + Postgres + seed + mock JSON + `types.ts` | ✅ |
| 2 | Demo login (profile picker) + server-side access checks for the 4 levels | ✅ |
| 3 | **Le fil**: the field's feed (seeded + published by suppliers) | ✅ |
| 4 | **Ma carte**: the roadmap tree, progress, step panel with lessons | ✅ |
| 5 | **Le tuteur**: chat with a system prompt built from company + role + survey + progress + latest feed | ✅✅ |
| 6 | **Supplier console**: company setup, publish a feed item, add a roadmap step + lesson (the live demo moment) | ✅ |
| 7 | **HR view**: team overview, gaps, one employee | ✅ |
| 8 | Onboarding survey | ✅ |
| 9 | `/pitch` page (Siwar) with the embedded demo video and subtitles | ✅ |
| — | Automatic feed intake from APIs (GitHub trending, Hugging Face, Hacker News, Product Hunt, arXiv…) + AI summaries | later |
| — | Dashboards / data-viz, real auth, admin user management UI | later |

## 5. The 2-minute demo (battle) and 5 minutes (final)
Battle = **1 min problem + solution, then 2 min demo**. Final = 5 min pitch + demo, then 5 min of questions. No sound.
1. (0:00) Inès opens **Le fil**: today's Marketing news.
2. (0:25) **Ma carte**: her tree, what's done, what's next.
3. (0:50) **Live:** in the **supplier** view we publish a new item ("nouvel outil X pour les campagnes"). Back on Inès:
   it appears in her feed and **a new step unlocks on her map** (animated). *The wow moment.*
4. (1:20) **Le tuteur**: "Comment je l'utilise ici ?" → the answer cites the firm's objectives, its stack and her level.
5. (1:45) **HR view**: her progress, the team's gaps.

The tutor uses **cached answers as a fallback** so the demo never dies on stage, plus one live call to prove it's real.

## 6. Tech (shared conventions, read before coding)
- `app/`: Next.js 16.5 (App Router, TS, Tailwind 4, Framer Motion). **Read `app/AGENTS.md`**, and the docs in
  `app/node_modules/next/dist/docs/` before writing code. Known differences: `middleware` is now **`proxy.ts`**;
  `cacheComponents: true` is on, so anything reading cookies / the database must sit under `<Suspense>` (see
  `docs/app/getting-started/caching.md`).
- **Database:** Postgres on Railway, **Drizzle ORM** (`drizzle-orm` + `postgres`), schema in `app/src/lib/db/schema.ts`,
  `drizzle-kit push` for the hackathon (no migration history). `DATABASE_URL` in Vercel + local `app/.env.local`, never in git.
- **Mock mode:** `app/src/data/mock/` holds the same seed data as JSON. If `DATABASE_URL` is missing, the data layer reads
  the mocks, so Lane A can build every screen without a database.
- **Demo login:** `/` lists demo profiles; picking one sets a signed, httpOnly session cookie (HMAC, `SESSION_SECRET`).
  No passwords for the demo. Every page and route checks the access level **on the server**.
- **AI is pluggable (it's the business model):** all AI calls go through **one provider layer** (`app/src/lib/ai/`), never
  straight to an SDK from a page. Provider chosen by config: Claude (default, latest model), any OpenAI-compatible API, or a
  **local model** (Ollama / vLLM at a company URL). Env: `AI_PROVIDER`, `AI_API_KEY`, `AI_BASE_URL`, `AI_MODEL`.
  Server route handlers only.
- **Ship Clean bonus:** zod on every input, access checks on every route, rate limit on AI routes, security headers, no
  secrets client-side, no `dangerouslySetInnerHTML` with AI output, `npm audit` clean. We say it on stage.
- French UI, English code, comments and commits.

### Pages
```
/                         demo profile picker (Employé · RH · Fournisseur · Admin)
/onboarding               employee survey (first visit only)
/app                      employee: redirects to /app/fil
  /app/fil                  the feed of their field
  /app/carte                the roadmap tree + step panel with lessons
  /app/tuteur               chat with the tutor
/rh                       HR: team overview, gaps, ranking (own company only)
  /rh/employes/[id]         one employee
/fournisseur              supplier console
  /fournisseur/entreprises      companies + setup (objectives, roles, workflows, stack, AI provider)
  /fournisseur/fil              publish a feed item for a field
  /fournisseur/carte            add roadmap steps and lessons for a field
/admin                    admin: overview, users and access levels, links into every area
/pitch                    Siwar
/api/...                  server routes
```
Admin can open every area. Supplier: `/fournisseur`. HR: `/rh`. Employee: `/onboarding` + `/app`.

## 7. Lanes (who drives what)
- **Lane A: Design of the platform, Youssef.** Everything the user *sees*: art direction and style guide, Higgsfield art,
  the visual components, layout, motion, French copy on screen. Restyles the pages Lane B scaffolds.
- **Lane B: Engine + app structure, Ali.** The data model and database, seed and mocks, `types.ts`, demo login and access
  levels, **the page structure** (routes, layouts' data loading, guards, server actions, plain placeholder markup), the AI
  provider layer, the tutor and its system prompt, the feed / roadmap / progress logic, API routes, Ship Clean.
- **Lane C: Story, market and pitch, Siwar.** Competitor teardown, business plan (FDE, installation, maintenance, support,
  sovereignty), market numbers, the `/pitch` page content, demo video with subtitles, jury Q&A answers.

### The contract between design and engine
1. **`app/src/lib/types.ts`** (Lane B owns it) defines the shapes every screen uses. Changing it = say it in the chat + one
   line in `docs/LOG.md`, and merge to `main` right away.
2. **Page files are thin.** Lane B's `page.tsx` loads data on the server and renders components from
   `app/src/components/<area>/` with typed props. Lane A owns those components and restyles freely without touching data code.
   Until Lane A's component exists, Lane B puts a plain placeholder component there (`app/src/components/<area>/*.tsx`,
   marked `// placeholder: Lane A restyles`); Lane A takes it over from then on.

### Folder ownership (so sessions never edit the same file)
| Path | Owner |
|---|---|
| `app/src/components/**`, `app/src/app/globals.css`, `app/public/`, `design/`, `docs/design/` | **Lane A (Youssef)** |
| `app/src/app/**/page.tsx`, `layout.tsx` of the areas, `loading.tsx`, `forbidden.tsx` (except `pitch/`), `app/src/app/api/`, `app/src/proxy.ts`, `app/src/lib/**` (incl. `types.ts`, `db/`, `ai/`, `engine/`, `auth/`), `app/src/data/`, `app/drizzle.config.ts`, `docs/engine/` | **Lane B (Ali)** |
| `app/src/app/pitch/` (content), `docs/pitch/`, `docs/research/`, `docs/business/` | **Lane C (Siwar)** |
| `app/package.json`, `app/next.config.ts`, `app/src/app/layout.tsx` (root) | Ask in the chat first, one person at a time |

Design is a **gate for everyone**: no screen ships before it matches the style guide (CLAUDE.md design rules).

## 8. Timeline
| When | Milestone |
|---|---|
| Sat 12:00 | Team + theme locked (done) |
| Sat 13:30 | Mentors round #1: test the pitch line + the three windows |
| Sat 15:00 | Pitch training (Kate): at least one of us attends, notes in `docs/pitch/` |
| Sat 16:00 | Art direction chosen (done) |
| Sat 17:00 | Diag n'Grow × CybeDefend "Ship clean" workshop: Ali (Lane B) attends |
| **Sat 18:00** | **Checkpoint: the whole demo path works end to end on Vercel (ugly is OK)** |
| Sat night | Design pass on every screen; HR view real; `/pitch` v1 |
| Sun 10:00 | Feature freeze on scope; copy final; demo rehearsed |
| Sun 10:00–12:00 | **Captain registers for battles on /battles** |
| Sun 12:00 | **Backup demo video recorded (subtitled), embedded in /pitch** |
| Sun 14:30 | Freeze: fixes only. Links on the team page |
| **Sun 15:00** | **Submission closes** |

## 9. Open decisions
- [ ] Product name
- [ ] Does the onboarding survey also include a quick level check, or only collect the profile?
- [ ] Siwar confirms Lane C
- [x] ~~Art direction~~ → "Le Jeu des Métiers" (style guide)
- [x] ~~Seeded JSON vs Postgres~~ → Postgres (Railway) + Drizzle, with mock mode
- [x] ~~Core module~~ → replaced by feed + roadmap + tutor
- [x] ~~Who owns the page structure~~ → Lane B (Ali); Lane A owns the components and the look
