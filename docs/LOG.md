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
