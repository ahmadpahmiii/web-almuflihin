import { count, desc, eq } from "drizzle-orm";
import { GALERI_MOCK } from "@/data/mock/galeri.mock";
import { KONTAK_MOCK } from "@/data/mock/kontak.mock";
import { PENDIDIKAN_MOCK } from "@/data/mock/pendidikan.mock";
import { PRESTASI_MOCK } from "@/data/mock/prestasi.mock";
import { ANNOUNCEMENT_MOCK, PROFIL_MOCK } from "@/data/mock/profil.mock";
import { PSB_MOCK } from "@/data/mock/psb.mock";
import { AGENDA_MOCK, WARTA_MOCK } from "@/data/mock/warta.mock";
import type { GaleriCategory } from "@/features/galeri/domain/types";
import type {
  PrestasiCategory,
  PrestasiLevel,
} from "@/features/prestasi/domain/types";
import type {
  AgendaCategory,
  WartaCategory,
} from "@/features/warta/domain/types";
import {
  isAdminConfigured,
  isBlobConfigured,
  isDatabaseConfigured,
} from "@/shared/config/env";
import { getDb } from "@/shared/db";
import {
  type AgendaRow,
  agendaTable,
  type GaleriRow,
  galeriTable,
  type PrestasiRow,
  prestasiTable,
  type SiteSettingsKey,
  siteSettingsTable,
  type WartaRow,
  wartaTable,
} from "@/shared/db/schema";
import { siteSettingsSchemas } from "@/shared/validation/cmsSchemas";
import type {
  AdminAgendaItem,
  AdminGaleriItem,
  AdminPrestasiItem,
  AdminSingletonData,
  AdminSummaryData,
  AdminSystemStatus,
  AdminWartaItem,
  SiteSettingsMap,
} from "../domain/types";

export function getAdminSystemStatus(): AdminSystemStatus {
  return {
    dbConfigured: isDatabaseConfigured(),
    blobConfigured: isBlobConfigured(),
    adminConfigured: isAdminConfigured(),
  };
}

function mapWartaRow(row: WartaRow): AdminWartaItem {
  return {
    id: row.id,
    slug: row.slug,
    title: row.title,
    category: row.category as WartaCategory,
    publishedAt: row.publishedAt,
    authorName: row.authorName,
    readingTimeMinutes: row.readingTimeMinutes,
    excerpt: row.excerpt,
    coverMedia: row.coverMedia,
    bodyHtml: row.bodyHtml,
    bodyJson: row.bodyJson ?? null,
    featured: row.featured,
    createdAt: row.createdAt,
    updatedAt: row.updatedAt,
  };
}

function mapAgendaRow(row: AgendaRow): AdminAgendaItem {
  return {
    id: row.id,
    slug: row.slug,
    title: row.title,
    category: row.category as AgendaCategory,
    startDate: row.startDate,
    endDate: row.endDate ?? null,
    location: row.location,
    summary: row.summary,
    posterMedia: row.posterMedia ?? null,
    infoUrl: row.infoUrl ?? null,
    createdAt: row.createdAt,
    updatedAt: row.updatedAt,
  };
}

function mapPrestasiRow(row: PrestasiRow): AdminPrestasiItem {
  return {
    id: row.id,
    title: row.title,
    recipientName: row.recipientName,
    category: row.category as PrestasiCategory,
    level: row.level as PrestasiLevel,
    eventName: row.eventName,
    location: row.location,
    achievedAt: row.achievedAt,
    summary: row.summary,
    media: row.media,
    featured: row.featured,
    createdAt: row.createdAt,
    updatedAt: row.updatedAt,
  };
}

function mapGaleriRow(row: GaleriRow): AdminGaleriItem {
  return {
    id: row.id,
    title: row.title,
    mediaType:
      row.mediaType === "Video YouTube" ? "Video YouTube" : "Album Foto",
    category: row.category as GaleriCategory,
    capturedAt: row.capturedAt,
    photos: row.photos ?? [],
    youtubeUrl: row.youtubeUrl ?? null,
    youtubeId: row.youtubeId ?? null,
    duration: row.duration ?? null,
    description: row.description ?? null,
    thumbnail: row.thumbnail ?? null,
    createdAt: row.createdAt,
    updatedAt: row.updatedAt,
  };
}

