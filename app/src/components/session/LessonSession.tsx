"use client";

import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import { useCallback, useMemo, useState } from "react";
import type { LessonAttempt, StationTeaching } from "@/lib/types";
import { FinalCard } from "./FinalCard";
import { MapDrawer } from "./MapDrawer";
import { Stage } from "./Stage";
import { TutorColumn } from "./TutorColumn";
import {
  GENERIC_ERROR,
  NEXT_STATION,
  statusFor,
  type ChatLine,
  type CheckOutcome,
  type Phase,
  type SessionError,
  type WorkOutcome,
} from "./state";
import type { ActionResult, LessonSessionProps } from "./types";
import { correctSelection, defaultSelection } from "./workobjects";
import styles from "./session.module.css";

const TUTOR_DOWN = "Le tuteur ne répond pas pour le moment. Réessaie dans un instant.";

async function safely<T>(call: () => Promise<ActionResult<T>>): Promise<ActionResult<T>> {
  try {
    return await call();
  } catch {
    return { ok: false, error: GENERIC_ERROR };
  }
}

function Ring({ done, total }: { done: number; total: number }) {
  const r = 15;
  const c = 2 * Math.PI * r;
  const share = total === 0 ? 0 : done / total;
  return (
    <span className={styles.ring}>
      <svg viewBox="0 0 38 38" width="38" height="38" aria-hidden>
        <circle cx="19" cy="19" r={r} fill="none" stroke="var(--track)" strokeWidth="3" />
        <circle
          cx="19"
          cy="19"
          r={r}
          fill="none"
          stroke="var(--c)"
          strokeWidth="3"
          strokeLinecap="butt"
          strokeDasharray={c}
          strokeDashoffset={c * (1 - share)}
          transform="rotate(-90 19 19)"
          style={{ transition: "stroke-dashoffset 0.6s var(--ease)" }}
        />
      </svg>
      <span>
        Étape {Math.min(done + 1, total)} / {total}
      </span>
    </span>
  );
}

export function LessonSession(props: LessonSessionProps) {
  // « Recommencer la leçon » remounts the screen so every local trace is dropped.
  // Remount only once the refreshed (empty) session has arrived from the server: remounting on the old props
  // would rebuild the old progress.
  const [epoch, setEpoch] = useState(0);
  const [restarting, setRestarting] = useState(false);
  const fresh = props.view.passedCount === 0 && Object.keys(props.view.openingAnswers).length === 0;
  if (restarting && fresh) {
    setRestarting(false);
    setEpoch((e) => e + 1);
  }
  return <Session key={epoch} {...props} onRestarted={() => setRestarting(true)} />;
}

