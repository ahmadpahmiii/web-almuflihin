import { Notebook } from "@phosphor-icons/react/dist/ssr";
import type { ReactNode } from "react";

export interface EmptyStateProps {
  title: string;
  description: string;
  action?: ReactNode;
  className?: string;
}

export function EmptyState({
  title,
  description,
  action,
  className = "",
}: EmptyStateProps) {
  return (
    <div
      className={`flex flex-col items-center justify-center rounded-[8px] border border-border bg-surface px-6 py-12 text-center ${className}`.trim()}
    >
      <div className="mb-4 flex h-11 w-11 items-center justify-center rounded-[6px] border border-border bg-surface-subtle text-brand">
        <Notebook size={22} weight="regular" aria-hidden="true" />
      </div>
      <h3 className="font-serif text-xl font-medium text-ink">{title}</h3>
      <p className="mt-2 max-w-[46ch] text-sm leading-relaxed text-ink-muted">
        {description}
      </p>
      {action ? <div className="mt-5">{action}</div> : null}
    </div>
  );
}
