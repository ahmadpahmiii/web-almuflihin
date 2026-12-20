"use client";

import { ArrowRight, Trophy } from "@phosphor-icons/react";
import { useState } from "react";
import type { PrestasiItem } from "@/features/prestasi/domain/types";
import { formatWibShortDate } from "@/shared/lib/formatters";
import { Reveal } from "@/shared/motion/Reveal";
import { Badge } from "@/shared/ui/Badge";
import { LightboxModal } from "@/shared/ui/LightboxModal";
import { PlaceholderFrame } from "@/shared/ui/PlaceholderFrame";

export interface FeaturedPrestasiGridProps {
  items: readonly PrestasiItem[];
}

export function FeaturedPrestasiGrid({ items }: FeaturedPrestasiGridProps) {
  const [selectedIndex, setSelectedIndex] = useState<number | null>(null);
  const activeItem = selectedIndex !== null ? items[selectedIndex] : null;

  return (
    <>
      <div className="mt-12 grid grid-cols-1 gap-6 md:grid-cols-3">
        {items.map((item, index) => (
          <Reveal key={item.id} delay={index * 0.05}>
            <button
              type="button"
              onClick={() => setSelectedIndex(index)}
              aria-label={`Lihat Detail: ${item.title}`}
              className="group flex h-full w-full flex-col rounded-[8px] border border-border bg-canvas p-5 text-left transition-colors duration-200 hover:border-brand active:scale-[0.99]"
            >
              <PlaceholderFrame
                shotId={item.media.shotId}
                aspectRatio={item.media.aspectRatio}
                subject={item.media.subject}
                src={item.media.imageUrl}
                objectPosition={item.media.objectPosition}
                aspectClass="aspect-[4/3]"
                className="w-full"
                hoverZoom
              />

              <div className="mt-5 flex flex-wrap items-center gap-2">
                <Badge tone="brand">{item.level}</Badge>
                <span className="font-mono text-xs text-ink-subtle tabular-nums">
                  {formatWibShortDate(item.achievedAt)}
                </span>
              </div>

              <h3 className="mt-3 font-serif text-xl font-medium leading-snug tracking-[-0.015em] text-ink">
                {item.title}
              </h3>

              <p className="mt-2 flex items-start gap-2 text-sm text-ink-muted">
                <Trophy
                  size={16}
                  weight="regular"
                  className="mt-0.5 shrink-0 text-brand"
                  aria-hidden="true"
                />
                <span>{item.recipientName}</span>
              </p>

              <p className="mt-1 text-xs text-ink-subtle">
                {item.eventName} · {item.location}
              </p>

              <span className="mt-auto inline-flex items-center gap-1.5 pt-4 text-xs font-semibold text-brand">
                <span>Lihat Detail</span>
                <ArrowRight
                  size={14}
                  weight="regular"
                  aria-hidden="true"
                  className="transition-transform duration-200 group-hover:translate-x-1"
                />
              </span>
            </button>
          </Reveal>
        ))}
      </div>

      <LightboxModal
        isOpen={activeItem !== null}
        onClose={() => setSelectedIndex(null)}
        title={activeItem?.title ?? "Detail Prestasi"}
        hasPrev={selectedIndex !== null && selectedIndex > 0}
        hasNext={selectedIndex !== null && selectedIndex < items.length - 1}
        onPrev={() =>
          setSelectedIndex((prev) =>
            prev !== null && prev > 0 ? prev - 1 : prev,
          )
        }
        onNext={() =>
          setSelectedIndex((prev) =>
            prev !== null && prev < items.length - 1 ? prev + 1 : prev,
          )
        }
      >
        {activeItem ? (
          <div>
            <PlaceholderFrame
              shotId={activeItem.media.shotId}
              aspectRatio={activeItem.media.aspectRatio}
              subject={activeItem.media.subject}
              src={activeItem.media.imageUrl}
              objectPosition={activeItem.media.objectPosition}
              aspectClass="aspect-[16/10]"
              variant="stage"
            />
            <div className="mt-5 flex flex-wrap items-center gap-2">
              <Badge tone="brand">{activeItem.level}</Badge>
              <Badge tone="neutral">{activeItem.category}</Badge>
              <span className="font-mono text-xs text-ink-subtle tabular-nums">
                {formatWibShortDate(activeItem.achievedAt)}
              </span>
            </div>
            <p className="mt-3 text-sm font-semibold text-brand">
              {activeItem.recipientName}
            </p>
            <p className="mt-1 text-xs text-ink-subtle">
              {activeItem.eventName} · {activeItem.location}
            </p>
            <p className="mt-4 max-w-[62ch] text-sm leading-relaxed text-ink-muted sm:text-base">
              {activeItem.summary}
            </p>
          </div>
        ) : null}
      </LightboxModal>
    </>
  );
}
