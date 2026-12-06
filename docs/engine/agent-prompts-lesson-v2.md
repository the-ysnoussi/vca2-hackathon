# Lesson v2: agent prompts (D1, D2, D3)

Approved by Ali (Sat 23:20). The lesson becomes **a lesson map of stations taught one at a time**, on a **session screen
like Sketched AI**: the tutor on the left, the stage in the centre, « Voir la carte » opens the map. Opening questions are
**choices**. **4 work objects**: flag, compare, order, ai-answer. **Youssef's style** is copied (he agreed).

Everyone reads first: `docs/engine/agent-prompts.md` § "Shared rules" (binding: stay in your files, no git, no next
build/dev/npm install, French UI / English code, zod, no secrets, report ≤ 25 lines), the top of
`docs/engine/agent-prompts-wave2.md` (no code copied from earlier projects; scripts run with `npx tsx --conditions=react-server`),
`docs/engine/tutor-architecture.md`, then the contract:
- `app/src/lib/types.ts` § "Lesson v2" (LessonStation, OpeningQuestion, CheckQuestion, LessonMap, the 4 WorkObjects,
  StationTeaching, LessonEvent, StationStatus, LessonSessionView)
- `app/src/lib/data/store.ts` (getLessonMap, saveLessonMap, getStationTeaching, saveStationTeaching, listLessonEvents,
  addLessonEvent, resetLesson: implemented in both stores)
- `app/src/lib/engine/lesson-v2.ts` (signatures: who implements what is written in the file)
- `app/src/components/session/types.ts` (props of the session screen)
- `app/src/lib/agents/{run,registry,types}.ts` (agents "lesson-planner", "station-teacher" are registered; their fragments
  live in `app/src/lib/agents/prompts/lesson-planner.ts` and `station-teacher.ts`)

The method (from the LearnHarness approach; ideas only, never its code): the lesson map is a small dependency map, not a
syllabus: foundations (truths the learner can accept) at the bottom, stations above, the learner's goal as the last node;
nothing the learner already holds is re-taught (survey, progress); the shortest motivated path to the goal. Each station is
one cycle: **opening question** (before teaching; no wrong answer; options = believable things a learner might think) →
**short lesson written from the answer** (open by resolving it: name what's right, correct what's wrong plainly and kindly,
then ONE new idea; ≤ 150 words) + **one work object** on the stage → **check** applying the idea to a fresh case (graded by
code) → pass = next station; miss = **repair** (shorter re-explanation) then the same check again. Statuses are derived from
events, never declared by the AI. Demo: Nora (`user-nora`), skill `step-mkt-geo` « Être cité par les moteurs de réponse ».

Fixed shared file: `app/src/data/lessons/sessions.json` = `{ "maps": LessonMap[], "teachings": StationTeaching[] }`
(pre-generated demo content). D1 creates it as `{ "maps": [], "teachings": [] }`; if D3 needs it first, D3 creates it with
exactly that content. Statically imported, never read with fs at runtime.

---

## D1: generation (lesson-planner, station-teacher)
```
Your files: app/src/lib/agents/prompts/lesson-planner.ts, app/src/lib/agents/prompts/station-teacher.ts,
app/src/lib/engine/lesson-v2-generate.ts (create: planLesson + answerOpening implementations and their zod schemas),
app/src/lib/engine/lesson-v2.ts (ONLY the bodies of planLesson and answerOpening: delegate to lesson-v2-generate.ts),
app/src/data/lessons/sessions.json (create), app/scripts/pregen-sessions.ts (create).
- lesson-planner prompt (French, `export const fragments: string[]`): job = draw THIS learner's lesson map for one skill
  from <contexte> (buildLearnerContext). 4–7 stations, kinds foundation/station/goal, permanent slugs, `requires` only to
  earlier stations, one idea per station (one sentence), the work object to use per station chosen for what the idea
  needs (flag = spot problems in a real draft; compare = choose between two versions; order = sequence steps of a real
  workflow; ai-answer = see whether an AI assistant would quote a text: use it at least once for GEO-like skills), each
  station's opening question (3 options, believable, rooted in the firm's real material: offers, personas, calendar,
  workflows, brand voice, AI policy), then the final exercise inside one of the learner's workflow steps + a rubric of 3–4
  criteria + sources (KB doc ids / feed item ids with URLs) + objective, companyObjective (quoted from the context),
  whyForYou, minutes. Stress-test roots: a foundation must be something this learner accepts at face value. Exact JSON
  shape with one compact example. Failure modes to avoid: a syllabus disguised as a map, two ideas in one station,
  generic marketing examples instead of the firm's, invented figures or client names.
- station-teacher prompt: input = the map (titles + ideas), the station, the learner's chosen opening option (and the
  other options), context. Output: lesson (≤ 150 words, opens by resolving the answer, then the one idea, tutoiement,
  concrete with the firm's material, no markdown headings), workObject (the station's kind, filled: flag 4–6 sentences with
  2–3 flawed + why; compare two short versions + better + why; order 4–6 items in the correct order + explanation;
  ai-answer the prospect's question + 2–3 variants with one cited + the simulated assistant answer for each + why), check
  (a FRESH case, 3 options, correctOptionId, explanation), repair (≤ 80 words, a different angle). Exact JSON per kind.
- lesson-v2-generate.ts: access like the old lessons.ts (employee on own non-locked step; admin with forUserId);
  planLesson = cached map unless regenerate → buildLearnerContext(userId, { stepId }) → runJsonAgent("lesson-planner") →
  validate (slugs unique, requires valid & acyclic & backwards, every station has 3 options, 4–7 stations; on invalid ids
  fix what is fixable, else throw) → LessonMap (id lmap-…, model modelForTier("smart")) → store.saveLessonMap (regenerate
  also calls store.resetLesson first). answerOpening = validate the option exists → store.addLessonEvent(opening_answered,
  { optionId }) → teaching from store cache, else from sessions.json (same userId/stepId/stationId/optionId), else
  runJsonAgent("station-teacher") with contextAppendix = learner context → validate (workObject.kind = station.workObject;
  check.correctOptionId among options) → store.saveStationTeaching. Concurrent identical requests share one in-flight promise.
- pregen-sessions.ts (`npx tsx --conditions=react-server scripts/pregen-sessions.ts --user user-nora --steps step-mkt-geo`):
  plans the map, then generates the teaching for EVERY station × EVERY opening option (concurrency 2), writes/merges into
  sessions.json. Don't run it (Opus does).
- Check: tsc + eslint on your files; run planLesson once for real for user-nora / step-mkt-geo through a throwaway
  react-server tsx script (AI_PROVIDER=claude-cli) and paste the station titles, kinds, work objects and timing; then one
  answerOpening for the first station; paste the lesson text and the work object kind. Delete the script.
```

