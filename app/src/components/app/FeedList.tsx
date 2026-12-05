// placeholder: Lane A restyles
import Link from "next/link";
import type { FeedItem } from "@/lib/types";
import { KIND_LABELS, formatDay } from "../shared/labels";

function groupByDay(items: FeedItem[]): { day: string; items: FeedItem[] }[] {
  const groups = new Map<string, FeedItem[]>();
  for (const item of items) {
    const key = item.publishedAt.slice(0, 10);
    groups.set(key, [...(groups.get(key) ?? []), item]);
  }
  return [...groups.entries()].map(([, list]) => ({ day: formatDay(list[0].publishedAt), items: list }));
}

export function FeedList({ items }: { items: FeedItem[] }) {
  if (items.length === 0) {
    return <p>Rien de nouveau pour l&apos;instant. Repasse un peu plus tard.</p>;
  }
  return (
    <div className="grid gap-6">
      {groupByDay(items).map((group) => (
        <section key={group.day}>
          <h2 className="mb-2 font-semibold capitalize">{group.day}</h2>
          <ul className="grid gap-3">
            {group.items.map((item) => (
              <li key={item.id}>
                <article className="rounded border p-4">
                  <p className="text-sm">{KIND_LABELS[item.kind]}</p>
                  <h3 className="font-semibold">{item.title}</h3>
                  <p>{item.summary}</p>
                  {item.tags.length > 0 ? <p className="text-sm">{item.tags.map((t) => `#${t}`).join(" ")}</p> : null}
                  <p className="mt-2 flex gap-4 text-sm">
                    {item.sourceUrl ? (
                      <a href={item.sourceUrl} target="_blank" rel="noopener noreferrer" className="underline">
                        {item.sourceName ?? "Voir la source"}
                      </a>
                    ) : null}
                    {item.stepId ? (
                      <Link href={`/app/carte?step=${encodeURIComponent(item.stepId)}`} className="underline">
                        Voir l&apos;étape sur ma carte
                      </Link>
                    ) : null}
                  </p>
                </article>
              </li>
            ))}
          </ul>
        </section>
      ))}
    </div>
  );
}
