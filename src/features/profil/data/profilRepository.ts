import { eq } from "drizzle-orm";
import { ANNOUNCEMENT_MOCK, PROFIL_MOCK } from "@/data/mock/profil.mock";
import { isDatabaseConfigured } from "@/shared/config/env";
import { getDb } from "@/shared/db";
import { cachedDbRead } from "@/shared/db/cache";
import { siteSettingsTable } from "@/shared/db/schema";
import { siteSettingsSchemas } from "@/shared/validation/cmsSchemas";
import type { AnnouncementConfig, ProfilPesantren } from "../domain/types";

export async function getProfilPesantren(): Promise<ProfilPesantren> {
  if (!isDatabaseConfigured()) {
    return PROFIL_MOCK;
  }

  return cachedDbRead(
    async () => {
      const db = getDb();
      if (!db) {
        return PROFIL_MOCK;
      }

      const [row] = await db
        .select()
        .from(siteSettingsTable)
        .where(eq(siteSettingsTable.key, "profil"))
        .limit(1);

      if (!row) {
        return PROFIL_MOCK;
      }

      const parsed = siteSettingsSchemas.profil.safeParse(row.data);
      return parsed.success ? parsed.data : PROFIL_MOCK;
    },
    ["site-settings", "profil"],
    { tags: ["profil"], revalidate: 3600 },
    () => PROFIL_MOCK,
  );
}

export async function getAnnouncement(): Promise<AnnouncementConfig> {
  if (!isDatabaseConfigured()) {
    return ANNOUNCEMENT_MOCK;
  }

  return cachedDbRead(
    async () => {
      const db = getDb();
      if (!db) {
        return ANNOUNCEMENT_MOCK;
      }

      const [row] = await db
        .select()
        .from(siteSettingsTable)
        .where(eq(siteSettingsTable.key, "pengumuman"))
        .limit(1);

      if (!row) {
        return ANNOUNCEMENT_MOCK;
      }

      const parsed = siteSettingsSchemas.pengumuman.safeParse(row.data);
      return parsed.success ? parsed.data : ANNOUNCEMENT_MOCK;
    },
    ["site-settings", "pengumuman"],
    { tags: ["pengumuman"], revalidate: 3600 },
    () => ANNOUNCEMENT_MOCK,
  );
}
