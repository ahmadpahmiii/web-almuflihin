import { eq } from "drizzle-orm";
import { KONTAK_MOCK } from "@/data/mock/kontak.mock";
import { isDatabaseConfigured } from "@/shared/config/env";
import { getDb } from "@/shared/db";
import { cachedDbRead } from "@/shared/db/cache";
import { siteSettingsTable } from "@/shared/db/schema";
import { siteSettingsSchemas } from "@/shared/validation/cmsSchemas";
import type { KontakData } from "../domain/types";

export async function getKontakData(): Promise<KontakData> {
  if (!isDatabaseConfigured()) {
    return KONTAK_MOCK;
  }

  return cachedDbRead(
    async () => {
      const db = getDb();
      if (!db) {
        return KONTAK_MOCK;
      }

      const [row] = await db
        .select()
        .from(siteSettingsTable)
        .where(eq(siteSettingsTable.key, "kontak"))
        .limit(1);

      if (!row) {
        return KONTAK_MOCK;
      }

      const parsed = siteSettingsSchemas.kontak.safeParse(row.data);
      return parsed.success ? parsed.data : KONTAK_MOCK;
    },
    ["site-settings", "kontak"],
    { tags: ["kontak"], revalidate: 3600 },
    () => KONTAK_MOCK,
  );
}
