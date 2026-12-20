"use client";

import { CheckCircle } from "@phosphor-icons/react";
import {
  type MotionValue,
  motion,
  useReducedMotion,
  useScroll,
  useSpring,
  useTransform,
} from "motion/react";
import { useRef } from "react";
import { Container } from "@/shared/ui/Container";
import { PlaceholderFrame } from "@/shared/ui/PlaceholderFrame";
import type { WalkthroughChapter } from "../domain/types";

interface CampusWalkthroughStoryProps {
  title: string;
  subtitle: string;
  chapters: readonly WalkthroughChapter[];
}

interface SceneLayerProps {
  chapter: WalkthroughChapter;
  index: number;
  total: number;
  progress: MotionValue<number>;
  maxZoom: number;
  enterZoom: number;
  exitZoom: number;
  aspectClass: string;
}

const TRANSITION_FADE = 0.04;

function getSceneBreakpoints(index: number, total: number) {
  if (total <= 1) {
    return {
      opacityInput: [0, 1],
      opacityOutput: [1, 1],
      scaleInput: [0, 1],
      chapterOpacityInput: [0, 1],
      chapterOpacityOutput: [1, 1],
      isFirst: true,
      isLast: true,
    };
  }

  const isFirst = index === 0;
  const isLast = index === total - 1;
  // With offset ["start start", "end end"], chapter centers sit at i / (total - 1).
  // Transition boundaries sit halfway between centers: (i + 0.5) / (total - 1).
  const prevBoundary = (index - 0.5) / (total - 1);
  const nextBoundary = (index + 0.5) / (total - 1);
  const fade = Math.min(TRANSITION_FADE, 0.45 / (total - 1));

  if (isFirst) {
    return {
      opacityInput: [0, Math.max(0, nextBoundary - fade), nextBoundary],
      opacityOutput: [1, 1, 0],
      scaleInput: [0, nextBoundary],
      chapterOpacityInput: [0, Math.max(0, nextBoundary - fade), nextBoundary],
      chapterOpacityOutput: [1, 1, 0.38],
      isFirst,
      isLast,
    };
  }

  if (isLast) {
    return {
      opacityInput: [prevBoundary, Math.min(1, prevBoundary + fade), 1],
      opacityOutput: [0, 1, 1],
      scaleInput: [prevBoundary, Math.min(1, prevBoundary + fade), 1],
      chapterOpacityInput: [prevBoundary, Math.min(1, prevBoundary + fade), 1],
      chapterOpacityOutput: [0.38, 1, 1],
      isFirst,
      isLast,
    };
  }

  return {
    opacityInput: [
      prevBoundary,
      prevBoundary + fade,
      nextBoundary - fade,
      nextBoundary,
    ],
    opacityOutput: [0, 1, 1, 0],
    scaleInput: [
      prevBoundary,
      prevBoundary + fade,
      nextBoundary - fade,
      nextBoundary,
    ],
    chapterOpacityInput: [
      prevBoundary,
      prevBoundary + fade,
      nextBoundary - fade,
      nextBoundary,
    ],
    chapterOpacityOutput: [0.38, 1, 1, 0.38],
    isFirst,
    isLast,
  };
}

function SceneMediaLayer({
  chapter,
  index,
  total,
  progress,
  maxZoom,
  enterZoom,
  exitZoom,
  aspectClass,
}: SceneLayerProps) {
  const { opacityInput, opacityOutput, scaleInput, isFirst, isLast } =
    getSceneBreakpoints(index, total);

  const opacity = useTransform(progress, opacityInput, opacityOutput);
  const scale = useTransform(
    progress,
    scaleInput,
    total <= 1
      ? [1, maxZoom]
      : isFirst
        ? [1, maxZoom]
        : isLast
          ? [enterZoom, 1, maxZoom]
          : [enterZoom, 1, maxZoom, exitZoom],
  );

  return (
    <motion.div
      style={{ opacity, scale }}
      className="absolute inset-0 will-change-transform"
    >
      <PlaceholderFrame
        shotId={chapter.media.shotId}
        aspectRatio={chapter.media.aspectRatio}
        subject={chapter.media.subject}
        aspectClass={`${aspectClass} h-full w-full`}
        sizes="(min-width: 1024px) 55vw, 100vw"
        priority={index === 0}
        loading="eager"
        variant="stage"
        frameless
      />
    </motion.div>
  );
}

interface SceneCaptionLabelProps {
  chapter: WalkthroughChapter;
  index: number;
  total: number;
  progress: MotionValue<number>;
}

