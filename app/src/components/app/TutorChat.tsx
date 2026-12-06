"use client";
// Le tuteur: one conversation with a tutor who knows the firm, the role and the map. The lantern is its face.
import { useEffect, useRef, useState } from "react";
import type { TutorMessage } from "@/lib/types";
import styles from "./tuteur.module.css";
import { withBase } from "@/lib/base";

interface ChatLine {
  id: string;
  role: "user" | "assistant";
  content: string;
}

const NETWORK_ERROR = "Le tuteur ne répond pas pour le moment. Réessaie dans un instant.";
const STARTERS = [
  "Comment je prépare le brief de la campagne « Transformation IA » ?",
  "Qu’est-ce que je dois vérifier avant de publier un post écrit avec l’IA ?",
  "Par quelle compétence je continue sur ma carte ?",
];

export function TutorChat({ history }: { history: TutorMessage[] }) {
  const [lines, setLines] = useState<ChatLine[]>(() => history.map((m) => ({ id: m.id, role: m.role, content: m.content })));
  const [input, setInput] = useState("");
  const [streaming, setStreaming] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const counter = useRef(0);
  const endRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    endRef.current?.scrollIntoView({ behavior: "smooth", block: "end" });
  }, [lines]);

  async function ask(raw: string) {
    const message = raw.trim();
    if (!message || streaming) return;
    const userId = `local-${counter.current++}`;
    const replyId = `local-${counter.current++}`;
    setInput("");
    setError(null);
    setStreaming(true);
    setLines((prev) => [...prev, { id: userId, role: "user", content: message }, { id: replyId, role: "assistant", content: "" }]);
    try {
      const res = await fetch(withBase("/api/tutor"), {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ message }),
      });
      if (!res.ok || !res.body) throw new Error(`status ${res.status}`);
      const reader = res.body.getReader();
      const decoder = new TextDecoder();
      for (;;) {
        const { done, value } = await reader.read();
        if (done) break;
        const chunk = decoder.decode(value, { stream: true });
        setLines((prev) => prev.map((l) => (l.id === replyId ? { ...l, content: l.content + chunk } : l)));
      }
    } catch {
      setError(NETWORK_ERROR);
      setLines((prev) => prev.filter((l) => !(l.id === replyId && l.content === "")));
    } finally {
      setStreaming(false);
    }
  }

  return (
    <div className={styles.wrap}>
      <header className={styles.top}>
        {/* eslint-disable-next-line @next/next/no-img-element -- the tutor's painted face */}
        <img src="/icons/tuteur-avatar.webp" alt="" className={styles.lantern} data-lit={streaming || undefined} />
        <div>
          <div className="eyebrow">Le tuteur</div>
          <h1 className="h-fell">Pose ta question</h1>
          <p className="lede">Il connaît Halden &amp; Rocher, tes objectifs et ta carte.</p>
        </div>
      </header>

      <ol className={styles.thread} aria-live="polite">
        {lines.map((l) => (
          <li key={l.id} data-role={l.role}>
            {l.role === "assistant" ? (
              // eslint-disable-next-line @next/next/no-img-element -- small lantern beside each answer
              <img src="/icons/tuteur-avatar.webp" alt="" className={styles.face} />
            ) : null}
            <div className={styles.msg}>
              {l.content ? l.content : <span className={styles.dots} aria-label="Le tuteur écrit"><i /><i /><i /></span>}
            </div>
          </li>
        ))}
      </ol>

      {lines.length === 0 ? (
        <div className={styles.starters}>
          <p>Pour commencer :</p>
          {STARTERS.map((s) => (
            <button key={s} type="button" onClick={() => ask(s)}>
              {s}
              <span aria-hidden>→</span>
            </button>
          ))}
        </div>
      ) : null}

      {error ? (
        <p role="alert" className={styles.error}>
          {error}
        </p>
      ) : null}
      <div ref={endRef} className={styles.end} />

      <form
        className={styles.composer}
        onSubmit={(e) => {
          e.preventDefault();
          ask(input);
        }}
      >
        <label className="sr-only" htmlFor="tutor-input">
          Ta question
        </label>
        <textarea
          id="tutor-input"
          value={input}
          rows={1}
          onChange={(e) => setInput(e.target.value)}
          onKeyDown={(e) => {
            if (e.key === "Enter" && !e.shiftKey) {
              e.preventDefault();
              ask(input);
            }
          }}
          maxLength={2000}
          placeholder="Écris ta question…"
        />
        <button type="submit" className="cta" disabled={streaming || input.trim() === ""}>
          {streaming ? "Il écrit…" : "Envoyer"}
        </button>
      </form>
    </div>
  );
}
