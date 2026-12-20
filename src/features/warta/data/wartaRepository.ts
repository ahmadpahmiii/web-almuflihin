import { AGENDA_MOCK, WARTA_MOCK } from "@/data/mock/warta.mock";
import { sanityFetchResult } from "@/sanity/client";
import { mapAgendaList, mapWartaArticle, mapWartaList } from "@/sanity/mappers";
import {
  ALL_AGENDA_QUERY,
  ALL_WARTA_QUERY,
  WARTA_BY_SLUG_QUERY,
} from "@/sanity/queries";
import type {
  ALL_AGENDA_QUERY_RESULT,
  ALL_WARTA_QUERY_RESULT,
  WARTA_BY_SLUG_QUERY_RESULT,
} from "@/sanity/types.generated";
import { isSanityConfigured } from "@/shared/config/env";
import type { AgendaItem, WartaArticle } from "../domain/types";

export async function getAllWarta(): Promise<WartaArticle[]> {
  if (!isSanityConfigured()) {
    return [...WARTA_MOCK].sort((a, b) =>
      b.publishedAt.localeCompare(a.publishedAt),
    );
  }

  const result = await sanityFetchResult<ALL_WARTA_QUERY_RESULT>({
    query: ALL_WARTA_QUERY,
    tags: ["warta"],
  });

  if (!result.ok) {
    return [...WARTA_MOCK].sort((a, b) =>
      b.publishedAt.localeCompare(a.publishedAt),
    );
  }

  return mapWartaList(result.data).sort((a, b) =>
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
  if (!isSanityConfigured()) {
    return WARTA_MOCK.find((article) => article.slug === slug) ?? null;
  }

  const result = await sanityFetchResult<WARTA_BY_SLUG_QUERY_RESULT>({
    query: WARTA_BY_SLUG_QUERY,
    params: { slug },
    tags: ["warta"],
  });

  if (!result.ok) {
    return WARTA_MOCK.find((article) => article.slug === slug) ?? null;
  }

  return mapWartaArticle(result.data);
}

export async function getRelatedWarta(
  slug: string,
  limit = 2,
): Promise<WartaArticle[]> {
  const all = await getAllWarta();
  return all.filter((article) => article.slug !== slug).slice(0, limit);
}

export async function getAllAgenda(): Promise<AgendaItem[]> {
  if (!isSanityConfigured()) {
    return [...AGENDA_MOCK];
  }

  const result = await sanityFetchResult<ALL_AGENDA_QUERY_RESULT>({
    query: ALL_AGENDA_QUERY,
    tags: ["agenda", "warta"],
  });

  if (!result.ok) {
    return [...AGENDA_MOCK];
  }

  return mapAgendaList(result.data);
}
