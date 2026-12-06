'use client';
// The analysis: the employee's profile (their questionnaire is already done) weighed against the firm's needs.
// About 7 seconds, then the skill map. One thing to read at a time: the line being checked.
import { useRouter } from 'next/navigation';
import { useEffect, useState } from 'react';
import { type Gender } from '@/components/flow/content';
import { analysisFor, JOB } from '@/components/flow/assessment';
import { useEmployee } from './useEmployee';
import styles from './onboard.module.css';

const STEP_MS = 1300;

export function Analyse() {
  const router = useRouter();
  const session = useEmployee({ needRole: true });
  const [tick, setTick] = useState(0);
  const ANALYSIS = analysisFor(session?.role?.id);
  const total = ANALYSIS.status.length;

  useEffect(() => {
    if (!session?.role) return;
    if (tick >= total) {
      const t = setTimeout(() => router.push('/parcours'), 700);
      return () => clearTimeout(t);
    }
    const t = setTimeout(() => setTick((n) => n + 1), STEP_MS);
    return () => clearTimeout(t);
  }, [tick, total, router, session?.role]);

  if (!session?.role) return null;
  const gender = (session.person.gender ?? 'F') as Gender;
  const job = JOB[session.role.id]?.[gender] ?? session.role.name[gender];
  // left list ticks on steps 0–2, right list on 1–3: both sides fill as the balance settles
  const doneYou = Math.min(3, tick);
  const doneFirm = Math.max(0, Math.min(3, tick - 1));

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
            {session.person.name} · {job}
          </h2>
          <ul>
            {ANALYSIS.you.map((r, i) => (
              <li key={r.label} data-done={i < doneYou || undefined}>
                <Check />
                <span>
                  <b>{r.label}</b>
                  <small>{r.detail}</small>
                </span>
              </li>
            ))}
          </ul>
        </section>

        <div className={styles.beam} data-settled={tick >= total || undefined}>
          {/* eslint-disable-next-line @next/next/no-img-element -- painted balance */}
          <img src="/skills/step-mkt-mesure.webp" alt="" />
        </div>

        <section className={styles.side}>
          <h2>
            <small>Le cabinet</small>
            Halden &amp; Rocher Conseil
          </h2>
          <ul>
            {ANALYSIS.firm.map((r, i) => (
              <li key={r.label} data-done={i < doneFirm || undefined}>
                <Check />
                <span>
                  <b>{r.label}</b>
                  <small>{r.detail}</small>
                </span>
              </li>
            ))}
          </ul>
        </section>
      </div>

      <div className={styles.progress} role="status">
        <p key={tick}>{ANALYSIS.status[Math.min(tick, total - 1)]}</p>
        <span className="bar">
          <i style={{ width: `${(Math.min(tick + 1, total) / total) * 100}%` }} />
        </span>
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
