import type { MetadataRoute } from "next";
import { getAllWarta } from "@/features/warta/data/wartaRepository";
import { getSiteUrl } from "@/shared/config/site";

export const revalidate = 3600;

const STATIC_ROUTES: ReadonlyArray<{
  path: string;
  changeFrequency: MetadataRoute.Sitemap[number]["changeFrequency"];
  priority: number;
}> = [
  { path: "", changeFrequency: "weekly", priority: 1.0 },
  { path: "/profil", changeFrequency: "monthly", priority: 0.8 },
  { path: "/pendidikan", changeFrequency: "monthly", priority: 0.8 },
  { path: "/prestasi", changeFrequency: "weekly", priority: 0.8 },
  { path: "/warta", changeFrequency: "daily", priority: 0.9 },
  { path: "/galeri", changeFrequency: "weekly", priority: 0.7 },
  { path: "/psb", changeFrequency: "weekly", priority: 0.95 },
  { path: "/kontak", changeFrequency: "monthly", priority: 0.7 },
];

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const siteUrl = getSiteUrl();
  const articles = await getAllWarta();

  const staticEntries: MetadataRoute.Sitemap = STATIC_ROUTES.map((route) => ({
    url: `${siteUrl}${route.path}`,
    changeFrequency: route.changeFrequency,
    priority: route.priority,
  }));

  const articleEntries: MetadataRoute.Sitemap = articles.map((article) => {
    const parsedDate = Date.parse(article.publishedAt);
    return {
      url: `${siteUrl}/warta/${article.slug}`,
      lastModified: Number.isNaN(parsedDate) ? undefined : new Date(parsedDate),
      changeFrequency: "monthly",
      priority: 0.7,
    };
  });

  return [...staticEntries, ...articleEntries];
}
