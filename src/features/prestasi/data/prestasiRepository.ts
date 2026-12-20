import { PRESTASI_MOCK } from "@/data/mock/prestasi.mock";
import { sanityFetchResult } from "@/sanity/client";
import { mapPrestasiList } from "@/sanity/mappers";
import { ALL_PRESTASI_QUERY } from "@/sanity/queries";
import type { ALL_PRESTASI_QUERY_RESULT } from "@/sanity/types.generated";
import { isSanityConfigured } from "@/shared/config/env";
import type { PrestasiItem } from "../domain/types";

export async function getAllPrestasi(): Promise<PrestasiItem[]> {
  if (!isSanityConfigured()) {
    return [...PRESTASI_MOCK].sort((a, b) =>
      b.achievedAt.localeCompare(a.achievedAt),
    );
  }

  const result = await sanityFetchResult<ALL_PRESTASI_QUERY_RESULT>({
    query: ALL_PRESTASI_QUERY,
    tags: ["prestasi"],
  });

  if (!result.ok) {
    return [...PRESTASI_MOCK].sort((a, b) =>
      b.achievedAt.localeCompare(a.achievedAt),
    );
  }

  return mapPrestasiList(result.data).sort((a, b) =>
    b.achievedAt.localeCompare(a.achievedAt),
  );
}

export async function getFeaturedPrestasi(limit = 3): Promise<PrestasiItem[]> {
  const all = await getAllPrestasi();
  return all.filter((item) => item.featured).slice(0, limit);
}
