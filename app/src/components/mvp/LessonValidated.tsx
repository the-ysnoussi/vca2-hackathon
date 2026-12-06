import Link from 'next/link';
import styles from '@/components/lesson/finish.module.css';

/** The MVP's way out of a lesson: shown once the final exercise is graded above the mastery bar (the skill is done). */
export function LessonValidated({ stepId }: { stepId: string }) {
  return (
    <>
      <div className={styles.spacer} aria-hidden />
      <footer className={styles.bar}>
        <div className={styles.in}>
          <p>Ton exercice est validé : la compétence est acquise.</p>
          <Link className="cta" href={`/bravo?step=${encodeURIComponent(stepId)}`}>
            Voir ma compétence →
          </Link>
        </div>
      </footer>
    </>
  );
}
