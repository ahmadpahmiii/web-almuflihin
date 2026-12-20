"use client";

import { ArrowRight } from "@phosphor-icons/react";
import { motion, useReducedMotion } from "motion/react";
import Link from "next/link";
import { useState } from "react";
import { formatWibDate } from "@/shared/lib/formatters";
import { EASE_EDITORIAL } from "@/shared/motion/tokens";
import { Badge } from "@/shared/ui/Badge";
import { Button } from "@/shared/ui/Button";
import { EmptyState } from "@/shared/ui/EmptyState";
import { PlaceholderFrame } from "@/shared/ui/PlaceholderFrame";
import type { WartaArticle, WartaCategory } from "../domain/types";

type WartaFilter = "Semua" | WartaCategory;

const WARTA_FILTERS: readonly WartaFilter[] = [
  "Semua",
  "Pendaftaran PSB",
  "Prestasi",
  "Akademik TMI",
  "Kegiatan Santri",
  "Pengumuman",
];

interface WartaListClientProps {
  articles: readonly WartaArticle[];
}

export function WartaListClient({ articles }: WartaListClientProps) {
  const [selectedCategory, setSelectedCategory] =
    useState<WartaFilter>("Semua");
  const prefersReducedMotion = useReducedMotion();

  const filtered =
    selectedCategory === "Semua"
      ? articles
      : articles.filter((article) => article.category === selectedCategory);

  const featuredLead =
    selectedCategory === "Semua"
      ? (filtered.find((article) => article.featured) ?? filtered[0])
      : null;

  const restArticles = featuredLead
    ? filtered.filter((article) => article.id !== featuredLead.id)
    : filtered;

  return (
    <div>
      <fieldset className="flex flex-wrap gap-2 border-0 p-0">
        <legend className="sr-only">Filter kategori warta</legend>
        {WARTA_FILTERS.map((cat) => {
          const isActive = cat === selectedCategory;
          return (
            <button
              key={cat}
              type="button"
              aria-pressed={isActive}
              onClick={() => setSelectedCategory(cat)}
              className={`relative rounded-full px-3.5 py-1.5 text-sm font-medium transition-colors active:scale-[0.98] ${
                isActive
                  ? "text-white"
                  : "border border-border bg-surface text-ink-muted hover:border-border-strong hover:text-ink"
              }`}
            >
              {isActive ? (
                <motion.span
                  layoutId="warta-filter-pill"
                  transition={
                    prefersReducedMotion
                      ? { duration: 0 }
                      : { duration: 0.25, ease: EASE_EDITORIAL }
                  }
                  className="absolute inset-0 rounded-full bg-brand"
                  aria-hidden="true"
                />
              ) : null}
              <span className="relative z-10">{cat}</span>
            </button>
          );
        })}
      </fieldset>

      {filtered.length === 0 ? (
        <div className="mt-10">
          <EmptyState
            title="Belum Ada Warta di Kategori Ini"
            description="Belum ada artikel yang dipublikasikan untuk kategori yang dipilih. Pilih kategori lain untuk membaca arsip warta."
            action={
              <Button
                variant="secondary"
                size="sm"
                onClick={() => setSelectedCategory("Semua")}
              >
                Tampilkan Semua Warta
              </Button>
            }
          />
        </div>
      ) : (
        <div className="mt-10 space-y-8">
          {/* Featured Lead Story */}
          {featuredLead ? (
            <article className="group grid grid-cols-1 items-center gap-8 rounded-[8px] border border-border bg-surface p-6 transition-colors duration-200 hover:border-border-strong sm:p-8 lg:grid-cols-12">
              <div className="lg:col-span-7">
                <Link href={`/warta/${featuredLead.slug}`} className="block">
                  <PlaceholderFrame
                    shotId={featuredLead.coverMedia.shotId}
                    aspectRatio={featuredLead.coverMedia.aspectRatio}
                    subject={featuredLead.coverMedia.subject}
                    src={featuredLead.coverMedia.imageUrl}
                    objectPosition={featuredLead.coverMedia.objectPosition}
                    aspectClass="aspect-[16/10]"
                    priority
                    hoverZoom
                    variant="stage"
                  />
                </Link>
              </div>
              <div className="lg:col-span-5">
                <div className="flex flex-wrap items-center gap-2">
                  <Badge tone="brand">{featuredLead.category}</Badge>
                  <span className="font-mono text-xs text-ink-subtle tabular-nums">
                    {formatWibDate(featuredLead.publishedAt)}
                  </span>
                </div>
                <h3 className="mt-4 font-serif text-2xl font-medium leading-snug tracking-[-0.02em] text-ink sm:text-3xl">
                  <Link
                    href={`/warta/${featuredLead.slug}`}
                    className="transition-colors hover:text-brand hover:underline"
                  >
                    {featuredLead.title}
                  </Link>
                </h3>
                <p className="mt-3 text-sm leading-[1.65] text-ink-muted sm:text-base">
                  {featuredLead.excerpt}
                </p>
                <p className="mt-3 text-xs text-ink-subtle">
                  {featuredLead.authorName} · {featuredLead.readingTimeMinutes}{" "}
                  menit baca
                </p>
                <div className="mt-6">
                  <Link
                    href={`/warta/${featuredLead.slug}`}
                    className="inline-flex items-center gap-1.5 text-sm font-semibold text-brand transition-colors hover:text-brand-hover hover:underline"
                  >
                    <span>Baca Selengkapnya</span>
                    <ArrowRight size={15} weight="regular" aria-hidden="true" />
                  </Link>
                </div>
              </div>
            </article>
          ) : null}

          {/* Article Grid */}
          {restArticles.length > 0 ? (
            <div className="grid grid-cols-1 gap-6 md:grid-cols-2 lg:grid-cols-3">
              {restArticles.map((article) => (
                <article
                  key={article.id}
                  className="group flex h-full flex-col rounded-[8px] border border-border bg-surface p-5 transition-colors duration-200 hover:border-border-strong"
                >
                  <Link href={`/warta/${article.slug}`} className="block">
                    <PlaceholderFrame
                      shotId={article.coverMedia.shotId}
                      aspectRatio={article.coverMedia.aspectRatio}
                      subject={article.coverMedia.subject}
                      src={article.coverMedia.imageUrl}
                      objectPosition={article.coverMedia.objectPosition}
                      aspectClass="aspect-[16/10]"
                      hoverZoom
                    />
                  </Link>
                  <div className="mt-4 flex flex-wrap items-center gap-2">
                    <Badge tone="neutral">{article.category}</Badge>
                    <span className="font-mono text-xs text-ink-subtle tabular-nums">
                      {formatWibDate(article.publishedAt)}
                    </span>
                  </div>
                  <h3 className="mt-3 font-serif text-xl font-medium leading-snug text-ink">
                    <Link
                      href={`/warta/${article.slug}`}
                      className="transition-colors hover:text-brand hover:underline"
                    >
                      {article.title}
                    </Link>
                  </h3>
                  <p className="mt-2 flex-1 text-sm leading-relaxed text-ink-muted">
                    {article.excerpt}
                  </p>
                  <div className="mt-4 border-t border-border pt-3">
                    <Link
                      href={`/warta/${article.slug}`}
                      className="inline-flex items-center gap-1.5 text-sm font-medium text-brand hover:underline"
                    >
                      <span>Baca Artikel</span>
                      <ArrowRight
                        size={14}
                        weight="regular"
                        aria-hidden="true"
                      />
                    </Link>
                  </div>
                </article>
              ))}
            </div>
          ) : null}
        </div>
      )}
    </div>
  );
}
