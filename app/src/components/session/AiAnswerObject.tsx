"use client";

import { useMemo, useState } from "react";
import type { AiAnswerWorkObject } from "@/lib/types";
import { useTypedCount } from "./Typewriter";
import { highlightQuoted, type ObjectProps } from "./workobjects";
import styles from "./session.module.css";

/** The assistant's simulated answer, typed in, with the passage lifted from the source text highlighted. */
function AssistantAnswer({ answer, source, typeIn }: { answer: string; source: string; typeIn: boolean }) {
  const segments = useMemo(() => {
    const parts = highlightQuoted(answer, source);
    return parts.map((seg, i) => ({ ...seg, start: parts.slice(0, i).reduce((n, p) => n + p.text.length, 0) }));
  }, [answer, source]);
  const shown = useTypedCount(answer.length, Math.min(3200, Math.max(1400, answer.length * 14)), typeIn);
  return (
    <p className={styles.answerText}>
      <span className={styles.srOnly}>{answer}</span>
      <span aria-hidden>
        {segments.map((seg, i) => {
          const visible = Math.max(0, Math.min(seg.text.length, shown - seg.start));
          const rest = seg.text.length - visible;
          return (
            <span key={i} className={seg.mark ? styles.quoted : undefined}>
              {seg.text.slice(0, visible)}
              {rest > 0 ? <span style={{ visibility: "hidden" }}>{seg.text.slice(visible)}</span> : null}
            </span>
          );
        })}
        {shown < answer.length ? <i className={styles.caret} /> : null}
      </span>
    </p>
  );
}

/** The signature moment: which text will an AI assistant quote? Pick, then watch it answer. */
export function AiAnswerObject({ object, selection, onChange, revealed }: ObjectProps<AiAnswerWorkObject>) {
  const picked = selection[0] ?? null;
  const cited = object.variants.find((v) => v.cited) ?? object.variants[0];
  const [viewing, setViewing] = useState<string | null>(null);
  const shownVariant = object.variants.find((v) => v.id === viewing) ?? cited;

  return (
    <div>
      <figure className={styles.ask}>
        <figcaption>Question posée à un assistant IA</figcaption>
        <blockquote>{object.question}</blockquote>
      </figure>

      <div className={styles.candidates} role="group" aria-label="Textes candidats">
        {object.variants.map((v, index) => {
          const isCited = revealed && v.cited;
          return (
            <button
              key={v.id}
              type="button"
              className={styles.candidate}
              aria-pressed={revealed ? shownVariant.id === v.id : picked === v.id}
              data-cited={isCited || undefined}
              data-picked={revealed && picked === v.id ? true : undefined}
              onClick={() => (revealed ? setViewing(v.id) : onChange([v.id]))}
            >
              <span className={styles.kicker}>{v.label}</span>
              <span className={styles.versionText}>{v.text}</span>
              {revealed ? (
                <span className={styles.citeTag} data-cited={v.cited || undefined} style={{ animationDelay: `${index * 140}ms` }}>
                  {v.cited ? "cité" : "ignoré"}
                  {picked === v.id ? " · ton choix" : ""}
                </span>
              ) : null}
            </button>
          );
        })}
      </div>

      {revealed ? (
        <section className={styles.assistant} aria-label="Réponse de l'assistant">
          <header>
            <span className={styles.diamond} aria-hidden />
            <span>Réponse de l&apos;assistant</span>
            {shownVariant.id !== cited.id ? <em>avec le texte « {shownVariant.label} »</em> : null}
          </header>
          <AssistantAnswer key={shownVariant.id} answer={shownVariant.assistantAnswer} source={shownVariant.text} typeIn />
          <p className={styles.legend}>
            <mark className={styles.quoted}>Surligné</mark> : ce que l&apos;assistant reprend du texte. Touche un autre texte pour voir ce que ça donnerait.
          </p>
        </section>
      ) : (
        <p className={styles.hint}>Choisis le texte que tu penses voir cité.</p>
      )}

      {revealed ? (
        <div className={styles.why}>
          <b>Pourquoi</b>
          <p>{object.why}</p>
        </div>
      ) : null}
    </div>
  );
}
