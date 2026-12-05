"use server";

import { revalidatePath } from "next/cache";
import { z } from "zod";
import type { FeedActionResult } from "@/components/feed/types";
import { requireAccess } from "@/lib/auth";
import { GENERIC_ERROR } from "@/lib/auth/action-utils";
import { EngineError } from "@/lib/engine";
import { setSourceFollow, toggleSave, toggleStar } from "@/lib/engine/feed-view";

const IdSchema = z.string().trim().min(1).max(120);
const FollowSchema = z.object({ sourceId: IdSchema, follow: z.boolean() });

const ERROR_MESSAGES: Record<EngineError["code"], string> = {
  forbidden: "Tu n'as pas accès à ce contenu.",
  not_found: "Ce contenu n'existe plus. Recharge le fil et réessaie.",
  invalid: "Cette action n'est pas valide.",
  locked: "Cette action n'est pas disponible pour le moment.",
};

const INVALID: FeedActionResult = { ok: false, error: ERROR_MESSAGES.invalid };

async function run(work: () => Promise<void>): Promise<FeedActionResult> {
  try {
    await work();
    revalidatePath("/app/fil");
    return { ok: true };
  } catch (error) {
    if (error instanceof EngineError) return { ok: false, error: ERROR_MESSAGES[error.code] };
    console.error("[fil action]", error);
    return { ok: false, error: GENERIC_ERROR };
  }
}

export async function toggleStarAction(feedItemId: string): Promise<FeedActionResult> {
  const session = await requireAccess(["employee"]);
  const id = IdSchema.safeParse(feedItemId);
  if (!id.success) return INVALID;
  return run(async () => {
    await toggleStar(id.data, session);
  });
}

export async function toggleSaveAction(feedItemId: string): Promise<FeedActionResult> {
  const session = await requireAccess(["employee"]);
  const id = IdSchema.safeParse(feedItemId);
  if (!id.success) return INVALID;
  return run(async () => {
    await toggleSave(id.data, session);
  });
}

export async function setFollowAction(sourceId: string, follow: boolean): Promise<FeedActionResult> {
  const session = await requireAccess(["employee"]);
  const parsed = FollowSchema.safeParse({ sourceId, follow });
  if (!parsed.success) return INVALID;
  return run(() => setSourceFollow(parsed.data.sourceId, parsed.data.follow, session));
}
