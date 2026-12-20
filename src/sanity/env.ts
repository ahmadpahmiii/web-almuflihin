import { getPublicSanityEnv } from "@/shared/config/env";

const publicEnv = getPublicSanityEnv();

export const sanityApiVersion = publicEnv.NEXT_PUBLIC_SANITY_API_VERSION;
export const sanityDataset = publicEnv.NEXT_PUBLIC_SANITY_DATASET;
export const sanityProjectId = publicEnv.NEXT_PUBLIC_SANITY_PROJECT_ID ?? "";

export {
  getPublicSanityEnv,
  getServerSanityEnv,
  isSanityConfigured,
} from "@/shared/config/env";