## D2: the session screen, the 4 work objects, the map drawer
```
Your files: app/src/components/session/** (except types.ts, the contract). In app/src/components/app/RoadmapView.tsx ONLY
change the existing « Ma leçon » link of the step panel so a second link « Voir la carte de la leçon » goes to
/app/carte/<stepId>/lecon?carte=1. Nothing else.
Read before coding: docs/design/style-guide.md (binding), CLAUDE.md design rules, app/src/app/globals.css (tokens: --ink
--soft --mute --sky --paper --line --sand --track --alert --c --t --radius --ease, fonts --font-ui --font-fell),
app/src/components/lesson/lesson.module.css + LessonView.tsx + art.ts (Youssef's lesson style: copy its vocabulary:
eyebrow small caps in --c, Fell display titles, paper panels with 1px --line and 6px radius, the « Pourquoi pour toi »
band, painted icons from /icons/*.webp), and Next docs in app/node_modules/next/dist/docs/ for client components.
Use the frontend-design skill's discipline (one signature element, everything else quiet). Look: the platform's own, never
a dark SaaS look; take from the video only the structure.
Build `export function LessonSession(props: LessonSessionProps)` (client component) in components/session/LessonSession.tsx:
- Header row: ← Ma carte · eyebrow « Ma leçon · N min » · the lesson objective in Fell · a progress ring « Étape k / n »
  (passed stations) · button « Voir la carte » (opens MapDrawer; also open on load when the URL has ?carte=1).
- Two columns ≥ 1024px: LEFT 360px « Le tuteur » column: for the current station, the opening question first (as choice
  buttons), then after answering the tutor's lesson text appears (typewriter reveal ≤ 1.2 s, skipped with reduced
  motion), then the check (choices) once the work is done, then the explanation / repair; earlier stations collapse into
  one-line summaries; at the bottom a fixed composer « Demande au tuteur… » that POSTs { message, stepId, stationId } to
  tutorEndpoint and streams the answer into the column. CENTRE: the stage: one instruction line on top (the work object's
  instruction), the work object, and the primary button (« Vérifier », then « Continuer → »). Mobile: one column, stage
  first, tutor below, composer fixed at the bottom.
- Flow: opening answered → actions.answerOpening (pending text « Le tuteur prépare ta station… ») → lesson + work object →
  work done → actions.recordWork → feedback on the object (right / wrong with the object's why) → check → actions.answerCheck
  → passed: « Station suivante → » (next station by map order, statuses from the server after router.refresh()) / missed:
  repair text then the check again. When view.allStationsPassed: the final exercise card (title, instructions,
  deliverable, workflow step, textarea, « Rendre mon exercice ») → actions.submitFinal → the grade (reuse
  components/lesson/GradeView if its props fit; else a compact equivalent). « Recommencer la leçon » (small, in the map
  drawer) → actions.reset.
- The 4 work objects (one file each, props = the WorkObject + onDone(selection) + revealed state):
  FlagObject: the draft as a paper sheet, each sentence clickable to flag it (toggle, flagged = underlined in --alert with
  a small mark), « Vérifier » reveals right/wrong per sentence with its why. CompareObject: two paper cards side by side
  (stacked on mobile), choose one, reveal why. OrderObject: a list reorderable with up/down buttons (keyboard accessible;
  no drag library), initial order = a deterministic shuffle of the items (seeded by the ids), check reveals correct order.
  AiAnswerObject (the signature moment): the prospect's question in a quiet chat-like bubble « Question posée à un
  assistant IA », the candidate texts as cards; pick the one you think gets quoted; on reveal, the simulated assistant
  answer types itself in with the quoted passage highlighted (--t background) and a small « cité » / « ignoré » tag per card.
  Selection ids: flag = flagged sentence ids; compare = ["a"|"b"]; order = item ids in the learner's order; ai-answer = [variantId].
- MapDrawer: a right-side drawer (dialog semantics, Esc closes, focus trap, returns focus), title « La carte de ta leçon »,
  the stations drawn as a vertical dependency map: SVG, layered by depth (depth = 1 + max depth of requires), nodes as
  small paper cards (title + kind label), edges as thin ink lines with a little arrow, statuses: passed (filled --c dot,
  « faite »), current (ink ring + « en cours »), upcoming (--mute); the goal node marked with the skill's painted object
  (artSrc). Clicking a passed station scrolls the tutor column to its summary. A legend under it. Responsive.
- States: pending (painted hourglass /icons/loading.webp), errors (French, from ActionResult.error, inline, retry).
- Accessibility: buttons are <button>, aria-pressed for choices, aria-live for the tutor column, focus visible, reduced motion.
- Check: tsc + eslint on your files. You can't run the dev server; Opus screenshots it.
```

