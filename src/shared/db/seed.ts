import { GALERI_MOCK } from "@/data/mock/galeri.mock";
import { KONTAK_MOCK } from "@/data/mock/kontak.mock";
import { PENDIDIKAN_MOCK } from "@/data/mock/pendidikan.mock";
import { PRESTASI_MOCK } from "@/data/mock/prestasi.mock";
import { ANNOUNCEMENT_MOCK, PROFIL_MOCK } from "@/data/mock/profil.mock";
import { PSB_MOCK } from "@/data/mock/psb.mock";
import { AGENDA_MOCK, WARTA_MOCK } from "@/data/mock/warta.mock";
import type { WartaBodyBlock } from "@/features/warta/domain/types";
import { sanitizeWartaHtml } from "@/shared/lib/sanitizeWarta";
import { getDb } from "./index";
import {
  agendaTable,
  galeriTable,
  type NewAgendaRow,
  type NewGaleriRow,
  type NewPrestasiRow,
  type NewWartaRow,
  prestasiTable,
  type SiteSettingsKey,
  siteSettingsTable,
  wartaTable,
} from "./schema";

function escapeHtmlText(text: string): string {
  return text
    .replaceAll("&", "&amp;")
    .replaceAll("<", "&lt;")
    .replaceAll(">", "&gt;")
    .replaceAll('"', "&quot;")
    .replaceAll("'", "&#39;");
}

export function wartaBlocksToHtml(blocks: readonly WartaBodyBlock[]): string {
  const htmlParts: string[] = [];

  for (const block of blocks) {
    const cleanText = block.text.trim();
    if (!cleanText) {
      continue;
    }

    if (block.type === "heading") {
      htmlParts.push(`<h2>${escapeHtmlText(cleanText)}</h2>`);
      continue;
    }

    if (block.type === "quote") {
      const attribution = block.attribution?.trim();
      if (attribution) {
        htmlParts.push(
          `<blockquote><p>${escapeHtmlText(cleanText)}</p><p><strong>${escapeHtmlText(attribution)}</strong></p></blockquote>`,
        );
      } else {
        htmlParts.push(
          `<blockquote><p>${escapeHtmlText(cleanText)}</p></blockquote>`,
        );
      }
      continue;
    }

    htmlParts.push(`<p>${escapeHtmlText(cleanText)}</p>`);
  }

  return sanitizeWartaHtml(htmlParts.join("\n"));
}

export function wartaBlocksToTiptapJson(
  blocks: readonly WartaBodyBlock[],
): Record<string, unknown> {
  const content: Record<string, unknown>[] = [];

  for (const block of blocks) {
    const cleanText = block.text.trim();
    if (!cleanText) {
      continue;
    }

    if (block.type === "heading") {
      content.push({
        type: "heading",
        attrs: { level: 2 },
        content: [{ type: "text", text: cleanText }],
      });
      continue;
    }

    if (block.type === "quote") {
      const quoteParagraphs: Record<string, unknown>[] = [
        {
          type: "paragraph",
          content: [{ type: "text", text: cleanText }],
        },
      ];
      const attribution = block.attribution?.trim();
      if (attribution) {
        quoteParagraphs.push({
          type: "paragraph",
          content: [
            {
              type: "text",
              text: attribution,
              marks: [{ type: "bold" }],
            },
          ],
        });
      }
      content.push({
        type: "blockquote",
        content: quoteParagraphs,
      });
      continue;
    }

    content.push({
      type: "paragraph",
      content: [{ type: "text", text: cleanText }],
    });
  }

  return {
    type: "doc",
    content:
      content.length > 0
        ? content
        : [
            {
              type: "paragraph",
              content: [],
            },
          ],
  };
}

export interface SeedCmsResult {
  wartaCount: number;
  agendaCount: number;
  prestasiCount: number;
  galeriCount: number;
  settingsCount: number;
}

