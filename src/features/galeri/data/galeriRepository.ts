import { GALERI_MOCK } from "@/data/mock/galeri.mock";
import { sanityFetchResult } from "@/sanity/client";
import { mapGaleriData } from "@/sanity/mappers";
import { ALL_GALERI_QUERY } from "@/sanity/queries";
import type { ALL_GALERI_QUERY_RESULT } from "@/sanity/types.generated";
import { isSanityConfigured } from "@/shared/config/env";
import type { GaleriData } from "../domain/types";

export async function getGaleriData(): Promise<GaleriData> {
  if (!isSanityConfigured()) {
    return GALERI_MOCK;
  }

  const result = await sanityFetchResult<ALL_GALERI_QUERY_RESULT>({
    query: ALL_GALERI_QUERY,
    tags: ["galeri"],
  });

  if (!result.ok) {
    return GALERI_MOCK;
  }

  return mapGaleriData(result.data);
}
