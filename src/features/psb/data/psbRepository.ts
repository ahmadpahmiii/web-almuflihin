import { PSB_MOCK } from "@/data/mock/psb.mock";
import type { PsbConfig } from "../domain/types";

export async function getPsbConfig(): Promise<PsbConfig> {
  return PSB_MOCK;
}
