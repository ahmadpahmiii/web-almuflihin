import { desc } from "drizzle-orm";
import { GALERI_MOCK } from "@/data/mock/galeri.mock";
import { isDatabaseConfigured } from "@/shared/config/env";
import { getDb } from "@/shared/db";
import { cachedDbRead } from "@/shared/db/cache";
import { type GaleriRow, galeriTable } from "@/shared/db/schema";
import { extractYoutubeId } from "@/shared/lib/youtube";
import { GALERI_CATEGORIES } from "@/shared/validation/cmsSchemas";
import type {
  GaleriCategory,
  GaleriData,
  GaleriMediaSlot,
  GaleriPhoto,
  GaleriVideo,
} from "../domain/types";

function cloneMockGaleri(): GaleriData {
  return {
    photos: [...GALERI_MOCK.photos],
    videos: [...GALERI_MOCK.videos],
  };
}

function resolveGaleriCategory(raw: string): GaleriCategory {
  return GALERI_CATEGORIES.includes(raw as GaleriCategory)
    ? (raw as GaleriCategory)
    : "Kampus";
}

function mapGaleriRows(rows: readonly GaleriRow[]): GaleriData {
  const photos: GaleriPhoto[] = [];
  const videos: GaleriVideo[] = [];

  for (const row of rows) {
    const category = resolveGaleriCategory(row.category);

    if (row.mediaType === "Video YouTube") {
      const youtubeId =
        row.youtubeId?.trim() || extractYoutubeId(row.youtubeUrl ?? "");
      const youtubeUrl =
        row.youtubeUrl?.trim() ||
        (youtubeId ? `https://www.youtube.com/watch?v=${youtubeId}` : "");

      const thumbnail: GaleriMediaSlot = row.thumbnail ?? {
        shotId: "VIDEO-01",
        aspectRatio: "16:9",
        subject: row.title,
        alt: row.title,
      };

      videos.push({
        id: row.id,
        title: row.title,
        category,
        duration: row.duration?.trim() || "Video",
        capturedAt: row.capturedAt,
        description: row.description?.trim() ?? "",
        youtubeId,
        youtubeUrl,
        thumbnail,
      });
      continue;
    }

    for (const item of row.photos ?? []) {
      photos.push({
        id: item.id,
        caption: item.caption,
        category,
        capturedAt: item.capturedAt ?? row.capturedAt,
        media: item.media,
      });
    }
  }

  return { photos, videos };
}

export async function getGaleriData(): Promise<GaleriData> {
  if (!isDatabaseConfigured()) {
    return cloneMockGaleri();
  }

  return cachedDbRead(
    async () => {
      const db = getDb();
      if (!db) {
        return cloneMockGaleri();
      }

      const rows = await db
        .select()
        .from(galeriTable)
        .orderBy(desc(galeriTable.capturedAt));

      if (rows.length === 0) {
        return cloneMockGaleri();
      }

      return mapGaleriRows(rows);
    },
    ["galeri-all"],
    { tags: ["galeri"], revalidate: 3600 },
    cloneMockGaleri,
  );
}
