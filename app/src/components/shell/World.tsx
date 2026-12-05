'use client';

import { usePathname } from 'next/navigation';
import styles from './shell.module.css';

/** The faceted landscape the whole app stands on. It sinks away on focused screens. */
export function World() {
  const path = usePathname();
  const scene = path.startsWith('/parcours') || path.startsWith('/pret') || path.startsWith('/quiz') ? 'gone' : path.startsWith('/analyse') ? 'low' : 'full';
  return <div aria-hidden className={styles.world} data-scene={scene} />;
}
