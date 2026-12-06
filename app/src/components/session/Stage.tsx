"use client";

import type { LessonMap, LessonStation, StationTeaching } from "@/lib/types";
import { AiAnswerObject } from "./AiAnswerObject";
import { CompareObject } from "./CompareObject";
import { FlagObject } from "./FlagObject";
import { OrderObject } from "./OrderObject";
import { KIND_LABEL, type Phase, type SessionError, type WorkOutcome } from "./state";
import { canVerify } from "./workobjects";
import styles from "./session.module.css";

export interface StageProps {
  map: LessonMap;
  station: LessonStation;
  index: number;
  total: number;
  phase: Phase;
  teaching: StationTeaching | undefined;
  artSrc: string;
  /** what the object shows: the live selection, or after the check the learner's answer (the right one after a reload) */
  selection: string[];
  work: WorkOutcome | null;
  busy: boolean;
  error: SessionError | null;
  onSelect: (selection: string[]) => void;
  onVerify: () => void;
  onContinue: () => void;
  onNext: () => void;
  nextLabel: string;
  isFirst: boolean;
}

function Hourglass({ text }: { text: string }) {
  return (
    <div className={styles.wait} role="status">
      {/* eslint-disable-next-line @next/next/no-img-element -- painted hourglass */}
      <img src="/icons/loading.webp" alt="" />
      <p>{text}</p>
    </div>
  );
}

export function Stage(props: StageProps) {
  const { map, station, index, total, phase, teaching, work, busy, error } = props;
  const object = teaching?.workObject;
  const showsObject = Boolean(object) && (phase === "work" || phase === "check" || phase === "passed");
  const revealed = phase === "check" || phase === "passed";
  const workError = error?.scope === "work" ? error : null;

  const instruction = (() => {
    if (phase === "opening") return "Réponds d'abord à la question du tuteur.";
    if (phase === "preparing") return "Le tuteur prépare ta station.";
    if (phase === "work" && object) return object.instruction;
    if (phase === "check") return "Réponds à la question du tuteur pour valider la station.";
    return "Station validée. Tu peux avancer.";
  })();

  return (
    <section className={styles.stage} aria-label="La scène" key={`${station.id}-${phase === "opening" || phase === "preparing" ? phase : "on"}`}>
      <div className={styles.stageIn}>
        <p className={styles.crumb}>
          {KIND_LABEL[station.kind]} {index + 1} sur {total} · {station.title}
        </p>
        <h2 className={styles.instruction}>{instruction}</h2>

        {phase === "opening" ? (
          <div className={styles.intro}>
            {/* eslint-disable-next-line @next/next/no-img-element -- painted skill object */}
            <img src={props.artSrc} alt="" />
            <p>Avant d&apos;expliquer, le tuteur veut savoir ce que tu en penses. Sa question est dans la colonne de gauche.</p>
            <a href="#tutor" className={styles.toTutor}>
              Voir la question ↓
            </a>
          </div>
        ) : null}
        {phase === "opening" && props.isFirst ? (
          <div className={styles.why}>
            <b>Pourquoi pour toi</b>
            <p>{map.whyForYou}</p>
          </div>
        ) : null}

        {phase === "preparing" ? <Hourglass text="Le tuteur prépare ta station…" /> : null}

        {showsObject && object ? (
          <div className={styles.object} data-revealed={revealed || undefined}>
            {object.kind === "flag" ? <FlagObject object={object} selection={props.selection} onChange={props.onSelect} revealed={revealed} /> : null}
            {object.kind === "compare" ? <CompareObject object={object} selection={props.selection} onChange={props.onSelect} revealed={revealed} /> : null}
            {object.kind === "order" ? <OrderObject object={object} selection={props.selection} onChange={props.onSelect} revealed={revealed} /> : null}
            {object.kind === "ai-answer" ? <AiAnswerObject object={object} selection={props.selection} onChange={props.onSelect} revealed={revealed} /> : null}
          </div>
        ) : null}

        {work && revealed && work.detail ? (
          <p className={styles.verdict} data-ok={work.correct === true || undefined} data-wrong={work.correct === false || undefined}>
            {work.detail}
          </p>
        ) : null}

        {workError ? (
          <p className={styles.error} role="alert">
            {workError.message}{" "}
            <button type="button" className="alt" onClick={workError.retry}>
              Réessayer
            </button>
          </p>
        ) : null}

        {phase === "work" && object ? (
          <div className={styles.actions}>
            <button type="button" className="cta" onClick={props.onVerify} disabled={busy || !canVerify(object, props.selection)} aria-busy={busy}>
              {busy ? "Vérification…" : "Vérifier"}
            </button>
          </div>
        ) : null}
        {phase === "check" ? (
          <div className={styles.actions}>
            <button type="button" className="cta" onClick={props.onContinue}>
              Continuer →
            </button>
          </div>
        ) : null}
        {phase === "passed" ? (
          <div className={styles.actions}>
            <button type="button" className="cta" onClick={props.onNext}>
              {props.nextLabel}
            </button>
          </div>
        ) : null}
      </div>
    </section>
  );
}