function SceneCaptionLabel({
  chapter,
  index,
  total,
  progress,
}: SceneCaptionLabelProps) {
  const { opacityInput, opacityOutput } = getSceneBreakpoints(index, total);
  const opacity = useTransform(progress, opacityInput, opacityOutput);
  const totalPadded = String(total).padStart(2, "0");

  return (
    <motion.div
      style={{ opacity }}
      className="absolute inset-0 flex items-center justify-between gap-3"
    >
      <span className="font-mono text-xs font-medium text-brand tabular-nums">
        {chapter.sceneNumber} / {totalPadded} · {chapter.timeLabel}
      </span>
      <span className="truncate text-xs font-medium text-ink-muted">
        {chapter.title}
      </span>
    </motion.div>
  );
}

interface StageFrameProps {
  chapters: readonly WalkthroughChapter[];
  progress: MotionValue<number>;
  maxZoom: number;
  enterZoom: number;
  exitZoom: number;
  aspectClass: string;
}

function WalkthroughStageFrame({
  chapters,
  progress,
  maxZoom,
  enterZoom,
  exitZoom,
  aspectClass,
}: StageFrameProps) {
  return (
    <div
      aria-hidden="true"
      className="overflow-hidden rounded-[8px] border border-border bg-surface"
    >
      <div
        className={`relative overflow-hidden bg-surface-subtle ${aspectClass}`}
      >
        {chapters.map((chapter, index) => (
          <SceneMediaLayer
            key={chapter.id}
            chapter={chapter}
            index={index}
            total={chapters.length}
            progress={progress}
            maxZoom={maxZoom}
            enterZoom={enterZoom}
            exitZoom={exitZoom}
            aspectClass={aspectClass}
          />
        ))}
      </div>

      {/* Solid white footer progress rail below the media frame (zero text over photos) */}
      <div className="border-t border-border bg-surface px-4 py-3">
        <div className="relative h-5">
          {chapters.map((chapter, index) => (
            <SceneCaptionLabel
              key={chapter.id}
              chapter={chapter}
              index={index}
              total={chapters.length}
              progress={progress}
            />
          ))}
        </div>
        <div
          aria-hidden="true"
          className="mt-2.5 h-[2px] w-full overflow-hidden bg-border"
        >
          <motion.div
            style={{ scaleX: progress }}
            className="h-full origin-left bg-brand"
          />
        </div>
      </div>
    </div>
  );
}

function ChapterCardContent({
  chapter,
  total,
}: {
  chapter: WalkthroughChapter;
  total: number;
}) {
  const totalPadded = String(total).padStart(2, "0");

  return (
    <>
      <div className="flex items-center gap-3 font-mono text-xs font-medium text-brand tabular-nums">
        <span className="rounded-[4px] bg-brand-soft px-2 py-0.5">
          {chapter.timeLabel}
        </span>
        <span className="text-ink-subtle">
          Babak {chapter.sceneNumber} dari {totalPadded}
        </span>
      </div>

      <h3 className="mt-4 font-serif text-2xl font-medium tracking-[-0.02em] text-ink sm:text-3xl">
        {chapter.title}
      </h3>

      <p className="mt-3 max-w-[54ch] text-base leading-[1.65] text-ink-muted">
        {chapter.description}
      </p>

      <ul className="mt-5 space-y-2.5 border-t border-border pt-5">
        {chapter.highlights.map((item) => (
          <li
            key={item}
            className="flex items-start gap-2.5 text-sm leading-relaxed text-ink"
          >
            <CheckCircle
              size={18}
              weight="regular"
              className="mt-0.5 shrink-0 text-brand"
              aria-hidden="true"
            />
            <span>{item}</span>
          </li>
        ))}
      </ul>
    </>
  );
}

function StaticChapterCard({
  chapter,
  total,
}: {
  chapter: WalkthroughChapter;
  total: number;
}) {
  return (
    <article className="rounded-[8px] border border-border bg-surface p-6 sm:p-8 lg:flex lg:min-h-[65dvh] lg:flex-col lg:justify-center lg:border-0 lg:bg-transparent lg:p-0 lg:py-16">
      <ChapterCardContent chapter={chapter} total={total} />
    </article>
  );
}

