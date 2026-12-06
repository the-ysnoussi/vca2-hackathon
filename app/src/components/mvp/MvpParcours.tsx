'use client';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { useEffect, useRef, useState, useTransition } from 'react';
import { ParcoursView, type MapStep } from '@/components/screens/Parcours';
import { PretView } from '@/components/screens/Pret';
import { prepareLessonMvpAction } from '@/lib/mvp/actions';
import styles from '@/components/screens/onboard.module.css';

type Props = { job: string; steps: MapStep[]; known: string[]; firstId: string | undefined; why: string };

/** The skill map after the analysis (from the database): acquired in green, the first training lit. */
export function MvpParcours(props: Props) {
  const router = useRouter();
  return <ParcoursView {...props} onFirst={() => router.push('/pret')} />;
}

/** The map after a validated skill: it turns green, and the next lesson is really written meanwhile. */
export function MvpProgres({ fresh, next, prepared, ...props }: Props & {
  fresh: string;
  next: { id: string; title: string } | null;
  prepared: boolean;
}) {
  const freshTitle = props.steps.find((s) => s.id === fresh)?.title;
  const [ready, setReady] = useState(prepared);
  const [error, setError] = useState<string | null>(null);
  const started = useRef(false);

  async function prepare() {
    if (!next) return;
    setError(null);
    const r = await prepareLessonMvpAction(next.id);
    if (r.ok) setReady(true);
    else setError(r.error);
  }
  useEffect(() => {
    if (prepared || !next || started.current) return;
    started.current = true;
    void prepare();
    // eslint-disable-next-line react-hooks/exhaustive-deps -- once, on arrival
  }, []);

  const footer = !next ? (
    <div className={styles.prep} data-ready aria-live="polite">
      <p>
        <b>Tu as validé toutes les compétences ouvertes.</b> Les prochaines arrivent avec les nouveautés de ton métier.
      </p>
    </div>
  ) : (
    <div className={styles.prep} data-ready={ready || undefined} aria-live="polite">
      {ready ? (
        <>
          <p>
            <b>Ton 2e cours est prêt : « {next.title} ».</b> {props.why}
          </p>
          <Link className="cta" href={`/app/carte/${next.id}/lecon`}>
            Commencer →
          </Link>
        </>
      ) : error ? (
        <>
          <p role="alert">{error}</p>
          <button className="cta" onClick={() => void prepare()}>
            Réessayer
          </button>
        </>
      ) : (
        <p>
          <b>On prépare ton 2e cours…</b> Il part de ce que tu viens de faire dans « {freshTitle} ».
          <span className={styles.prepBar} aria-hidden />
        </p>
      )}
    </div>
  );
  return <ParcoursView {...props} fresh={fresh} next={footer} />;
}

/** « Ta première formation est prête »: the button opens the lesson (already signed in). */
export function MvpPret({ step }: { step: MapStep }) {
  const router = useRouter();
  const [pending, startTransition] = useTransition();
  return (
    <PretView
      stepId={step.id}
      title={step.title}
      depth={step.depth}
      pending={pending}
      onStart={() => startTransition(() => router.push(`/app/carte/${step.id}/lecon`))}
    />
  );
}
