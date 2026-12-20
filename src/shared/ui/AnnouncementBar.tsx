"use client";

import { ArrowRight, MegaphoneSimple, X } from "@phosphor-icons/react";
import Link from "next/link";
import { useState } from "react";
import { isAnnouncementActive } from "@/shared/lib/formatters";
import { Container } from "./Container";

export interface AnnouncementBarProps {
  isActive: boolean;
  message: string;
  ctaLabel?: string;
  ctaHref?: string;
  expiresAt?: string;
}

export function AnnouncementBar({
  isActive,
  message,
  ctaLabel,
  ctaHref,
  expiresAt,
}: AnnouncementBarProps) {
  const [dismissed, setDismissed] = useState(false);

  if (dismissed || !isAnnouncementActive({ isActive, expiresAt })) {
    return null;
  }

  return (
    <section
      aria-label="Pengumuman penting"
      className="border-b border-brand/15 bg-brand-soft text-brand"
    >
      <Container className="flex min-h-10 items-center justify-between gap-3 py-2 text-xs sm:text-sm">
        <div className="flex min-w-0 items-center gap-2.5">
          <MegaphoneSimple
            size={16}
            weight="regular"
            className="shrink-0"
            aria-hidden="true"
          />
          <p className="truncate font-medium sm:whitespace-normal">{message}</p>
          {ctaLabel && ctaHref ? (
            <Link
              href={ctaHref}
              className="inline-flex shrink-0 items-center gap-1 font-semibold underline decoration-brand/40 underline-offset-4 transition-colors hover:text-brand-hover"
            >
              <span>{ctaLabel}</span>
              <ArrowRight size={14} weight="regular" aria-hidden="true" />
            </Link>
          ) : null}
        </div>

        <button
          type="button"
          onClick={() => setDismissed(true)}
          aria-label="Tutup pengumuman"
          className="inline-flex h-7 w-7 shrink-0 items-center justify-center rounded-[6px] text-brand transition-colors hover:bg-brand/10 active:scale-[0.98]"
        >
          <X size={15} weight="regular" aria-hidden="true" />
        </button>
      </Container>
    </section>
  );
}
