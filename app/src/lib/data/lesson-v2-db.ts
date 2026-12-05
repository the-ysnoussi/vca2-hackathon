/** Postgres implementation of the lesson v2 store methods (maps, station teachings, events). */
import { and, asc, eq } from "drizzle-orm";
import type { Db } from "../db/client";
import { lessonEvents, lessonMaps, stationTeachings } from "../db/schema";
import type { LessonEvent, LessonEventType } from "../types";
import type { DataStore } from "./store";

type V2Methods = Pick<
  DataStore,
  | "getLessonMap"
  | "saveLessonMap"
  | "getStationTeaching"
  | "saveStationTeaching"
  | "listLessonEvents"
  | "addLessonEvent"
  | "resetLesson"
>;

const toEvent = (r: typeof lessonEvents.$inferSelect): LessonEvent => ({
  id: r.id,
  userId: r.userId,
  stepId: r.stepId,
  stationId: r.stationId,
  type: r.type as LessonEventType,
  data: r.data,
  createdAt: r.createdAt.toISOString(),
});

export function createDbLessonV2Methods(db: Db): V2Methods {
  return {
    async getLessonMap(userId, stepId) {
      const [row] = await db
        .select()
        .from(lessonMaps)
        .where(and(eq(lessonMaps.userId, userId), eq(lessonMaps.stepId, stepId)))
        .limit(1);
      return row ? row.map : null;
    },
    async saveLessonMap(map) {
      await db
        .insert(lessonMaps)
        .values({ userId: map.userId, stepId: map.stepId, map })
        .onConflictDoUpdate({ target: [lessonMaps.userId, lessonMaps.stepId], set: { map, updatedAt: new Date() } });
      return map;
    },
    async getStationTeaching(userId, stepId, stationId, openingOptionId) {
      const [row] = await db
        .select()
        .from(stationTeachings)
        .where(
          and(
            eq(stationTeachings.userId, userId),
            eq(stationTeachings.stepId, stepId),
            eq(stationTeachings.stationId, stationId),
            eq(stationTeachings.openingOptionId, openingOptionId),
          ),
        )
        .limit(1);
      return row ? row.teaching : null;
    },
    async saveStationTeaching(t) {
      await db
        .insert(stationTeachings)
        .values({ userId: t.userId, stepId: t.stepId, stationId: t.stationId, openingOptionId: t.openingOptionId, teaching: t })
        .onConflictDoUpdate({
          target: [stationTeachings.userId, stationTeachings.stepId, stationTeachings.stationId, stationTeachings.openingOptionId],
          set: { teaching: t },
        });
      return t;
    },
    async listLessonEvents(userId, stepId) {
      const rows = await db
        .select()
        .from(lessonEvents)
        .where(and(eq(lessonEvents.userId, userId), eq(lessonEvents.stepId, stepId)))
        .orderBy(asc(lessonEvents.createdAt));
      return rows.map(toEvent);
    },
    async addLessonEvent(event) {
      const [row] = await db
        .insert(lessonEvents)
        .values({ ...event, id: `lev-${crypto.randomUUID()}` })
        .returning();
      return toEvent(row);
    },
    async resetLesson(userId, stepId) {
      await db.transaction(async (tx) => {
        await tx.delete(lessonMaps).where(and(eq(lessonMaps.userId, userId), eq(lessonMaps.stepId, stepId)));
        await tx.delete(stationTeachings).where(and(eq(stationTeachings.userId, userId), eq(stationTeachings.stepId, stepId)));
        await tx.delete(lessonEvents).where(and(eq(lessonEvents.userId, userId), eq(lessonEvents.stepId, stepId)));
      });
    },
  };
}
