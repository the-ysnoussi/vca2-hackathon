# VCA II: team workspace

Vibe Coding Arena II, Lille, 5–6 Dec 2026. Claude writes the code; we test, decide and
iterate. **Read `docs/PLAN.md` (product, lanes, who owns which folder) and `CLAUDE.md`**: it covers the workflow, design rules and deadlines. The event rules
are summarized in `docs/HACKATHON.md`.

## Get set up (Ali and Siwar, once)
1. Accept the GitHub invite to this repo, then:
   ```
   git clone https://github.com/the-ysnoussi/vca2-hackathon.git
   cd vca2-hackathon
   ```
2. Install Node 20+ and open the folder in VS Code with Claude Code (or Antigravity).
   The agent reads `CLAUDE.md` automatically.
3. Optional, for screenshots: `cd tools && npm i && npx playwright install chromium`.

## Daily loop
```
git checkout engine        # Ali; Siwar: pitch; Youssef: design
git pull && git merge origin/main   # always before you start
cd app && npm install && npm run dev    # http://localhost:3000
```
`main` = the live demo on Vercel. Each lane pushes to its own branch (own preview URL) and merges into
`main` with a pull request once the `build` check is green. Full rules: `CLAUDE.md`, "Working together".

## Three people, one repo
| Branch | Who | What |
|---|---|---|
| `design` | Youssef | Design of the platform |
| `engine` | Ali | Learning engine: courses, use cases, modules from the profile |
| `pitch` | Siwar | Story, market, pitch |
- Decisions go in `docs/LOG.md` (one line, with the time).

## Layout
| Path | What |
|---|---|
| `app/` | The Next.js app |
| `docs/PLAN.md` | **The plan: product, demo, lanes, folder ownership, timeline** |
| `docs/BRIEF.md` | Theme, user, pain, the one feature, the wow moment |
| `docs/research/` | Competitor teardowns |
| `docs/design/` | Style guide |
| `docs/pitch/` | Pitch and demo checklist |
| `design/` | Directions, generated art, mockups |
| `tools/` | Higgsfield image generation, cutout, screenshots, scaffold |
