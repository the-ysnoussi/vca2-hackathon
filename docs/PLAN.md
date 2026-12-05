# Plan: the team's single source of truth

Arena 1 · Education of tomorrow · track "Se former et se reconvertir tout au long de la vie".
Team: Youssef (`the-ysnoussi`, captain), Ali (`alichelly37`), Siwar (`SiwarJerbii`).
Claude writes the code; each of us drives a Claude session in our own lane (below).
**Read this file before starting anything.** Each lane works on its own branch (`design`, `engine`, `pitch`) and merges into `main` through a pull request with a green build. Rules: `CLAUDE.md`, "Working together". Any change to the plan goes here, plus one line in `docs/LOG.md`.

---

## 1. The product in one breath
AI is taking over the execution part of every job. People are afraid of losing theirs.
**We make sure every employee stays valuable to their company:** a platform the company deploys
for all its employees that, for each role, measures where the person stands, builds a personal
training path, and keeps it up to date as the job changes.

- **Buyer:** the company (HR / L&D). **User:** every employee.

### Business model
1. **A forward deployed engineer (FDE) goes into the company,** learns how it works (roles, processes,
   tools, goals) and **configures the platform** to match: roles, objectives, the context of the use cases.
2. **The company powers the platform with its own AI:** its own API keys (Claude, OpenAI, Mistral…) **or
   local / on-premise models**. Sovereignty: company data never has to leave its infrastructure, and the
   company controls its AI costs and its choice of provider.
3. **We get paid for:** the **installation and configuration** (FDE mission), then a recurring **maintenance**
   fee (content and market updates, new roles, platform updates) and **customer service / support** fees.
   We resell no AI usage; our margin is the service and the product.
- **Our line:** « L'IA fait le travail d'exécution. On fait en sorte que tu restes celui qui apporte la valeur. »
- **Scope:** all skills, not only AI skills. The common thread: the skills that keep a human valuable
  when AI executes: judgment, briefing, verifying, client context, decision.

Product name: **to find together** (short, French-friendly, not "AI-something").

## 2. The demo world
- **Company (fictional):** a top-tier consulting firm, **Halden & Rocher Conseil** (placeholder name).
  We never use a real firm's name, logo or branding.
- **Demo role:** **Marketing**, a "Chargée de marketing" at the firm, because everyone in the jury understands it.
- **Pre-configured by our FDE:** the firm's objectives (e.g. "win more mid-market clients",
  "launch the AI-transformation offer"), roles (Consultant, Marketing, Dev, Sales, Ops), tools.
- **Other employees are seeded** so the HR dashboard looks alive.

## 3. What we build (MVP, in priority order)
| # | Piece | What it does | Demo-critical |
|---|---|---|---|
| 1 | **Role picker + profile** | Employee lands, picks their role (Marketing), and sees the company's objectives for that role | ✅ |
| 2 | **Skill check** | Short and shiny, measures the current level. **Format to decide together** (must be fun, fast, impressive in 2 min) | ✅ |
| 3 | **Personal path** | Generated from the skill check + role + company objectives: modules (demo, real case, tutorial), in order | ✅ |
| 4 | **Real hands-on module (the core)** | Real work inside the platform with real AI, graded with feedback. The jury will read this code | ✅✅ |
| 5 | **"Ça a changé ce mois-ci"** | A new module appears because the job evolved: shows the continuous update | ✅ |
| 6 | **HR dashboard** | Progress of each employee, team gaps, who is ahead / behind | ✅ |
| 7 | **`/pitch` page** | The presentation itself (no PC on stage: our URL opened on their computer), with the embedded demo video and subtitles | ✅ |
| — | Market comparison data | Kept light (a snapshot), not the essence for now | later |
| — | Real auth, multi-company admin, FDE config UI | Seeded / faked for the demo | later |

**Candidate for the core module (to validate):** « L'IA exécute, toi tu décides ». The AI produces
a marketing deliverable for a firm client (campaign brief, LinkedIn post, landing copy), with realistic
flaws: a wrong figure, an off-brand tone, a risky claim, a missed objective. The employee directs, spots,
fixes and decides. Claude grades the result against the company's objectives. This trains exactly
the value a human keeps, and it's real work, with real AI and a real grade.

## 4. The 2-minute demo (battle) and 5 minutes (final)
Battle = **1 min problem + solution, then 2 min demo**. Final = 5 min pitch + demo, then 5 min of questions. No sound.
1. (0:00) Employee opens the platform → picks **Marketing** → sees "your firm's objectives".
2. (0:20) Skill check (fast, shiny).
3. (0:45) Their path appears, built for them.
4. (1:00) The hands-on module: real AI work, decide, fix → graded live.
5. (1:40) Switch to **HR view**: their progress lands on the dashboard, next to the team.
6. (1:55) "Nouveau ce mois-ci" → the platform keeps them ahead.

The demo path uses **cached AI answers as a fallback** so it never dies on stage, plus one live call to prove it's real.

## 5. Tech (shared conventions, read before coding)
- `app/`: Next.js 16 (App Router, TS, Tailwind 4, Framer Motion). **Read `app/AGENTS.md`**: Next 16
  differs from what agents remember; check `app/node_modules/next/dist/docs/` before writing code.