function Session({ view, stepTitle, artSrc, actions, tutorEndpoint, stepId, onRestarted }: LessonSessionProps & { onRestarted: () => void }) {
  const router = useRouter();
  const params = useSearchParams();
  const { map } = view;
  const stations = map.stations;

  const [mapOpen, setMapOpen] = useState(() => params.get("carte") === "1");
  const closeMap = useCallback(() => setMapOpen(false), []);

  const passedSet = useMemo(() => {
    const set = new Set<string>(stations.filter((s) => view.statuses[s.id] === "passed").map((s) => s.id));
    return set;
  }, [stations, view.statuses]);
  const [passedLocal, setPassedLocal] = useState<string[]>([]);
  const passed = useMemo(() => new Set<string>([...passedSet, ...passedLocal]), [passedSet, passedLocal]);

  const [activeId, setActiveId] = useState<string | null>(
    () => view.currentStationId ?? NEXT_STATION(stations, new Set(stations.filter((s) => view.statuses[s.id] === "passed").map((s) => s.id)))?.id ?? null,
  );
  const [localAnswers, setLocalAnswers] = useState<Record<string, string>>({});
  const [localTeachings, setLocalTeachings] = useState<Record<string, StationTeaching>>({});
  const [freshLessons, setFreshLessons] = useState<string[]>([]);
  const [selections, setSelections] = useState<Record<string, string[]>>({});
  const [works, setWorks] = useState<Record<string, WorkOutcome>>({});
  const [checks, setChecks] = useState<Record<string, CheckOutcome>>({});
  const [pendingOption, setPendingOption] = useState<string | null>(null);
  const [verifying, setVerifying] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<SessionError | null>(null);
  const [localFinal, setLocalFinal] = useState<LessonAttempt | null>(null);
  const [chat, setChat] = useState<ChatLine[]>([]);
  const [chatBusy, setChatBusy] = useState(false);

  const answers = useMemo(() => ({ ...view.openingAnswers, ...localAnswers }), [view.openingAnswers, localAnswers]);
  const teachings = useMemo(() => ({ ...view.teachings, ...localTeachings }), [view.teachings, localTeachings]);

  const active = stations.find((s) => s.id === activeId) ?? null;
  const index = active ? stations.indexOf(active) : -1;
  const teaching = active ? teachings[active.id] : undefined;
  const work = active ? (works[active.id] ?? null) : null;
  const check = active ? (checks[active.id] ?? null) : null;
  const workDone = active ? Boolean(work) || view.workDone.includes(active.id) : false;

  const phase: Phase = !active
    ? "passed"
    : !answers[active.id]
      ? "opening"
      : !teaching
        ? "preparing"
        : !workDone
          ? "work"
          : !passed.has(active.id)
            ? "check"
            : "passed";

  const nextStation = NEXT_STATION(stations, passed);
  const nextLabel = nextStation ? "Station suivante →" : "Passer à l'exercice →";
  const currentForMap = active && !passed.has(active.id) ? active.id : (nextStation?.id ?? null);
  const drawerStatuses = Object.fromEntries(stations.map((s) => [s.id, statusFor(s.id, passed, currentForMap)]));
  const stageSelection = (() => {
    if (!active || !teaching) return [];
    if (phase === "check" || phase === "passed") return work?.selection ?? correctSelection(teaching.workObject);
    return selections[active.id] ?? defaultSelection(teaching.workObject);
  })();

  const fail = (scope: SessionError["scope"], message: string, retry: () => void) => setError({ scope, message, retry });

  const openStation = async (station: (typeof stations)[number], optionId: string) => {
    setError(null);
    setPendingOption(optionId);
    setLocalAnswers((prev) => ({ ...prev, [station.id]: optionId }));
    const result = await safely(() => actions.answerOpening(station.id, optionId));
    setPendingOption(null);
    if (result.ok) {
      setLocalTeachings((prev) => ({ ...prev, [station.id]: result.value }));
      setFreshLessons((prev) => [...prev, station.id]);
    } else {
      setLocalAnswers((prev) => {
        const next = { ...prev };
        delete next[station.id];
        return next;
      });
      fail("opening", result.error, () => void openStation(station, optionId));
    }
  };

  const verify = async () => {
    if (!active || !teaching) return;
    const station = active;
    const selection = stageSelection;
    setError(null);
    setVerifying(true);
    const result = await safely(() => actions.recordWork(station.id, selection));
    setVerifying(false);
    if (result.ok) {
      setWorks((prev) => ({ ...prev, [station.id]: { selection, correct: result.value.correct, detail: result.value.detail } }));
    } else {
      fail("work", result.error, () => void verify());
    }
  };

  const answerCheck = async (optionId: string) => {
    if (!active) return;
    const station = active;
    setError(null);
    setPendingOption(optionId);
    const result = await safely(() => actions.answerCheck(station.id, optionId));
    setPendingOption(null);
    if (result.ok) {
      setChecks((prev) => ({ ...prev, [station.id]: { optionId, ...result.value } }));
      if (result.value.passed) {
        setPassedLocal((prev) => [...prev, station.id]);
        router.refresh();
      }
    } else {
      fail("check", result.error, () => void answerCheck(optionId));
    }
  };

  const goNext = () => {
    setError(null);
    setActiveId(nextStation?.id ?? null);
    router.refresh();
    window.scrollTo({ top: 0, behavior: "smooth" });
  };

  const focusCheck = () => {
    const first = document.querySelector<HTMLElement>("#check-options button:not([disabled])");
    first?.focus();
    first?.scrollIntoView({ block: "center", behavior: "smooth" });
  };

  const submitFinal = async (answer: string) => {
    setError(null);
    setSubmitting(true);
    const result = await safely(() => actions.submitFinal(answer));
    setSubmitting(false);
    if (result.ok) {
      setLocalFinal(result.value);
      router.refresh();
    } else {
      fail("final", result.error, () => void submitFinal(answer));
    }
  };

  const restart = async () => {
    const result = await safely(() => actions.reset());
    if (result.ok) {
      setMapOpen(false);
      onRestarted();
      router.refresh();
    }
  };

  const showSummary = (id: string) => {
    const el = document.getElementById(`sum-${id}`);
    if (!(el instanceof HTMLDetailsElement)) return;
    el.open = true;
    el.scrollIntoView({ block: "center", behavior: "smooth" });
    el.querySelector("summary")?.focus();
  };

  const sendChat = async (message: string) => {
    const stamp = Date.now();
    const replyId = `a-${stamp}`;
    setChatBusy(true);
    setChat((prev) => [...prev, { id: `u-${stamp}`, role: "user", content: message }, { id: replyId, role: "assistant", content: "" }]);
    const patch = (fn: (content: string) => string) => setChat((prev) => prev.map((l) => (l.id === replyId ? { ...l, content: fn(l.content) } : l)));
    try {
      const res = await fetch(tutorEndpoint, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ message, stepId, stationId: active?.id }),
      });
      if (!res.ok || !res.body) {
        const text = await res.text().catch(() => "");
        patch(() => text.trim() || TUTOR_DOWN);
        return;
      }
      const reader = res.body.getReader();
      const decoder = new TextDecoder();
      for (;;) {
        const { done, value } = await reader.read();
        if (done) break;
        const chunk = decoder.decode(value, { stream: true });
        patch((content) => content + chunk);
      }
    } catch {
      patch((content) => content || TUTOR_DOWN);
    } finally {
      setChatBusy(false);
    }
  };

  const passedCount = passed.size;
  const attempt = localFinal ?? view.finalAttempt;

  return (
    <div className={styles.session}>
      <header className={`enter ${styles.top}`}>
        <div className={styles.topMain}>
          <Link href="/app/carte" className={styles.back}>
            ← Ma carte
          </Link>
          <div className="eyebrow">Ma leçon · {map.minutes} min</div>
          <h1 title={stepTitle}>{map.objective}</h1>
        </div>
        <div className={styles.topSide}>
          <Ring done={passedCount} total={stations.length} />
          <button type="button" className={styles.ghost} onClick={() => setMapOpen(true)} aria-haspopup="dialog">
            Voir la carte
          </button>
        </div>
      </header>

      <div className={styles.grid}>
        <div className={styles.stageCol}>
          {active ? (
            <Stage
              map={map}
              station={active}
              index={index}
              total={stations.length}
              phase={phase}
              teaching={teaching}
              artSrc={artSrc}
              selection={stageSelection}
              work={work}
              busy={verifying}
              error={error}
              onSelect={(selection) => setSelections((prev) => ({ ...prev, [active.id]: selection }))}
              onVerify={() => void verify()}
              onContinue={focusCheck}
              onNext={goNext}
              nextLabel={nextLabel}
              isFirst={index === 0 || passedCount === 0}
            />
          ) : (
            <FinalCard key={attempt?.id ?? "new"} map={map} attempt={attempt} busy={submitting} error={error} onSubmit={(a) => void submitFinal(a)} />
          )}
        </div>

        <TutorColumn
          stations={stations}
          passed={passed}
          active={active}
          phase={phase}
          answers={answers}
          teachings={teachings}
          freshLesson={Boolean(active && freshLessons.includes(active.id))}
          work={work}
          check={check}
          pendingOption={pendingOption}
          error={error}
          onOpening={(optionId) => active && void openStation(active, optionId)}
          onRetryOpening={() => active && answers[active.id] && void openStation(active, answers[active.id])}
          onCheck={(optionId) => void answerCheck(optionId)}
          chat={chat}
          chatBusy={chatBusy}
          onSend={(message) => void sendChat(message)}
        />
      </div>

      <MapDrawer open={mapOpen} onClose={closeMap} map={map} statuses={drawerStatuses} artSrc={artSrc} onPickPassed={showSummary} onReset={restart} />
    </div>
  );
}
