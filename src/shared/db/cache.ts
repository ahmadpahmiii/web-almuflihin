import { unstable_cache } from "next/cache";

export interface CachedDbReadOptions {
  tags: string[];
  revalidate?: number | false;
}

export async function cachedDbRead<T>(
  fn: () => Promise<T>,
  keyParts: string[],
  options: CachedDbReadOptions,
  fallback: () => T,
): Promise<T> {
  try {
    const cachedFn = unstable_cache(fn, keyParts, {
      tags: options.tags,
      revalidate: options.revalidate ?? 3600,
    });

    try {
      return await cachedFn();
    } catch (cacheError) {
      if (
        cacheError instanceof Error &&
        cacheError.message.includes("incrementalCache missing")
      ) {
        return await fn();
      }
      throw cacheError;
    }
  } catch (error) {
    console.error(
      `[db-cache] Gagal membaca data dari database (${keyParts.join(":")}):`,
      error,
    );
    return fallback();
  }
}
