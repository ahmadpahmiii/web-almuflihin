"use client";

import { motion, useReducedMotion } from "motion/react";
import { DURATION_FOCAL, EASE_MONUMENT, VIEWPORT_ONCE } from "./tokens";

interface AnimatedRuleProps {
  className?: string;
  delay?: number;
}

/**
 * Architectural 1px hairline divider that draws cleanly from left to right on scroll entry.
 */
export function AnimatedRule({ className = "", delay = 0 }: AnimatedRuleProps) {
  const prefersReducedMotion = useReducedMotion();

  if (prefersReducedMotion) {
    return (
      <div
        aria-hidden="true"
        className={`h-px w-full bg-border ${className}`.trim()}
      />
    );
  }

  return (
    <motion.div
      aria-hidden="true"
      initial={{ scaleX: 0 }}
      whileInView={{ scaleX: 1 }}
      viewport={VIEWPORT_ONCE}
      transition={{
        duration: DURATION_FOCAL,
        delay,
        ease: EASE_MONUMENT,
      }}
      className={`h-px w-full origin-left bg-border ${className}`.trim()}
    />
  );
}
