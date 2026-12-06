// « Démo | MVP » at the top of every screen: one link, two apps. The demo is served at /, the MVP at /mvp (its own
// Vercel project, forwarded by the demo's rewrites). Plain <a> on purpose: switching loads the other app, and a
// next/link would add the current app's /mvp prefix.
import { IS_MVP } from '@/lib/base';
import styles from './mode.module.css';

const MODES = [
  { href: '/', label: 'Démo', on: !IS_MVP, hint: 'La démo : le parcours présenté au jury, écrit à l’avance' },
  { href: '/mvp', label: 'MVP', on: IS_MVP, hint: 'Le MVP : le vrai produit, avec ton compte et l’IA en direct' },
];

export function ModeSwitch() {
  return (
    <nav className={styles.mode} aria-label="Choisir le mode">
      {MODES.map((m) => (
        <a key={m.label} href={m.href} title={m.hint} aria-current={m.on ? 'page' : undefined}>
          {m.label}
        </a>
      ))}
    </nav>
  );
}
