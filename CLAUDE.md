# VCA II: hackathon workspace

Vibe Coding Arena II, EuraTechnologies Lille, **5–6 Dec 2026**. Three people (Youssef =
`the-ysnoussi`, captain · Ali = `alichelly37` · Siwar = `SiwarJerbii`) test and iterate. **Claude writes all the code.**
Rules summary: `docs/HACKATHON.md`. **The product, lanes and folder ownership: `docs/PLAN.md`. Read it first,
and stay inside your lane's folders.** Next.js 16 rules for agents: `app/AGENTS.md`.

## Hard deadlines
| When | What |
|---|---|
| Sat 09:30 | Themes revealed, development starts. **No product code exists before this.** |
| Sat (time given at the brief) | Theme choice (first come, first served) + subject, theme(s), MVP goal sent to the organizers |
| Sat evening | Feature works end to end on the Vercel URL (ugly is OK) |
| Sun 10:00 | Design complete, French copy final, demo path rehearsed |
| Sun 12:00 | **Backup demo video recorded** (venue wifi is not guaranteed) |
| Sun 14:30 | Freeze: only fixes. Submit the links on the team page. |
| **Sun 15:00** | **Submission closes. The submitted version is frozen.** |

## How we judge every decision
The jury scores 5 criteria, 1 to 5 each, for a total of 25. Ties go to the MVP score, then the demo score:
1. Idea and relevance of the problem
2. Quality and functionality of the MVP
3. Quality of the demo
4. Quality of the pitch
5. Design and UX

Three of the five criteria are not features. **One feature, done 10× better than the
competition, is the whole product.** If a task doesn't make that one feature, its demo, or
its pitch better, we don't do it.

## The workflow (same as Celeste, compressed to a weekend)
Each step ends with a **gate**: Claude shows the result, the owner says go.

1. **Problem and one feature.** After the brief: pick the theme, write the problem in one
   sentence, and name the single feature. Who is the user, what hurts, and what the
   "wow" moment in the demo will be. → `docs/BRIEF.md`
2. **Study the best first.** Find the 2–4 products that lead this field.
   - Mobbin (`mcp__claude_ai_Mobbin__search_flows` / `search_screens`) for real screens and flows.
   - Live web apps: open them in the browser, screenshot them, and read their network/JS with the
     reverse-skill repo (`C:\Users\ysnou\tools\reverse-skill`, skills `js-reverse`,
     `browser-automation`, `api-security` for how their API works). Read-only: public pages only,
     no attacks, no auth bypass, never call their private APIs beyond normal page loads.
   - Write the teardown from `docs/research/_TEMPLATE-teardown.md`. It must end with **what
     we take, what we do 10× better, and why**. We take lessons, never their code, art or
     copy (plagiarism is banned by the rules).
3. **Human mechanics.** Design the feature's flow with patterns people already know
   (Mobbin again). Nobody learns a new gesture or hunts for a button. Every transition is
   animated, with no jumps.
4. **Art direction.** Show 3 directions side by side (`design/direction/board.html`), with key art
   from Higgsfield. The owner picks one, and Claude writes `docs/design/style-guide.md` from the
   template (palette, type, prompt core, reference images). **No asset is made outside the guide.**
5. **Mockup → build.** HTML mockup of the key screen → owner OK → build in the app.
6. **Self-review before showing anything.** `node tools/shoot.mjs` (desktop + mobile
   screenshots), type check, lint, click through the demo path. Never hand the owner untested UI.
7. **Deploy on every meaningful step.** Push to `main` and Vercel gives a live URL. Send the link.
8. **Pitch and demo** (`docs/pitch/CHECKLIST.md`) start Saturday night, not Sunday noon.

## Non-negotiable design rules
- **Elite, premium, never AI-generated looking.** No default shadcn/Tailwind look, no
  generic cards and rounded grey boxes, no system-looking dialogs, no purple-gradient SaaS
  hero, no emoji as icons. Use real type pairing, considered spacing, and motion with intent.
- **Custom art.** Icons, backgrounds, illustrations and objects come from Higgsfield, made with the same
  references so the world looks painted by one hand. Cut out with `tools/cutout.py`.
- **Clear in 2 seconds.** Someone who has never seen it understands what it does and what to tap
  first. One primary action per screen. Plain words, no jargon.
- **French UI.** All copy in natural French (tutoiement unless the audience calls for
  vous), written like a person, not translated. Code, comments and commits in English.
