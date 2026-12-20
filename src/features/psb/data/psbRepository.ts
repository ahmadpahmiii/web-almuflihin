import { eq } from "drizzle-orm";
import { PSB_MOCK } from "@/data/mock/psb.mock";
import { isDatabaseConfigured } from "@/shared/config/env";
import { getDb } from "@/shared/db";
import { cachedDbRead } from "@/shared/db/cache";
import { siteSettingsTable } from "@/shared/db/schema";
import { siteSettingsSchemas } from "@/shared/validation/cmsSchemas";
import type { PsbConfig } from "../domain/types";

export async function getPsbConfig(): Promise<PsbConfig> {
  if (!isDatabaseConfigured()) {
    return PSB_MOCK;
  }

  return cachedDbRead(
    async () => {
      const db = getDb();
      if (!db) {
        return PSB_MOCK;
      }

      const [row] = await db
        .select()
        .from(siteSettingsTable)
        .where(eq(siteSettingsTable.key, "psb"))
        .limit(1);

      if (!row) {
        return PSB_MOCK;
      }

      const parsed = siteSettingsSchemas.psb.safeParse(row.data);
      return parsed.success ? parsed.data : PSB_MOCK;
    },
    ["site-settings", "psb"],
    { tags: ["psb"], revalidate: 3600 },
    () => PSB_MOCK,
  );
}
