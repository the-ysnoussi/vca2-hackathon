'use client';
// « Ta première formation est prête »: one object, one title, three facts, one button that opens the lesson.
import { useTransition } from 'react';
import { saveProgress } from '@/components/flow/session';
import { FIRST, stepArt } from '@/components/flow/assessment';
import { signInTo } from '@/lib/auth/actions';
import { useEmployee } from './useEmployee';
import type { MapStep } from './Parcours';
import styles from './onboard.module.css';

/** The demo: the first training of the role picked on the deck; the button opens the engine session there. */
export function Pret({ steps }: { steps: MapStep[] }) {
  const session = useEmployee({ needRole: true });
  const [pending, startTransition] = useTransition();
  if (!session?.role) return null;

  const first = steps.find((s) => s.id === (FIRST[session.role!.id]?.stepId ?? 'step-mkt-calendrier'));
  const stepId = first?.id ?? 'step-mkt-calendrier';

  function start() {
    saveProgress({ bilanDone: true });
    startTransition(() => signInTo(session!.person.userId, `/app/carte/${stepId}/lecon`));
  }
  return <PretView stepId={stepId} title={first?.title} depth={first?.depth ?? 0} onStart={start} pending={pending} />;
}

export function PretView({ stepId, title, depth, onStart, pending }: {
  stepId: string;
  title: string | undefined;
  depth: number;
  onStart: () => void;
  pending: boolean;
}) {
  return (
    <div className={styles.pret}>
      {/* eslint-disable-next-line @next/next/no-img-element -- painted skill object */}
      <img className={styles.pretArt} src={stepArt(stepId, depth)} alt="" />
      <div className="eyebrow">Ta première formation est prête</div>
      <h1 className="h-fell">{title ?? 'Ta première formation'}</h1>
      <ul className={styles.facts}>
        <li>
          <b>12 min</b>
          <span>à ton rythme</span>
        </li>
        <li>
          <b>Écrite pour toi</b>
          <span>tes tâches, tes outils, les règles du cabinet</span>
        </li>
        <li>
          <b>Un exercice</b>
          <span>corrigé avec les critères de ton équipe</span>
        </li>
      </ul>
      <button className="cta" onClick={onStart} disabled={pending}>
        {pending ? 'Ouverture…' : 'Commencer ma formation →'}
      </button>
    </div>
  );
}