- **Familiar placements.** Controls sit where users expect them from popular apps.

## Stack
- **Frontend:** Next.js (App Router, TypeScript) + Tailwind + Framer Motion, deployed on **Vercel**.
- **Backend / DB only if the feature needs it:** Railway (Node API + Postgres). Prefer Next.js
  route handlers first; move to Railway only for something long-running or a real database.
- **AI at runtime** (if the feature needs it): Claude API, latest model. Keys only in Vercel /
  Railway env vars, never in the repo.
- The app lives in `app/` (`cd app && npm install && npm run dev`).

## Tools
| Tool | Use |
|---|---|
| `python -I tools/higgsfield.py gen marketing-studio/image --ref <img> --prompt "..." -p aspect_ratio=1:1 -p resolution=1k --out design/<name>` | Images. Key in `~/.keys/rizzher/higgsfield.txt` (Youssef's machine only; never print it or commit it). |
| `python -I tools/cutout.py in.png out.png [size] [bg_max] [holes]` | Cut art painted on pure black out of its background. |
| `node tools/shoot.mjs <url-or-path> <out-dir>` | Claude's eyes: desktop 1440×900 + mobile 393×852 screenshots, console errors. |
| Mobbin MCP | Real app screens and flows. |
| reverse-skill | Competitor teardown (web: `js-reverse`, `browser-automation`). |

Python is `C:/Users/ysnou/AppData/Local/Programs/Python/Python311/python.exe` (has cv2).

**On Ali's or Siwar's machine:** the Higgsfield key, the reverse-skill repo, the Python path above and
the Mobbin connector exist **only on Youssef's computer**. Don't look for them, and don't ask the user for keys.
If your lane needs an image, a teardown or Mobbin screens, write the exact request (prompt, references,
what to look for) in `docs/LOG.md` under `REQUEST → Youssef` and carry on with the rest. Everything
else (Node, the app, `tools/shoot.mjs` after `cd tools && npm i && npx playwright install chromium`) works everywhere.

## First thing every session does
1. `git checkout <your lane's branch> && git pull && git merge origin/main` (see "Working together")
2. Read `docs/PLAN.md` (product, demo, **your lane and the folders you own**) and the end of `docs/LOG.md`.
3. Ask the user which lane they're driving if it's not obvious, and work only in that lane's folders.
4. Push small commits to your branch. Log decisions in `docs/LOG.md`. Merge to `main` only through a green PR.

**Higgsfield spending:** quality=low (the default) for all exploration. medium/high only
for a final the owner approved. Say the count and the rough cost before any batch of more than 10. Save the prompt
with every render (the tool does it).

## Working together (three people, one repo, one branch per lane)
| Branch | Lane | Who |
|---|---|---|
| `design` | A: design of the platform | Youssef |
| `engine` | B: learning engine | Ali |
| `pitch` | C: story, market and pitch | Siwar |
| `main` | **The live demo (Vercel production). Only merged pull requests land here.** | everyone, via PR |

- **Work only on your lane's branch:** `git checkout <branch>` once, then commit and push there freely.
  Each branch gets its own Vercel preview URL for testing.
- **Stay current:** at the start of each session and before opening a PR, `git fetch && git merge origin/main`.
- **Merge into `main` with a pull request** (`gh pr create --base main --fill`) every 2–3 hours and before each
  checkpoint (Sat 18:00, Sun 10:00, Sun 14:30). Merge only when the `build` check is green
  (lint + build, which type-checks). Then the other lanes run `git merge origin/main`.
- **Never push directly to `main`, never force-push, never rewrite another lane's history.**
- **Shared files:** whoever adds a package commits `package.json` + `package-lock.json` alone and merges them to `main`
  right away. On a lock-file conflict: take `main`'s version, run `npm install`, commit.
  `app/src/lib/types.ts` (the design ↔ engine contract) changes go to `main` immediately, with one line in `docs/LOG.md`.
  `layout.tsx`, `next.config.ts`: ask in the chat first.
- Commit messages say what changed for the user, in English.

## Claude: how to work here
- Plan → owner approves → build. Confirm when an answer could mean "now" or "later".
- Hand mechanical work (copy variants, cutouts, boilerplate) to Sonnet subagents. Keep
  design, architecture and review for yourself.
- When stuck for more than 15 minutes on something that isn't the core feature, cut it.
- Keep `docs/LOG.md` updated with decisions (one line each, with the time), so either person's session
  can pick up the context.
