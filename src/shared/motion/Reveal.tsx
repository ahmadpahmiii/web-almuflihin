"use client";

import { motion, useReducedMotion } from "motion/react";
import type { ReactNode } from "react";
import {
  DURATION_REVEAL,
  EASE_EDITORIAL,
  REVEAL_TRAVEL_Y,
  VIEWPORT_ONCE,
} from "./tokens";

interface RevealProps {
  children: ReactNode;
  className?: string;
  delay?: number;
  y?: number;
}

export function Reveal({
  children,
  className,
  delay = 0,
  y = REVEAL_TRAVEL_Y,
}: RevealProps) {
  const prefersReducedMotion = useReducedMotion();

  if (prefersReducedMotion) {
    return <div className={className}>{children}</div>;
  }

  return (
    <motion.div
      className={className}
      initial={{ opacity: 0, y }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={VIEWPORT_ONCE}
      transition={{
        duration: DURATION_REVEAL,
        delay,
        ease: EASE_EDITORIAL,
      }}
    >
      {children}
    </motion.div>
  );
}