function ScrollChapterCard({
  chapter,
  index,
  total,
  progress,
}: {
  chapter: WalkthroughChapter;
  index: number;
  total: number;
  progress: MotionValue<number>;
}) {
  const { chapterOpacityInput, chapterOpacityOutput } = getSceneBreakpoints(
    index,
    total,
  );
  const desktopOpacity = useTransform(
    progress,
    chapterOpacityInput,
    chapterOpacityOutput,
  );

  return (
    <article className="rounded-[8px] border border-border bg-surface p-6 sm:p-8 lg:flex lg:min-h-[65dvh] lg:flex-col lg:justify-center lg:border-0 lg:bg-transparent lg:p-0 lg:py-16">
      {/* Mobile keeps crisp full opacity for easy touch reading; desktop dims inactive chapters subtly */}
      <div className="lg:hidden">
        <ChapterCardContent chapter={chapter} total={total} />
      </div>
      <motion.div
        style={{ opacity: desktopOpacity }}
        className="hidden lg:block"
      >
        <ChapterCardContent chapter={chapter} total={total} />
      </motion.div>
    </article>
  );
}

function ScrollWalkthrough({
  chapters,
}: {
  chapters: readonly WalkthroughChapter[];
}) {
  const containerRef = useRef<HTMLDivElement>(null);

  const { scrollYProgress } = useScroll({
    target: containerRef,
    offset: ["start start", "end end"],
  });

  const smoothProgress = useSpring(scrollYProgress, {
    stiffness: 120,
    damping: 24,
    mass: 0.2,
  });

  return (
    <div ref={containerRef} className="relative mt-10 lg:mt-14">
      {/* Mobile compact sticky top media stage (< lg) */}
      <div className="sticky top-[72px] z-20 -mx-4 bg-canvas px-4 pt-2 pb-4 sm:-mx-6 sm:px-6 lg:hidden">
        <WalkthroughStageFrame
          chapters={chapters}
          progress={smoothProgress}
          maxZoom={1.05}
          enterZoom={1.03}
          exitZoom={1.01}
          aspectClass="aspect-[16/10]"
        />
      </div>

      <div className="grid grid-cols-1 gap-6 lg:grid-cols-12 lg:gap-12">
        {/* Story narrative blocks */}
        <div className="space-y-6 pb-4 lg:col-span-5 lg:space-y-0 lg:divide-y lg:divide-border lg:pb-0">
          {chapters.map((chapter, index) => (
            <ScrollChapterCard
              key={chapter.id}
              chapter={chapter}
              index={index}
              total={chapters.length}
              progress={smoothProgress}
            />
          ))}
        </div>

        {/* Desktop split sticky editorial stage (>= lg) */}
        <div className="hidden lg:col-span-7 lg:block">
          <div className="sticky top-24">
            <WalkthroughStageFrame
              chapters={chapters}
              progress={smoothProgress}
              maxZoom={1.1}
              enterZoom={1.06}
              exitZoom={1.02}
              aspectClass="aspect-[4/3]"
            />
          </div>
        </div>
      </div>
    </div>
  );
}

export function CampusWalkthroughStory({
  title,
  subtitle,
  chapters,
}: CampusWalkthroughStoryProps) {
  const prefersReducedMotion = useReducedMotion();

  if (chapters.length === 0) {
    return null;
  }

  return (
    <section
      aria-labelledby="walkthrough-heading"
      className="border-y border-border bg-canvas py-20 lg:py-28"
    >
      <Container>
        {/* Vertical stacked header (no split-header bloat) */}
        <div className="max-w-2xl">
          <h2
            id="walkthrough-heading"
            className="font-serif text-3xl font-medium tracking-[-0.02em] text-ink md:text-4xl"
          >
            {title}
          </h2>
          <p className="mt-4 max-w-[65ch] text-base leading-[1.65] text-ink-muted">
            {subtitle}
          </p>
        </div>

        {prefersReducedMotion ? (
          <div className="mt-12 space-y-12">
            {chapters.map((chapter) => (
              <div
                key={chapter.id}
                className="grid grid-cols-1 items-center gap-6 lg:grid-cols-12 lg:gap-10"
              >
                <div className="lg:col-span-5">
                  <StaticChapterCard
                    chapter={chapter}
                    total={chapters.length}
                  />
                </div>
                <div className="lg:col-span-7">
                  <PlaceholderFrame
                    shotId={chapter.media.shotId}
                    aspectRatio={chapter.media.aspectRatio}
                    subject={chapter.media.subject}
                    aspectClass="aspect-[4/3]"
                    sizes="(min-width: 1024px) 55vw, 100vw"
                    variant="stage"
                  />
                </div>
              </div>
            ))}
          </div>
        ) : (
          <ScrollWalkthrough chapters={chapters} />
        )}
      </Container>
    </section>
  );
}
