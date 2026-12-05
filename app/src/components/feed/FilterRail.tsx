import Link from "next/link";
import type { FeedFilter, FeedKind, FeedView } from "@/lib/types";
import { feedHref } from "./format";

const ITEMS: { filter: FeedFilter; label: string; count?: keyof FeedView["counts"] }[] = [
  { filter: "all", label: "Tout le fil" },
  { filter: "saved", label: "Enregistrés", count: "saved" },
  { filter: "starred", label: "Étoilés", count: "starred" },
  { filter: "following", label: "Sources suivies", count: "following" },
];

const FOCUS =
  "focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[color:var(--ink)]";

interface Props {
  counts: FeedView["counts"];
  filter: FeedFilter;
  kind: FeedKind | null;
  sourceId: string | null;
}

/** Vertical list from md up (left rail), horizontal pills on mobile. */
export function FilterRail({ counts, filter, kind, sourceId }: Props) {
  const label = (i: (typeof ITEMS)[number]) => (i.count ? `${i.label} (${counts[i.count]})` : i.label);
  return (
    <>
      <nav aria-label="Filtres du fil" className="hidden md:block">
        <ul className="flex flex-col gap-0.5">
          {ITEMS.map((i) => {
            const active = i.filter === filter;
            return (
              <li key={i.filter}>
                <Link
                  href={feedHref(i.filter, kind, sourceId)}
                  aria-current={active ? "page" : undefined}
                  className={`flex items-center rounded-lg border-l-[3px] px-3 py-2 text-[15px] transition-colors duration-[250ms] ease-[cubic-bezier(.2,.8,.2,1)] ${FOCUS} ${
                    active
                      ? "border-[color:var(--ink)] bg-white font-medium text-[color:var(--ink)]"
                      : "border-transparent text-[color:var(--ink-soft)] hover:bg-white/70 hover:text-[color:var(--ink)]"
                  }`}
                >
                  {label(i)}
                </Link>
              </li>
            );
          })}
        </ul>
      </nav>
      <nav aria-label="Filtres du fil" className="-mx-4 overflow-x-auto px-4 md:hidden">
        <ul className="flex gap-2 whitespace-nowrap">
          {ITEMS.map((i) => {
            const active = i.filter === filter;
            return (
              <li key={i.filter}>
                <Link
                  href={feedHref(i.filter, kind, sourceId)}
                  aria-current={active ? "page" : undefined}
                  className={`inline-flex h-9 items-center rounded-full border px-4 text-sm font-medium ${FOCUS} ${
                    active
                      ? "border-[color:var(--ink)] bg-white text-[color:var(--ink)]"
                      : "border-[color:var(--line)] bg-transparent text-[color:var(--ink-soft)]"
                  }`}
                >
                  {label(i)}
                </Link>
              </li>
            );
          })}
        </ul>
      </nav>
    </>
  );
}
