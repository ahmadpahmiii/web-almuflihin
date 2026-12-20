import { z } from "zod";

const SANITY_PROJECT_ID_REGEX = /^[a-z0-9-]+$/;

const optionalTrimmedString = z
  .string()
  .optional()
  .transform((value) => {
    const trimmed = value?.trim();
    return trimmed && trimmed.length > 0 ? trimmed : undefined;
  });

export const publicSanityEnvSchema = z.object({
  NEXT_PUBLIC_SANITY_PROJECT_ID: optionalTrimmedString.refine(
    (value) => value === undefined || SANITY_PROJECT_ID_REGEX.test(value),
    "NEXT_PUBLIC_SANITY_PROJECT_ID harus berupa huruf kecil, angka, atau tanda hubung.",
  ),
  NEXT_PUBLIC_SANITY_DATASET: optionalTrimmedString.transform(
    (value) => value ?? "staging",
  ),
  NEXT_PUBLIC_SANITY_API_VERSION: optionalTrimmedString.transform(
    (value) => value ?? "2026-01-01",
  ),
});

export const serverSanityEnvSchema = publicSanityEnvSchema.extend({
  SANITY_API_READ_TOKEN: optionalTrimmedString,
  SANITY_REVALIDATE_SECRET: optionalTrimmedString,
});

export type PublicSanityEnv = z.infer<typeof publicSanityEnvSchema>;
export type ServerSanityEnv = z.infer<typeof serverSanityEnvSchema>;

export function parsePublicSanityEnv(raw: {
  NEXT_PUBLIC_SANITY_PROJECT_ID?: string;
  NEXT_PUBLIC_SANITY_DATASET?: string;
  NEXT_PUBLIC_SANITY_API_VERSION?: string;
}): PublicSanityEnv {
  const parsed = publicSanityEnvSchema.safeParse(raw, { jitless: true });
  if (parsed.success) {
    return parsed.data;
  }
  return {
    NEXT_PUBLIC_SANITY_PROJECT_ID: undefined,
    NEXT_PUBLIC_SANITY_DATASET:
      raw.NEXT_PUBLIC_SANITY_DATASET?.trim() || "staging",
    NEXT_PUBLIC_SANITY_API_VERSION:
      raw.NEXT_PUBLIC_SANITY_API_VERSION?.trim() || "2026-01-01",
  };
}

export function getPublicSanityEnv(): PublicSanityEnv {
  return parsePublicSanityEnv({
    NEXT_PUBLIC_SANITY_PROJECT_ID: process.env.NEXT_PUBLIC_SANITY_PROJECT_ID,
    NEXT_PUBLIC_SANITY_DATASET: process.env.NEXT_PUBLIC_SANITY_DATASET,
    NEXT_PUBLIC_SANITY_API_VERSION: process.env.NEXT_PUBLIC_SANITY_API_VERSION,
  });
}

export function getServerSanityEnv(): ServerSanityEnv {
  const publicEnv = getPublicSanityEnv();
  if (typeof window !== "undefined") {
    return {
      ...publicEnv,
      SANITY_API_READ_TOKEN: undefined,
      SANITY_REVALIDATE_SECRET: undefined,
    };
  }
  const parsed = serverSanityEnvSchema.safeParse(
    {
      NEXT_PUBLIC_SANITY_PROJECT_ID: process.env.NEXT_PUBLIC_SANITY_PROJECT_ID,
      NEXT_PUBLIC_SANITY_DATASET: process.env.NEXT_PUBLIC_SANITY_DATASET,
      NEXT_PUBLIC_SANITY_API_VERSION:
        process.env.NEXT_PUBLIC_SANITY_API_VERSION,
      SANITY_API_READ_TOKEN: process.env.SANITY_API_READ_TOKEN,
      SANITY_REVALIDATE_SECRET: process.env.SANITY_REVALIDATE_SECRET,
    },
    { jitless: true },
  );
  if (parsed.success) {
    return parsed.data;
  }
  return {
    ...publicEnv,
    SANITY_API_READ_TOKEN:
      process.env.SANITY_API_READ_TOKEN?.trim() || undefined,
    SANITY_REVALIDATE_SECRET:
      process.env.SANITY_REVALIDATE_SECRET?.trim() || undefined,
  };
}

export function isSanityConfigured(
  envOverride?: Pick<PublicSanityEnv, "NEXT_PUBLIC_SANITY_PROJECT_ID">,
): boolean {
  const projectId =
    envOverride !== undefined
      ? envOverride.NEXT_PUBLIC_SANITY_PROJECT_ID
      : getPublicSanityEnv().NEXT_PUBLIC_SANITY_PROJECT_ID;
  return Boolean(projectId && SANITY_PROJECT_ID_REGEX.test(projectId));
}
