"use client";
import { useState } from "react";
import type { LessonSection } from "@/lib/types";
import { RichText } from "./RichText";
import styles from "./lesson.module.css";

/** hook (a prediction kept client-side) and check (answer, then reveal the answer key). Nothing is sent to the server. */
export function ThinkingSection({ section, id }: { section: LessonSection; id?: string }) {
  const [pick, setPick] = useState<number | null>(null);
  const [shown, setShown] = useState(false);
  const isCheck = section.kind === "check";
  return (
    <section id={id} aria-labelledby={`${id}-t`} className={styles.pause}>
      <span className={styles.kicker}>{isCheck ? "Vérifie ce qui reste" : "Avant de lire, devine"}</span>
      <h2 id={`${id}-t`}>{section.title}</h2>
      <RichText text={section.body} />
      {section.question ? <p className={styles.question}>{section.question}</p> : null}
      {section.options && section.options.length > 0 ? (
        <ul className={styles.opts} role="radiogroup">
          {section.options.map((option, i) => (
            <li key={i}>
              <button type="button" role="radio" aria-checked={pick === i} className={styles.opt} onClick={() => setPick(i)}>
                <span className={styles.key}>{String.fromCharCode(65 + i)}</span>
                {option}
              </button>
            </li>
          ))}
        </ul>
      ) : null}
      <label className={styles.field}>
        <span>{isCheck ? "Ta réponse" : section.options?.length ? "Pourquoi ce choix ? (facultatif)" : "Ta prédiction"}</span>
        <textarea rows={3} maxLength={1500} />
      </label>
      {isCheck && section.answerKey ? (
        <div className={styles.reveal}>
          <button type="button" className="alt" aria-expanded={shown} onClick={() => setShown((v) => !v)}>
            {shown ? "Masquer la réponse attendue" : "Voir la réponse attendue"}
          </button>
          {shown ? <p className={styles.answer}>{section.answerKey}</p> : null}
        </div>
      ) : null}
    </section>
  );
}
