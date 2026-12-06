'use client';

import { useState, useTransition, type FormEvent } from 'react';
import { PEOPLE, fr, normalizeCode } from '@/components/flow/content';
import { login } from '@/components/flow/session';
import { useRouter } from 'next/navigation';
import { signIn } from '@/lib/auth/actions';
import styles from './login.module.css';

/** The demo shows one person: Nora, the marketer (the other codes still open if typed). */
const DEMO_CODE = 'F-2048';
const HELP = 'Il est sur ton badge et dans ton mail d’arrivée.';

export function Login() {
  const router = useRouter();
  const [pending, startTransition] = useTransition();
  const [code, setCode] = useState('');
  const [error, setError] = useState<string | null>(null);
  const [shake, setShake] = useState(0);
  function enter(raw: string) {
    const c = normalizeCode(raw);
    const person = c ? PEOPLE[c] : undefined;
    if (!person) {
      setError(c ? 'Ce code n’existe pas. Vérifie-le auprès de ton équipe RH.' : 'Un code ressemble à F-2048 ou H-3117.');
      setShake((n) => n + 1);
      return;
    }
    login(person.code);
    // An employee goes through the short onboarding (role → analysis → skill map → first training).
    // Everyone else goes straight in: the engine sends each access level to its home (RH, supplier, admin).
    if (person.gender) router.push('/cartes');
    else startTransition(() => signIn(person.userId));
  }

  function submit(e: FormEvent) {
    e.preventDefault();
    enter(code);
  }

  return (
    <section className={`enter ${styles.wrap}`}>
      <div className={styles.hero}>
        <h1 className="h-fell">Ton espace compétences</h1>
        <p className="lede">Entre le code que ton équipe RH t’a envoyé.</p>
      </div>
      <form key={shake} className={`${styles.gate} ${shake ? styles.shake : ''}`} onSubmit={submit} autoComplete="off" noValidate>
        <span className={styles.seal}>H</span>
        <h2>Code d’accès</h2>
        <input
          className={styles.code}
          value={code}
          onChange={(e) => { setCode(e.target.value); setError(null); }}
          placeholder="F-0000"
          maxLength={8}
          aria-label="Code d’accès"
          aria-invalid={!!error}
          aria-describedby="code-help"
          autoFocus
          spellCheck={false}
        />
        <p id="code-help" className={`${styles.help} ${error ? styles.err : ''}`} role={error ? 'alert' : undefined}>
          {fr(error ?? HELP)}
        </p>
        <button className={`cta ${styles.go}`} type="submit" disabled={pending}>{pending ? 'Ouverture…' : 'Entrer →'}</button>
      </form>
      <p className={styles.demo}>
        {fr('Code de démo :')}
        <button type="button" onClick={() => { setCode(DEMO_CODE); enter(DEMO_CODE); }}>{DEMO_CODE}</button>
      </p>
    </section>
  );
}
