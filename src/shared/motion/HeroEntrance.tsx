"use client";

import { motion, useReducedMotion } from "motion/react";
import type { ReactNode } from "react";
import { DURATION_FOCAL, EASE_MONUMENT } from "./tokens";

interface HeroItemProps {
  children: ReactNode;
  delay?: number;
  className?: string;
}

/**
 * Coordinated above-the-fold editorial entrance (Kinfolk / Stripe motion restraint):
 * gentle upward settle with exponential deceleration, zero layout shift.
 */
export function HeroEntranceItem({
  children,
  delay = 0,
  className = "",
}: HeroItemProps) {
  const prefersReducedMotion = useReducedMotion();

  if (prefersReducedMotion) {
    return <div className={className}>{children}</div>;
  }

  return (
    <motion.div
      initial={{ opacity: 0, y: 12 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{
        duration: DURATION_FOCAL,
        delay,
        ease: EASE_MONUMENT,
      }}
      className={className}
    >
      {children}
    </motion.div>
  );
}
