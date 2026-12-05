import { defineConfig } from "drizzle-kit";

// Used by `npm run db:push`. DATABASE_URL comes from the shell or .env.local (never committed).
export default defineConfig({
  dialect: "postgresql",
  schema: "./src/lib/db/schema.ts",
  out: "./drizzle",
  dbCredentials: { url: process.env.DATABASE_URL ?? "" },
});
