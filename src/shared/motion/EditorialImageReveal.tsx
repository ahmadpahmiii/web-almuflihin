"use client";

import { motion, useReducedMotion } from "motion/react";
import type { ReactNode } from "react";
import { DURATION_FOCAL, EASE_MONUMENT, VIEWPORT_ONCE } from "./tokens";

interface EditorialImageRevealProps {
  children: ReactNode;
  className?: string;
  delay?: number;
  immediate?: boolean;
}

/**
 * Architectural monograph image reveal (inspired by Foster + Partners / Kinfolk):
 * subtly unveils the frame from a crisp horizontal mask while settling from 1.05x to 1.0x.
 */
export function EditorialImageReveal({
  children,
  className = "",
  delay = 0,
  immediate = false,
}: EditorialImageRevealProps) {
  const prefersReducedMotion = useReducedMotion();

  if (prefersReducedMotion) {
    return <div className={className}>{children}</div>;
  }

  const transition = {
    duration: DURATION_FOCAL,
    delay,
    ease: EASE_MONUMENT,
  };

  if (immediate) {
    return (
      <motion.div
        initial={{
          opacity: 0.01,
          clipPath: "inset(4% 0% 0% 0% round 8px)",
          scale: 1.03,
        }}
        animate={{
          opacity: 1,
          clipPath: "inset(0% 0% 0% 0% round 8px)",
          scale: 1,
        }}
        transition={transition}
        className={className}
      >
        {children}
      </motion.div>
    );
  }

  return (
    <motion.div
      initial={{
        opacity: 0.01,
        clipPath: "inset(5% 0% 0% 0% round 8px)",
        scale: 1.03,
      }}
      whileInView={{
        opacity: 1,
        clipPath: "inset(0% 0% 0% 0% round 8px)",
        scale: 1,
      }}
      viewport={VIEWPORT_ONCE}
      transition={transition}
      className={className}
    >
      {children}
    </motion.div>
  );
}
