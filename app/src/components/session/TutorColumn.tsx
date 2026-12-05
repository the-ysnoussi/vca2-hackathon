"use client";

import { useEffect, useRef, useState } from "react";
import type { LessonStation, StationTeaching } from "@/lib/types";
import { Typewriter } from "./Typewriter";
import { KIND_LABEL, type ChatLine, type CheckOutcome, type Phase, type SessionError, type WorkOutcome } from "./state";
import styles from "./session.module.css";

const LETTER = ["A", "B", "C", "D"];

export interface TutorColumnProps {
  stations: LessonStation[];
  passed: ReadonlySet<string>;
  /** the station on the stage, or null when the final exercise is on */
  active: LessonStation | null;
  phase: Phase;
  answers: Record<string, string>;
  teachings: Record<string, StationTeaching>;
  freshLesson: boolean;
  work: WorkOutcome | null;
  check: CheckOutcome | null;
  pendingOption: string | null;
  error: SessionError | null;
  onOpening: (optionId: string) => void;
  onRetryOpening: () => void;
  onCheck: (optionId: string) => void;
  chat: ChatLine[];
  chatBusy: boolean;
  onSend: (message: string) => void;
}

function Say({ children, label = "Tuteur" }: { children: React.ReactNode; label?: string }) {
  return (
    <div className={styles.say}>
      <span className={styles.who}>{label}</span>
      {children}
    </div>
  );
}

function Pending({ text }: { text: string }) {
  return (
    <div className={styles.pending} role="status">
      {/* eslint-disable-next-line @next/next/no-img-element -- painted hourglass */}
      <img src="/icons/loading.webp" alt="" />
      <span>{text}</span>
    </div>
  );
}

