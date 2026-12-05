import Link from "next/link";
import type { FeedFilter, FeedKind } from "@/lib/types";
import { KIND_CHIPS, feedHref } from "./format";
import styles from "./feed.module.css";

export function KindChips({
  filter,
  kind,
  sourceId,
}: {
  filter: FeedFilter;
  kind: FeedKind | null;
  sourceId: string | null;
}) {
  return (
    <nav aria-label="Type de post">
      <ul className={styles.kinds}>
        {KIND_CHIPS.map((c) => (
          <li key={c.label}>
            <Link
              href={feedHref(filter, c.kind, sourceId)}
              aria-current={c.kind === kind ? "page" : undefined}
              className={c.kind ? undefined : styles.all}
            >
              {/* eslint-disable-next-line @next/next/no-img-element -- painted kind object */}
              {c.kind ? <img src={`/icons/kind-${c.kind}.webp`} alt="" /> : null}
              {c.label}
            </Link>
          </li>
        ))}
      </ul>
    </nav>
  );
}
