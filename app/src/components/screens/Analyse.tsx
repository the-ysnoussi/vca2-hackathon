'use client';
// The analysis: the employee's profile (their questionnaire is already done) weighed against the firm's needs.
// Demo: about 7 seconds of scripted text. MVP: the real analysis by the AI. Then the skill map. One thing to read at a time: the line being checked.
import { useRouter } from 'next/navigation';
import { useCallback, useEffect, useState } from 'react';
import { type Gender } from '@/components/flow/content';
import { analysisFor, JOB } from '@/components/flow/assessment';
import { withBase } from '@/lib/base';
import { useEmployee } from './useEmployee';
import styles from './onboard.module.css';

const STEP_MS = 1300;
const WAIT_MS = 2600;

type Line = { label: string; detail: string };

/** The demo: the scripted analysis of the role picked on the deck. */
export function Analyse() {
  const router = useRouter();
  const session = useEmployee({ needRole: true });
  const onDone = useCallback(() => router.push('/parcours'), [router]);
  if (!session?.role) return null;
  const a = analysisFor(session.role.id);
  const gender = (session.person.gender ?? 'F') as Gender;
  return (
    <AnalyseView
      name={session.person.name}
      job={JOB[session.role.id]?.[gender] ?? session.role.name[gender]}
      you={a.you}
      firm={a.firm}
      status={a.status}
      ready
      onDone={onDone}
    />
  );
}

/**
 * The balance: the employee's three lines on the left, the firm's three on the right, one status line under it.
 * While `ready` is false (the MVP waits for the AI), the status lines cycle and the details stay blank;
 * once ready, the lines tick in one by one, then `onDone`.
 */
export function AnalyseView({ name, job, you, firm, status, ready, onDone, error, onRetry }: {
  name: string;
  job: string;
  you: Line[];
  firm: Line[];
  status: string[];
  ready: boolean;
  onDone: () => void;
  error?: string | null;
  onRetry?: () => void;
}) {
  const [tick, setTick] = useState(0);
  const [wait, setWait] = useState(0);
  const total = status.length;

  useEffect(() => {
    if (!ready || error) return;
    if (tick >= total) {
      const t = setTimeout(onDone, 700);
      return () => clearTimeout(t);
    }
    const t = setTimeout(() => setTick((n) => n + 1), STEP_MS);
    return () => clearTimeout(t);
  }, [tick, total, ready, error, onDone]);

  // waiting for the AI: the status line walks through what is being read, again and again
  useEffect(() => {
    if (ready || error) return;
    const t = setInterval(() => setWait((n) => n + 1), WAIT_MS);
    return () => clearInterval(t);
  }, [ready, error]);

  // left list ticks on steps 0–2, right list on 1–3: both sides fill as the balance settles
  const doneYou = ready ? Math.min(3, tick) : 0;
  const doneFirm = ready ? Math.max(0, Math.min(3, tick - 1)) : 0;
  const line = error ?? (ready ? status[Math.min(tick, total - 1)] : status[wait % (total - 1)]);
  const width = ready ? (Math.min(tick + 1, total) / total) * 100 : Math.min(85, 12 + wait * 9);

  return (
    <div className={styles.analyse}>
      <header className="enter">
        <div className="eyebrow">L’analyse</div>
        <h1 className="h-fell">On compare ton profil aux besoins du cabinet</h1>
      </header>

      <div className={styles.scale}>
        <section className={styles.side}>
          <h2>
            <small>Ton profil</small>
            {name} · {job}
          </h2>
          <ul>
            {you.map((r, i) => (
              <li key={r.label} data-done={i < doneYou || undefined}>
                <Check />
                <span>
                  <b>{r.label}</b>
                  <small>{ready ? r.detail : '…'}</small>
                </span>
              </li>
            ))}
          </ul>
        </section>

        <div className={styles.beam} data-settled={(ready && tick >= total) || undefined}>
          {/* eslint-disable-next-line @next/next/no-img-element -- painted balance */}
          <img src={withBase('/skills/step-mkt-mesure.webp')} alt="" />
        </div>

        <section className={styles.side}>
          <h2>
            <small>Le cabinet</small>
            Halden &amp; Rocher Conseil
          </h2>
          <ul>
            {firm.map((r, i) => (
              <li key={r.label} data-done={i < doneFirm || undefined}>
                <Check />
                <span>
                  <b>{r.label}</b>
                  <small>{ready ? r.detail : '…'}</small>
                </span>
              </li>
            ))}
          </ul>
        </section>
      </div>

      <div className={styles.progress} role="status">
        <p key={error ? 'error' : ready ? tick : `w${wait}`} role={error ? 'alert' : undefined}>{line}</p>
        {error && onRetry ? (
          <button className="cta" onClick={onRetry}>
            Réessayer
          </button>
        ) : (
          <span className="bar">
            <i style={{ width: `${width}%` }} />
          </span>
        )}
      </div>
    </div>
  );
}

function Check() {
  return (
    <svg viewBox="0 0 16 16" width="16" height="16" aria-hidden className="check">
      <path d="M8 1.2 14.8 8 8 14.8 1.2 8Z" fill="currentColor" />
      <path d="M5.3 8.1l1.8 1.8 3.6-3.9" fill="none" stroke="#fbf8f1" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  );
}
