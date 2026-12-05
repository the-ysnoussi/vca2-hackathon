'use client';

import Link from 'next/link';
import { usePathname, useRouter } from 'next/navigation';
import { useEffect, useRef, useState } from 'react';
import { logout, resetProgress, useSession } from '@/components/flow/session';
import styles from './shell.module.css';

const STEPS = [
  { key: '/cartes', label: 'Ton métier' },
  { key: '/bilan', label: 'Ton bilan' },
  { key: '/parcours', label: 'Ton espace' },
];

export function Header() {
  const path = usePathname();
  const router = useRouter();
  const session = useSession();
  const [menu, setMenu] = useState(false);
  const menuRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!menu) return;
    const close = (e: MouseEvent) => !menuRef.current?.contains(e.target as Node) && setMenu(false);
    document.addEventListener('mousedown', close);
    return () => document.removeEventListener('mousedown', close);
  }, [menu]);

  if (path.startsWith('/bilan')) return null; // the bilan is full screen, like Duolingo

  const stepPath = path.startsWith('/resultat') ? '/bilan' : path.startsWith('/metier') ? '/cartes' : path;
  const current = STEPS.findIndex((s) => stepPath.startsWith(s.key));
  const onPath = path.startsWith('/parcours');
  // The front door belongs to nobody: the name appears only once a code is entered.
  const atDoor = path === '/' || path.startsWith('/connexion');
  const person = atDoor ? undefined : session?.person;

  return (
    <>
      <header className={styles.header}>
        <Link href="/" className={styles.brand} aria-label="Halden & Rocher, accueil">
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
                  <button role="menuitem" onClick={() => { logout(); setMenu(false); router.push('/'); }}>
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
