"use client";

import { animate, useInView, useReducedMotion } from "motion/react";
import { useEffect, useRef, useState } from "react";
import { EASE_MONUMENT } from "./tokens";

interface MetricCounterProps {
  value: string;
  className?: string;
}

function parseIndonesianNumber(raw: string): {
  numeric: number;
  hasGrouping: boolean;
} | null {
  const trimmed = raw.trim();
  if (!/^\d{1,3}(\.\d{3})*$|^\d+$/.test(trimmed)) {
    return null;
  }
  const hasGrouping = trimmed.includes(".");
  const numeric = Number.parseInt(trimmed.replaceAll(".", ""), 10);
  if (Number.isNaN(numeric)) {
    return null;
  }
  return { numeric, hasGrouping };
}

function formatIndonesianInteger(n: number, hasGrouping: boolean): string {
  if (!hasGrouping) {
    return String(Math.round(n));
  }
  return new Intl.NumberFormat("id-ID").format(Math.round(n));
}

/**
 * Tabular numeral count-up triggered once when the metric band enters viewport.
 * Renders the exact final number immediately on SSR and under prefers-reduced-motion.
 */
export function MetricCounter({ value, className = "" }: MetricCounterProps) {
  const ref = useRef<HTMLSpanElement>(null);
  const isInView = useInView(ref, { once: true, amount: 0.4 });
  const prefersReducedMotion = useReducedMotion();
  const parsed = parseIndonesianNumber(value);
  const [display, setDisplay] = useState(value);

  useEffect(() => {
    if (!parsed || prefersReducedMotion || !isInView) {
      return;
    }

    const { numeric, hasGrouping } = parsed;
    // Years (like 2003) gently rise from the decade start instead of 0 for dignified pacing.
    const startValue =
      !hasGrouping && numeric >= 1950 && numeric <= 2100
        ? Math.max(1980, numeric - 23)
        : 0;

    const controls = animate(startValue, numeric, {
      duration: 0.9,
      ease: EASE_MONUMENT,
      onUpdate: (latest) => {
        setDisplay(formatIndonesianInteger(latest, hasGrouping));
      },
    });

    return () => {
      controls.stop();
    };
  }, [isInView, parsed, prefersReducedMotion]);

  return (
    <span ref={ref} className={`tabular-nums ${className}`.trim()}>
      {display}
    </span>
  );
}
