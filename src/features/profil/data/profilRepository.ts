import { ANNOUNCEMENT_MOCK, PROFIL_MOCK } from "@/data/mock/profil.mock";
import { sanityFetch } from "@/sanity/client";
import { mapAnnouncement, mapProfilPesantren } from "@/sanity/mappers";
import { PENGUMUMAN_QUERY, PROFIL_QUERY } from "@/sanity/queries";
import type {
  PENGUMUMAN_QUERY_RESULT,
  PROFIL_QUERY_RESULT,
} from "@/sanity/types.generated";
import { isSanityConfigured } from "@/shared/config/env";
import type { AnnouncementConfig, ProfilPesantren } from "../domain/types";

export async function getProfilPesantren(): Promise<ProfilPesantren> {
  if (!isSanityConfigured()) {
    return PROFIL_MOCK;
  }

  const doc = await sanityFetch<PROFIL_QUERY_RESULT>({
    query: PROFIL_QUERY,
    tags: ["profil"],
  });

  return mapProfilPesantren(doc);
}

export async function getAnnouncement(): Promise<AnnouncementConfig> {
  if (!isSanityConfigured()) {
    return ANNOUNCEMENT_MOCK;
  }

  const doc = await sanityFetch<PENGUMUMAN_QUERY_RESULT>({
    query: PENGUMUMAN_QUERY,
    tags: ["pengumuman"],
  });

  return mapAnnouncement(doc);
}
