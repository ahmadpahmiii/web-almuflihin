import { z } from "zod";

z.config({ jitless: true });

const optionalTrimmedString = z
  .string()
  .optional()
  .transform((value) => {
    const trimmed = value?.trim();
    return trimmed && trimmed.length > 0 ? trimmed : undefined;
  });

export const serverEnvSchema = z.object({
  DATABASE_URL: optionalTrimmedString,
  BLOB_READ_WRITE_TOKEN: optionalTrimmedString,
  ADMIN_EMAIL: optionalTrimmedString,
  ADMIN_PASSWORD: optionalTrimmedString,
  ADMIN_SESSION_SECRET: optionalTrimmedString,
});

export type ServerEnv = z.infer<typeof serverEnvSchema>;

export function parseServerEnv(raw: {
  DATABASE_URL?: string;
  BLOB_READ_WRITE_TOKEN?: string;
  ADMIN_EMAIL?: string;
  ADMIN_PASSWORD?: string;
  ADMIN_SESSION_SECRET?: string;
}): ServerEnv {
  const parsed = serverEnvSchema.safeParse(raw, { jitless: true });
  if (parsed.success) {
    return parsed.data;
  }
  return {
    DATABASE_URL: raw.DATABASE_URL?.trim() || undefined,
    BLOB_READ_WRITE_TOKEN: raw.BLOB_READ_WRITE_TOKEN?.trim() || undefined,
    ADMIN_EMAIL: raw.ADMIN_EMAIL?.trim() || undefined,
    ADMIN_PASSWORD: raw.ADMIN_PASSWORD?.trim() || undefined,
    ADMIN_SESSION_SECRET: raw.ADMIN_SESSION_SECRET?.trim() || undefined,
  };
}

export function getServerEnv(): ServerEnv {
  if (typeof window !== "undefined") {
    return {
      DATABASE_URL: undefined,
      BLOB_READ_WRITE_TOKEN: undefined,
      ADMIN_EMAIL: undefined,
      ADMIN_PASSWORD: undefined,
      ADMIN_SESSION_SECRET: undefined,
    };
  }
  return parseServerEnv({
    DATABASE_URL: process.env.DATABASE_URL,
    BLOB_READ_WRITE_TOKEN: process.env.BLOB_READ_WRITE_TOKEN,
    ADMIN_EMAIL: process.env.ADMIN_EMAIL,
    ADMIN_PASSWORD: process.env.ADMIN_PASSWORD,
    ADMIN_SESSION_SECRET: process.env.ADMIN_SESSION_SECRET,
  });
}

export function isDatabaseConfigured(
  envOverride?: Pick<ServerEnv, "DATABASE_URL">,
): boolean {
  const url =
    envOverride !== undefined
      ? envOverride.DATABASE_URL?.trim()
      : getServerEnv().DATABASE_URL;
  return Boolean(url && url.length > 0);
}

export function isBlobConfigured(
  envOverride?: Pick<ServerEnv, "BLOB_READ_WRITE_TOKEN">,
): boolean {
  const token =
    envOverride !== undefined
      ? envOverride.BLOB_READ_WRITE_TOKEN?.trim()
      : getServerEnv().BLOB_READ_WRITE_TOKEN;
  return Boolean(token && token.length > 0);
}

export function isAdminConfigured(
  envOverride?: Pick<
    ServerEnv,
    "ADMIN_EMAIL" | "ADMIN_PASSWORD" | "ADMIN_SESSION_SECRET"
  >,
): boolean {
  const env = envOverride ?? getServerEnv();
  const email = env.ADMIN_EMAIL?.trim();
  const password = env.ADMIN_PASSWORD?.trim();
  const secret = env.ADMIN_SESSION_SECRET?.trim();
  return Boolean(email && password && secret && secret.length >= 32);
}
