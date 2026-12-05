"use client";

import { startTransition, useOptimistic, useState } from "react";
import type { FeedEntryView } from "@/lib/types";
import type { FeedActionResult } from "./types";
import { CopyPromptButton } from "./CopyPromptButton";
import { FollowButton } from "./FollowButton";
import { ArrowUpRightIcon } from "./icons";
import { PostActions } from "./PostActions";
import { KIND_LABEL, domainOf, relativeFr, whyForYou } from "./format";
import styles from "./feed.module.css";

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
  const [open, setOpen] = useState(false);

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
  const long = (item.summary?.length ?? 0) > 260;

  return (
    <article
      className={styles.post}
      data-lead={index === 0 || undefined}
      data-open={open || undefined}
      style={{ animationDelay: `${Math.min(index, 6) * 50}ms` }}
    >
      {/* eslint-disable-next-line @next/next/no-img-element -- painted kind object */}
      <img className={styles.kindArt} src={`/icons/kind-${item.kind}.webp`} alt="" />
      <div>
        <p className={styles.meta}>
          <span className={styles.kindTag}>{KIND_LABEL[item.kind]}</span>
          <span aria-hidden="true">·</span>
          <b>{sourceName}</b>
          {sourceId ? (
            <FollowButton name={sourceName} followed={followed} onToggle={() => onFollow(sourceId, !followed)} />
          ) : null}
          <span aria-hidden="true">·</span>
          <time dateTime={item.publishedAt} suppressHydrationWarning>
            {relativeFr(item.publishedAt)}
          </time>
        </p>

        <h3>{item.title}</h3>
        <p className={styles.summary}>{item.summary}</p>
        {long ? (
          <button type="button" className={styles.more} onClick={() => setOpen(!open)}>
            {open ? "Réduire" : "Lire la suite"}
          </button>
        ) : null}
        {item.tags.length > 0 ? (
          <p className={styles.tags}>{item.tags.map((t) => `#${t.replace(/\s+/g, "")}`).join("  ")}</p>
        ) : null}

        {why ? (
          <div className={styles.why}>
            <b>Pour toi</b>
            <p>{why}</p>
          </div>
        ) : null}

        {isPrompt && item.body ? (
          <>
            <pre className={styles.prompt}>{item.body}</pre>
            <CopyPromptButton text={item.body} />
          </>
        ) : null}

        <div className={styles.actions}>
          <PostActions
            starred={state.starred}
            saved={state.saved}
            starCount={state.starCount}
            onStar={star}
            onSave={save}
          />
          {link ? (
            <a href={link} target="_blank" rel="noopener noreferrer" className={styles.read}>
              <span>{domainOf(link)}</span>
              Lire la source
              <ArrowUpRightIcon width={15} height={15} />
            </a>
          ) : null}
        </div>
        {error ? (
          <p role="alert" className={styles.error}>
            {error}
          </p>
        ) : null}
      </div>
    </article>
  );
}