## D3: session view, grading by code, events, mastery, page, tutor in the lesson
```
Your files: app/src/lib/engine/lesson-v2-session.ts (create: getLessonSession, recordWork, answerCheck, submitFinal,
resetMyLesson + pure helpers), app/src/lib/engine/lesson-v2.ts (ONLY the bodies of those five: delegate),
app/src/app/app/carte/[stepId]/lecon/** (rewrite page.tsx, actions.ts, loading.tsx to v2), app/src/app/api/tutor/route.ts and
app/src/lib/engine/tutor/** (accept optional stepId + stationId; add the active station context), and
app/src/data/lessons/sessions.json only if it doesn't exist yet (see top).
- Pure helpers (no server-only, unit-checkable): stationDepths(map), deriveStatuses(map, events) (passed = has
  check_passed; current = first station in map order whose requires are all passed and that isn't passed; the rest
  upcoming), gradeWork(workObject, selection) (flag: the selected set equals the flawed set; compare: equals better;
  order: equals the items' order; ai-answer: the selected variant is cited) → { correct, detail (French) }.
- getLessonSession: access (same rules as old lessons.ts) → map from store, else from sessions.json (copy it into the store
  for this user on first read) → events → statuses, currentStationId, openingAnswers (last opening_answered per station),
  teachings for answered stations (store cache, else sessions.json), workDone, passedCount, allStationsPassed, finalAttempt
  (latest store.listAttempts for the step whose answer came from submitFinal: tag with lessonId = map.id).
- recordWork: the station must have an opening answer and its teaching; gradeWork; event work_done { correct }.
- answerCheck: the teaching's check; event check_passed / check_missed { optionId }; returns explanation and, if missed,
  the repair. Passing a station also moves the roadmap step to in_progress (engine.setStepProgress) if it was available.
- submitFinal: only when all stations are passed; zod 20..4000 chars; grader agent exactly like the old submitExercise
  (rubric + brand voice / AI policy KB hits), store.addAttempt (lessonId = map.id), event final_submitted { score },
  setStepProgress(done if mastery ≥ 0.8 else in_progress). Reuse code from lessons.ts by importing, not copying.
- resetMyLesson: store.resetLesson.
- page.tsx (thin, under <Suspense>, cacheComponents rules): requireAccess(["employee"]); getLessonSession; null → the
  « Préparer ma leçon » screen (reuse components/lesson/PrepareLessonForm with a planLesson action; pending text
  « La carte de ta leçon se dessine… (20 à 40 s) »); else <LessonSession … /> from "@/components/session/LessonSession"
  (D2 builds it in parallel; until it exists tsc fails on that import: expected) with actions bound from actions.ts
  (each: requireAccess, zod ids, engine call, revalidatePath of the page, ActionResult with French errors, EngineError and
  AiUnavailableError mapped to French). maxDuration 180. Step title from the roadmap; artSrc via components/lesson/art.ts.
- Tutor in the lesson: /api/tutor body becomes { message, stepId?, stationId? } (zod, both optional); when given and the
  user has a map, add a « Leçon en cours » section to the context: the map (titles), the current station's idea, its
  lesson text, the work object instruction and the check prompt (never the correct option). Keep everything else.
- Check: tsc + eslint; a throwaway react-server tsx script that runs deriveStatuses and gradeWork on fixtures (paste output).
```
