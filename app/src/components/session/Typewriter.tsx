"use client";

import { useEffect, useState, useSyncExternalStore } from "react";
import styles from "./session.module.css";

const QUERY = "(prefers-reduced-motion: reduce)";
const subscribe = (notify: () => void) => {
  const mq = window.matchMedia(QUERY);
  mq.addEventListener("change", notify);
  return () => mq.removeEventListener("change", notify);
};

export function useReducedMotion(): boolean {
  return useSyncExternalStore(
    subscribe,
    () => window.matchMedia(QUERY).matches,
    () => false,
  );
}

/** Number of characters to show out of `total`, growing linearly over `durationMs`. Remount (key) to replay. */
export function useTypedCount(total: number, durationMs: number, run: boolean): number {
  const reduced = useReducedMotion();
  const active = run && !reduced;
  const [count, setCount] = useState(0);
  useEffect(() => {
    if (!active) return;
    let raf = 0;
    const start = performance.now();
    const tick = (now: number) => {
      const p = Math.min(1, (now - start) / durationMs);
      setCount(Math.round(p * total));
      if (p < 1) raf = requestAnimationFrame(tick);
    };
    raf = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(raf);
  }, [active, total, durationMs]);
  return active ? count : total;
}

/** Types the text in (≤ durationMs); the unseen rest keeps its room so nothing reflows. Screen readers get the whole text at once. */
export function Typewriter({ text, animate, durationMs = 1200 }: { text: string; animate: boolean; durationMs?: number }) {
  const shown = useTypedCount(text.length, durationMs, animate);
  return (
    <>
      <span className={styles.srOnly}>{text}</span>
      <span aria-hidden>
        {text.slice(0, shown)}
        <span style={{ visibility: "hidden" }}>{text.slice(shown)}</span>
      </span>
    </>
  );
}
