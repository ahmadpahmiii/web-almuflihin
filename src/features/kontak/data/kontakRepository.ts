import { KONTAK_MOCK } from "@/data/mock/kontak.mock";
import type { KontakData } from "../domain/types";

export async function getKontakData(): Promise<KontakData> {
  return KONTAK_MOCK;
}
