import { asc, desc, eq } from "drizzle-orm";
import { AGENDA_MOCK, WARTA_MOCK } from "@/data/mock/warta.mock";
import { isDatabaseConfigured } from "@/shared/config/env";
import { getDb } from "@/shared/db";
import { cachedDbRead } from "@/shared/db/cache";
import {
  type AgendaRow,
  agendaTable,
  type WartaRow,
  wartaTable,
} from "@/shared/db/schema";
import { sanitizeWartaHtml } from "@/shared/lib/sanitizeWarta";
import {
  AGENDA_CATEGORIES,
  WARTA_CATEGORIES,
} from "@/shared/validation/cmsSchemas";
import type {
  AgendaCategory,
  AgendaItem,
  WartaArticle,
  WartaCategory,
} from "../domain/types";

function toIsoTimestamp(value: string): string {
  const normalized =
    value.includes(" ") && !value.includes("T")
      ? value.replace(" ", "T")
      : value;
  const parsed = Date.parse(normalized);
  return Number.isNaN(parsed) ? value : new Date(parsed).toISOString();
}

function sortWarta(items: readonly WartaArticle[]): WartaArticle[] {
  return [...items].sort((a, b) => {
    const timeDiff = Date.parse(b.publishedAt) - Date.parse(a.publishedAt);
    if (!Number.isNaN(timeDiff) && timeDiff !== 0) {
      return timeDiff;
    }
    return b.publishedAt.localeCompare(a.publishedAt);
  });
}

function mapWartaRow(row: WartaRow): WartaArticle {
  const category: WartaCategory = WARTA_CATEGORIES.includes(
    row.category as WartaCategory,
  )
    ? (row.category as WartaCategory)
    : "Pengumuman";

  return {
    id: row.id,
    slug: row.slug,
    title: row.title,
    category,
    publishedAt: toIsoTimestamp(row.publishedAt),
    authorName: row.authorName,
    readingTimeMinutes: row.readingTimeMinutes,
    excerpt: row.excerpt,
    coverMedia: row.coverMedia,
    body: [],
    bodyHtml: sanitizeWartaHtml(row.bodyHtml),
    bodyJson: row.bodyJson ?? null,
    featured: row.featured,
  };
}

function mapAgendaRow(row: AgendaRow): AgendaItem {
  const category: AgendaCategory = AGENDA_CATEGORIES.includes(
    row.category as AgendaCategory,
  )
    ? (row.category as AgendaCategory)
    : "Umum";

  return {
    id: row.id,
    slug: row.slug,
    title: row.title,
    category,
    startDate: toIsoTimestamp(row.startDate),
    endDate: row.endDate ? toIsoTimestamp(row.endDate) : undefined,
    location: row.location,
    summary: row.summary,
    posterMedia: row.posterMedia ?? undefined,
    infoUrl: row.infoUrl ?? undefined,
  };
}

export async function getAllWarta(): Promise<WartaArticle[]> {
  if (!isDatabaseConfigured()) {
    return sortWarta(WARTA_MOCK);
  }

  return cachedDbRead(
    async () => {
      const db = getDb();
      if (!db) {
        return sortWarta(WARTA_MOCK);
      }

      const rows = await db
        .select()
        .from(wartaTable)
        .orderBy(desc(wartaTable.publishedAt));

      if (rows.length === 0) {
        return sortWarta(WARTA_MOCK);
      }

      return sortWarta(rows.map(mapWartaRow));
    },
    ["warta-all"],
    { tags: ["warta"], revalidate: 3600 },
    () => sortWarta(WARTA_MOCK),
  );
}

export async function getLatestWarta(limit = 4): Promise<WartaArticle[]> {
  if (limit <= 0) {
    return [];
  }

  if (!isDatabaseConfigured()) {
    return sortWarta(WARTA_MOCK).slice(0, limit);
  }

  return cachedDbRead(
    async () => {
      const db = getDb();
      if (!db) {
        return sortWarta(WARTA_MOCK).slice(0, limit);
      }

      const rows = await db
        .select()
        .from(wartaTable)
        .orderBy(desc(wartaTable.publishedAt))
        .limit(limit);

      if (rows.length === 0) {
        return sortWarta(WARTA_MOCK).slice(0, limit);
      }

      return sortWarta(rows.map(mapWartaRow)).slice(0, limit);
    },
    ["warta-latest", String(limit)],
    { tags: ["warta"], revalidate: 3600 },
    () => sortWarta(WARTA_MOCK).slice(0, limit),
  );
}

export async function getWartaBySlug(
  slug: string,
): Promise<WartaArticle | null> {
  const findMock = () =>
    WARTA_MOCK.find((article) => article.slug === slug) ?? null;

  if (!isDatabaseConfigured()) {
    return findMock();
  }

  return cachedDbRead(
    async () => {
      const db = getDb();
      if (!db) {
        return findMock();
      }

      const [row] = await db
        .select()
        .from(wartaTable)
        .where(eq(wartaTable.slug, slug))
        .limit(1);

      if (row) {
        return mapWartaRow(row);
      }

      // Hanya gunakan mock fallback bila tabel warta masih kosong total;
      // jika sudah ada data di DB, slug tak dikenal wajib mengembalikan null (404).
      const anyRow = await db
        .select({ id: wartaTable.id })
        .from(wartaTable)
        .limit(1);

      return anyRow.length === 0 ? findMock() : null;
    },
    ["warta-by-slug", slug],
    { tags: ["warta"], revalidate: 3600 },
    findMock,
  );
}

export async function getRelatedWarta(
  currentSlug: string,
  limit = 2,
): Promise<WartaArticle[]> {
  if (limit <= 0) {
    return [];
  }

  const getMockRelated = () =>
    sortWarta(WARTA_MOCK)
      .filter((article) => article.slug !== currentSlug)
      .slice(0, limit);

  if (!isDatabaseConfigured()) {
    return getMockRelated();
  }

  return cachedDbRead(
    async () => {
      const db = getDb();
      if (!db) {
        return getMockRelated();
      }

      const rows = await db
        .select()
        .from(wartaTable)
        .orderBy(desc(wartaTable.publishedAt));

      if (rows.length === 0) {
        return getMockRelated();
      }

      return sortWarta(rows.map(mapWartaRow))
        .filter((article) => article.slug !== currentSlug)
        .slice(0, limit);
    },
    ["warta-related", currentSlug, String(limit)],
    { tags: ["warta"], revalidate: 3600 },
    getMockRelated,
  );
}

export async function getAllAgenda(): Promise<AgendaItem[]> {
  if (!isDatabaseConfigured()) {
    return [...AGENDA_MOCK];
  }

  return cachedDbRead(
    async () => {
      const db = getDb();
      if (!db) {
        return [...AGENDA_MOCK];
      }

      const rows = await db
        .select()
        .from(agendaTable)
        .orderBy(asc(agendaTable.startDate));

      if (rows.length === 0) {
        return [...AGENDA_MOCK];
      }

      return rows.map(mapAgendaRow);
    },
    ["agenda-all"],
    { tags: ["agenda", "warta"], revalidate: 3600 },
    () => [...AGENDA_MOCK],
  );
}
