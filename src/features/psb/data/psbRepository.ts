import { PSB_MOCK } from "@/data/mock/psb.mock";
import { sanityFetch } from "@/sanity/client";
import { mapPsbConfig } from "@/sanity/mappers";
import { PENGATURAN_PSB_QUERY } from "@/sanity/queries";
import type { PENGATURAN_PSB_QUERY_RESULT } from "@/sanity/types.generated";
import { isSanityConfigured } from "@/shared/config/env";
import type { PsbConfig } from "../domain/types";

export async function getPsbConfig(): Promise<PsbConfig> {
  if (!isSanityConfigured()) {
    return PSB_MOCK;
  }

  const doc = await sanityFetch<PENGATURAN_PSB_QUERY_RESULT>({
    query: PENGATURAN_PSB_QUERY,
    tags: ["psb"],
  });

  return mapPsbConfig(doc);
}
