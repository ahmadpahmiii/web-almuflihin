"use client";

import { ArrowSquareOut, Play } from "@phosphor-icons/react";
import { useState } from "react";
import { formatWibShortDate } from "@/shared/lib/formatters";
import { Badge } from "@/shared/ui/Badge";
import { PlaceholderFrame } from "@/shared/ui/PlaceholderFrame";
import type { GaleriVideo } from "../domain/types";

interface YouTubePosterFacadeProps {
  video: GaleriVideo;
}

export function YouTubePosterFacade({ video }: YouTubePosterFacadeProps) {
  const [isLoaded, setIsLoaded] = useState(false);

  return (
    <article className="flex h-full flex-col rounded-[8px] border border-border bg-surface p-5">
      <div className="relative aspect-[16/9] w-full overflow-hidden rounded-[8px] border border-border bg-surface-subtle">
        {isLoaded ? (
          <iframe
            src={`https://www.youtube-nocookie.com/embed/${encodeURIComponent(video.youtubeId)}?autoplay=1&rel=0`}
            title={video.title}
            allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
            allowFullScreen
            referrerPolicy="strict-origin-when-cross-origin"
            className="h-full w-full border-0"
          />
        ) : (
          <button
            type="button"
            onClick={() => setIsLoaded(true)}
            aria-label={`Putar video: ${video.title}`}
            className="group relative block h-full w-full text-left focus-visible:outline-2 focus-visible:outline-offset-[-2px] focus-visible:outline-brand"
          >
            <PlaceholderFrame
              shotId={video.thumbnail.shotId}
              aspectRatio={video.thumbnail.aspectRatio}
              subject={video.thumbnail.subject}
              src={video.thumbnail.imageUrl}
              objectPosition={video.thumbnail.objectPosition}
              sizes="(min-width: 1280px) 580px, (min-width: 1024px) 46vw, 94vw"
              aspectClass="aspect-[16/9] h-full w-full"
              hoverZoom
              frameless
            />
            <span
              aria-hidden="true"
              className="absolute right-4 bottom-4 inline-flex h-12 w-12 items-center justify-center rounded-[6px] border border-brand/20 bg-brand text-white transition-transform duration-150 group-hover:bg-brand-hover group-active:scale-[0.98]"
            >
              <Play size={22} weight="regular" />
            </span>
          </button>
        )}
      </div>

      <div className="mt-5 flex flex-wrap items-center gap-2">
        <Badge tone="brand">{video.category}</Badge>
        <span className="font-mono text-xs text-ink-subtle tabular-nums">
          Durasi {video.duration}
        </span>
        <span className="font-mono text-xs text-ink-subtle tabular-nums">
          {formatWibShortDate(video.capturedAt)}
        </span>
      </div>

      <h3 className="mt-3 font-serif text-xl font-medium leading-snug text-ink">
        {video.title}
      </h3>

      <p className="mt-2 flex-1 text-sm leading-relaxed text-ink-muted">
        {video.description}
      </p>

      <div className="mt-4 border-t border-border pt-3">
        <a
          href={video.youtubeUrl}
          target="_blank"
          rel="noopener noreferrer"
          className="inline-flex items-center gap-1.5 text-sm font-medium text-brand hover:underline"
        >
          <span>Tonton di YouTube</span>
          <ArrowSquareOut size={15} weight="regular" aria-hidden="true" />
        </a>
      </div>
    </article>
  );
}
