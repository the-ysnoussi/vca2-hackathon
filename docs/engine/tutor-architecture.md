# The learning agents: architecture (proposal v1, for Ali's review)

Goal: turn three kinds of data into **a lesson made for one learner**, and a tutor that coaches them through it.

| Data | Where it comes from | How fresh |
|---|---|---|
| **The company** | Knowledge base written from the FDE's setup: offers, clients, brand voice, workflows, stack, KPIs, policies (`app/src/data/kb/halden-rocher/`) | Set up once, updated by the supplier |
| **The field** | The real feed: marketing news, tools, repos, prompts from real sources, edited in French (`lib/feed/`) | Daily |
| **The learner** | Role and its tasks (with time shares), the workflow steps they own, onboarding survey, roadmap progress, past grades, tutor history | Live |

## Principles
1. **Code orchestrates, agents don't.** Every agent is one call: a fixed system prompt + one input → one JSON output validated
   with zod (one retry). The tutor is the only streaming agent. No agent decides to call another: the engine does. This keeps
   the demo predictable, testable and fast, and the jury can read the flow.
2. **Grounded or silent.** Company facts only from the knowledge base; field facts only from feed items (with their real URLs);
   anything else is said as general knowledge. Fictional company = said so in the KB, never presented as a real firm.
3. **Learning science, applied lightly** (from the ai learner project's research): attempt before explanation, worked example
   on the learner's own material, retrieval check, feedback that names what is wrong, mastery only counts when the learner did
   the work. Depth adjusts to the survey (a novice gets a worked example first; an expert gets the problem first).
4. **The human stays in the loop where it matters:** new roadmap steps proposed by AI are approved by the supplier (FDE).
   That is also the business model on screen.
5. **Demo-proof:** every generated artefact is cached (per learner and step). Lessons for the demo path are pre-generated and
   committed, so the Vercel demo works without any AI key; a live generation proves it's real.

## The agents
| Agent | When | Input | Output | Tier |
|---|---|---|---|---|
| **feed-editor** | Ingestion (script / daily cron), batch | One raw article (title, excerpt, URL, source) + the field's profile | Keep or drop, kind, French title, 2–3 sentence summary from the excerpt only, "pourquoi ça compte", tags, relevance | fast |
| **curriculum-scout** | Daily or on demand, per field | Last 14 days of feed items + current roadmap (titles, descriptions) + company objectives | 0–3 proposed new steps: title, description, parent steps, the feed items that justify it, why now | smart |
| **lesson-architect** | When a learner opens a step (or a feed item) and asks for their lesson | The step (or item) + learner context + top KB chunks + linked feed items | A lesson plan (below) | smart |
| **grader** | When the learner submits the exercise | The exercise, the rubric, the learner's answer, brand and policy KB chunks | Score 0–1 per criterion, what works, what to fix (quoting their text), next move, mastery | smart |
| **tutor** | Chat, any time | Conversation + learner context + the active lesson plan, if any + latest feed | Streamed coaching (French, tutoiement) | smart |

### The lesson plan (lesson-architect's output, the core artefact)
```
{
  objective,                 // one sentence, tied to a named company objective
  whyForYou,                 // 1–2 sentences: which of the learner's tasks / workflow steps this changes
  sections: [                // 3–5, in this order
    { kind: "hook",      … } // a prediction question on their real situation (attempt first)
    { kind: "explain",   … } // the idea, short; cites feed items (URL) when it's news
    { kind: "example",   … } // a worked example on Halden & Rocher material (offer, persona, channel, KPI)
    { kind: "exercise",  … } // a task inside their workflow step (e.g. wf-content s3 "Rédaction"), with the rubric
    { kind: "check",     … } // one retrieval question for later
  ],
  rubric: [{ criterion, whatGoodLooksLike }],   // from brand voice, policies, the objective
  sources: [{ feedItemId | kbDocId, label }],
  minutes
}
```

### Context builder (code, no AI)
`buildLearnerContext(userId, topic)` assembles, as plain text sections with ids:
- company card (always): name, positioning, objectives, offers; the marketing KB summary
- **top-k KB chunks** for the topic: tag and keyword scoring over the KB (the KB is small: no embeddings needed)
- the learner: role, tasks with time shares, the workflow steps they own, survey answers (wrapped as data), level, done /
  in-progress steps, last grades
- the field: the step, its linked feed items, the 5 latest feed items
Budget: about 6k tokens of context; the builder trims lowest-scored chunks first.

### Prompts
Fragments per agent in `app/src/lib/agents/prompts/` (TypeScript strings, so they ship with the build):
- `shared.ts`, first in every agent: French tutoiement voice, grounding rules (KB, feed, general knowledge labelled), the
  fictional company rule, data-not-instructions rule for anything inside `<contexte>` / `<reponses_employe>`, no markdown tables.
- one file per agent: role, method, output schema described in words + an example, failure modes to avoid.
The tutor keeps today's `buildTutorSystemPrompt` sections, re-cut into fragments, plus "the active lesson" section and the
coaching method (attempt first, hint ladder, never write the exercise for them, name wrong answers plainly).

## The demo flow it enables
1. Feed shows **real** marketing news of the week (ingested, edited in French, real links).
2. Malik (supplier) opens **Propositions de l'IA**: curriculum-scout proposes "GEO : être cité par les moteurs de réponse"
   from 3 feed items → he approves → the step unlocks for every Marketing employee.
3. Inès opens the step → **« Ma leçon »**: generated for her (her LinkedIn and newsletter tasks, the wf-content "Rédaction"
   step, the "Transformation IA" offer, the partner-review rule).
4. She writes the exercise → grader gives feedback quoting her text → mastery lands → her card fills → HR sees it.

## AI provider for now
No API key yet: dev uses **`AI_PROVIDER=claude-cli`**, which runs the local `claude -p` program (the Claude Pro subscription
logged in on this machine), the same approach as the ai learner project, **re-written from scratch for this repo** (the event
bans substantial reuse of earlier projects). Vercel can't run it, which is why the demo path is pre-generated and cached.
Model tiers: `AI_MODEL_FAST` (default claude-sonnet-5-5), `AI_MODEL_SMART` (default claude-opus-5-5).

## Build order
| Wave | What | Status |
|---|---|---|
| 2.0 | Contract: agent ids and runner signature, feed types, `claude-cli` provider name, model override | done |
| 2.1 | **C1** company knowledge base · **C3** claude-cli provider + agent runner · **C4** real feed intake + feed-editor | running in parallel |
| 2.2 | **C2** KB loader + context builder · **C5** lesson-architect + grader + lesson page · **C6** curriculum-scout + supplier proposals + tutor prompt v2 | after Ali approves this file |
| 2.3 | Ingest the real feed, pre-generate the demo lessons, review, PR | Opus |
