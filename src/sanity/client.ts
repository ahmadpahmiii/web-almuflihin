import { createClient, type QueryParams, type SanityClient } from "next-sanity";
import { getServerSanityEnv, isSanityConfigured } from "@/shared/config/env";

export interface SanityFetchOptions {
  query: string;
  params?: QueryParams;
  tags?: string[];
  revalidate?: number | false;
}

export type SanityFetchResult<T> =
  { ok: true; data: T } | { ok: false; data: null };

export function getSanityClient(): SanityClient | null {
  const env = getServerSanityEnv();
  if (!isSanityConfigured(env)) {
    return null;
  }

  return createClient({
    projectId: env.NEXT_PUBLIC_SANITY_PROJECT_ID as string,
    dataset: env.NEXT_PUBLIC_SANITY_DATASET,
    apiVersion: env.NEXT_PUBLIC_SANITY_API_VERSION,
    useCdn: false,
    token: env.SANITY_API_READ_TOKEN,
    perspective: "published",
  });
}

export async function sanityFetchResult<T>({
  query,
  params = {},
  tags = [],
  revalidate = 3600,
}: SanityFetchOptions): Promise<SanityFetchResult<T>> {
  const client = getSanityClient();
  if (!client) {
    return { ok: false, data: null };
  }

  try {
    const data = await client.fetch<T>(query, params, {
      next: {
        tags,
        revalidate,
      },
    });
    return { ok: true, data };
  } catch (error) {
    console.error("[sanityFetch] Gagal mengambil data dari Sanity:", error);
    return { ok: false, data: null };
  }
}

export async function sanityFetch<T>(
  options: SanityFetchOptions,
): Promise<T | null> {
  const result = await sanityFetchResult<T>(options);
  return result.ok ? result.data : null;
}
