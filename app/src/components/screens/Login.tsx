'use client';

import { useRouter } from 'next/navigation';
import { useState, type FormEvent } from 'react';
import { DEMO_CODES, PEOPLE, fr, normalizeCode } from '@/components/flow/content';
import { eraseDemo, login, progressOf } from '@/components/flow/session';
import styles from './login.module.css';

const HELP = 'Il est sur ton badge et dans ton mail d’arrivée.';

export function Login() {
  const router = useRouter();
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
    // First visit: cards then bilan. Afterwards: straight to the training menu.
    const p = progressOf(person.code);
    router.push(person.hr ? '/rh' : p.bilanDone && p.roleId ? '/parcours' : '/cartes');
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
        <button className={`cta ${styles.go}`} type="submit">Entrer →</button>
      </form>
      <p className={styles.demo}>
        {fr('Codes de démo :')}
        {DEMO_CODES.map((c) => (
          <button key={c} type="button" onClick={() => { setCode(c); enter(c); }}>{c}</button>
        ))}
      </p>
      <div className={styles.reset}>
        <span>{fr('Effacer les données :')}</span>
        {DEMO_CODES.filter((c) => !PEOPLE[c].hr).map((c) => (
          <button key={c} type="button" onClick={() => erase(c)}>{c}</button>
        ))}
        <button type="button" onClick={() => erase()}>Tout</button>
        {erased && <em key={erased} role="status">{erased}</em>}
      </div>
    </section>
  );
}
