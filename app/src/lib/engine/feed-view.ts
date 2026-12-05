/**
 * The social feed: a LinkedIn-like feed of the learner's field. Star a post, save it for later, follow a source.
 * Server-only. Works the same on the mock store and on Postgres (everything goes through DataStore).
 */
import "server-only";
import { getStore } from "../data";
import { allSources } from "../feed/sources";
import type {
  FeedEntryView,
  FeedFilter,
  FeedInteraction,
  FeedItem,
  FeedKind,
  FeedSourceSummary,
  FeedView,
  Field,
  Session,
} from "../types";
import { EngineError } from "./index";

export interface FeedQuery {
  filter?: FeedFilter;
  kind?: FeedKind | null;
  sourceId?: string | null;
  limit?: number;
}

const FEED_WINDOW = 120;
/** Items written by our own content team have no source: neutral trust, not followable. */
const OWN_CONTENT_TRUST = 2;

// ---------- Helpers ----------

async function fieldOfUser(userId: string): Promise<Field | null> {
  const store = getStore();
  const user = await store.getUser(userId);
  if (!user?.roleId) return null;
  const role = await store.getRole(user.roleId);
  return role ? store.getField(role.fieldId) : null;
}

/** Colleagues whose stars are counted: the viewer's company staff (everyone for platform-side users). */
async function colleagueIds(userId: string): Promise<string[]> {
  const store = getStore();
  const user = await store.getUser(userId);
  const users = user?.companyId ? await store.listUsersByCompany(user.companyId) : await store.listUsers();
  const ids = users.filter((u) => u.access === "employee").map((u) => u.id);
  return ids.includes(userId) ? ids : [...ids, userId];
}

function dayOf(item: FeedItem): string {
  return item.publishedAt.slice(0, 10);
}

/** Never two items of the same source in a row when avoidable; otherwise keeps the given order. */
function spreadSources(entries: FeedEntryView[]): FeedEntryView[] {
  const pool = [...entries];
  const out: FeedEntryView[] = [];
  while (pool.length > 0) {
    const last = out[out.length - 1]?.item.sourceId ?? null;
    const idx = pool.findIndex((e) => last === null || e.item.sourceId !== last);
    out.push(...pool.splice(idx === -1 ? 0 : idx, 1));
  }
  return out;
}

/** Newest day first; inside a day: followed sources, more stars, higher trust, newest. Then sources are spread out. */
function rankAll(entries: FeedEntryView[], trustOf: (item: FeedItem) => number): FeedEntryView[] {
  const days = [...new Set(entries.map((e) => dayOf(e.item)))].sort().reverse();
  const ranked: FeedEntryView[] = [];
  for (const day of days) {
    const ofDay = entries
      .filter((e) => dayOf(e.item) === day)
      .sort(
        (a, b) =>
          Number(b.sourceFollowed) - Number(a.sourceFollowed) ||
          b.starCount - a.starCount ||
          trustOf(b.item) - trustOf(a.item) ||
          b.item.publishedAt.localeCompare(a.item.publishedAt),
      );
    ranked.push(...ofDay);
  }
  return spreadSources(ranked);
}

function toEntry(
  item: FeedItem,
  interaction: FeedInteraction | undefined,
  followed: ReadonlySet<string>,
  stars: Record<string, number>,
): FeedEntryView {
  return {
    item,
    starred: interaction?.starred ?? false,
    saved: interaction?.saved ?? false,
    sourceFollowed: item.sourceId ? followed.has(item.sourceId) : false,
    starCount: stars[item.id] ?? 0,
  };
}

// ---------- Reads ----------

