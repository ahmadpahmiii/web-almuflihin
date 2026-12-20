import { eq } from "drizzle-orm";
import { PENDIDIKAN_MOCK } from "@/data/mock/pendidikan.mock";
import { isDatabaseConfigured } from "@/shared/config/env";
import { getDb } from "@/shared/db";
import { cachedDbRead } from "@/shared/db/cache";
import { siteSettingsTable } from "@/shared/db/schema";
import { siteSettingsSchemas } from "@/shared/validation/cmsSchemas";
import type { BentoPillar, PendidikanData } from "../domain/types";

export async function getPendidikanData(): Promise<PendidikanData> {
  if (!isDatabaseConfigured()) {
    return PENDIDIKAN_MOCK;
  }

  return cachedDbRead(
    async () => {
      const db = getDb();
      if (!db) {
        return PENDIDIKAN_MOCK;
      }

      const [row] = await db
        .select()
        .from(siteSettingsTable)
        .where(eq(siteSettingsTable.key, "pendidikan"))
        .limit(1);

      if (!row) {
        return PENDIDIKAN_MOCK;
      }

      const parsed = siteSettingsSchemas.pendidikan.safeParse(row.data);
      return parsed.success ? parsed.data : PENDIDIKAN_MOCK;
    },
    ["site-settings", "pendidikan"],
    { tags: ["pendidikan"], revalidate: 3600 },
    () => PENDIDIKAN_MOCK,
  );
}

export async function getBentoPillars(): Promise<BentoPillar[]> {
  const pendidikan = await getPendidikanData();
  return pendidikan.bentoPillars;
}
