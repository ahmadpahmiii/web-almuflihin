import {
  createImageUrlBuilder,
  isImageWithAsset,
  type SanityImageLike,
} from "@sanity/image-url";
import { getPublicSanityEnv, isSanityConfigured } from "@/shared/config/env";

export interface SanityImageUrlOptions {
  width?: number;
  height?: number;
  quality?: number;
}

export function buildSanityImageUrl(
  source: SanityImageLike | null | undefined,
  options: SanityImageUrlOptions = {},
): string | undefined {
  if (!source || !isImageWithAsset(source)) {
    return undefined;
  }

  const { NEXT_PUBLIC_SANITY_PROJECT_ID, NEXT_PUBLIC_SANITY_DATASET } =
    getPublicSanityEnv();
  if (!isSanityConfigured({ NEXT_PUBLIC_SANITY_PROJECT_ID })) {
    return undefined;
  }

  try {
    const builder = createImageUrlBuilder({
      projectId: NEXT_PUBLIC_SANITY_PROJECT_ID as string,
      dataset: NEXT_PUBLIC_SANITY_DATASET,
    });

    let chain = builder
      .image(source)
      .auto("format")
      .quality(options.quality ?? 82);

    if (options.width) {
      chain = chain.width(options.width);
    }
    if (options.height) {
      chain = chain.height(options.height);
    }
    if (options.width && options.height) {
      chain = chain.fit("crop").crop("focalpoint");
    }

    const url = chain.url();
    return url || undefined;
  } catch {
    return undefined;
  }
}

export function extractSanityObjectPosition(
  source: SanityImageLike | null | undefined,
): string | undefined {
  const x = source?.hotspot?.x;
  const y = source?.hotspot?.y;
  if (
    typeof x !== "number" ||
    typeof y !== "number" ||
    !Number.isFinite(x) ||
    !Number.isFinite(y)
  ) {
    return undefined;
  }
  const px = Math.round(Math.min(1, Math.max(0, x)) * 100);
  const py = Math.round(Math.min(1, Math.max(0, y)) * 100);
  return `${px}% ${py}%`;
}
