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
Sat · Card frame drawn in code (no generated plates/boxes); characters generated on white only
Sat · Card variant 2 chosen: single hairline + pale family-colour arch behind the character
- 17:29 Sat · App re-themed into the cards' world (owner: UI looked generic): page = landscape sky #FDFBF4, faceted landscape as the table, hairline header/steps, IM Fell titles, fanned hand of cards. Commercial redrawn (char-commercial2, one right hand). Mobbin patterns picked for quiz/results/path. Mockup: design/mockups/flow.html.
- 18:05 Sat · Login by code (owner): `F-####` / `H-####` = employee (F = femme, H = homme → the deck shows only that gender's cards), `RH-####` = HR. Demo codes: F-2048 Camille Moreau, H-3117 Lucas Bernard, RH-1000 Sophie Laurent. 5 counterpart characters made (Marketeur, Développeuse, Consultant, Commerciale, Chef de projet).
- 18:05 Sat · Full flow mockup `design/mockups/app.html`: code → choisis ta carte → bilan (5 steps: 2 profile, 1 self-rating scale, 2 real situations with feedback) → result (you vs what the role needs in 2026, level I → II) → training menu (card, XP bar, streak, skills, winding path with « Commencer », weekly quests, « Nouveau ce mois-ci »). Screens in `design/mockups/app/`. `tools/walk.mjs` walks a mockup step by step and screenshots each state.
- REQUEST → Ali · 18:05: (1) `EmployeeProfile` needs `code`, `gender: 'F'|'H'`, `isHr`, and a lookup `findByCode(code)`; (2) `Role` needs `cardName: { F, H }` and `imageKey: { F, H }`; (3) the bilan content lives in your engine: question kinds `choice | multi | scale (1–7) | situation (AI output + choices + correct + feedback) | brief (2 options)`, scored into the 4 role skills (0–100) plus "target 2026" per skill, and a level 1–5. The mockup's questions/texts are the demo content, take them from `app.html` (`Q`, `SCORES`, `MODS`).
- 18:10 Sat · Owner: the platform is a **web app** (desktop browser first, the jury opens our URL on their computer). Design and test at 1440×900 first; phone layout is only a responsive fallback, never a priority.
- 18:50 Sat · Employee flow built in the app (Lane A), tested locally: `/` code login → `/cartes` (gendered deck, fly + flip) → `/bilan` (5 steps, Duolingo bar + feedback) → `/resultat` (level up, you vs 2026) → `/parcours` (training menu) · `/rh` placeholder. Returning employee goes straight to `/parcours`; account menu: « Refaire mon bilan », « Se déconnecter ». Demo content in `app/src/components/flow/content.ts`, session in `flow/session.ts` (localStorage) until Lane B's engine replaces them. `layout.tsx` changed (fonts, header, landscape): Lane A, owner OK in chat. Art in `app/public/cards/*.webp` (role-gender), `app/public/world/landscape.webp`.
Sat · PLAN v2 (Ali + Youssef): product = 3 windows per role: Le fil (daily field feed), Ma carte (roadmap tree, steps unlock as the field moves), Le tuteur (AI tutor with company + role + survey context) · old core module dropped
Sat · Access levels: admin (everything) · supplier/fournisseur (FDE: company setup, publishes feed items, roadmap steps, lessons per field) · hr (own company's progress) · employee
Sat · Data: Postgres on Railway + Drizzle, mock-mode fallback from app/src/data/mock when DATABASE_URL is missing · several roles write live data
Sat · Ownership: Lane B (Ali) now owns page structure (routes, data loading, guards); Lane A owns components + look; pages stay thin and render app/src/components/<area>/
Sat · Youssef's type requests (Role.family, Role.card, level 1–5, per-skill mastery) go into types.ts v1
Sat · Contract v1 on engine: lib/types.ts (4 access levels, Field, CompanyRole.family/card, EmployeeOverview.level/skills), db schema, DataStore, engine/auth/AI signatures
Sat · Wave 1 merged on engine: full demo path works in mock mode (publish as supplier → item in Inès's feed + new step on her map → tutor answers with company context → HR table)
- 18:33 Sat · Engine v1 merged into design (Ali's routes own / and /rh; first flow kept under /connexion). Owner: too close to 16personalities, go more minimal for enterprise → board of 3 minimal directions on the employee home (Le fil): design/direction/minimal/board.html (A Registre · B Atelier · C Encre). Waiting for the pick.
- 18:36 Sat · Owner: the 3 minimal directions look generic (rejected). Diagnosis: the 16personalities look comes from the faceted pastel art, not from the card world. Art test in our approved card: facettes vs gravure vs trait (design/art-test/cards.html). Aplat dropped (generic corporate).
- 18:55 Sat · Owner: keep the facettes art, remove the 16personalities-like UI. Done: family colour only inside the card (Header no longer tints the page), UI accent ink + brass, Instrument Sans replaces Red Hat Display + Inter, ink 4px buttons with brass hairline, 1–5 segmented scale replaces the 7 circles, panels 6px with tight shadows. Style guide §5–7 updated.
