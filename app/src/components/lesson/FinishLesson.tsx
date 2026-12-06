'use client';
// The demo's way out of a lesson: « Finir le cours » marks the skill as learned and opens the congratulations,
// then the map with the new skill in green and the next course being prepared.
import { useRouter } from 'next/navigation';
import { useState } from 'react';
import { saveProgress } from '@/components/flow/session';
import styles from './finish.module.css';

export function FinishLesson({ stepId }: { stepId: string }) {
  const router = useRouter();
  const [leaving, setLeaving] = useState(false);

  function finish() {
    if (leaving) return;
    setLeaving(true);
    saveProgress({ finished: [stepId] });
    // the page fades first, so the congratulations come in on a clean page
    document.documentElement.dataset.leaving = '';
    setTimeout(() => {
      delete document.documentElement.dataset.leaving;
      router.push('/bravo');
    }, 320);
  }

  return (
    <>
      <div className={styles.spacer} aria-hidden />
      <footer className={styles.bar}>
        <div className={styles.in}>
          <p>Tu as fait le tour de ta leçon ? Valide ta compétence.</p>
          <button className="cta" onClick={finish} disabled={leaving}>
            Finir le cours →
          </button>
        </div>
      </footer>
    </>
  );
}
