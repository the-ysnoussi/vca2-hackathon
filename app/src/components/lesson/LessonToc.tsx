'use client';
// The lesson's outline: follows the reading position, a click scrolls to the section.
import Link from 'next/link';
import { useEffect, useState } from 'react';
import styles from './lesson.module.css';

type Item = { id: string; title: string; tag: string | null };

export function LessonToc({ items }: { items: Item[] }) {
  const [on, setOn] = useState(items[0]?.id ?? null);

  useEffect(() => {
    const els = items.map((i) => document.getElementById(i.id)).filter((e): e is HTMLElement => !!e);
    const io = new IntersectionObserver(
      (entries) => {
        const top = entries.filter((e) => e.isIntersecting).sort((a, b) => a.boundingClientRect.top - b.boundingClientRect.top)[0];
        if (top) setOn(top.target.id);
      },
      { rootMargin: '0px 0px -60% 0px' },
    );
    els.forEach((e) => io.observe(e));
    return () => io.disconnect();
  }, [items]);

  return (
    <nav className={styles.toc} aria-label="Sommaire de la leçon">
      <Link href="/app/carte" className={styles.back}>
        ← Ma carte
      </Link>
      <h2>Sommaire</h2>
      <ol>
        {items.map((i) => (
          <li key={i.id}>
            <a href={`#${i.id}`} data-on={on === i.id || undefined}>
              {i.tag ? <small>{i.tag}</small> : null}
              {i.title}
            </a>
          </li>
        ))}
      </ol>
    </nav>
  );
}
