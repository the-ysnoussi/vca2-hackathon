# Plan: the team's single source of truth

Arena 1 · Education of tomorrow · track "Se former et se reconvertir tout au long de la vie".
Team: Youssef (`the-ysnoussi`, captain), Ali (`alichelly37`), Siwar (`SiwarJerbii`).
Claude writes the code; each of us drives a Claude session in our own lane (below).
**Pull this file before starting anything.** Any change to the plan goes here, plus one line in `docs/LOG.md`.

---

## 1. The product in one breath
AI is taking over the execution part of every job. People are afraid of losing theirs.
**We make sure every employee stays valuable to their company:** a platform the company deploys
for all its employees that, for each role, measures where the person stands, builds a personal
training path, and keeps it up to date as the job changes.

- **Buyer:** the company (HR / L&D). **User:** every employee.
- **How we get paid:** a setup by our **forward deployed engineer**, who configures the platform with the
  company's objectives and roles, then a subscription per employee.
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
- **AI:** Claude API through **server route handlers only** (`app/src/app/api/...`). The key lives in Vercel env
  vars (`ANTHROPIC_API_KEY`), never in the client or the repo. Latest model.
- **Data:** seeded JSON in `app/src/data/` first (company, roles, employees, modules). Move to Railway
  Postgres only if we need live writes across devices (the HR dashboard seeing a real new result does need it,
  so decide by Saturday evening).
- **No real auth for the demo:** pick a demo profile (employee / HR).
- **Ship Clean bonus:** inputs validated (zod), no secrets client-side, rate limit on AI routes, security
  headers, no `dangerouslySetInnerHTML` with AI output, `npm audit` clean. We say it on stage.
- French UI, English code, comments and commits.

### Folder ownership (so three sessions never edit the same file)
| Path | Owner lane |
|---|---|
| `app/src/app/(employee)/...`: role picker, skill check, path, modules | **Lane A** |
| `app/src/app/rh/...`, `app/src/app/api/...`, `app/src/lib/ai/...`, `app/src/data/...` | **Lane B** |
| `app/src/app/pitch/...`, `app/src/components/ui/...`, `app/src/styles`, `design/`, `docs/pitch`, `docs/research` | **Lane C** |
| `app/src/app/layout.tsx`, `globals.css`, `package.json` | Ask in the chat first, one person at a time |

## 6. Lanes (who drives what)
Names are a proposal; swap in the chat if someone prefers another lane.
- **Lane A: Employee experience (Youssef).** Role picker → skill check → path → hands-on module.
  Owns the core module and the demo flow.
- **Lane B: Brain and HR (Ali).** Company/roles/employees data, path generation, grading with Claude,
  the "new this month" module, HR dashboard, API routes, Ship Clean.
- **Lane C: Design, story and pitch (Siwar).** Competitor teardown (Coursera/Udemy Business,
  LinkedIn Learning, 360Learning, Degreed…), art direction (3 directions → pick one → style guide),
  shared UI components, French copy, `/pitch` page, demo video with subtitles, Q&A answers (market, pricing, FDE model).

Design is a **gate for everyone**: no screen ships before it matches the style guide (CLAUDE.md design rules).

## 7. Timeline
| When | Milestone |
|---|---|
| Sat 12:00 | Team + theme locked (done) |
| Sat 13:30 | Mentors round #1: test the pitch line + the core module idea |
| Sat 15:00 | Pitch training (Kate): at least one of us attends, notes in `docs/pitch/` |
| Sat 16:00 | Art direction chosen; skill check format decided |
| Sat 17:00 | Diag n'Grow × CybeDefend "Ship clean" workshop: Lane B attends |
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
