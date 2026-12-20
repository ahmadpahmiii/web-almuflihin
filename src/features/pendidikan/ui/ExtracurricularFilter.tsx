"use client";

import { Clock } from "@phosphor-icons/react";
import { motion, useReducedMotion } from "motion/react";
import { useState } from "react";
import { EASE_EDITORIAL } from "@/shared/motion/tokens";
import { Badge } from "@/shared/ui/Badge";
import { Button } from "@/shared/ui/Button";
import { EmptyState } from "@/shared/ui/EmptyState";
import type {
  ExtracurricularCategory,
  ExtracurricularItem,
} from "../domain/types";

type FilterOption = "Semua" | ExtracurricularCategory;

const FILTER_OPTIONS: readonly FilterOption[] = [
  "Semua",
  "Kepramukaan & Beladiri",
  "Seni & Bahasa",
  "Olahraga",
  "Keilmuan & Sosial",
];

interface ExtracurricularFilterProps {
  items: readonly ExtracurricularItem[];
}

export function ExtracurricularFilter({ items }: ExtracurricularFilterProps) {
  const [selected, setSelected] = useState<FilterOption>("Semua");
  const prefersReducedMotion = useReducedMotion();

  const filtered =
    selected === "Semua"
      ? items
      : items.filter((item) => item.category === selected);

  return (
    <div>
      <fieldset className="flex flex-wrap gap-2 border-0 p-0">
        <legend className="sr-only">Filter kategori ekstrakurikuler</legend>
        {FILTER_OPTIONS.map((option) => {
          const isActive = option === selected;
          return (
            <button
              key={option}
              type="button"
              aria-pressed={isActive}
              onClick={() => setSelected(option)}
              className={`relative rounded-full px-3.5 py-1.5 text-sm font-medium transition-colors active:scale-[0.98] ${
                isActive
                  ? "text-white"
                  : "border border-border bg-surface text-ink-muted hover:border-border-strong hover:text-ink"
              }`}
            >
              {isActive ? (
                <motion.span
                  layoutId="ekskul-filter-pill"
                  transition={
                    prefersReducedMotion
                      ? { duration: 0 }
                      : { duration: 0.25, ease: EASE_EDITORIAL }
                  }
                  className="absolute inset-0 rounded-full bg-brand"
                  aria-hidden="true"
                />
              ) : null}
              <span className="relative z-10">{option}</span>
            </button>
          );
        })}
      </fieldset>

      {filtered.length > 0 ? (
        <div className="mt-8 grid grid-cols-1 gap-4 md:grid-cols-2 lg:grid-cols-3">
          {filtered.map((item) => (
            <article
              key={item.id}
              className="flex flex-col rounded-[8px] border border-border bg-surface p-6"
            >
              <div className="flex flex-wrap items-center justify-between gap-2">
                <Badge tone="neutral">{item.category}</Badge>
              </div>
              <h3 className="mt-3 font-serif text-xl font-medium text-ink">
                {item.name}
              </h3>
              <p className="mt-2 flex-1 text-sm leading-[1.65] text-ink-muted">
                {item.description}
              </p>
              <p className="mt-4 flex items-center gap-1.5 border-t border-border pt-3 font-mono text-xs text-brand tabular-nums">
                <Clock size={14} weight="regular" aria-hidden="true" />
                <span>{item.schedule}</span>
              </p>
            </article>
          ))}
        </div>
      ) : (
        <div className="mt-8">
          <EmptyState
            title="Kegiatan Tidak Ditemukan"
            description="Belum ada kegiatan ekstrakurikuler pada kategori ini."
            action={
              <Button
                variant="secondary"
                size="sm"
                onClick={() => setSelected("Semua")}
              >
                Tampilkan Semua
              </Button>
            }
          />
        </div>
      )}
    </div>
  );
}
