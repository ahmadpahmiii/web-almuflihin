"use client";

import { motion, useReducedMotion } from "motion/react";
import { useState } from "react";
import { formatWibShortDate } from "@/shared/lib/formatters";
import { EASE_EDITORIAL } from "@/shared/motion/tokens";
import { Badge } from "@/shared/ui/Badge";
import { Button } from "@/shared/ui/Button";
import { EmptyState } from "@/shared/ui/EmptyState";
import { LightboxModal } from "@/shared/ui/LightboxModal";
import { PlaceholderFrame } from "@/shared/ui/PlaceholderFrame";
import type { GaleriCategory, GaleriPhoto } from "../domain/types";

type AlbumFilter = "Semua" | GaleriCategory;

const ALBUM_FILTERS: readonly AlbumFilter[] = [
  "Semua",
  "Kampus",
  "Akademik",
  "Kegiatan Santri",
  "Prestasi",
];

interface GaleriGridClientProps {
  photos: readonly GaleriPhoto[];
}

export function GaleriGridClient({ photos }: GaleriGridClientProps) {
  const [selectedCategory, setSelectedCategory] =
    useState<AlbumFilter>("Semua");
  const [activePhotoIndex, setActivePhotoIndex] = useState<number | null>(null);
  const prefersReducedMotion = useReducedMotion();

  const filtered =
    selectedCategory === "Semua"
      ? photos
      : photos.filter((photo) => photo.category === selectedCategory);

  const activePhoto =
    activePhotoIndex !== null ? (filtered[activePhotoIndex] ?? null) : null;

  return (
    <div>
      <fieldset className="flex flex-wrap gap-2 border-0 p-0">
        <legend className="sr-only">Filter album galeri foto</legend>
        {ALBUM_FILTERS.map((cat) => {
          const isActive = cat === selectedCategory;
          return (
            <button
              key={cat}
              type="button"
              aria-pressed={isActive}
              onClick={() => {
                setSelectedCategory(cat);
                setActivePhotoIndex(null);
              }}
              className={`relative rounded-full px-3.5 py-1.5 text-sm font-medium transition-colors active:scale-[0.98] ${
                isActive
                  ? "text-white"
                  : "border border-border bg-surface text-ink-muted hover:border-border-strong hover:text-ink"
              }`}
            >
              {isActive ? (
                <motion.span
                  layoutId="galeri-album-pill"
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

      {filtered.length > 0 ? (
        <div className="mt-10 grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-3">
          {filtered.map((photo, index) => (
            <figure
              key={photo.id}
              className="flex h-full flex-col rounded-[8px] border border-border bg-surface p-4"
            >
              <button
                type="button"
                onClick={() => setActivePhotoIndex(index)}
                aria-label={`Perbesar foto: ${photo.caption}`}
                className="group block w-full rounded-[8px] text-left focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand"
              >
                <PlaceholderFrame
                  shotId={photo.media.shotId}
                  aspectRatio={photo.media.aspectRatio}
                  subject={photo.media.subject}
                  src={photo.media.imageUrl}
                  objectPosition={photo.media.objectPosition}
                  aspectClass="aspect-[4/3]"
                  hoverZoom
                  className="transition-colors group-hover:border-brand/50"
                />
              </button>

              <figcaption className="mt-4 flex flex-1 flex-col">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <Badge tone="neutral">{photo.category}</Badge>
                  <span className="font-mono text-xs text-ink-subtle tabular-nums">
                    {formatWibShortDate(photo.capturedAt)}
                  </span>
                </div>
                <p className="mt-2.5 text-sm leading-relaxed text-ink-muted">
                  {photo.caption}
                </p>
              </figcaption>
            </figure>
          ))}
        </div>
      ) : (
        <div className="mt-10">
          <EmptyState
            title="Album Belum Berisi Foto"
            description="Belum ada dokumentasi foto pada album yang dipilih."
            action={
              <Button
                variant="secondary"
                size="sm"
                onClick={() => setSelectedCategory("Semua")}
              >
                Tampilkan Semua Foto
              </Button>
            }
          />
        </div>
      )}

      <LightboxModal
        isOpen={activePhoto !== null}
        onClose={() => setActivePhotoIndex(null)}
        title={activePhoto?.media.shotId ?? "Dokumentasi Galeri"}
        hasPrev={activePhotoIndex !== null && activePhotoIndex > 0}
        hasNext={
          activePhotoIndex !== null && activePhotoIndex < filtered.length - 1
        }
        onPrev={() => {
          setActivePhotoIndex((prev) =>
            prev !== null && prev > 0 ? prev - 1 : prev,
          );
        }}
        onNext={() => {
          setActivePhotoIndex((prev) =>
            prev !== null && prev < filtered.length - 1 ? prev + 1 : prev,
          );
        }}
        footer={
          activePhoto ? (
            <div className="space-y-1.5">
              <div className="flex flex-wrap items-center gap-2">
                <Badge tone="brand">{activePhoto.category}</Badge>
                <span className="font-mono text-xs text-ink-subtle tabular-nums">
                  {formatWibShortDate(activePhoto.capturedAt)}
                </span>
              </div>
              <p className="text-sm leading-relaxed text-ink">
                {activePhoto.caption}
              </p>
            </div>
          ) : null
        }
      >
        {activePhoto ? (
          <PlaceholderFrame
            shotId={activePhoto.media.shotId}
            aspectRatio={activePhoto.media.aspectRatio}
            subject={activePhoto.media.subject}
            src={activePhoto.media.imageUrl}
            objectPosition={activePhoto.media.objectPosition}
            sizes="(min-width: 768px) 640px, 92vw"
            aspectClass="aspect-[4/3]"
            variant="stage"
          />
        ) : null}
      </LightboxModal>
    </div>
  );
}
