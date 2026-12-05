/** In-memory implementation of the lesson v2 store methods (maps, station teachings, events). */
import type { LessonEvent, LessonMap, StationTeaching } from "../types";
import type { DataStore } from "./store";

interface V2State {
  maps: LessonMap[];
  teachings: StationTeaching[];
  events: LessonEvent[];
}
const g = globalThis as unknown as { __vcaLessonV2?: V2State };
const state = (): V2State => (g.__vcaLessonV2 ??= { maps: [], teachings: [], events: [] });
const copy = <T>(v: T): T => structuredClone(v);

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

export const mockLessonV2Methods: V2Methods = {
  async getLessonMap(userId, stepId) {
    const m = state().maps.find((x) => x.userId === userId && x.stepId === stepId);
    return m ? copy(m) : null;
  },
  async saveLessonMap(map) {
    const s = state();
    s.maps = s.maps.filter((x) => !(x.userId === map.userId && x.stepId === map.stepId));
    s.maps.push(copy(map));
    return copy(map);
  },
  async getStationTeaching(userId, stepId, stationId, openingOptionId) {
    const t = state().teachings.find(
      (x) => x.userId === userId && x.stepId === stepId && x.stationId === stationId && x.openingOptionId === openingOptionId,
    );
    return t ? copy(t) : null;
  },
  async saveStationTeaching(t) {
    const s = state();
    s.teachings = s.teachings.filter(
      (x) =>
        !(x.userId === t.userId && x.stepId === t.stepId && x.stationId === t.stationId && x.openingOptionId === t.openingOptionId),
    );
    s.teachings.push(copy(t));
    return copy(t);
  },
  async listLessonEvents(userId, stepId) {
    return copy(state().events.filter((e) => e.userId === userId && e.stepId === stepId));
  },
  async addLessonEvent(event) {
    const row: LessonEvent = { ...copy(event), id: `lev-${crypto.randomUUID()}`, createdAt: new Date().toISOString() };
    state().events.push(row);
    return copy(row);
  },
  async resetLesson(userId, stepId) {
    const s = state();
    const keep = <T extends { userId: string; stepId: string }>(x: T) => !(x.userId === userId && x.stepId === stepId);
    s.maps = s.maps.filter(keep);
    s.teachings = s.teachings.filter(keep);
    s.events = s.events.filter(keep);
  },
};
