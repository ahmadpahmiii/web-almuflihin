import { ANNOUNCEMENT_MOCK, PROFIL_MOCK } from "@/data/mock/profil.mock";
import type { AnnouncementConfig, ProfilPesantren } from "../domain/types";

export async function getProfilPesantren(): Promise<ProfilPesantren> {
  return PROFIL_MOCK;
}

export async function getAnnouncement(): Promise<AnnouncementConfig> {
  return ANNOUNCEMENT_MOCK;
}
