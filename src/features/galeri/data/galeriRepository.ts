import { GALERI_MOCK } from "@/data/mock/galeri.mock";
import type { GaleriData } from "../domain/types";

export async function getGaleriData(): Promise<GaleriData> {
  return GALERI_MOCK;
}
