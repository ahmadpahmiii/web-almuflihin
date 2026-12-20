import type { ReactNode } from "react";

export type BadgeTone = "neutral" | "brand" | "open" | "warn" | "error";

const TONE_CLASSES: Record<BadgeTone, string> = {
  neutral: "bg-surface-subtle text-ink-muted border border-border",
  brand: "bg-brand-soft text-brand border border-brand/15",
  open: "bg-status-open-bg text-status-open-fg border border-brand/15",
  warn: "bg-status-warn-bg text-status-warn-fg border border-status-warn-fg/20",
  error:
    "bg-status-error-bg text-status-error-fg border border-status-error-fg/20",
};

export interface BadgeProps {
  children: ReactNode;
  tone?: BadgeTone;
  className?: string;
}

export function Badge({
  children,
  tone = "neutral",
  className = "",
}: BadgeProps) {
  return (
    <span
      className={`inline-flex items-center gap-1.5 rounded-full px-2.5 py-0.5 text-xs font-medium leading-5 ${TONE_CLASSES[tone]} ${className}`.trim()}
    >
      {children}
    </span>
  );
}
