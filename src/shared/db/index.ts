import { neon } from "@neondatabase/serverless";
import { drizzle, type NeonHttpDatabase } from "drizzle-orm/neon-http";
import { getServerEnv } from "@/shared/config/env";
import * as schema from "./schema";

export type AppDatabase = NeonHttpDatabase<typeof schema>;

let cachedDb: AppDatabase | null = null;
let cachedDatabaseUrl: string | undefined;

export function getDb(): AppDatabase | null {
  const { DATABASE_URL } = getServerEnv();
  if (!DATABASE_URL) {
    return null;
  }
  if (!cachedDb || cachedDatabaseUrl !== DATABASE_URL) {
    const sql = neon(DATABASE_URL);
    cachedDb = drizzle(sql, { schema });
    cachedDatabaseUrl = DATABASE_URL;
  }
  return cachedDb;
}