export async function getAdminDashboardSummary(): Promise<AdminSummaryData> {
  const status = getAdminSystemStatus();
  const db = getDb();

  if (!db) {
    return {
      status,
      counts: {
        warta: 0,
        agenda: 0,
        prestasi: 0,
        galeri: 0,
        settings: 0,
      },
      seededSettingsKeys: [],
      usingMockFallback: true,
    };
  }

  try {
    const [wartaRes, agendaRes, prestasiRes, galeriRes, settingsRows] =
      await Promise.all([
        db.select({ value: count() }).from(wartaTable),
        db.select({ value: count() }).from(agendaTable),
        db.select({ value: count() }).from(prestasiTable),
        db.select({ value: count() }).from(galeriTable),
        db.select({ key: siteSettingsTable.key }).from(siteSettingsTable),
      ]);

    const counts = {
      warta: Number(wartaRes[0]?.value ?? 0),
      agenda: Number(agendaRes[0]?.value ?? 0),
      prestasi: Number(prestasiRes[0]?.value ?? 0),
      galeri: Number(galeriRes[0]?.value ?? 0),
      settings: settingsRows.length,
    };

    const usingMockFallback =
      counts.warta === 0 &&
      counts.agenda === 0 &&
      counts.prestasi === 0 &&
      counts.galeri === 0 &&
      counts.settings === 0;

    return {
      status,
      counts,
      seededSettingsKeys: settingsRows.map((row) => row.key),
      usingMockFallback,
    };
  } catch (error) {
    console.error("[admin-repo] Gagal membaca ringkasan dashboard:", error);
    return {
      status,
      counts: {
        warta: 0,
        agenda: 0,
        prestasi: 0,
        galeri: 0,
        settings: 0,
      },
      seededSettingsKeys: [],
      usingMockFallback: true,
    };
  }
}

export async function listAdminWarta(): Promise<{
  items: AdminWartaItem[];
  dbConfigured: boolean;
  mockCount: number;
}> {
  const db = getDb();
  if (!db) {
    return {
      items: [],
      dbConfigured: false,
      mockCount: WARTA_MOCK.length,
    };
  }

  const rows = await db
    .select()
    .from(wartaTable)
    .orderBy(desc(wartaTable.publishedAt));

  return {
    items: rows.map(mapWartaRow),
    dbConfigured: true,
    mockCount: WARTA_MOCK.length,
  };
}

export async function getAdminWartaById(
  id: string,
): Promise<AdminWartaItem | null> {
  const db = getDb();
  if (!db) {
    return null;
  }
  const rows = await db
    .select()
    .from(wartaTable)
    .where(eq(wartaTable.id, id))
    .limit(1);
  return rows[0] ? mapWartaRow(rows[0]) : null;
}

export async function listAdminAgenda(): Promise<{
  items: AdminAgendaItem[];
  dbConfigured: boolean;
  mockCount: number;
}> {
  const db = getDb();
  if (!db) {
    return {
      items: [],
      dbConfigured: false,
      mockCount: AGENDA_MOCK.length,
    };
  }

  const rows = await db
    .select()
    .from(agendaTable)
    .orderBy(desc(agendaTable.startDate));

  return {
    items: rows.map(mapAgendaRow),
    dbConfigured: true,
    mockCount: AGENDA_MOCK.length,
  };
}

export async function getAdminAgendaById(
  id: string,
): Promise<AdminAgendaItem | null> {
  const db = getDb();
  if (!db) {
    return null;
  }
  const rows = await db
    .select()
    .from(agendaTable)
    .where(eq(agendaTable.id, id))
    .limit(1);
  return rows[0] ? mapAgendaRow(rows[0]) : null;
}

