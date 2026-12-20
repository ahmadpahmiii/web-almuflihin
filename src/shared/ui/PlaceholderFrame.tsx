import { Camera } from "@phosphor-icons/react/dist/ssr";

export interface PlaceholderFrameProps {
  shotId: string;
  aspectRatio: string;
  subject: string;
  aspectClass?: string;
  className?: string;
  variant?: "default" | "stage";
  frameless?: boolean;
}

export function PlaceholderFrame({
  shotId,
  aspectRatio,
  subject,
  aspectClass = "aspect-[4/3]",
  className = "",
  variant = "default",
  frameless = false,
}: PlaceholderFrameProps) {
  const isStage = variant === "stage";
  const frameClasses = frameless ? "" : "rounded-[8px] border border-border";

  return (
    <div
      role="img"
      aria-label={`${shotId}: ${subject}`}
      className={`relative overflow-hidden bg-surface-subtle ${frameClasses} ${aspectClass} ${className}`.trim()}
    >
      {/* Subtle architectural inset border and corner ticks for visual framing & zoom clarity */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-3 rounded-[4px] border border-border/80"
      />
      <span
        aria-hidden="true"
        className="pointer-events-none absolute top-3 left-3 h-3 w-3 border-t-2 border-l-2 border-brand/35"
      />
      <span
        aria-hidden="true"
        className="pointer-events-none absolute top-3 right-3 h-3 w-3 border-t-2 border-r-2 border-brand/35"
      />
      <span
        aria-hidden="true"
        className="pointer-events-none absolute bottom-3 left-3 h-3 w-3 border-b-2 border-l-2 border-brand/35"
      />
      <span
        aria-hidden="true"
        className="pointer-events-none absolute right-3 bottom-3 h-3 w-3 border-r-2 border-b-2 border-brand/35"
      />

      {/* Architectural center guide */}
      <div className="relative z-10 flex h-full w-full flex-col items-center justify-center p-6 text-center sm:p-8">
        <div className="mb-3 flex h-10 w-10 items-center justify-center rounded-[6px] border border-border-strong bg-surface text-brand">
          <Camera size={20} weight="regular" aria-hidden="true" />
        </div>

        <div className="flex flex-wrap items-center justify-center gap-2">
          <span className="rounded-[4px] bg-brand-soft px-2 py-0.5 font-mono text-xs font-medium text-brand">
            {shotId}
          </span>
          <span className="font-mono text-xs text-ink-subtle tabular-nums">
            {aspectRatio}
          </span>
        </div>

        <p
          className={`mt-3 max-w-[38ch] text-ink-muted ${
            isStage
              ? "text-sm leading-relaxed sm:text-base"
              : "text-xs leading-relaxed sm:text-sm"
          }`}
        >
          {subject}
        </p>
      </div>
    </div>
  );
}
