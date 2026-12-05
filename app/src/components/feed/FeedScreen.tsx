"use client";
// Le fil (design lane): an editorial watch on paper. Ali's data, filters (in the URL) and optimistic actions are
// unchanged; only the presentation follows the platform's style guide.
import Link from "next/link";
import { startTransition, useMemo, useOptimistic, useState } from "react";
import type { FeedFilter, FeedKind } from "@/lib/types";
import type { FeedScreenProps } from "./types";
import { FeedPost } from "./FeedPost";
import { FilterRail } from "./FilterRail";
import { KindChips } from "./KindChips";
import { SourcesRail } from "./SourcesRail";
import { feedHref, relativeFr } from "./format";
import styles from "./feed.module.css";

const GENERIC_ERROR = "Ça n'a pas marché. Réessaie dans un instant.";

function emptyMessage(filter: FeedFilter, kind: FeedKind | null): string {
  if (kind) return "Rien dans cette catégorie cette semaine.";
  if (filter === "saved") return "Rien d'enregistré pour l'instant. Garde un post pour plus tard avec Enregistrer.";
  if (filter === "following") return "Tu ne suis aucune source. Suis-en une depuis un post.";
  if (filter === "starred") return "Rien de marqué utile pour l'instant.";
  return "Le fil est vide pour l'instant. Reviens demain matin.";
}

export function FeedScreen({ view, me, current, actions }: FeedScreenProps) {
  const baseFollowed = useMemo(() => {
    const map: Record<string, boolean> = {};
    for (const s of view.sources) map[s.id] = s.followed;
    for (const e of view.entries) if (e.item.sourceId) map[e.item.sourceId] = e.sourceFollowed;
    return map;
  }, [view.sources, view.entries]);

  const [followedMap, setFollowed] = useOptimistic<Record<string, boolean>, { id: string; follow: boolean }>(
    baseFollowed,
    (s, a) => ({ ...s, [a.id]: a.follow }),
  );
  const [followError, setFollowError] = useState<string | null>(null);

  function onFollow(sourceId: string, follow: boolean) {
    setFollowError(null);
    startTransition(async () => {
      setFollowed({ id: sourceId, follow });
      try {
        const res = await actions.setFollow(sourceId, follow);
        if (!res.ok) setFollowError(res.error);
      } catch {
        setFollowError(GENERIC_ERROR);
      }
    });
  }

  const { filter, kind, sourceId } = current;
  const activeSource = sourceId ? view.sources.find((s) => s.id === sourceId) : null;

  return (
    <div className={styles.wrap}>
      <main style={{ minWidth: 0 }}>
        <header className={`enter ${styles.top}`}>
          <div className="eyebrow">Le fil{me.roleTitle ? ` · ${me.roleTitle}` : ""}</div>
          <h1 className="h-fell">Ce qui bouge dans ton métier</h1>
          {view.lastUpdatedAt ? (
            <p className={styles.updated} suppressHydrationWarning>
              Mis à jour {relativeFr(view.lastUpdatedAt)}, trié pour toi.
            </p>
          ) : null}
        </header>

        <FilterRail counts={view.counts} filter={filter} kind={kind} sourceId={sourceId} />
        <KindChips filter={filter} kind={kind} sourceId={sourceId} />

        {activeSource ? (
          <p className={styles.notice}>
            Source : <b>{activeSource.name}</b> · <Link href={feedHref(filter, kind, null)}>Tout afficher</Link>
          </p>
        ) : null}
        {followError ? (
          <p role="alert" className={styles.error}>
            {followError}
          </p>
        ) : null}

        {view.entries.length === 0 ? (
          <div className={styles.empty}>
            {/* eslint-disable-next-line @next/next/no-img-element -- painted empty state */}
            <img src="/icons/empty.webp" alt="" />
            <p>{emptyMessage(filter, kind)}</p>
          </div>
        ) : (
          <div className={styles.list}>
            {view.entries.map((entry, i) => (
              <FeedPost
                key={entry.item.id}
                entry={entry}
                index={i}
                followed={entry.item.sourceId ? (followedMap[entry.item.sourceId] ?? entry.sourceFollowed) : false}
                onToggleStar={actions.toggleStar}
                onToggleSave={actions.toggleSave}
                onFollow={onFollow}
              />
            ))}
          </div>
        )}
      </main>

      <SourcesRail
        sources={view.sources}
        followedMap={followedMap}
        filter={filter}
        kind={kind}
        sourceId={sourceId}
        onFollow={onFollow}
      />
    </div>
  );
}
