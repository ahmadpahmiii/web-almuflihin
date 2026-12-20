import { Camera } from "@phosphor-icons/react/dist/ssr";
import Image from "next/image";
import { getTempMediaAsset } from "@/data/mock/tempMedia";

export interface PlaceholderFrameProps {
  shotId: string;
  aspectRatio: string;
  subject: string;
  aspectClass?: string;
  className?: string;
  variant?: "default" | "stage";
  frameless?: boolean;
  src?: string;
  objectPosition?: string;
  priority?: boolean;
  loading?: "eager" | "lazy";
  sizes?: string;
  hoverZoom?: boolean;
}

export function PlaceholderFrame({
  shotId,
  aspectRatio,
  subject,
  aspectClass = "aspect-[4/3]",
  className = "",
  variant = "default",
  frameless = false,
  src,
  objectPosition,
  priority = false,
  loading,
  sizes,
  hoverZoom = false,
}: PlaceholderFrameProps) {
  const isStage = variant === "stage";
  const frameClasses = frameless ? "" : "rounded-[8px] border border-border";
  const tempAsset = getTempMediaAsset(shotId);
  const resolvedSrc = src ?? tempAsset?.src ?? null;
  const resolvedObjectPosition =
    objectPosition ?? tempAsset?.objectPosition ?? "50% 50%";
  const resolvedSizes =
    sizes ??
    (isStage
      ? "(min-width: 1280px) 640px, (min-width: 1024px) 50vw, 100vw"
      : "(min-width: 1280px) 380px, (min-width: 1024px) 31vw, (min-width: 640px) 46vw, 94vw");

  if (resolvedSrc) {
    return (
      <div
        data-shot-id={shotId}
        className={`relative overflow-hidden bg-surface-subtle ${frameClasses} ${aspectClass} ${className}`.trim()}
      >
        <Image
          src={resolvedSrc}
          alt={subject}
          fill
          priority={priority}
          loading={priority ? undefined : loading}
          sizes={resolvedSizes}
          style={{ objectPosition: resolvedObjectPosition }}
          className={`object-cover ${
            hoverZoom
              ? "transition-transform duration-500 ease-[cubic-bezier(0.16,1,0.3,1)] group-hover:scale-[1.03]"
              : ""
          }`.trim()}
        />
      </div>
    );
  }

  return (
    <div
      role="img"
      data-shot-id={shotId}
      aria-label={`${shotId}: ${subject}`}
      className={`relative overflow-hidden bg-surface-subtle ${frameClasses} ${aspectClass} ${className}`.trim()}
    >
      {/* Architectural fallback when a media slot has no temporary or Sanity image yet */}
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
