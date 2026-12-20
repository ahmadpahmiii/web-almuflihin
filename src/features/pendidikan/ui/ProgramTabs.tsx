"use client";

import { AnimatePresence, motion, useReducedMotion } from "motion/react";
import { useState } from "react";
import { DURATION_SWAP, EASE_EDITORIAL } from "@/shared/motion/tokens";
import type { FeaturedProgram, ProgramCategory } from "../domain/types";

const PROGRAM_CATEGORIES: readonly ProgramCategory[] = [
  "Al-Qur'an & Ibadah",
  "Bahasa & Akademik TMI",
  "Kepemimpinan & Karakter",
  "Keterampilan & Pengembangan",
];

function toTabSlug(category: ProgramCategory): string {
  return category
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/(^-|-$)/g, "");
}

interface ProgramTabsProps {
  programs: readonly FeaturedProgram[];
}

export function ProgramTabs({ programs }: ProgramTabsProps) {
  const [activeCategory, setActiveCategory] =
    useState<ProgramCategory>("Al-Qur'an & Ibadah");
  const prefersReducedMotion = useReducedMotion();

  const activeSlug = toTabSlug(activeCategory);
  const visiblePrograms = programs.filter(
    (program) => program.category === activeCategory,
  );

  return (
    <div>
      {/* Accessible Category Tablist */}
      <div
        role="tablist"
        aria-label="Kategori program unggulan"
        className="flex flex-wrap gap-2 border-b border-border pb-3"
      >
        {PROGRAM_CATEGORIES.map((category) => {
          const isActive = category === activeCategory;
          const slug = toTabSlug(category);
          const count = programs.filter((p) => p.category === category).length;

          return (
            <button
              key={category}
              id={`tab-${slug}`}
              type="button"
              role="tab"
              aria-selected={isActive}
              aria-controls={`panel-${slug}`}
              onClick={() => setActiveCategory(category)}
              className={`relative rounded-[6px] px-4 py-2 text-sm font-medium transition-colors active:scale-[0.98] ${
                isActive ? "text-brand" : "text-ink-muted hover:text-ink"
              }`}
            >
              {isActive ? (
                <motion.span
                  layoutId="program-tab-indicator"
                  transition={
                    prefersReducedMotion
                      ? { duration: 0 }
                      : { duration: 0.25, ease: EASE_EDITORIAL }
                  }
                  className="absolute inset-0 rounded-[6px] border border-brand/20 bg-brand-soft"
                  aria-hidden="true"
                />
              ) : null}
              <span className="relative z-10 inline-flex items-center gap-2">
                <span>{category}</span>
                <span className="font-mono text-xs text-ink-subtle tabular-nums">
                  {count}
                </span>
              </span>
            </button>
          );
        })}
      </div>

      {/* Tab Panel Grid */}
      <AnimatePresence mode="wait">
        <motion.div
          key={activeCategory}
          id={`panel-${activeSlug}`}
          role="tabpanel"
          aria-labelledby={`tab-${activeSlug}`}
          initial={prefersReducedMotion ? false : { opacity: 0, y: 6 }}
          animate={{ opacity: 1, y: 0 }}
          exit={prefersReducedMotion ? { opacity: 0 } : { opacity: 0, y: -4 }}
          transition={{
            duration: prefersReducedMotion ? 0 : DURATION_SWAP,
            ease: EASE_EDITORIAL,
          }}
          className="mt-8 grid grid-cols-1 gap-4 md:grid-cols-2 lg:grid-cols-3"
        >
          {visiblePrograms.map((program) => (
            <article
              key={program.id}
              className="flex flex-col rounded-[8px] border border-border bg-surface p-6"
            >
              <span className="font-mono text-xs font-medium text-brand tabular-nums">
                Program {String(program.number).padStart(2, "0")}
              </span>
              <h3 className="mt-2.5 font-serif text-xl font-medium leading-snug text-ink">
                {program.title}
              </h3>
              <p className="mt-2 text-sm leading-[1.65] text-ink-muted">
                {program.summary}
              </p>
            </article>
          ))}
        </motion.div>
      </AnimatePresence>
    </div>
  );
}
