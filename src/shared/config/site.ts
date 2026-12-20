export interface SiteEnvInput {
  NEXT_PUBLIC_SITE_URL?: string;
  VERCEL_ENV?: string;
  VERCEL_PROJECT_PRODUCTION_URL?: string;
  VERCEL_URL?: string;
  [key: string]: string | undefined;
}

const DEFAULT_SITE_URL = "https://web-almuflihin.vercel.app";

function normalizeOrigin(raw: string | undefined): string | null {
  const trimmed = raw?.trim();
  if (!trimmed) {
    return null;
  }
  const withProtocol = /^https?:\/\//i.test(trimmed)
    ? trimmed
    : `https://${trimmed}`;
  try {
    const parsed = new URL(withProtocol);
    if (parsed.protocol !== "https:" && parsed.protocol !== "http:") {
      return null;
    }
    return parsed.origin;
  } catch {
    return null;
  }
}

export function isProductionIndexingEnabled(
  env: SiteEnvInput = process.env,
): boolean {
  return env.VERCEL_ENV === "production";
}

export function getSiteUrl(env: SiteEnvInput = process.env): string {
  const explicit = normalizeOrigin(env.NEXT_PUBLIC_SITE_URL);
  if (explicit) {
    return explicit;
  }

  if (env.VERCEL_ENV === "production") {
    const prodUrl = normalizeOrigin(env.VERCEL_PROJECT_PRODUCTION_URL);
    if (prodUrl) {
      return prodUrl;
    }
  }

  const deploymentUrl = normalizeOrigin(env.VERCEL_URL);
  if (deploymentUrl) {
    return deploymentUrl;
  }

  const fallbackProdUrl = normalizeOrigin(env.VERCEL_PROJECT_PRODUCTION_URL);
  if (fallbackProdUrl) {
    return fallbackProdUrl;
  }

  return DEFAULT_SITE_URL;
}