/** null when the user has no field. Followed sources rank higher in "all". */
export async function getFeedView(userId: string, query: FeedQuery = {}): Promise<FeedView | null> {
  const field = await fieldOfUser(userId);
  if (!field) return null;

  const store = getStore();
  const filter = query.filter ?? "all";
  const kind = query.kind ?? null;
  const sourceId = query.sourceId ?? null;
  const items = await store.listFeed(field.id, { limit: FEED_WINDOW });

  const [interactions, followedIds, colleagues] = await Promise.all([
    store.listFeedInteractions(userId),
    store.listFollowedSources(userId),
    colleagueIds(userId),
  ]);
  const stars = await store.countStars(
    items.map((i) => i.id),
    colleagues,
  );
  const interactionById = new Map(interactions.map((i) => [i.feedItemId, i]));
  const followed = new Set(followedIds);
  const sourcesById = new Map(allSources().map((s) => [s.id, s]));
  const trustOf = (item: FeedItem): number =>
    (item.sourceId ? sourcesById.get(item.sourceId)?.trust : undefined) ?? OWN_CONTENT_TRUST;

  const all = items.map((item) => toEntry(item, interactionById.get(item.id), followed, stars));
  const counts = {
    all: all.length,
    saved: all.filter((e) => e.saved).length,
    starred: all.filter((e) => e.starred).length,
    following: all.filter((e) => e.sourceFollowed).length,
  };

  const matchesFilter = (e: FeedEntryView): boolean =>
    filter === "saved" ? e.saved : filter === "starred" ? e.starred : filter === "following" ? e.sourceFollowed : true;
  const selected = all.filter(
    (e) => matchesFilter(e) && (!kind || e.item.kind === kind) && (!sourceId || e.item.sourceId === sourceId),
  );
  const entries = rankAll(selected, trustOf).slice(0, query.limit ?? FEED_WINDOW);

  const perSource = new Map<string, number>();
  for (const item of items) {
    if (item.sourceId) perSource.set(item.sourceId, (perSource.get(item.sourceId) ?? 0) + 1);
  }
  const sources: FeedSourceSummary[] = [...perSource.entries()]
    .flatMap(([id, itemCount]) => {
      const source = sourcesById.get(id);
      return source ? [{ id, name: source.name, itemCount, followed: followed.has(id) }] : [];
    })
    .sort((a, b) => b.itemCount - a.itemCount || a.name.localeCompare(b.name, "fr"));

  const stamps = items.filter((i) => i.sourceId).map((i) => i.publishedAt);
  const lastUpdatedAt = stamps.length > 0 ? stamps.reduce((max, s) => (s > max ? s : max)) : null;

  return { field, filter, kind, entries, sources, counts, lastUpdatedAt };
}

// ---------- Writes ----------

function requireFeedActor(actor: Session): void {
  if (actor.access !== "employee" && actor.access !== "admin") {
    throw new EngineError("forbidden", "Only employees use the feed");
  }
}

/** The item, checked to belong to the actor's field (admin has no field and may act on any item). */
async function itemForActor(feedItemId: string, actor: Session): Promise<FeedItem> {
  requireFeedActor(actor);
  const item = await getStore().getFeedItem(feedItemId);
  if (!item) throw new EngineError("not_found", "Unknown feed item");
  if (actor.access === "employee") {
    const field = await fieldOfUser(actor.userId);
    if (!field || field.id !== item.fieldId) throw new EngineError("forbidden", "Item of another field");
  }
  return item;
}

async function entryAfterChange(item: FeedItem, actor: Session): Promise<FeedEntryView> {
  const store = getStore();
  const [interactions, followedIds, colleagues] = await Promise.all([
    store.listFeedInteractions(actor.userId),
    store.listFollowedSources(actor.userId),
    colleagueIds(actor.userId),
  ]);
  const stars = await store.countStars([item.id], colleagues);
  return toEntry(item, interactions.find((i) => i.feedItemId === item.id), new Set(followedIds), stars);
}

async function toggle(feedItemId: string, actor: Session, key: "starred" | "saved"): Promise<FeedEntryView> {
  const item = await itemForActor(feedItemId, actor);
  const store = getStore();
  const current = (await store.listFeedInteractions(actor.userId)).find((i) => i.feedItemId === item.id);
  await store.setFeedInteraction(actor.userId, item.id, { [key]: !(current?.[key] ?? false) });
  return entryAfterChange(item, actor);
}

/** employee | admin, on an item of their own field. Returns the entry's new state. */
export function toggleStar(feedItemId: string, actor: Session): Promise<FeedEntryView> {
  return toggle(feedItemId, actor, "starred");
}

export function toggleSave(feedItemId: string, actor: Session): Promise<FeedEntryView> {
  return toggle(feedItemId, actor, "saved");
}

/** sourceId must be a known source (lib/feed/sources.ts) present in the user's field feed. */
export async function setSourceFollow(sourceId: string, follow: boolean, actor: Session): Promise<void> {
  requireFeedActor(actor);
  if (!allSources().some((s) => s.id === sourceId)) throw new EngineError("not_found", "Unknown source");
  if (actor.access === "employee") {
    const field = await fieldOfUser(actor.userId);
    if (!field) throw new EngineError("forbidden", "No role assigned");
    const items = await getStore().listFeed(field.id, { limit: FEED_WINDOW });
    if (!items.some((i) => i.sourceId === sourceId)) throw new EngineError("not_found", "Source not in your feed");
  }
  await getStore().setSourceFollow(actor.userId, sourceId, follow);
}
