"use client";

import { startTransition, useOptimistic, useState } from "react";
import type { FeedEntryView } from "@/lib/types";
import type { FeedActionResult } from "./types";
import { CopyPromptButton } from "./CopyPromptButton";
import { FollowButton } from "./FollowButton";
import { ArrowUpRightIcon } from "./icons";
import { PostActions } from "./PostActions";
import { SourceAvatar } from "./SourceAvatar";
import { KIND_LABEL, domainOf, relativeFr, whyForYou } from "./format";

interface Props {
  entry: FeedEntryView;
  followed: boolean;
  index: number;
  onToggleStar: (feedItemId: string) => Promise<FeedActionResult>;
  onToggleSave: (feedItemId: string) => Promise<FeedActionResult>;
  onFollow: (sourceId: string, follow: boolean) => void;
}

interface PostState {
  starred: boolean;
  saved: boolean;
  starCount: number;
}

const GENERIC_ERROR = "Ça n'a pas marché. Réessaie dans un instant.";

export function FeedPost({ entry, followed, index, onToggleStar, onToggleSave, onFollow }: Props) {
  const { item } = entry;
  const [state, patch] = useOptimistic<PostState, Partial<PostState>>(
    { starred: entry.starred, saved: entry.saved, starCount: entry.starCount },
    (s, p) => ({ ...s, ...p }),
  );
  const [error, setError] = useState<string | null>(null);

  function run(optimistic: Partial<PostState>, action: () => Promise<FeedActionResult>) {
    setError(null);
    startTransition(async () => {
      patch(optimistic);
      try {
        const res = await action();
        if (!res.ok) setError(res.error);
      } catch {
        setError(GENERIC_ERROR);
      }
    });
  }

  const star = () =>
    run(
      { starred: !state.starred, starCount: Math.max(0, state.starCount + (state.starred ? -1 : 1)) },
      () => onToggleStar(item.id),
    );
  const save = () => run({ saved: !state.saved }, () => onToggleSave(item.id));

  const sourceName = item.sourceName ?? "Équipe contenu";
  const sourceId = item.sourceId ?? null;
  const isPrompt = item.kind === "prompt";
  const why = isPrompt ? null : whyForYou(item.body);
  const link = item.sourceUrl;

  return (
    <article
      className="feed-post rounded-[14px] border border-[color:var(--line)] bg-white p-5 transition-shadow duration-[250ms] ease-[cubic-bezier(.2,.8,.2,1)] hover:shadow-[0_6px_20px_-12px_rgba(45,52,66,0.22)]"
      style={{ animationDelay: `${Math.min(index, 6) * 45}ms` }}
    >
      <header className="flex items-start gap-3">
        <SourceAvatar name={sourceName} />
        <div className="min-w-0 flex-1">
          <div className="flex flex-wrap items-center gap-x-2">
            <span className="truncate font-[family-name:var(--f-head)] text-[15px] font-bold text-[color:var(--ink)]">
              {sourceName}
            </span>
            {sourceId ? (
              <FollowButton name={sourceName} followed={followed} onToggle={() => onFollow(sourceId, !followed)} />
            ) : null}
          </div>
          <p className="text-[13px] text-[color:var(--ink-soft)]">
            <time dateTime={item.publishedAt} suppressHydrationWarning>
              {relativeFr(item.publishedAt)}
            </time>
            <span aria-hidden="true"> · </span>
            {KIND_LABEL[item.kind]}
          </p>
        </div>
      </header>

      <h3 className="mt-4 font-[family-name:var(--f-head)] text-[20px] font-bold leading-snug text-[color:var(--ink)]">
        {item.title}
      </h3>
      <p className="mt-2 text-base leading-relaxed text-[color:var(--ink-soft)]">{item.summary}</p>
      {item.tags.length > 0 ? (
        <p className="mt-2 text-[13px] text-[color:var(--ink-soft)]">
          {item.tags.map((t) => `#${t.replace(/\s+/g, "")}`).join("  ")}
        </p>
      ) : null}

      {why ? (
        <div className="mt-4 border-l-[3px] border-[#D79A1E] pl-4">
          <p className="text-[11px] font-bold uppercase tracking-[0.14em] text-[#9A6A0F]">Pour toi</p>
          <p className="mt-1 text-[15px] leading-relaxed text-[color:var(--ink)]">{why}</p>
        </div>
      ) : null}

      {isPrompt && item.body ? (
        <div className="mt-4">
          <pre className="max-h-64 overflow-auto whitespace-pre-wrap rounded-lg border border-[color:var(--line)] bg-[#FBF8F1] p-4 font-mono text-[13px] leading-relaxed text-[color:var(--ink)]">
            {item.body}
          </pre>
          <div className="mt-2">
            <CopyPromptButton text={item.body} />
          </div>
        </div>
      ) : null}

      {link ? (
        <a
          href={link}
          target="_blank"
          rel="noopener noreferrer"
          className="mt-4 flex items-center justify-between gap-3 rounded-lg border border-[color:var(--line)] px-4 py-3 text-sm transition-colors duration-[250ms] hover:border-[color:var(--ink)] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[color:var(--ink)]"
        >
          <span className="min-w-0 truncate text-[color:var(--ink-soft)]">{domainOf(link)}</span>
          <span className="inline-flex shrink-0 items-center gap-1 font-medium text-[color:var(--ink)]">
            Lire l&apos;article
            <ArrowUpRightIcon width={16} height={16} />
          </span>
        </a>
      ) : null}

      <div className="mt-4">
        <PostActions
          starred={state.starred}
          saved={state.saved}
          starCount={state.starCount}
          onStar={star}
          onSave={save}
        />
        {error ? (
          <p role="alert" className="mt-2 text-[13px] text-[#C9553D]">
            {error}
          </p>
        ) : null}
      </div>
    </article>
  );
}
