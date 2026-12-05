/**
 * Props contract between the /app/fil page (C8, data + server actions) and the feed UI (C9, components/feed/**).
 * Filters live in the URL: /app/fil?filtre=saved|starred|following&type=<FeedKind>&source=<sourceId>.
 */
import type { Family, FeedFilter, FeedKind, FeedView } from "@/lib/types";

export type FeedActionResult = { ok: true } | { ok: false; error: string };

export interface FeedMe {
  name: string;
  roleTitle: string | null;
  cardTitle: string | null;
  family: Family | null;
  level: number;
  companyName: string | null;
}

export interface FeedScreenProps {
  view: FeedView;
  me: FeedMe;
  /** current URL filters, echoed for links and active states */
  current: { filter: FeedFilter; kind: FeedKind | null; sourceId: string | null };
  /** server actions (bound on the page); the UI updates optimistically and revalidates */
  actions: {
    toggleStar: (feedItemId: string) => Promise<FeedActionResult>;
    toggleSave: (feedItemId: string) => Promise<FeedActionResult>;
    setFollow: (sourceId: string, follow: boolean) => Promise<FeedActionResult>;
  };
}
