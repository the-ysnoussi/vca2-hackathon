import { Suspense } from "react";
import { z } from "zod";
import { FeedScreen } from "@/components/feed/FeedScreen";
import type { FeedMe } from "@/components/feed/types";
import { requireAccess } from "@/lib/auth";
import { getStore } from "@/lib/data";
import { getEmployeeOverview } from "@/lib/engine";
import { getFeedView } from "@/lib/engine/feed-view";
import type { FeedFilter, FeedKind } from "@/lib/types";
import { setFollowAction, toggleSaveAction, toggleStarAction } from "./actions";

export const metadata = { title: "Le fil" };

const FilterSchema = z.enum(["all", "saved", "starred", "following"]);
const KindSchema = z.enum(["skill", "repo", "prompt", "tool", "project", "news"]);
const SourceSchema = z.string().trim().min(1).max(120);

/** Unknown or repeated values fall back to the default instead of failing the page. */
function param<T>(schema: z.ZodType<T>, raw: string | string[] | undefined): T | null {
  const parsed = schema.safeParse(Array.isArray(raw) ? raw[0] : raw);
  return parsed.success ? parsed.data : null;
}

async function Feed({ searchParams }: { searchParams: Promise<Record<string, string | string[] | undefined>> }) {
  const session = await requireAccess(["employee"]);
  const sp = await searchParams;
  const filter: FeedFilter = param(FilterSchema, sp.filtre) ?? "all";
  const kind: FeedKind | null = param(KindSchema, sp.type);
  const sourceId = param(SourceSchema, sp.source);

  const [view, overview] = await Promise.all([
    getFeedView(session.userId, { filter, kind, sourceId }),
    getEmployeeOverview(session.userId),
  ]);
  if (!view || !overview) {
    return <p role="status">Ton fil sera prêt dès que ton rôle sera défini.</p>;
  }

  const company = session.companyId ? await getStore().getCompany(session.companyId) : null;
  const me: FeedMe = {
    name: overview.user.name,
    roleTitle: overview.role?.title ?? null,
    cardTitle: overview.role?.card.title ?? null,
    family: overview.role?.family ?? null,
    level: overview.level,
    companyName: company?.name ?? null,
  };

  return (
    <FeedScreen
      view={view}
      me={me}
      current={{ filter, kind, sourceId }}
      actions={{ toggleStar: toggleStarAction, toggleSave: toggleSaveAction, setFollow: setFollowAction }}
    />
  );
}

export default function FeedPage({ searchParams }: { searchParams: Promise<Record<string, string | string[] | undefined>> }) {
  return (
    <Suspense fallback={<p role="status">Chargement du fil…</p>}>
      <Feed searchParams={searchParams} />
    </Suspense>
  );
}
