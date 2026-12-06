'use client';

import { usePathname } from 'next/navigation';
import { useEffect, useState } from 'react';
import styles from './shell.module.css';

type Scene = 'full' | 'low' | 'gone';

const sceneOf = (path: string): Scene =>
  ['/quiz', '/analyse', '/parcours', '/pret', '/progres'].some((p) => path.startsWith(p)) ? 'gone' : 'full';

// Each page mounts its own landscape: it starts from where the previous page left it, then moves, so a page change
// slides the landscape instead of popping it in or out.
let last: Scene = 'full';
const EVENT = 'world-scene';

/** Lets a page move the landscape before it navigates (the deck sinks it while the card flies). */
export function setWorldScene(scene: Scene) {
  last = scene;
  dispatchEvent(new CustomEvent<Scene>(EVENT, { detail: scene }));
}

/** The faceted landscape the whole app stands on. It sinks away on focused screens. */
export function World() {
  const scene = sceneOf(usePathname());
  const [shown, setShown] = useState<Scene>(last);

  // follow the page (two frames, so the starting position is painted before the transition starts)
  useEffect(() => {
    last = scene;
    let b = 0;
    const a = requestAnimationFrame(() => (b = requestAnimationFrame(() => setShown(scene))));
    return () => {
      cancelAnimationFrame(a);
      cancelAnimationFrame(b);
    };
  }, [scene]);

  // and any page that moves it ahead of a navigation
  useEffect(() => {
    const on = (e: Event) => setShown((e as CustomEvent<Scene>).detail);
    addEventListener(EVENT, on);
    return () => removeEventListener(EVENT, on);
  }, []);

  return <div aria-hidden className={styles.world} data-scene={shown} />;
}