export async function listAdminPrestasi(): Promise<{
  items: AdminPrestasiItem[];
  dbConfigured: boolean;
  mockCount: number;
}> {
  const db = getDb();
  if (!db) {
    return {
      items: [],
      dbConfigured: false,
      mockCount: PRESTASI_MOCK.length,
    };
  }

  const rows = await db
    .select()
    .from(prestasiTable)
    .orderBy(desc(prestasiTable.achievedAt));

  return {
    items: rows.map(mapPrestasiRow),
    dbConfigured: true,
    mockCount: PRESTASI_MOCK.length,
  };
}

export async function getAdminPrestasiById(
  id: string,
): Promise<AdminPrestasiItem | null> {
  const db = getDb();
  if (!db) {
    return null;
  }
  const rows = await db
    .select()
    .from(prestasiTable)
    .where(eq(prestasiTable.id, id))
    .limit(1);
  return rows[0] ? mapPrestasiRow(rows[0]) : null;
}

export async function listAdminGaleri(): Promise<{
  items: AdminGaleriItem[];
  dbConfigured: boolean;
  mockCount: number;
}> {
  const db = getDb();
  if (!db) {
    return {
      items: [],
      dbConfigured: false,
      mockCount: GALERI_MOCK.photos.length + GALERI_MOCK.videos.length,
    };
  }

  const rows = await db
    .select()
    .from(galeriTable)
    .orderBy(desc(galeriTable.capturedAt));

  return {
    items: rows.map(mapGaleriRow),
    dbConfigured: true,
    mockCount: GALERI_MOCK.photos.length + GALERI_MOCK.videos.length,
  };
}

export async function getAdminGaleriById(
  id: string,
): Promise<AdminGaleriItem | null> {
  const db = getDb();
  if (!db) {
    return null;
  }
  const rows = await db
    .select()
    .from(galeriTable)
    .where(eq(galeriTable.id, id))
    .limit(1);
  return rows[0] ? mapGaleriRow(rows[0]) : null;
}

function getMockSettingsByKey<K extends SiteSettingsKey>(
  key: K,
): SiteSettingsMap[K] {
  const mockMap: SiteSettingsMap = {
    psb: structuredClone(PSB_MOCK),
    pengumuman: structuredClone(ANNOUNCEMENT_MOCK),
    profil: structuredClone(PROFIL_MOCK),
    pendidikan: structuredClone(PENDIDIKAN_MOCK),
    kontak: structuredClone(KONTAK_MOCK),
  };
  return mockMap[key];
}

export async function getAdminSettings<K extends SiteSettingsKey>(
  key: K,
): Promise<AdminSingletonData<SiteSettingsMap[K]>> {
  const db = getDb();
  const fallback = getMockSettingsByKey(key);

  if (!db) {
    return {
      key,
      data: fallback,
      fromDatabase: false,
      updatedAt: null,
      dbConfigured: false,
    };
  }

  try {
    const rows = await db
      .select()
      .from(siteSettingsTable)
      .where(eq(siteSettingsTable.key, key))
      .limit(1);

    const row = rows[0];
    if (!row) {
      return {
        key,
        data: fallback,
        fromDatabase: false,
        updatedAt: null,
        dbConfigured: true,
      };
    }

    const parsed = siteSettingsSchemas[key].safeParse(row.data, {
      jitless: true,
    });
    if (!parsed.success) {
      return {
        key,
        data: fallback,
        fromDatabase: false,
        updatedAt: row.updatedAt,
        dbConfigured: true,
      };
    }

    return {
      key,
      data: parsed.data as SiteSettingsMap[K],
      fromDatabase: true,
      updatedAt: row.updatedAt,
      dbConfigured: true,
    };
  } catch (error) {
    console.error(`[admin-repo] Gagal membaca pengaturan '${key}':`, error);
    return {
      key,
      data: fallback,
      fromDatabase: false,
      updatedAt: null,
      dbConfigured: true,
    };
  }
}
