import "server-only";
import { drizzle, type PostgresJsDatabase } from "drizzle-orm/postgres-js";
import postgres from "postgres";
import * as schema from "./schema";

export type Db = PostgresJsDatabase<typeof schema>;

// One client per server process (survives dev hot reloads).
const globalForDb = globalThis as unknown as { __vcaDb?: Db };

/** The database, or null when DATABASE_URL is missing (the app then runs on the mock store). */
export function getDb(): Db | null {
  const url = process.env.DATABASE_URL;
  if (!url) return null;
  if (!globalForDb.__vcaDb) {
    const client = postgres(url, { max: 5, prepare: false });
    globalForDb.__vcaDb = drizzle({ client, schema });
  }
  return globalForDb.__vcaDb;
}
