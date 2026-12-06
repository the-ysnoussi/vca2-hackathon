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

/** The demo: the course finished with « Finir le cours », its stations from the pre-written lesson. */
export function Bravo({ steps, learned }: { steps: MapStep[]; learned: Record<string, Record<string, string[]>> }) {
  const router = useRouter();
  const session = useEmployee({ needRole: true });
  if (!session?.role) return null;

  const step = steps.find((s) => s.id === session.finished.at(-1));
  if (!step) {
    router.replace('/app/carte');
    return null;
  }
  return (
    <BravoView
      firstName={session.person.name.split(' ')[0]}
      step={step}
      can={learned[session.person.userId]?.[step.id] ?? []}
      href="/progres"
    />
  );
}

/** `can`: what the employee can do now (the stations of the lesson); the button leads to the map (`href`). */
export function BravoView({ firstName, step, can, href }: { firstName: string; step: MapStep; can: string[]; href: string }) {
  const router = useRouter();
  const [leaving, setLeaving] = useState(false);
  useLayoutEffect(() => () => setLeaving(false), []);

  function next() {
    if (leaving) return;
    setLeaving(true);
    setWorldScene('gone'); // the landscape sinks, then the map is drawn on plain paper
    setTimeout(() => router.push(href), 650);
  }

  return (
    <div className={styles.bravo} data-leaving={leaving || undefined}>
      <div className={styles.bravoArt}>
        <i aria-hidden />
        {/* eslint-disable-next-line @next/next/no-img-element -- painted skill object */}
        <img src={stepArt(step.id, step.depth)} alt="" />
      </div>
      <div className="eyebrow">Cours terminé · nouvelle compétence</div>
      <h1 className="h-fell">Bravo, {firstName} !</h1>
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
