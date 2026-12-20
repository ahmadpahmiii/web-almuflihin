import { revalidateTag } from "next/cache";

export const CMS_REVALIDATION_TARGETS = [
  "warta",
  "agenda",
  "prestasi",
  "galeri",
  "psb",
  "pengumuman",
  "profil",
  "pendidikan",
  "kontak",
  "seed",
] as const;

export type CmsRevalidationTarget = (typeof CMS_REVALIDATION_TARGETS)[number];

export const CMS_REVALIDATE_TAG_MAP: Record<
  CmsRevalidationTarget,
  readonly string[]
> = {
  warta: ["warta", "sitemap"],
  agenda: ["agenda", "warta"],
  prestasi: ["prestasi"],
  galeri: ["galeri"],
  psb: ["psb"],
  pengumuman: ["pengumuman"],
  profil: ["profil"],
  pendidikan: ["pendidikan"],
  kontak: ["kontak"],
  seed: [
    "warta",
    "sitemap",
    "agenda",
    "prestasi",
    "galeri",
    "psb",
    "pengumuman",
    "profil",
    "pendidikan",
    "kontak",
  ],
};

export function getCmsRevalidationTags(
  target: CmsRevalidationTarget,
): string[] {
  return [...CMS_REVALIDATE_TAG_MAP[target]];
}

export function revalidateCmsTags(target: CmsRevalidationTarget): string[] {
  const tags = getCmsRevalidationTags(target);
  for (const tag of tags) {
    revalidateTag(tag, "max");
  }
  return tags;
}
