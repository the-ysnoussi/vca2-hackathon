'use client';

import { useState, useTransition, type FormEvent } from 'react';
import { BACKSTAGE_CODES, DEMO_CODES, PEOPLE, fr, normalizeCode } from '@/components/flow/content';
import { eraseDemo, login, progressOf } from '@/components/flow/session';
import { useRouter } from 'next/navigation';
import { signIn } from '@/lib/auth/actions';
import styles from './login.module.css';

const HELP = 'Il est sur ton badge et dans ton mail d’arrivée.';

export function Login() {
  const router = useRouter();
  const [pending, startTransition] = useTransition();
  const [code, setCode] = useState('');
  const [error, setError] = useState<string | null>(null);
  const [shake, setShake] = useState(0);
  const [erased, setErased] = useState<string | null>(null);

  function erase(code?: string) {
    eraseDemo(code);
    setErased(code ? `${code} repart de zéro.` : 'Toutes les démos repartent de zéro.');
  }

  function enter(raw: string) {
    const c = normalizeCode(raw);
    const person = c ? PEOPLE[c] : undefined;
    if (!person) {
      setError(c ? 'Ce code n’existe pas. Vérifie-le auprès de ton équipe RH.' : 'Un code ressemble à F-2048 ou H-3117.');
      setShake((n) => n + 1);
      return;
    }
    login(person.code);
    // First visit of an employee: the deck and the bilan, then the platform. Everyone else goes straight in:
    // the engine opens the session and sends each access level to its home (employee, RH, supplier, admin).
    if (person.gender && !progressOf(person.code).bilanDone) router.push('/cartes');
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
        {fr('Codes de démo :')}
        {DEMO_CODES.map((c) => (
          <button key={c} type="button" onClick={() => { setCode(c); enter(c); }}>{c}</button>
        ))}
        <span className={styles.backstage}>
          {fr('Coulisses :')}
          {BACKSTAGE_CODES.map((c) => (
            <button key={c} type="button" onClick={() => { setCode(c); enter(c); }}>{c}</button>
          ))}
        </span>
      </p>
      <div className={styles.reset}>
        <span>{fr('Effacer les données :')}</span>
        {DEMO_CODES.filter((c) => PEOPLE[c].gender).map((c) => (
          <button key={c} type="button" onClick={() => erase(c)}>{c}</button>
        ))}
        <button type="button" onClick={() => erase()}>Tout</button>
        {erased && <em key={erased} role="status">{erased}</em>}
      </div>
    </section>
  );
}
