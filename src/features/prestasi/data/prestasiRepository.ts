import { PRESTASI_MOCK } from "@/data/mock/prestasi.mock";
import type { PrestasiItem } from "../domain/types";

export async function getAllPrestasi(): Promise<PrestasiItem[]> {
  return [...PRESTASI_MOCK].sort((a, b) =>
    b.achievedAt.localeCompare(a.achievedAt),
  );
}

export async function getFeaturedPrestasi(limit = 3): Promise<PrestasiItem[]> {
  const all = await getAllPrestasi();
  return all.filter((item) => item.featured).slice(0, limit);
}
