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
      className="relative z-[41] border-b border-white/15 bg-brand text-white"
    >
      <Container className="flex min-h-9 items-center justify-between gap-2.5 py-1.5 text-xs sm:text-[13px]">
        <div className="flex min-w-0 items-center gap-2">
          <MegaphoneSimple
            size={15}
            weight="regular"
            className="hidden shrink-0 text-[#DCECE4] sm:inline-block"
            aria-hidden="true"
          />
          <p className="truncate font-medium text-white/95">{message}</p>
          {ctaLabel && ctaHref ? (
            <Link
              href={ctaHref}
              className="inline-flex shrink-0 items-center gap-1 font-semibold text-white underline decoration-white/45 underline-offset-4 transition-colors hover:text-[#DCECE4]"
            >
              <span>{ctaLabel}</span>
              <ArrowRight size={13} weight="regular" aria-hidden="true" />
            </Link>
          ) : null}
        </div>

        <button
          type="button"
          onClick={() => setDismissed(true)}
          aria-label="Tutup pengumuman"
          className="inline-flex h-6 w-6 shrink-0 items-center justify-center rounded-[6px] text-white/85 transition-colors hover:bg-white/15 hover:text-white active:scale-[0.98]"
        >
          <X size={14} weight="regular" aria-hidden="true" />
        </button>
      </Container>
    </section>
  );
}
