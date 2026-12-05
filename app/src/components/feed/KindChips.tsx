import Link from "next/link";
import type { FeedFilter, FeedKind } from "@/lib/types";
import { KIND_CHIPS, feedHref } from "./format";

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
    <nav aria-label="Type de post" className="-mx-4 overflow-x-auto px-4 md:mx-0 md:px-0">
      <ul className="flex gap-2 whitespace-nowrap">
        {KIND_CHIPS.map((c) => {
          const active = c.kind === kind;
          return (
            <li key={c.label}>
              <Link
                href={feedHref(filter, c.kind, sourceId)}
                aria-current={active ? "page" : undefined}
                className={`inline-flex h-9 items-center rounded-full border px-4 text-sm font-medium transition-colors duration-[250ms] ease-[cubic-bezier(.2,.8,.2,1)] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[color:var(--ink)] ${
                  active
                    ? "border-[color:var(--ink)] bg-[color:var(--ink)] text-white"
                    : "border-[color:var(--line)] bg-white text-[color:var(--ink-soft)] hover:border-[color:var(--ink)] hover:text-[color:var(--ink)]"
                }`}
              >
                {c.label}
              </Link>
            </li>
          );
        })}
      </ul>
    </nav>
  );
}
