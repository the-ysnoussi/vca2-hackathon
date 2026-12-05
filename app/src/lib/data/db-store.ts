// STUB (wave 0). B1 replaces this file with the Drizzle implementation.
import type { Db } from "../db/client";
import type { DataStore } from "./store";

export function createDbStore(db: Db): DataStore {
  void db;
  throw new Error("not implemented: B1 (db-store)");
}
