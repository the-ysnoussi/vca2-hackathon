import Link from "next/link";
import type { FeedFilter, FeedKind, FeedSourceSummary } from "@/lib/types";
import { FollowButton } from "./FollowButton";
import { SourceAvatar } from "./SourceAvatar";
import { feedHref } from "./format";
import styles from "./feed.module.css";

interface Props {
  sources: FeedSourceSummary[];
  followedMap: Record<string, boolean>;
  filter: FeedFilter;
  kind: FeedKind | null;
  sourceId: string | null;
  onFollow: (sourceId: string, follow: boolean) => void;
}

function sorted(sources: FeedSourceSummary[], followedMap: Record<string, boolean>) {
  return [...sources].sort(
    (a, b) =>
      Number(followedMap[b.id] ?? b.followed) - Number(followedMap[a.id] ?? a.followed) ||
      b.itemCount - a.itemCount,
  );
}

/** Right rail: « Tes sources », followed first. Click a source to read only it. */
export function SourcesRail({ sources, followedMap, filter, kind, sourceId, onFollow }: Props) {
  const list = sorted(sources, followedMap);
  return (
    <aside aria-label="Tes sources" className={styles.rail}>
      <h2>Tes sources</h2>
      <p>Chaque matin, {sources.length} sources vérifiées, lues et triées pour ton métier.</p>
      {list.length === 0 ? (
        <p>Pas encore de source dans ton fil.</p>
      ) : (
        <ul className={styles.sources}>
          {list.map((s) => {
            const followed = followedMap[s.id] ?? s.followed;
            const active = sourceId === s.id;
            return (
              <li key={s.id}>
                <SourceAvatar name={s.name} />
                <Link href={feedHref(filter, kind, active ? null : s.id)} aria-current={active ? "true" : undefined}>
                  <b>{s.name}</b>
                  <small>
                    {s.itemCount} {s.itemCount === 1 ? "post" : "posts"}
                  </small>
                </Link>
                <FollowButton name={s.name} followed={followed} onToggle={() => onFollow(s.id, !followed)} />
              </li>
            );
          })}
        </ul>
      )}
    </aside>
  );
}
