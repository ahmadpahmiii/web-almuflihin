"use client";

import { ArrowRight, CaretLeft, CaretRight } from "@phosphor-icons/react";
import { motion, useReducedMotion } from "motion/react";
import Image from "next/image";
import { useCallback, useEffect, useRef, useState } from "react";
import { getTempMediaAsset } from "@/data/mock/tempMedia";
import type { BentoPillar } from "@/features/pendidikan/domain/types";
import {
  clamp,
  easeOutQuad,
  evaluateCoverCurve,
} from "@/shared/motion/cinematicMath";
import { ButtonLink } from "@/shared/ui/Button";
import { Container } from "@/shared/ui/Container";
import { PlaceholderFrame } from "@/shared/ui/PlaceholderFrame";

export interface PillarWipeShowcaseProps {
  pillars: readonly BentoPillar[];
}

const PILLAR_DUR_MS = 970;
const PILLAR_IN_DELAY = 0.5;
const PILLAR_IN_DUR = 0.42;
const PILLAR_FACTORS = { word: 0.38, photo: 0.18, copy: 0.52 } as const;

const FALLBACK_TINTS = ["#FFFFFF", "#EAF2EE", "#F3F4F2", "#EDEBE4"] as const;
const FALLBACK_WATERMARKS = ["QUR'AN", "LUGHAH", "MANHAJ", "QADAH"] as const;