export function TutorColumn(props: TutorColumnProps) {
  const { stations, passed, active, phase, answers, teachings, freshLesson, work, check, pendingOption, error, chat, chatBusy } = props;
  const scroller = useRef<HTMLDivElement>(null);
  const [draft, setDraft] = useState("");
  const lastChat = chat[chat.length - 1];
  const teaching = active ? teachings[active.id] : undefined;
  const answerId = active ? answers[active.id] : undefined;
  const chosen = active?.opening.options.find((o) => o.id === answerId);
  const index = active ? stations.findIndex((s) => s.id === active.id) : -1;

  // Keep the newest thing in view inside the column (on desktop the column scrolls by itself).
  const marker = `${active?.id}|${phase}|${check?.optionId}|${check?.passed}|${chat.length}|${lastChat?.content.length ?? 0}`;
  useEffect(() => {
    const el = scroller.current;
    if (el && el.scrollHeight > el.clientHeight) el.scrollTo({ top: el.scrollHeight, behavior: "smooth" });
  }, [marker]);

  const submit = (event: React.FormEvent) => {
    event.preventDefault();
    const message = draft.trim();
    if (!message || chatBusy) return;
    setDraft("");
    props.onSend(message);
  };

  const checkError = error?.scope === "check" ? error : null;
  const openingError = error?.scope === "opening" ? error : null;

  return (
    <section id="tutor" className={styles.tutor} aria-label="Le tuteur">
      <header className={styles.tutorHead}>
        {/* eslint-disable-next-line @next/next/no-img-element -- the tutor's painted face */}
        <img src="/icons/tuteur-avatar.webp" alt="" />
        <div>
          <div className="eyebrow">Le tuteur</div>
          <p>Il te guide, station par station.</p>
        </div>
      </header>

      <div className={styles.tutorScroll} ref={scroller}>
        {stations
          .filter((s) => passed.has(s.id) && s.id !== active?.id)
          .map((s) => (
            <details key={s.id} id={`sum-${s.id}`} className={styles.summary}>
              <summary>
                <span className={styles.tick} aria-hidden />
                <span>{s.title}</span>
              </summary>
              <p className={styles.summaryIdea}>{s.idea}</p>
              {teachings[s.id] ? <p className={styles.summaryLesson}>{teachings[s.id].lesson}</p> : null}
            </details>
          ))}

        {active ? (
          <div key={active.id} className={styles.turn} aria-live="polite" aria-relevant="additions">
            <div className={styles.turnHead}>
              <span className={styles.kicker}>
                {KIND_LABEL[active.kind]} {index + 1} sur {stations.length}
              </span>
              <h2>{active.title}</h2>
            </div>

            {phase === "opening" ? (
              <>
                <Say>
                  <p>{active.opening.prompt}</p>
                </Say>
                <ul className={styles.opts}>
                  {active.opening.options.map((o, i) => (
                    <li key={o.id}>
                      <button type="button" className={styles.opt} aria-pressed={pendingOption === o.id} disabled={pendingOption !== null} onClick={() => props.onOpening(o.id)}>
                        <span className={styles.key}>{LETTER[i] ?? o.id}</span>
                        <span>{o.label}</span>
                      </button>
                    </li>
                  ))}
                </ul>
                <p className={styles.hint}>Il n&apos;y a pas de mauvaise réponse : le tuteur adapte la leçon à ce que tu penses.</p>
              </>
            ) : (
              <>
                <Say>
                  <p>{active.opening.prompt}</p>
                </Say>
                {chosen ? (
                  <div className={styles.me}>
                    <span className={styles.who}>Toi</span>
                    <p>{chosen.label}</p>
                  </div>
                ) : null}
              </>
            )}

            {openingError ? (
              <p className={styles.error} role="alert">
                {openingError.message}{" "}
                <button type="button" className="alt" onClick={openingError.retry}>
                  Réessayer
                </button>
              </p>
            ) : null}

            {phase === "preparing" ? (
              pendingOption !== null ? (
                <Pending text="Le tuteur prépare ta station…" />
              ) : !openingError ? (
                <p className={styles.error} role="alert">
                  Le tuteur n&apos;a pas fini de préparer cette station.{" "}
                  <button type="button" className="alt" onClick={props.onRetryOpening}>
                    Relancer
                  </button>
                </p>
              ) : null
            ) : null}

            {teaching && phase !== "opening" && phase !== "preparing" ? (
              <Say>
                <p className={styles.lesson}>
                  <Typewriter key={teaching.lesson} text={teaching.lesson} animate={freshLesson} />
                </p>
              </Say>
            ) : null}

            {work && (phase === "check" || phase === "passed") && work.detail ? (
              <div className={styles.feedback} data-ok={work.correct === true || undefined} data-wrong={work.correct === false || undefined}>
                <b>{work.correct ? "Bien vu." : "Pas tout à fait."}</b>
                <p>{work.detail}</p>
              </div>
            ) : null}

            {teaching && (phase === "check" || phase === "passed") ? (
              <div className={styles.check}>
                <span className={styles.kicker}>Vérifie</span>
                <p className={styles.question}>{teaching.check.prompt}</p>
                <ul className={styles.opts} id="check-options">
                  {teaching.check.options.map((o, i) => {
                    const mine = check?.optionId === o.id;
                    const state = phase === "passed" ? (mine || o.id === teaching.check.correctOptionId ? "right" : "idle") : mine && check && !check.passed ? "wrong" : "idle";
                    return (
                      <li key={o.id}>
                        <button
                          type="button"
                          className={styles.opt}
                          data-state={state}
                          aria-pressed={mine}
                          disabled={phase === "passed" || pendingOption !== null || state === "wrong"}
                          onClick={() => props.onCheck(o.id)}
                        >
                          <span className={styles.key}>{LETTER[i] ?? o.id}</span>
                          <span>{o.label}</span>
                        </button>
                      </li>
                    );
                  })}
                </ul>
                {pendingOption !== null ? <Pending text="Le tuteur corrige…" /> : null}
                {checkError ? (
                  <p className={styles.error} role="alert">
                    {checkError.message}{" "}
                    <button type="button" className="alt" onClick={checkError.retry}>
                      Réessayer
                    </button>
                  </p>
                ) : null}
                {check ? (
                  <div className={styles.feedback} data-ok={check.passed || undefined} data-wrong={!check.passed || undefined}>
                    <b>{check.passed ? "C'est ça." : "Pas encore."}</b>
                    <p>{check.explanation}</p>
                  </div>
                ) : null}
                {check && !check.passed && check.repair ? (
                  <Say label="On reprend autrement">
                    <p>{check.repair}</p>
                    <p className={styles.hint}>Choisis une autre réponse.</p>
                  </Say>
                ) : null}
              </div>
            ) : null}
          </div>
        ) : (
          <div className={styles.turn} aria-live="polite">
            <div className={styles.turnHead}>
              <span className={styles.kicker}>Dernière étape</span>
              <h2>Ton exercice</h2>
            </div>
            <Say>
              <p>Tu as passé toutes les stations. Il reste un exercice, dans ton propre travail : rends-le quand tu es prêt.</p>
            </Say>
          </div>
        )}

        {chat.length > 0 ? (
          <div className={styles.chat}>
            {chat.map((line) =>
              line.role === "user" ? (
                <div key={line.id} className={styles.me}>
                  <span className={styles.who}>Toi</span>
                  <p>{line.content}</p>
                </div>
              ) : (
                <Say key={line.id}>
                  <p className={styles.lesson}>{line.content || "…"}</p>
                </Say>
              ),
            )}
          </div>
        ) : null}
        <p className={styles.srOnly} role="status">
          {chatBusy ? "Le tuteur répond." : lastChat?.role === "assistant" ? "Le tuteur a répondu." : ""}
        </p>
      </div>

      <form className={styles.composer} onSubmit={submit}>
        <label className={styles.srOnly} htmlFor="tutor-ask">
          Ta question au tuteur
        </label>
        <input
          id="tutor-ask"
          type="text"
          value={draft}
          onChange={(e) => setDraft(e.target.value)}
          placeholder="Demande au tuteur…"
          maxLength={2000}
          autoComplete="off"
        />
        <button type="submit" disabled={chatBusy || draft.trim() === ""} aria-label="Envoyer au tuteur">
          <svg viewBox="0 0 16 16" width="16" height="16" aria-hidden>
            <path d="M2 8h11M9 4l4 4-4 4" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round" />
          </svg>
        </button>
      </form>
    </section>
  );
}
