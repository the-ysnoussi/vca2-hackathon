/**
 * The social feed (contract, wave 2.2 signatures). C8 implements it.
 * A LinkedIn-like feed of the learner's field: star a post, save it for later, follow a source.
 */
import "server-only";
import type { FeedEntryView, FeedFilter, FeedKind, FeedView, Session } from "../types";

export interface FeedQuery {
  filter?: FeedFilter;
  kind?: FeedKind | null;
  sourceId?: string | null;
  limit?: number;
}

/** null when the user has no field. Followed sources rank higher in "all". */
export async function getFeedView(userId: string, query?: FeedQuery): Promise<FeedView | null> {
  void userId;
  void query;
  throw new Error("not implemented: C8 (getFeedView)");
}

/** employee | admin, on an item of their own field. Returns the entry's new state. */
export async function toggleStar(feedItemId: string, actor: Session): Promise<FeedEntryView> {
  void feedItemId;
  void actor;
  throw new Error("not implemented: C8 (toggleStar)");
}

export async function toggleSave(feedItemId: string, actor: Session): Promise<FeedEntryView> {
  void feedItemId;
  void actor;
  throw new Error("not implemented: C8 (toggleSave)");
}

/** sourceId must be a known source (lib/feed/sources.ts) present in the user's field feed. */
export async function setSourceFollow(sourceId: string, follow: boolean, actor: Session): Promise<void> {
  void sourceId;
  void follow;
  void actor;
  throw new Error("not implemented: C8 (setSourceFollow)");
}
