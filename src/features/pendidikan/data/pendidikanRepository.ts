import { PENDIDIKAN_MOCK } from "@/data/mock/pendidikan.mock";
import type { BentoPillar, PendidikanData } from "../domain/types";

export async function getPendidikanData(): Promise<PendidikanData> {
  return PENDIDIKAN_MOCK;
}

export async function getBentoPillars(): Promise<BentoPillar[]> {
  return PENDIDIKAN_MOCK.bentoPillars;
}
