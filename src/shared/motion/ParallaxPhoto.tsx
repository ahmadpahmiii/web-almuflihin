"use client";

import {
  motion,
  useReducedMotion,
  useScroll,
  useTransform,
} from "motion/react";
import { type ReactNode, useRef } from "react";

interface ParallaxPhotoProps {
  children: ReactNode;
  className?: string;
  amplitudePercent?: number;
}

function ActiveParallax({
  children,
  className = "",
  amplitudePercent = 4,
}: ParallaxPhotoProps) {
  const containerRef = useRef<HTMLDivElement>(null);
  const { scrollYProgress } = useScroll({
    target: containerRef,
    offset: ["start end", "end start"],
  });

  const y = useTransform(
    scrollYProgress,
    [0, 1],
    [`-${amplitudePercent}%`, `${amplitudePercent}%`],
  );

  return (
    <div
      ref={containerRef}
      className={`overflow-hidden rounded-[8px] border border-border ${className}`.trim()}
    >
      <motion.div
        style={{ y, scale: 1 + (amplitudePercent * 2.2) / 100 }}
        className="h-full w-full will-change-transform"
      >
        {children}
      </motion.div>
    </div>
  );
}

/**
 * Restrained architectural parallax frame: pure GPU transform inside a stationary border mask.
 */
export function ParallaxPhoto({
  children,
  className = "",
  amplitudePercent = 4,
}: ParallaxPhotoProps) {
  const prefersReducedMotion = useReducedMotion();

  if (prefersReducedMotion) {
    return (
      <div
        className={`overflow-hidden rounded-[8px] border border-border ${className}`.trim()}
      >
        {children}
      </div>
    );
  }

  return (
    <ActiveParallax className={className} amplitudePercent={amplitudePercent}>
      {children}
    </ActiveParallax>
  );
}
