"use client";

import { MagnifyingGlassPlus, MapPin, Trophy } from "@phosphor-icons/react";
import { motion, useReducedMotion } from "motion/react";
import { useState } from "react";
import { formatWibDate } from "@/shared/lib/formatters";
import { EASE_EDITORIAL } from "@/shared/motion/tokens";
import { Badge } from "@/shared/ui/Badge";
import { Button } from "@/shared/ui/Button";
import { EmptyState } from "@/shared/ui/EmptyState";
import { LightboxModal } from "@/shared/ui/LightboxModal";
import { PlaceholderFrame } from "@/shared/ui/PlaceholderFrame";
import type {
  PrestasiCategory,
  PrestasiItem,
  PrestasiLevel,
} from "../domain/types";

type CategoryFilter = "Semua" | PrestasiCategory;
type LevelFilter = "Semua Tingkat" | PrestasiLevel;

const CATEGORY_FILTERS: readonly CategoryFilter[] = [
  "Semua",
  "Prestasi Santri",
  "Prestasi Guru",
];

const LEVEL_FILTERS: readonly LevelFilter[] = [
  "Semua Tingkat",
  "Kabupaten",
  "Provinsi",
  "Nasional",
];

interface PrestasiGalleryClientProps {
  items: readonly PrestasiItem[];
}

