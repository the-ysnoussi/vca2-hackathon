"use client";
// placeholder: Lane A restyles
import { useRef, useState } from "react";
import type { TutorMessage } from "@/lib/types";

interface ChatLine {
  id: string;
  role: "user" | "assistant";
  content: string;
}

const NETWORK_ERROR = "Le tuteur ne répond pas pour le moment. Réessaie dans un instant.";

export function TutorChat({ history }: { history: TutorMessage[] }) {
  const [lines, setLines] = useState<ChatLine[]>(() =>
    history.map((m) => ({ id: m.id, role: m.role, content: m.content })),
  );
  const [input, setInput] = useState("");
  const [streaming, setStreaming] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const counter = useRef(0);

  async function send(event: React.FormEvent) {
    event.preventDefault();
    const message = input.trim();
    if (!message || streaming) return;
    const userId = `local-${counter.current++}`;
    const replyId = `local-${counter.current++}`;
    setInput("");
    setError(null);
    setStreaming(true);
    setLines((prev) => [
      ...prev,
      { id: userId, role: "user", content: message },
      { id: replyId, role: "assistant", content: "" },
    ]);
    try {
      const res = await fetch("/api/tutor", {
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
      // drop the empty placeholder so the history stays clean
      setLines((prev) => prev.filter((l) => !(l.id === replyId && l.content === "")));
    } finally {
      setStreaming(false);
    }
  }

  return (
    <div className="grid gap-4">
      <ul aria-live="polite" className="grid gap-3">
        {lines.length === 0 ? <li>Pose ta première question au tuteur.</li> : null}
        {lines.map((l) => (
          <li key={l.id} className={l.role === "user" ? "text-right" : ""}>
            <span className="block text-sm">{l.role === "user" ? "Toi" : "Le tuteur"}</span>
            <span className="whitespace-pre-wrap">{l.content || "…"}</span>
          </li>
        ))}
      </ul>
      {error ? <p role="alert" className="text-red-700">{error}</p> : null}
      <form onSubmit={send} className="flex gap-2">
        <label className="sr-only" htmlFor="tutor-input">Ta question</label>
        <input
          id="tutor-input"
          value={input}
          onChange={(e) => setInput(e.target.value)}
          maxLength={2000}
          placeholder="Écris ta question…"
          className="flex-1 border p-2"
        />
        <button type="submit" disabled={streaming || input.trim() === ""} className="rounded border px-4 py-2 disabled:opacity-50">
          {streaming ? "Le tuteur écrit…" : "Envoyer"}
        </button>
      </form>
    </div>
  );
}