export async function seedAllCmsData(): Promise<SeedCmsResult> {
  const db = getDb();
  if (!db) {
    throw new Error("DATABASE_URL belum dikonfigurasi.");
  }

  const wartaRows: NewWartaRow[] = WARTA_MOCK.map((article) => ({
    id: article.id,
    slug: article.slug,
    title: article.title,
    category: article.category,
    publishedAt: article.publishedAt,
    authorName: article.authorName,
    readingTimeMinutes: article.readingTimeMinutes,
    excerpt: article.excerpt,
    coverMedia: article.coverMedia,
    bodyHtml: wartaBlocksToHtml(article.body),
    bodyJson: wartaBlocksToTiptapJson(article.body),
    featured: article.featured,
  }));

  const agendaRows: NewAgendaRow[] = AGENDA_MOCK.map((item) => ({
    id: item.id,
    slug: item.slug,
    title: item.title,
    category: item.category,
    startDate: item.startDate,
    endDate: item.endDate ?? null,
    location: item.location,
    summary: item.summary,
    posterMedia: item.posterMedia ?? null,
    infoUrl: item.infoUrl ?? null,
  }));

  const prestasiRows: NewPrestasiRow[] = PRESTASI_MOCK.map((item) => ({
    id: item.id,
    title: item.title,
    recipientName: item.recipientName,
    category: item.category,
    level: item.level,
    eventName: item.eventName,
    location: item.location,
    achievedAt: item.achievedAt,
    summary: item.summary,
    media: item.media,
    featured: item.featured,
  }));

  const galeriPhotoRows: NewGaleriRow[] = GALERI_MOCK.photos.map((photo) => ({
    id: photo.id,
    title: photo.caption,
    mediaType: "Album Foto",
    category: photo.category,
    capturedAt: photo.capturedAt,
    photos: [
      {
        id: `${photo.id}-foto-1`,
        caption: photo.caption,
        capturedAt: photo.capturedAt,
        media: photo.media,
      },
    ],
    youtubeUrl: null,
    youtubeId: null,
    duration: null,
    description: null,
    thumbnail: null,
  }));

  const galeriVideoRows: NewGaleriRow[] = GALERI_MOCK.videos.map((video) => ({
    id: video.id,
    title: video.title,
    mediaType: "Video YouTube",
    category: video.category,
    capturedAt: video.capturedAt,
    photos: [],
    youtubeUrl: video.youtubeUrl,
    youtubeId: video.youtubeId,
    duration: video.duration,
    description: video.description,
    thumbnail: video.thumbnail,
  }));

  const galeriRows = [...galeriPhotoRows, ...galeriVideoRows];

  const settingsRows: {
    key: SiteSettingsKey;
    data: Record<string, unknown>;
  }[] = [
    {
      key: "psb",
      data: PSB_MOCK as unknown as Record<string, unknown>,
    },
    {
      key: "pengumuman",
      data: ANNOUNCEMENT_MOCK as unknown as Record<string, unknown>,
    },
    {
      key: "profil",
      data: PROFIL_MOCK as unknown as Record<string, unknown>,
    },
    {
      key: "pendidikan",
      data: PENDIDIKAN_MOCK as unknown as Record<string, unknown>,
    },
    {
      key: "kontak",
      data: KONTAK_MOCK as unknown as Record<string, unknown>,
    },
  ];

  await db.insert(wartaTable).values(wartaRows).onConflictDoNothing();
  await db.insert(agendaTable).values(agendaRows).onConflictDoNothing();
  await db.insert(prestasiTable).values(prestasiRows).onConflictDoNothing();
  await db.insert(galeriTable).values(galeriRows).onConflictDoNothing();
  await db.insert(siteSettingsTable).values(settingsRows).onConflictDoNothing();

  return {
    wartaCount: wartaRows.length,
    agendaCount: agendaRows.length,
    prestasiCount: prestasiRows.length,
    galeriCount: galeriRows.length,
    settingsCount: settingsRows.length,
  };
}
