"use client";

import Link from "next/link";
import { startTransition, useMemo, useOptimistic, useState } from "react";
import type { CSSProperties } from "react";
import type { FeedFilter, FeedKind } from "@/lib/types";
import type { FeedScreenProps } from "./types";
import { CardMini } from "./CardMini";
import { FeedPost } from "./FeedPost";
import { FilterRail } from "./FilterRail";
import { KindChips } from "./KindChips";
import { SourcesRail, SourcesRow } from "./SourcesRail";
import { feedFontClassName } from "./fonts";
import { feedHref, relativeFr } from "./format";

const GENERIC_ERROR = "Ça n'a pas marché. Réessaie dans un instant.";

const ROOT_VARS = {
  "--ink": "#2D3442",
  "--ink-soft": "#5B6474",
  "--line": "#E4E0D8",
  "--mist": "#F4F2EE",
} as CSSProperties;

const CSS = `
@keyframes feed-in { from { opacity: 0; transform: translateY(8px); } to { opacity: 1; transform: none; } }
@keyframes feed-pop { 0% { transform: scale(1); } 45% { transform: scale(1.3); } 100% { transform: scale(1); } }
@media (prefers-reduced-motion: no-preference) {
  .feed-post { animation: feed-in 450ms cubic-bezier(.2,.8,.2,1) both; }
  .feed-pop { animation: feed-pop 200ms cubic-bezier(.2,.8,.2,1); }
}
`;

function emptyMessage(filter: FeedFilter, kind: FeedKind | null): string {
  if (kind) return "Rien dans cette catégorie cette semaine.";
  if (filter === "saved") return "Rien d'enregistré pour l'instant. Garde un post pour plus tard avec Enregistrer.";
  if (filter === "following") return "Tu ne suis aucune source. Suis-en une depuis un post.";
  if (filter === "starred") return "Aucun post étoilé pour l'instant. Étoile ceux qui t'ont servi.";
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
    <div
      className={`${feedFontClassName} min-h-screen bg-[color:var(--mist)] font-[family-name:var(--f-body)] text-[color:var(--ink)]`}
      style={ROOT_VARS}
    >
      <style>{CSS}</style>
      <div className="mx-auto grid max-w-[1240px] grid-cols-1 gap-6 px-4 py-6 md:grid-cols-[260px_minmax(0,1fr)] md:py-8 lg:grid-cols-[280px_minmax(0,600px)_300px] lg:justify-center lg:gap-8">
        <div className="md:sticky md:top-6 md:self-start">
          <div className="hidden md:mb-6 md:block">
            <CardMini me={me} />
          </div>
          <FilterRail counts={view.counts} filter={filter} kind={kind} sourceId={sourceId} />
        </div>

        <main className="min-w-0">
          <div className="flex flex-wrap items-baseline justify-between gap-x-4">
            <h1 className="font-[family-name:var(--f-head)] text-[28px] font-extrabold leading-tight">Le fil</h1>
            {view.lastUpdatedAt ? (
              <p className="text-[13px] text-[color:var(--ink-soft)]" suppressHydrationWarning>
                Mis à jour {relativeFr(view.lastUpdatedAt)}
              </p>
            ) : null}
          </div>

          <div className="mt-4 flex flex-col gap-3">
            <KindChips filter={filter} kind={kind} sourceId={sourceId} />
            <SourcesRow
              sources={view.sources}
              followedMap={followedMap}
              filter={filter}
              kind={kind}
              sourceId={sourceId}
            />
            {activeSource ? (
              <p className="text-sm text-[color:var(--ink-soft)]">
                Source : <span className="font-medium text-[color:var(--ink)]">{activeSource.name}</span>{" "}
                <Link
                  href={feedHref(filter, kind, null)}
                  className="underline underline-offset-4 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[color:var(--ink)]"
                >
                  Tout afficher
                </Link>
              </p>
            ) : null}
            {followError ? (
              <p role="alert" className="text-[13px] text-[#C9553D]">
                {followError}
              </p>
            ) : null}
          </div>

          {view.entries.length === 0 ? (
            <p className="mt-6 rounded-[14px] border border-[color:var(--line)] bg-white p-6 text-base text-[color:var(--ink-soft)]">
              {emptyMessage(filter, kind)}
            </p>
          ) : (
            <div className="mt-5 flex flex-col gap-4">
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

        <div className="hidden lg:sticky lg:top-6 lg:block lg:self-start">
          <SourcesRail
            sources={view.sources}
            followedMap={followedMap}
            filter={filter}
            kind={kind}
            sourceId={sourceId}
            onFollow={onFollow}
          />
        </div>
      </div>
    </div>
  );
}
