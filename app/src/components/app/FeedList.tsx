"use client";
// Le fil: a small daily paper for the employee's field. Each kind of item is named by its painted object;
// the newest item opens the page in large. Prompts can be read in place and copied.
import Link from "next/link";
import { useState } from "react";
import type { FeedItem, FeedKind } from "@/lib/types";
import { KIND_LABELS, formatDay } from "../shared/labels";
import styles from "./fil.module.css";

const ICON: Record<FeedKind, string> = {
  skill: "kind-skill",
  repo: "kind-repo",
  prompt: "kind-prompt",
  tool: "kind-tool",
  project: "kind-project",
  news: "kind-news",
};

function groupByDay(items: FeedItem[]) {
  const groups = new Map<string, FeedItem[]>();
  for (const item of items) {
    const key = item.publishedAt.slice(0, 10);
    groups.set(key, [...(groups.get(key) ?? []), item]);
  }
  return [...groups.values()].map((list) => ({ day: formatDay(list[0].publishedAt), items: list }));
}

function Item({ item, lead }: { item: FeedItem; lead?: boolean }) {
  const [open, setOpen] = useState(false);
  const [copied, setCopied] = useState(false);
  const copy = async () => {
    if (!item.body) return;
    await navigator.clipboard.writeText(item.body);
    setCopied(true);
    setTimeout(() => setCopied(false), 1800);
  };
  return (
    <article className={styles.item} data-lead={lead || undefined}>
      {/* eslint-disable-next-line @next/next/no-img-element -- painted icon of the kind */}
      <img className={styles.icon} src={`/icons/${ICON[item.kind]}.webp`} alt="" />
      <div className={styles.text}>
        <p className={styles.kind}>
          {KIND_LABELS[item.kind]}
          {item.sourceName ? <span> · {item.sourceName}</span> : null}
        </p>
        <h3>{item.title}</h3>
        <p className={styles.summary}>{item.summary}</p>
        {open && item.body ? <pre className={styles.body}>{item.body}</pre> : null}
        <div className={styles.actions}>
          {item.body ? (
            <button type="button" className={styles.link} onClick={() => setOpen((o) => !o)} aria-expanded={open}>
              {open ? "Replier" : item.kind === "prompt" ? "Lire le prompt" : "Lire la suite"}
            </button>
          ) : null}
          {item.kind === "prompt" && item.body ? (
            <button type="button" className={styles.link} onClick={copy}>
              {copied ? "Copié ✓" : "Copier le prompt"}
            </button>
          ) : null}
          {item.stepId ? (
            <Link href={`/app/carte?step=${encodeURIComponent(item.stepId)}`} className={styles.strong}>
              Voir sur ma carte →
            </Link>
          ) : null}
          {item.sourceUrl ? (
            <a href={item.sourceUrl} target="_blank" rel="noopener noreferrer" className={styles.link}>
              Source ↗
            </a>
          ) : null}
        </div>
      </div>
    </article>
  );
}

export function FeedList({ items }: { items: FeedItem[] }) {
  const today = new Intl.DateTimeFormat("fr-FR", { weekday: "long", day: "numeric", month: "long" }).format(new Date());
  return (
    <div className={styles.wrap}>
      <header className={styles.top}>
        <div className="eyebrow">Le fil · {today}</div>
        <h1 className="h-fell">Ce qui bouge dans ton métier</h1>
        <p className="lede">Les outils, les prompts et les idées de la semaine, triés pour toi.</p>
      </header>
      {items.length === 0 ? (
        <div className={styles.empty}>
          {/* eslint-disable-next-line @next/next/no-img-element -- painted empty state */}
          <img src="/icons/empty.webp" alt="" />
          <p>Rien de neuf pour l’instant. Repasse demain matin.</p>
        </div>
      ) : (
        groupByDay(items).map((group, g) => (
          <section key={group.day} className={styles.day}>
            <h2 className="sec">{group.day}</h2>
            {group.items.map((item, i) => (
              <Item key={item.id} item={item} lead={g === 0 && i === 0} />
            ))}
          </section>
        ))
      )}
    </div>
  );
}
