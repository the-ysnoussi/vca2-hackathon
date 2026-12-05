import Link from "next/link";
import type { FeedFilter, FeedKind, FeedSourceSummary } from "@/lib/types";
import { FollowButton } from "./FollowButton";
import { SourceAvatar } from "./SourceAvatar";
import { feedHref } from "./format";

interface Props {
  sources: FeedSourceSummary[];
  followedMap: Record<string, boolean>;
  filter: FeedFilter;
  kind: FeedKind | null;
  sourceId: string | null;
  onFollow: (sourceId: string, follow: boolean) => void;
}

const FOCUS =
  "focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[color:var(--ink)]";

function sorted(sources: FeedSourceSummary[], followedMap: Record<string, boolean>) {
  return [...sources].sort(
    (a, b) =>
      Number(followedMap[b.id] ?? b.followed) - Number(followedMap[a.id] ?? a.followed) ||
      b.itemCount - a.itemCount,
  );
}

/** Right rail on desktop: « Tes sources », followed first. */
export function SourcesRail({ sources, followedMap, filter, kind, sourceId, onFollow }: Props) {
  const list = sorted(sources, followedMap);
  return (
    <aside aria-label="Tes sources" className="hidden lg:block">
      <div className="rounded-[14px] border border-[color:var(--line)] bg-white p-4">
        <h2 className="font-[family-name:var(--f-head)] text-base font-bold text-[color:var(--ink)]">
          Tes sources
        </h2>
        {list.length === 0 ? (
          <p className="mt-3 text-sm text-[color:var(--ink-soft)]">Pas encore de source dans ton fil.</p>
        ) : (
          <ul className="mt-3 flex max-h-[52vh] flex-col gap-3 overflow-y-auto pr-1">
            {list.map((s) => {
              const followed = followedMap[s.id] ?? s.followed;
              const active = sourceId === s.id;
              return (
                <li key={s.id} className="flex items-center gap-3">
                  <SourceAvatar name={s.name} size={32} />
                  <Link
                    href={feedHref(filter, kind, active ? null : s.id)}
                    aria-current={active ? "true" : undefined}
                    className={`min-w-0 flex-1 rounded text-sm text-[color:var(--ink)] ${FOCUS} ${active ? "font-medium" : ""}`}
                  >
                    <span className="block truncate">{s.name}</span>
                    <span className="block text-xs text-[color:var(--ink-soft)]">
                      {s.itemCount} {s.itemCount === 1 ? "post" : "posts"}
                    </span>
                  </Link>
                  <FollowButton name={s.name} followed={followed} onToggle={() => onFollow(s.id, !followed)} />
                </li>
              );
            })}
          </ul>
        )}
      </div>
      <p className="mt-4 px-1 text-[13px] leading-relaxed text-[color:var(--ink-soft)]">
        Le fil se met à jour chaque matin à partir de {sources.length} sources vérifiées.
      </p>
    </aside>
  );
}

/** Below lg the rail folds into one scrolling row of source pills. */
export function SourcesRow({ sources, followedMap, filter, kind, sourceId }: Omit<Props, "onFollow">) {
  const list = sorted(sources, followedMap);
  if (list.length === 0) return null;
  return (
    <nav aria-label="Sources" className="-mx-4 overflow-x-auto px-4 md:mx-0 md:px-0 lg:hidden">
      <ul className="flex gap-2 whitespace-nowrap">
        {list.map((s) => {
          const active = sourceId === s.id;
          const followed = followedMap[s.id] ?? s.followed;
          return (
            <li key={s.id}>
              <Link
                href={feedHref(filter, kind, active ? null : s.id)}
                aria-current={active ? "true" : undefined}
                className={`inline-flex h-8 items-center gap-1.5 rounded-full border px-3 text-[13px] ${FOCUS} ${
                  active
                    ? "border-[color:var(--ink)] bg-white text-[color:var(--ink)]"
                    : "border-[color:var(--line)] text-[color:var(--ink-soft)]"
                }`}
              >
                {s.name}
                {followed ? <span className="text-[color:var(--ink)]">· suivi</span> : null}
              </Link>
            </li>
          );
        })}
      </ul>
    </nav>
  );
}