- **AI is pluggable (it's the business model):** all AI calls go through **one provider layer**
  (`app/src/lib/ai/`), never straight to an SDK from a page. The provider is chosen by config: Claude (default
  for the demo, latest model), any OpenAI-compatible API, or a **local model** (e.g. Ollama / vLLM at a company URL).
  The company's key / endpoint lives in server env vars (`AI_PROVIDER`, `AI_API_KEY`, `AI_BASE_URL`, `AI_MODEL`),
  never in the client or the repo. Calls happen in **server route handlers only** (`app/src/app/api/...`).
  The demo can show a "Fournisseur IA : Claude · Mistral · Modèle local" setting to make sovereignty visible.
- **Data:** seeded JSON in `app/src/data/` first (company, roles, employees, modules). Move to Railway
  Postgres only if we need live writes across devices (the HR dashboard seeing a real new result does need it,
  so decide by Saturday evening).
- **No real auth for the demo:** pick a demo profile (employee / HR).
- **Ship Clean bonus:** inputs validated (zod), no secrets client-side, rate limit on AI routes, security
  headers, no `dangerouslySetInnerHTML` with AI output, `npm audit` clean. We say it on stage.
- French UI, English code, comments and commits.

## 6. Lanes (who drives what)
- **Lane A: Design of the platform, on Youssef's computer.** Everything the user sees and touches:
  art direction (3 directions → pick one → `docs/design/style-guide.md`), Higgsfield art, every screen's
  layout, motion and UX (employee flow, hands-on module screens, HR dashboard), shared UI components,
  French copy on screen, the demo flow's look. Mobbin and the teardown tools are on this machine.
- **Lane B: The learning engine, on Ali's computer.** What the platform *teaches*, built from the employee
  profile: which courses, which **use cases** the user does, the module types (demo, real hands-on case,
  tutorial), the skill check content and scoring, generating the personal path, grading the hands-on work,
  the "new this month" module, the seeded company and employees, the AI provider layer, API routes, Ship Clean.
- **Lane C: Story, market and pitch (Siwar, to confirm with her).** Competitor teardown (Coursera/Udemy
  Business, LinkedIn Learning, 360Learning, Degreed…), the business plan (FDE, installation, maintenance,
  support, sovereignty), market numbers, the `/pitch` page content, demo video with subtitles, jury Q&A answers.

### The contract between design and engine
Ali's engine and Youssef's screens meet in **one file: `app/src/lib/types.ts`** (Lane B owns it). It defines
`Company`, `Role`, `EmployeeProfile`, `SkillCheck`, `LearningPath`, `Module` (demo | case | tutorial), `UseCase`,
`Attempt`, `Grade`, `HrProgress`.
1. **First thing Lane B does:** commit `types.ts` + realistic mock data (`app/src/data/mock/`) for the Marketing demo.
2. Lane A builds every screen against the mocks right away; it doesn't wait for the engine.
3. Lane B exposes the engine as functions in `app/src/lib/engine/` and routes in `app/src/app/api/`; swapping mock
   → real is a one-line change per screen.
4. Changing `types.ts` = say it in the chat + one line in `docs/LOG.md`, because it breaks the other lane.

### Folder ownership (so sessions never edit the same file)
| Path | Owner |
|---|---|
| `app/src/app/**` pages and layouts (except `api/` and `pitch/`), `app/src/components/**`, `app/src/app/globals.css`, `app/public/`, `design/`, `docs/design/` | **Lane A (Youssef)** |
| `app/src/lib/types.ts`, `app/src/lib/engine/`, `app/src/lib/ai/`, `app/src/app/api/`, `app/src/data/` | **Lane B (Ali)** |
| `app/src/app/pitch/` (content), `docs/pitch/`, `docs/research/`, `docs/business/` | **Lane C (Siwar)** |
| `app/package.json`, `app/next.config.ts`, `app/src/app/layout.tsx` | Ask in the chat first, one person at a time |

Design is a **gate for everyone**: no screen ships before it matches the style guide (CLAUDE.md design rules).

## 7. Timeline
| When | Milestone |
|---|---|
| Sat 12:00 | Team + theme locked (done) |
| Sat 13:30 | Mentors round #1: test the pitch line + the core module idea |
| Sat 15:00 | Pitch training (Kate): at least one of us attends, notes in `docs/pitch/` |
| Sat 16:00 | Art direction chosen; skill check format decided |
| Sat 17:00 | Diag n'Grow × CybeDefend "Ship clean" workshop: Ali (Lane B) attends |
| **Sat 18:00** | **Checkpoint: the whole demo path works end to end on Vercel (ugly is OK)** |
| Sat night | Design pass on every screen; HR dashboard real; `/pitch` v1 |
| Sun 10:00 | Feature freeze on scope; copy final; demo rehearsed |
| Sun 10:00–12:00 | **Captain registers for battles on /battles** |
| Sun 12:00 | **Backup demo video recorded (subtitled), embedded in /pitch** |
| Sun 14:30 | Freeze: fixes only. Links on the team page |
| **Sun 15:00** | **Submission closes** |

## 8. Open decisions
- [ ] Product name
- [ ] Skill check format (fun, fast, shiny, fits the 2-minute demo)
- [ ] Core module: validate « L'IA exécute, toi tu décides » or pick another
- [ ] Art direction
- [ ] Seeded JSON only, or Railway Postgres for the live HR update
- [ ] Siwar confirms Lane C
