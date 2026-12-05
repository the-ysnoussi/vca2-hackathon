import "server-only";
import { getDb } from "../db/client";
import { createDbStore } from "./db-store";
import { createMockStore } from "./mock-store";
import type { DataStore } from "./store";

export type { DataStore } from "./store";

let store: DataStore | null = null;

/** Postgres when DATABASE_URL is set, else the in-memory mock store (seed data). */
export function getStore(): DataStore {
  if (!store) {
    const db = getDb();
    store = db ? createDbStore(db) : createMockStore();
  }
  return store;
}
