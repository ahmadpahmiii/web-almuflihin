import { PENDIDIKAN_MOCK } from "@/data/mock/pendidikan.mock";
import { sanityFetch } from "@/sanity/client";
import { mapPendidikanData } from "@/sanity/mappers";
import { PROFIL_QUERY } from "@/sanity/queries";
import type { PROFIL_QUERY_RESULT } from "@/sanity/types.generated";
import { isSanityConfigured } from "@/shared/config/env";
import type { BentoPillar, PendidikanData } from "../domain/types";

export async function getPendidikanData(): Promise<PendidikanData> {
  if (!isSanityConfigured()) {
    return PENDIDIKAN_MOCK;
  }

  const doc = await sanityFetch<PROFIL_QUERY_RESULT>({
    query: PROFIL_QUERY,
    tags: ["pendidikan", "profil"],
  });

  return mapPendidikanData(doc);
}

export async function getBentoPillars(): Promise<BentoPillar[]> {
  const pendidikan = await getPendidikanData();
  return pendidikan.bentoPillars;
}
