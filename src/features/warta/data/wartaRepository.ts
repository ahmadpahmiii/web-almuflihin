import { AGENDA_MOCK, WARTA_MOCK } from "@/data/mock/warta.mock";
import type { AgendaItem, WartaArticle } from "../domain/types";

export async function getAllWarta(): Promise<WartaArticle[]> {
  return [...WARTA_MOCK].sort((a, b) =>
    b.publishedAt.localeCompare(a.publishedAt),
  );
}

export async function getLatestWarta(limit = 4): Promise<WartaArticle[]> {
  const all = await getAllWarta();
  return all.slice(0, limit);
}

export async function getWartaBySlug(
  slug: string,
): Promise<WartaArticle | null> {
  return WARTA_MOCK.find((article) => article.slug === slug) ?? null;
}

export async function getRelatedWarta(
  slug: string,
  limit = 2,
): Promise<WartaArticle[]> {
  const all = await getAllWarta();
  return all.filter((article) => article.slug !== slug).slice(0, limit);
}

export async function getAllAgenda(): Promise<AgendaItem[]> {
  return [...AGENDA_MOCK];
}