export function PrestasiGalleryClient({ items }: PrestasiGalleryClientProps) {
  const [categoryFilter, setCategoryFilter] = useState<CategoryFilter>("Semua");
  const [levelFilter, setLevelFilter] = useState<LevelFilter>("Semua Tingkat");
  const [selectedItem, setSelectedItem] = useState<PrestasiItem | null>(null);
  const prefersReducedMotion = useReducedMotion();

  const filtered = items.filter((item) => {
    const matchCategory =
      categoryFilter === "Semua" || item.category === categoryFilter;
    const matchLevel =
      levelFilter === "Semua Tingkat" || item.level === levelFilter;
    return matchCategory && matchLevel;
  });

  const handleReset = () => {
    setCategoryFilter("Semua");
    setLevelFilter("Semua Tingkat");
  };

  const selectedIndex = selectedItem
    ? filtered.findIndex((item) => item.id === selectedItem.id)
    : -1;

  return (
    <div>
      {/* Dual Filter Controls */}
      <div className="flex flex-col gap-5 rounded-[8px] border border-border bg-surface p-5 sm:p-6 lg:flex-row lg:items-center lg:justify-between">
        <fieldset className="border-0 p-0">
          <legend className="mb-2 text-xs font-medium text-ink-subtle">
            Kategori
          </legend>
          <div className="flex flex-wrap gap-1.5">
            {CATEGORY_FILTERS.map((cat) => {
              const isActive = cat === categoryFilter;
              return (
                <button
                  key={cat}
                  type="button"
                  aria-pressed={isActive}
                  onClick={() => setCategoryFilter(cat)}
                  className={`relative rounded-[6px] px-3.5 py-2 text-sm font-medium transition-colors active:scale-[0.98] ${
                    isActive
                      ? "text-white"
                      : "border border-border bg-canvas text-ink-muted hover:border-border-strong hover:text-ink"
                  }`}
                >
                  {isActive ? (
                    <motion.span
                      layoutId="prestasi-category-indicator"
                      transition={
                        prefersReducedMotion
                          ? { duration: 0 }
                          : { duration: 0.25, ease: EASE_EDITORIAL }
                      }
                      className="absolute inset-0 rounded-[6px] bg-brand"
                      aria-hidden="true"
                    />
                  ) : null}
                  <span className="relative z-10">{cat}</span>
                </button>
              );
            })}
          </div>
        </fieldset>

        <fieldset className="border-0 p-0">
          <legend className="mb-2 text-xs font-medium text-ink-subtle">
            Tingkat
          </legend>
          <div className="flex flex-wrap gap-1.5">
            {LEVEL_FILTERS.map((lvl) => {
              const isActive = lvl === levelFilter;
              return (
                <button
                  key={lvl}
                  type="button"
                  aria-pressed={isActive}
                  onClick={() => setLevelFilter(lvl)}
                  className={`relative rounded-[6px] px-3.5 py-2 text-sm font-medium transition-colors active:scale-[0.98] ${
                    isActive
                      ? "text-brand"
                      : "border border-border bg-canvas text-ink-muted hover:border-border-strong hover:text-ink"
                  }`}
                >
                  {isActive ? (
                    <motion.span
                      layoutId="prestasi-level-indicator"
                      transition={
                        prefersReducedMotion
                          ? { duration: 0 }
                          : { duration: 0.25, ease: EASE_EDITORIAL }
                      }
                      className="absolute inset-0 rounded-[6px] border border-brand/25 bg-brand-soft"
                      aria-hidden="true"
                    />
                  ) : null}
                  <span className="relative z-10">{lvl}</span>
                </button>
              );
            })}
          </div>
        </fieldset>
      </div>

      {/* Results Grid */}
      {filtered.length > 0 ? (
        <div className="mt-10 grid grid-cols-1 gap-6 md:grid-cols-2 lg:grid-cols-3">
          {filtered.map((item) => (
            <article
              key={item.id}
              className="flex h-full flex-col rounded-[8px] border border-border bg-surface p-5"
            >
              <button
                type="button"
                onClick={() => setSelectedItem(item)}
                className="group block w-full rounded-[8px] text-left focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand"
                aria-label={`Lihat detail dokumentasi ${item.title}`}
              >
                <PlaceholderFrame
                  shotId={item.media.shotId}
                  aspectRatio={item.media.aspectRatio}
                  subject={item.media.subject}
                  src={item.media.imageUrl}
                  objectPosition={item.media.objectPosition}
                  aspectClass="aspect-[4/3]"
                  hoverZoom
                  className="transition-colors group-hover:border-brand/50"
                />
              </button>

              <div className="mt-5 flex flex-wrap items-center gap-2">
                <Badge tone="brand">{item.level}</Badge>
                <Badge tone="neutral">{item.category}</Badge>
              </div>

              <h2 className="mt-3 font-serif text-xl font-medium leading-snug text-ink">
                {item.title}
              </h2>

              <p className="mt-2 flex items-start gap-2 text-sm text-ink">
                <Trophy
                  size={16}
                  weight="regular"
                  className="mt-0.5 shrink-0 text-brand"
                  aria-hidden="true"
                />
                <span>{item.recipientName}</span>
              </p>

              <p className="mt-2.5 flex-1 text-sm leading-relaxed text-ink-muted">
                {item.summary}
              </p>

              <div className="mt-5 flex items-center justify-between gap-3 border-t border-border pt-4">
                <div className="min-w-0 text-xs text-ink-subtle">
                  <p className="flex items-center gap-1 truncate">
                    <MapPin size={13} weight="regular" aria-hidden="true" />
                    <span>{item.location}</span>
                  </p>
                  <p className="mt-0.5 font-mono tabular-nums">
                    {formatWibDate(item.achievedAt)}
                  </p>
                </div>

                <Button
                  variant="ghost"
                  size="sm"
                  onClick={() => setSelectedItem(item)}
                  className="shrink-0"
                >
                  <MagnifyingGlassPlus
                    size={16}
                    weight="regular"
                    aria-hidden="true"
                  />
                  <span>Detail</span>
                </Button>
              </div>
            </article>
          ))}
        </div>
      ) : (
        <div className="mt-10">
          <EmptyState
            title="Belum Ada Prestasi Sesuai Filter"
            description="Tidak ditemukan capaian pada kombinasi kategori dan tingkat yang dipilih. Silakan atur ulang filter untuk melihat seluruh prestasi."
            action={
              <Button variant="secondary" size="sm" onClick={handleReset}>
                Atur Ulang Filter
              </Button>
            }
          />
        </div>
      )}

      {/* Certificate / Photo Lightbox */}
      <LightboxModal
        isOpen={selectedItem !== null}
        onClose={() => setSelectedItem(null)}
        title={selectedItem?.title ?? "Dokumentasi Prestasi"}
        hasPrev={selectedIndex > 0}
        hasNext={selectedIndex >= 0 && selectedIndex < filtered.length - 1}
        onPrev={() => {
          if (selectedIndex > 0) {
            setSelectedItem(filtered[selectedIndex - 1]);
          }
        }}
        onNext={() => {
          if (selectedIndex >= 0 && selectedIndex < filtered.length - 1) {
            setSelectedItem(filtered[selectedIndex + 1]);
          }
        }}
        footer={
          selectedItem ? (
            <div className="space-y-2">
              <div className="flex flex-wrap items-center gap-2">
                <Badge tone="brand">{selectedItem.level}</Badge>
                <Badge tone="neutral">{selectedItem.category}</Badge>
                <span className="font-mono text-xs text-ink-subtle tabular-nums">
                  {formatWibDate(selectedItem.achievedAt)}
                </span>
              </div>
              <p className="text-sm font-medium text-ink">
                {selectedItem.recipientName} · {selectedItem.eventName} (
                {selectedItem.location})
              </p>
              <p className="text-sm leading-relaxed text-ink-muted">
                {selectedItem.summary}
              </p>
            </div>
          ) : null
        }
      >
        {selectedItem ? (
          <PlaceholderFrame
            shotId={selectedItem.media.shotId}
            aspectRatio={selectedItem.media.aspectRatio}
            subject={selectedItem.media.subject}
            src={selectedItem.media.imageUrl}
            objectPosition={selectedItem.media.objectPosition}
            sizes="(min-width: 768px) 640px, 92vw"
            aspectClass="aspect-[4/3]"
            variant="stage"
          />
        ) : null}
      </LightboxModal>
    </div>
  );
}
