'use client';
// « Félicitations » after a course: the skill's painted object, what the employee can do now (the lesson's stations),
// then the map with the new skill in green.
import { useRouter } from 'next/navigation';
import { useLayoutEffect, useState, type CSSProperties } from 'react';
import { stepArt } from '@/components/flow/assessment';
import { setWorldScene } from '@/components/shell/World';
import { useEmployee } from './useEmployee';
import type { MapStep } from './Parcours';
import styles from './onboard.module.css';

export function Bravo({ steps, learned }: { steps: MapStep[]; learned: Record<string, Record<string, string[]>> }) {
  const router = useRouter();
  const session = useEmployee({ needRole: true });
  const [leaving, setLeaving] = useState(false);
  useLayoutEffect(() => () => setLeaving(false), []);
  if (!session?.role) return null;

  const stepId = session.finished.at(-1);
  const step = steps.find((s) => s.id === stepId);
  if (!step) {
    router.replace('/app/carte');
    return null;
  }
  const can = learned[session.person.userId]?.[step.id] ?? [];
  const first = session.person.name.split(' ')[0];

  function next() {
    if (leaving) return;
    setLeaving(true);
    setWorldScene('gone'); // the landscape sinks, then the map is drawn on plain paper
    setTimeout(() => router.push('/progres'), 650);
  }

  return (
    <div className={styles.bravo} data-leaving={leaving || undefined}>
      <div className={styles.bravoArt}>
        <i aria-hidden />
        {/* eslint-disable-next-line @next/next/no-img-element -- painted skill object */}
        <img src={stepArt(step.id, step.depth)} alt="" />
      </div>
      <div className="eyebrow">Cours terminé · nouvelle compétence</div>
      <h1 className="h-fell">Bravo, {first} !</h1>
      <p className={styles.bravoLede}>
        Tu sais maintenant <b>{step.title.charAt(0).toLowerCase() + step.title.slice(1)}</b>.
      </p>
      {can.length > 0 && (
        <ul className={styles.canDo} aria-label="Ce que tu sais faire maintenant">
          {can.map((c, i) => (
            <li key={c} style={{ '--i': i } as CSSProperties}>
              <i aria-hidden />
              {c}
            </li>
          ))}
        </ul>
      )}
      <button className="cta" onClick={next} disabled={leaving} style={{ '--i': can.length } as CSSProperties}>
        Voir mon parcours →
      </button>
    </div>
  );
}
