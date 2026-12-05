'use client';

import Link from 'next/link';
import { usePathname, useRouter } from 'next/navigation';
import { useEffect, useRef, useState } from 'react';
import { logout, resetProgress, useSession } from '@/components/flow/session';
import styles from './shell.module.css';

const STEPS = [
  { key: '/cartes', label: 'Ta carte' },
  { key: '/bilan', label: 'Ton bilan' },
  { key: '/parcours', label: 'Ton parcours' },
];

export function Header() {
  const path = usePathname();
  const router = useRouter();
  const session = useSession();
  const [menu, setMenu] = useState(false);
  const menuRef = useRef<HTMLDivElement>(null);

  // The whole screen takes the colour of the employee's family.
  const role = session?.role;
  useEffect(() => {
    const root = document.documentElement.style;
    if (role) {
      root.setProperty('--c', role.color);
      root.setProperty('--t', role.tint);
    } else {
      root.removeProperty('--c');
      root.removeProperty('--t');
    }
  }, [role]);

  useEffect(() => {
    if (!menu) return;
    const close = (e: MouseEvent) => !menuRef.current?.contains(e.target as Node) && setMenu(false);
    document.addEventListener('mousedown', close);
    return () => document.removeEventListener('mousedown', close);
  }, [menu]);

  if (path.startsWith('/bilan')) return null; // the bilan is full screen, like Duolingo

  const stepPath = path.startsWith('/resultat') ? '/bilan' : path;
  const current = STEPS.findIndex((s) => stepPath.startsWith(s.key));
  const onPath = path.startsWith('/parcours');
  const person = session?.person;

  return (
    <>
      <header className={styles.header}>
        <Link href="/connexion" className={styles.brand} aria-label="Halden & Rocher, accueil">
          <span className={styles.seal}>H</span>
          <b>Halden &amp; Rocher</b>
          <small>Espace compétences</small>
        </Link>
        {onPath && (
          <nav className={styles.tabs} aria-label="Navigation principale">
            <Link href="/parcours" className={styles.tabOn}>Mon parcours</Link>
            <a aria-disabled>Catalogue</a>
            <a aria-disabled>Ma carte</a>
          </nav>
        )}
        <div className={styles.who} data-on={!!person} ref={menuRef}>
          {person && (
            <>
              <span className={styles.whoName}>{person.name}</span>
              <button className={styles.avatar} onClick={() => setMenu((m) => !m)} aria-expanded={menu} aria-label="Mon compte">
                {person.name[0]}
              </button>
              {menu && (
                <div className={styles.menu} role="menu">
                  {!person.hr && (
                    <button role="menuitem" onClick={() => { resetProgress(); setMenu(false); router.push('/cartes'); }}>
                      Refaire mon bilan
                    </button>
                  )}
                  <button role="menuitem" onClick={() => { logout(); setMenu(false); router.push('/connexion'); }}>
                    Se déconnecter
                  </button>
                </div>
              )}
            </>
          )}
        </div>
      </header>
      {current >= 0 && !onPath && (
        <nav className={styles.trail} aria-label="Étapes">
          {STEPS.map((s, i) => (
            <span key={s.key} className={i < current ? styles.done : i === current ? styles.on : undefined}>
              {i > 0 && <em aria-hidden />}
              <span className={styles.step}>{s.label}</span>
            </span>
          ))}
        </nav>
      )}
    </>
  );
}
