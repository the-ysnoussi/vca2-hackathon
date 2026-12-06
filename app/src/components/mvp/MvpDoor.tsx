'use client';
// The MVP's front door: a first name opens a new account (chargé·e de marketing at Halden & Rocher).
import Link from 'next/link';
import { useActionState } from 'react';
import { IDLE } from '@/components/shared/form-state';
import { fr } from '@/components/flow/content';
import { startMvpAction } from '@/lib/mvp/actions';
import styles from '@/components/screens/login.module.css';

export function MvpDoor({ resume }: { resume: { name: string; href: string } | null }) {
  const [state, action, pending] = useActionState(startMvpAction, IDLE);
  const error = state.fieldErrors?.firstName ?? (state.status === 'error' ? state.message : undefined);

  return (
    <section className={`enter ${styles.wrap}`}>
      <div className={styles.hero}>
        <h1 className="h-fell">Ton espace compétences</h1>
        <p className="lede">{fr('Halden & Rocher t’ouvre ta formation de chargé·e de marketing.')}</p>
      </div>
      <form className={styles.gate} action={action} autoComplete="off" noValidate>
        <h2>Ton prénom</h2>
        <input
          className={styles.name}
          name="firstName"
          placeholder="Camille"
          maxLength={30}
          aria-label="Ton prénom"
          aria-invalid={!!error}
          aria-describedby="name-help"
          autoFocus
          spellCheck={false}
        />
        <p id="name-help" className={`${styles.help} ${error ? styles.err : ''}`} role={error ? 'alert' : undefined}>
          {fr(error ?? 'Un quiz de 2 minutes, puis ta première formation, écrite pour toi.')}
        </p>
        <button className={`cta ${styles.go}`} type="submit" disabled={pending}>
          {pending ? 'Ouverture…' : 'Commencer →'}
        </button>
      </form>
      {resume && (
        <p className={styles.resume}>
          {fr('Déjà commencé ?')} <Link href={resume.href}>Reprendre en tant que {resume.name} →</Link>
        </p>
      )}
    </section>
  );
}