export function PillarWipeShowcase({ pillars }: PillarWipeShowcaseProps) {
  const prefersReducedMotion = useReducedMotion();
  const [activeIndex, setActiveIndex] = useState(0);
  const currentRef = useRef(0);
  const animIdRef = useRef<number | null>(null);
  const autoHoldUntilRef = useRef(0);
  const stageRef = useRef<HTMLDivElement>(null);
  const slideRefs = useRef<(HTMLElement | null)[]>([]);
  const wordRefs = useRef<(HTMLDivElement | null)[]>([]);
  const photoRefs = useRef<(HTMLDivElement | null)[]>([]);
  const copyRefs = useRef<(HTMLDivElement | null)[]>([]);
  const swipeStartRef = useRef<{ x: number; y: number } | null>(null);

  const settleSlides = useCallback((settledIndex: number) => {
    slideRefs.current.forEach((el, idx) => {
      if (!el) return;
      const isActive = idx === settledIndex;
      el.style.zIndex = isActive ? "2" : "0";
      el.style.visibility = isActive ? "visible" : "hidden";
      el.style.clipPath = "none";
      el.classList.toggle("pillar-slide-settled", isActive);
      const w = wordRefs.current[idx];
      const p = photoRefs.current[idx];
      const c = copyRefs.current[idx];
      if (w) w.style.transform = "";
      if (p) p.style.transform = "";
      if (c) c.style.transform = "";
    });
  }, []);

  useEffect(() => {
    settleSlides(0);
    return () => {
      if (animIdRef.current !== null) {
        cancelAnimationFrame(animIdRef.current);
      }
    };
  }, [settleSlides]);

  const pauseAutoplay = useCallback(() => {
    autoHoldUntilRef.current = performance.now() + 10000;
  }, []);

  const goTo = useCallback(
    (nextIndex: number, forcedDir: 1 | -1 | null = null) => {
      const total = pillars.length;
      if (total <= 1) return;
      const targetIdx = ((nextIndex % total) + total) % total;

      if (targetIdx === currentRef.current && animIdRef.current === null) {
        return;
      }

      if (animIdRef.current !== null) {
        cancelAnimationFrame(animIdRef.current);
        animIdRef.current = null;
        settleSlides(currentRef.current);
        if (targetIdx === currentRef.current) return;
      }

      const fromIdx = currentRef.current;
      const dir: 1 | -1 = forcedDir ?? (targetIdx > fromIdx ? 1 : -1);
      setActiveIndex(targetIdx);

      if (prefersReducedMotion) {
        currentRef.current = targetIdx;
        settleSlides(targetIdx);
        return;
      }

      const slideA = slideRefs.current[fromIdx];
      const slideB = slideRefs.current[targetIdx];
      if (!slideA || !slideB) {
        currentRef.current = targetIdx;
        settleSlides(targetIdx);
        return;
      }

      slideB.style.visibility = "visible";
      slideB.style.zIndex = "1";
      slideB.style.clipPath = "none";
      slideB.classList.remove("pillar-slide-settled");
      slideA.style.zIndex = "2";

      const stageW = stageRef.current?.getBoundingClientRect().width || 960;
      const t0 = performance.now();

      const step = (now: number) => {
        const t = (now - t0) / PILLAR_DUR_MS;
        const tc = Math.min(1, t);
        const c = evaluateCoverCurve(tc);

        slideA.style.clipPath =
          dir > 0
            ? `inset(0 ${(c * 100).toFixed(3)}% 0 0)`
            : `inset(0 0 0 ${(c * 100).toFixed(3)}%)`;

        const drift = -dir * c * 0.14 * stageW;
        const aWord = wordRefs.current[fromIdx];
        const aPhoto = photoRefs.current[fromIdx];
        const aCopy = copyRefs.current[fromIdx];
        if (aWord)
          aWord.style.transform = `translate3d(${drift.toFixed(1)}px, 0, 0)`;
        if (aPhoto)
          aPhoto.style.transform = `translate3d(${drift.toFixed(1)}px, 0, 0)`;
        if (aCopy)
          aCopy.style.transform = `translate3d(${drift.toFixed(1)}px, 0, 0)`;

        const rawK = clamp((t - PILLAR_IN_DELAY) / PILLAR_IN_DUR, 0, 1);
        const k = easeOutQuad(rawK);
        const bWord = wordRefs.current[targetIdx];
        const bPhoto = photoRefs.current[targetIdx];
        const bCopy = copyRefs.current[targetIdx];
        if (bWord) {
          bWord.style.transform = `translate3d(${(dir * (1 - k) * PILLAR_FACTORS.word * stageW).toFixed(1)}px, 0, 0)`;
        }
        if (bPhoto) {
          bPhoto.style.transform = `translate3d(${(dir * (1 - k) * PILLAR_FACTORS.photo * stageW).toFixed(1)}px, 0, 0)`;
        }
        if (bCopy) {
          bCopy.style.transform = `translate3d(${(dir * (1 - k) * PILLAR_FACTORS.copy * stageW).toFixed(1)}px, 0, 0)`;
        }

        if (rawK > 0.35) {
          slideB.classList.add("pillar-slide-settled");
        }

        if (tc < 1 || rawK < 1) {
          animIdRef.current = requestAnimationFrame(step);
        } else {
          currentRef.current = targetIdx;
          animIdRef.current = null;
          settleSlides(targetIdx);
        }
      };

      animIdRef.current = requestAnimationFrame(step);
    },
    [pillars.length, prefersReducedMotion, settleSlides],
  );

  // Gentle 6s autoplay while in viewport (pauses 10s on interaction, off under reduced motion)
  useEffect(() => {
    if (prefersReducedMotion || pillars.length <= 1) return;
    const timer = window.setInterval(() => {
      if (document.hidden || performance.now() < autoHoldUntilRef.current) {
        return;
      }
      const rect = stageRef.current?.getBoundingClientRect();
      if (!rect) return;
      const inView = rect.top < window.innerHeight && rect.bottom > 0;
      if (inView) {
        goTo(currentRef.current + 1, 1);
      }
    }, 6000);
    return () => window.clearInterval(timer);
  }, [prefersReducedMotion, pillars.length, goTo]);

  // Keyboard ArrowLeft / ArrowRight when visible
  useEffect(() => {
    const handleKeyDown = (event: KeyboardEvent) => {
      const tag = document.activeElement?.tagName;
      if (tag === "INPUT" || tag === "SELECT" || tag === "TEXTAREA") return;
      const rect = stageRef.current?.getBoundingClientRect();
      if (!rect) return;
      const inView =
        rect.top < window.innerHeight * 0.75 &&
        rect.bottom > window.innerHeight * 0.25;
      if (!inView) return;
      if (event.key === "ArrowRight") {
        pauseAutoplay();
        goTo(currentRef.current + 1, 1);
      } else if (event.key === "ArrowLeft") {
        pauseAutoplay();
        goTo(currentRef.current - 1, -1);
      }
    };
    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [goTo, pauseAutoplay]);

  if (pillars.length === 0) return null;

  return (
    <section
      id="pilar-tmi"
      aria-labelledby="bento-pendidikan-heading"
      className="bg-canvas py-16 lg:py-24"
    >
      <Container>
        <div className="max-w-2xl">
          <p className="font-mono text-xs font-medium tracking-[0.08em] text-brand uppercase">
            Kurikulum Terpadu
          </p>
          <h2
            id="bento-pendidikan-heading"
            className="mt-3 font-serif text-3xl font-medium tracking-[-0.02em] text-ink md:text-4xl"
          >
            Pilar Pendidikan TMI 6 Tahun
          </h2>
          <p className="mt-4 max-w-[60ch] text-base leading-[1.65] text-ink-muted">
            Seluruh aktivitas belajar formal dan pembinaan asrama dirancang
            saling menguatkan untuk mencetak santri berilmu luas dan berakhlak
            mulia.
          </p>
        </div>

        <div className="mt-10 overflow-hidden rounded-[8px] border border-border bg-surface">
          {/* Top Tab Bar with Gliding Underline */}
          <div className="flex items-center justify-between gap-4 border-b border-border bg-surface px-4 sm:px-6">
            <div
              role="tablist"
              aria-label="Empat pilar pendidikan TMI"
              className="flex items-center gap-5 overflow-x-auto sm:gap-7"
            >
              {pillars.map((pillar, idx) => {
                const isSelected = idx === activeIndex;
                return (
                  <button
                    key={pillar.id}
                    type="button"
                    role="tab"
                    aria-selected={isSelected}
                    onClick={() => {
                      pauseAutoplay();
                      goTo(idx);
                    }}
                    className={`relative py-4 text-sm whitespace-nowrap transition-colors ${
                      isSelected
                        ? "font-semibold text-brand"
                        : "font-medium text-ink-muted hover:text-ink"
                    }`}
                  >
                    <span>
                      {pillar.tabLabel ?? `0${idx + 1} ${pillar.title}`}
                    </span>
                    {isSelected ? (
                      <motion.span
                        layoutId="pillar-tab-underline"
                        transition={{
                          duration: prefersReducedMotion ? 0 : 0.45,
                          ease: [0.65, 0, 0.35, 1],
                        }}
                        className="absolute inset-x-0 bottom-0 h-[2px] bg-brand"
                      />
                    ) : null}
                  </button>
                );
              })}
            </div>

            <div className="hidden shrink-0 items-center gap-2 py-2 lg:flex">
              <span className="mr-1 font-mono text-xs text-ink-subtle tabular-nums">
                0{activeIndex + 1} / 0{pillars.length}
              </span>
              <button
                type="button"
                aria-label="Pilar pendidikan sebelumnya"
                onClick={() => {
                  pauseAutoplay();
                  goTo(currentRef.current - 1, -1);
                }}
                className="inline-flex h-9 w-9 items-center justify-center rounded-[6px] border border-border-strong bg-surface text-ink transition-colors hover:border-brand hover:bg-surface-subtle hover:text-brand active:scale-[0.96]"
              >
                <CaretLeft size={16} weight="regular" aria-hidden="true" />
              </button>
              <button
                type="button"
                aria-label="Pilar pendidikan berikutnya"
                onClick={() => {
                  pauseAutoplay();
                  goTo(currentRef.current + 1, 1);
                }}
                className="inline-flex h-9 w-9 items-center justify-center rounded-[6px] border border-border-strong bg-surface text-ink transition-colors hover:border-brand hover:bg-surface-subtle hover:text-brand active:scale-[0.96]"
              >
                <CaretRight size={16} weight="regular" aria-hidden="true" />
              </button>
            </div>
          </div>

          {/* Measured 970ms Clip-Path Wipe Stage */}
          <div
            ref={stageRef}
            aria-live="polite"
            onPointerDown={(e) => {
              swipeStartRef.current = { x: e.clientX, y: e.clientY };
            }}
            onPointerUp={(e) => {
              const start = swipeStartRef.current;
              swipeStartRef.current = null;
              if (!start) return;
              const dx = e.clientX - start.x;
              const dy = e.clientY - start.y;
              if (Math.abs(dx) > 45 && Math.abs(dx) > Math.abs(dy)) {
                pauseAutoplay();
                goTo(
                  dx < 0 ? currentRef.current + 1 : currentRef.current - 1,
                  dx < 0 ? 1 : -1,
                );
              }
            }}
            className="relative min-h-[700px] touch-pan-y overflow-clip select-none sm:min-h-[650px] lg:min-h-[500px]"
          >
            {pillars.map((pillar, idx) => {
              const bgTint =
                pillar.surfaceTint ??
                FALLBACK_TINTS[idx % FALLBACK_TINTS.length];
              const watermark =
                pillar.watermark ??
                FALLBACK_WATERMARKS[idx % FALLBACK_WATERMARKS.length];
              const photoSrc = pillar.media
                ? (pillar.media.imageUrl ??
                  getTempMediaAsset(pillar.media.shotId)?.src ??
                  null)
                : null;
              const highlights =
                pillar.highlights && pillar.highlights.length > 0
                  ? pillar.highlights
                  : [pillar.highlight];

              return (
                <article
                  key={pillar.id}
                  ref={(el) => {
                    slideRefs.current[idx] = el;
                  }}
                  aria-label={pillar.title}
                  style={{ backgroundColor: bgTint }}
                  className="invisible absolute inset-0 overflow-clip"
                >
                  {/* Layer 1: Subtle Editorial Typographic Watermark */}
                  <div
                    ref={(el) => {
                      wordRefs.current[idx] = el;
                    }}
                    aria-hidden="true"
                    className="pointer-events-none absolute inset-0 flex items-center justify-center will-change-transform"
                  >
                    <span className="font-serif text-[5rem] leading-none font-semibold tracking-[0.08em] whitespace-nowrap text-brand/[0.055] sm:text-[9rem] lg:text-[11.5rem]">
                      {watermark}
                    </span>
                  </div>

                  {/* Layer 2 & 3: Documentary Photo + Narrative with Leader Lines */}
                  <div className="relative z-[2] grid h-full grid-cols-1 content-start items-center gap-6 p-5 sm:p-8 lg:grid-cols-12 lg:content-center lg:gap-10 lg:p-10">
                    <div
                      ref={(el) => {
                        photoRefs.current[idx] = el;
                      }}
                      className="will-change-transform lg:col-span-6"
                    >
                      {photoSrc && pillar.media ? (
                        <div className="relative aspect-[16/10] w-full overflow-hidden rounded-[8px] border border-border-strong bg-surface-subtle lg:aspect-[4/3]">
                          <Image
                            src={photoSrc}
                            alt={pillar.media.alt}
                            fill
                            sizes="(min-width: 1280px) 560px, (min-width: 1024px) 45vw, 94vw"
                            style={
                              pillar.media.objectPosition
                                ? {
                                    objectPosition: pillar.media.objectPosition,
                                  }
                                : undefined
                            }
                            className="object-cover"
                          />
                        </div>
                      ) : pillar.media ? (
                        <PlaceholderFrame
                          shotId={pillar.media.shotId}
                          aspectRatio={pillar.media.aspectRatio}
                          subject={pillar.media.subject}
                          src={pillar.media.imageUrl}
                          objectPosition={pillar.media.objectPosition}
                          aspectClass="aspect-[4/3]"
                        />
                      ) : null}
                    </div>

                    <div
                      ref={(el) => {
                        copyRefs.current[idx] = el;
                      }}
                      className="will-change-transform lg:col-span-6"
                    >
                      <p className="font-mono text-xs font-medium tracking-[0.08em] text-brand uppercase">
                        {pillar.metaLabel ?? pillar.highlight}
                      </p>
                      <h3 className="mt-2.5 font-serif text-2xl font-medium tracking-[-0.02em] text-ink leading-tight sm:text-3xl">
                        {pillar.title}
                      </h3>
                      <p className="mt-3 max-w-[48ch] text-sm leading-[1.65] text-ink-muted sm:text-base">
                        {pillar.description}
                      </p>
                      <ul className="mt-5 space-y-3 border-t border-border-strong pt-5">
                        {highlights.map((hl) => (
                          <li
                            key={hl}
                            className="pillar-hl-row flex items-center gap-3 text-sm font-medium text-ink"
                          >
                            <span
                              aria-hidden="true"
                              className="pillar-leader-stem inline-block h-[1.5px] w-6 shrink-0 bg-brand sm:w-8"
                            />
                            <span>{hl}</span>
                          </li>
                        ))}
                      </ul>
                    </div>
                  </div>
                </article>
              );
            })}
          </div>

          {/* Bottom Control Rail */}
          <div className="flex items-center justify-between gap-4 border-t border-border bg-surface px-4 py-3 text-xs text-ink-subtle sm:px-6">
            <div className="flex items-center gap-1.5">
              {pillars.map((pillar, idx) => (
                <button
                  key={pillar.id}
                  type="button"
                  aria-label={`Pilih ${pillar.title}`}
                  aria-current={idx === activeIndex ? "true" : undefined}
                  onClick={() => {
                    pauseAutoplay();
                    goTo(idx);
                  }}
                  className={`h-[3px] rounded-[2px] transition-all duration-300 ${
                    idx === activeIndex
                      ? "w-10 bg-brand"
                      : "w-6 bg-border-strong hover:bg-ink-subtle"
                  }`}
                />
              ))}
            </div>

            <div className="flex items-center gap-2.5">
              <span className="hidden md:inline">
                Geser, gunakan panah keyboard, atau pilih tab
              </span>
              <button
                type="button"
                aria-label="Pilar sebelumnya"
                onClick={() => {
                  pauseAutoplay();
                  goTo(currentRef.current - 1, -1);
                }}
                className="inline-flex h-9 w-9 items-center justify-center rounded-[6px] border border-border-strong bg-surface text-ink transition-colors hover:border-brand hover:bg-surface-subtle hover:text-brand active:scale-[0.96] lg:hidden"
              >
                <CaretLeft size={16} weight="regular" aria-hidden="true" />
              </button>
              <button
                type="button"
                aria-label="Pilar berikutnya"
                onClick={() => {
                  pauseAutoplay();
                  goTo(currentRef.current + 1, 1);
                }}
                className="inline-flex h-9 w-9 items-center justify-center rounded-[6px] border border-border-strong bg-surface text-ink transition-colors hover:border-brand hover:bg-surface-subtle hover:text-brand active:scale-[0.96] lg:hidden"
              >
                <CaretRight size={16} weight="regular" aria-hidden="true" />
              </button>
            </div>
          </div>
        </div>

        <div className="mt-8">
          <ButtonLink
            href="/pendidikan"
            variant="secondary"
            size="md"
            className="group"
          >
            <span>Lihat Kurikulum TMI</span>
            <ArrowRight
              size={16}
              weight="regular"
              aria-hidden="true"
              className="transition-transform duration-200 group-hover:translate-x-1"
            />
          </ButtonLink>
        </div>
      </Container>
    </section>
  );
}
