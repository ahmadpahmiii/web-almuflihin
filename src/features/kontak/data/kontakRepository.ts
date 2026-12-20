import { KONTAK_MOCK } from "@/data/mock/kontak.mock";
import { sanityFetch } from "@/sanity/client";
import { mapKontakData } from "@/sanity/mappers";
import { PROFIL_QUERY } from "@/sanity/queries";
import type { PROFIL_QUERY_RESULT } from "@/sanity/types.generated";
import { isSanityConfigured } from "@/shared/config/env";
import type { KontakData } from "../domain/types";

export async function getKontakData(): Promise<KontakData> {
  if (!isSanityConfigured()) {
    return KONTAK_MOCK;
  }

  const doc = await sanityFetch<PROFIL_QUERY_RESULT>({
    query: PROFIL_QUERY,
    tags: ["kontak", "profil"],
  });

  return mapKontakData(doc);
}
