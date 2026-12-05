import Link from "next/link";
import type { FeedFilter, FeedKind, FeedView } from "@/lib/types";
import { feedHref } from "./format";
import styles from "./feed.module.css";

const ITEMS: { filter: FeedFilter; label: string; count?: keyof FeedView["counts"] }[] = [
  { filter: "all", label: "Tout le fil" },
  { filter: "saved", label: "Enregistrés", count: "saved" },
  { filter: "starred", label: "Utiles", count: "starred" },
  { filter: "following", label: "Sources suivies", count: "following" },
];

interface Props {
  counts: FeedView["counts"];
  filter: FeedFilter;
  kind: FeedKind | null;
  sourceId: string | null;
}

/** The four views of the feed, as underline tabs. */
export function FilterRail({ counts, filter, kind, sourceId }: Props) {
  return (
    <nav aria-label="Filtres du fil">
      <ul className={styles.tabs}>
        {ITEMS.map((i) => (
          <li key={i.filter}>
            <Link href={feedHref(i.filter, kind, sourceId)} aria-current={i.filter === filter ? "page" : undefined}>
              {i.label}
              {i.count ? <small>{counts[i.count]}</small> : null}
            </Link>
          </li>
        ))}
      </ul>
    </nav>
  );
}
