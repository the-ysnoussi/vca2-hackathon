'use client';
import { useRouter } from 'next/navigation';
import { useCallback, useEffect, useRef, useState } from 'react';
import { AnalyseView } from '@/components/screens/Analyse';
import { analyseAction } from '@/lib/mvp/actions';

type Line = { label: string; detail: string };
type Result = { you: Line[]; firm: Line[] };

const STATUS = [
  'Lecture de tes réponses au quiz…',
  'Lecture des objectifs 2027 du cabinet…',
  'Ce qu’on attend de ton rôle, avec les outils de l’équipe…',
  'Repérage de tes points à renforcer et de tes points forts…',
  'Choix de ta première formation…',
];

/** The analysis for real: the AI reads the quiz and the firm's context (15 to 40 s), then the lines tick in. */
export function MvpAnalyse({ name, job, labels, initial }: {
  name: string;
  job: string;
  labels: { you: string[]; firm: string[] };
  initial: Result | null;
}) {
  const router = useRouter();
  const [result, setResult] = useState<Result | null>(initial);
  const [error, setError] = useState<string | null>(null);
  const started = useRef(false);

  const run = useCallback(async () => {
    setError(null);
    const r = await analyseAction();
    if (r.ok) setResult(r.value);
    else setError(r.error);
  }, []);

  useEffect(() => {
    if (initial || started.current) return;
    started.current = true;
    void run();
  }, [initial, run]);

  const blank = (list: string[]) => list.map((label) => ({ label, detail: '' }));
  const onDone = useCallback(() => router.push('/parcours'), [router]);
  return (
    <AnalyseView
      name={name}
      job={job}
      you={result?.you ?? blank(labels.you)}
      firm={result?.firm ?? blank(labels.firm)}
      status={STATUS}
      ready={!!result}
      onDone={onDone}
      error={error}
      onRetry={() => void run()}
    />
  );
}
