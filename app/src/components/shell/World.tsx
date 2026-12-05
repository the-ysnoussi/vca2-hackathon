'use client';

import { usePathname } from 'next/navigation';
import { useEffect, useState } from 'react';
import styles from './shell.module.css';

type Scene = 'full' | 'low' | 'gone';

const sceneOf = (path: string): Scene =>
  ['/quiz', '/analyse', '/parcours', '/pret'].some((p) => path.startsWith(p)) ? 'gone' : 'full';

// Each page mounts its own landscape: it starts from where the previous page left it, then moves, so a page change
// slides the landscape instead of popping it in or out.
let last: Scene = 'full';

/** The faceted landscape the whole app stands on. It sinks away on focused screens. */
export function World() {
  const scene = sceneOf(usePathname());
  const [shown, setShown] = useState<Scene>(last);

  useEffect(() => {
    last = scene;
    const raf = requestAnimationFrame(() => setShown(scene));
    return () => cancelAnimationFrame(raf);
  }, [scene]);

  return <div aria-hidden className={styles.world} data-scene={shown} />;
}
