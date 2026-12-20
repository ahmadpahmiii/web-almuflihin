import { desc } from "drizzle-orm";
import { PRESTASI_MOCK } from "@/data/mock/prestasi.mock";
import { isDatabaseConfigured } from "@/shared/config/env";
import { getDb } from "@/shared/db";
import { cachedDbRead } from "@/shared/db/cache";
import { type PrestasiRow, prestasiTable } from "@/shared/db/schema";
import { PRESTASI_LEVELS } from "@/shared/validation/cmsSchemas";
import type {
  PrestasiCategory,
  PrestasiItem,
  PrestasiLevel,
} from "../domain/types";

function sortPrestasi(items: readonly PrestasiItem[]): PrestasiItem[] {
  return [...items].sort((a, b) => b.achievedAt.localeCompare(a.achievedAt));
}

function mapPrestasiRow(row: PrestasiRow): PrestasiItem {
  const category: PrestasiCategory =
    row.category === "Prestasi Guru" ? "Prestasi Guru" : "Prestasi Santri";
  const level: PrestasiLevel = PRESTASI_LEVELS.includes(
    row.level as PrestasiLevel,
  )
    ? (row.level as PrestasiLevel)
    : "Kabupaten";

  return {
    id: row.id,
    title: row.title,
    recipientName: row.recipientName,
    category,
    level,
    eventName: row.eventName,
    location: row.location,
    achievedAt: row.achievedAt,
    summary: row.summary,
    media: row.media,
    featured: row.featured,
  };
}

export async function getAllPrestasi(): Promise<PrestasiItem[]> {
  if (!isDatabaseConfigured()) {
    return sortPrestasi(PRESTASI_MOCK);
  }

  return cachedDbRead(
    async () => {
      const db = getDb();
      if (!db) {
        return sortPrestasi(PRESTASI_MOCK);
      }

      const rows = await db
        .select()
        .from(prestasiTable)
        .orderBy(desc(prestasiTable.achievedAt));

      if (rows.length === 0) {
        return sortPrestasi(PRESTASI_MOCK);
      }

      return sortPrestasi(rows.map(mapPrestasiRow));
    },
    ["prestasi-all"],
    { tags: ["prestasi"], revalidate: 3600 },
    () => sortPrestasi(PRESTASI_MOCK),
  );
}

export async function getFeaturedPrestasi(limit = 3): Promise<PrestasiItem[]> {
  if (limit <= 0) {
    return [];
  }

  if (!isDatabaseConfigured()) {
    return sortPrestasi(PRESTASI_MOCK)
      .filter((item) => item.featured)
      .slice(0, limit);
  }

  return cachedDbRead(
    async () => {
      const db = getDb();
      if (!db) {
        return sortPrestasi(PRESTASI_MOCK)
          .filter((item) => item.featured)
          .slice(0, limit);
      }

      const rows = await db
        .select()
        .from(prestasiTable)
        .orderBy(desc(prestasiTable.achievedAt));

      if (rows.length === 0) {
        return sortPrestasi(PRESTASI_MOCK)
          .filter((item) => item.featured)
          .slice(0, limit);
      }

      return sortPrestasi(rows.map(mapPrestasiRow))
        .filter((item) => item.featured)
        .slice(0, limit);
    },
    ["prestasi-featured", String(limit)],
    { tags: ["prestasi"], revalidate: 3600 },
    () =>
      sortPrestasi(PRESTASI_MOCK)
        .filter((item) => item.featured)
        .slice(0, limit),
  );
}
