"use client";

import { CheckCircle, Eye, FilePdf } from "@phosphor-icons/react";
import { useState } from "react";
import { Button, ButtonLink } from "@/shared/ui/Button";
import { LightboxModal } from "@/shared/ui/LightboxModal";
import { PlaceholderFrame } from "@/shared/ui/PlaceholderFrame";
import type { PsbBrochureMedia } from "../domain/types";

interface BrochureCardProps {
  academicYear: string;
  highlights: readonly string[];
  pdfUrl?: string;
  pdfLabel: string;
  pngUrl?: string;
  pngLabel: string;
  media: PsbBrochureMedia;
}

export function BrochureCard({
  academicYear,
  highlights,
  pdfUrl,
  pdfLabel,
  pngUrl,
  pngLabel,
  media,
}: BrochureCardProps) {
  const [previewOpen, setPreviewOpen] = useState(false);
  const [pdfNotice, setPdfNotice] = useState(false);
  const resolvedPngUrl = pngUrl ?? media.imageUrl;

  return (
    <div className="grid grid-cols-1 items-center gap-8 rounded-[8px] border border-border bg-surface p-6 sm:p-8 lg:grid-cols-12">
      <div className="mx-auto w-full max-w-[260px] lg:col-span-4 lg:max-w-none">
        <button
          type="button"
          onClick={() => setPreviewOpen(true)}
          aria-label="Lihat pratinjau brosur resmi PSB"
          className="group block w-full rounded-[8px] text-left focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand"
        >
          <PlaceholderFrame
            shotId={media.shotId}
            aspectRatio={media.aspectRatio}
            subject={media.subject}
            src={media.imageUrl}
            objectPosition={media.objectPosition}
            sizes="(min-width: 1024px) 360px, 260px"
            aspectClass="aspect-[3/4]"
            className="transition-colors group-hover:border-brand/50"
          />
        </button>
      </div>

      <div className="lg:col-span-8">
        <p className="font-mono text-xs text-brand">
          BROSUR-PDF · BROSUR-PNG · TA {academicYear}
        </p>
        <h3 className="mt-2 font-serif text-2xl font-medium text-ink sm:text-3xl">
          Brosur Resmi PSB Al-Muflihin
        </h3>
        <p className="mt-3 max-w-[58ch] text-sm leading-[1.65] text-ink-muted sm:text-base">
          Simpan panduan lengkap pendaftaran santri baru untuk dibaca bersama
          keluarga atau dicetak sebelum jadwal tes seleksi.
        </p>

        <ul className="mt-5 space-y-2.5">
          {highlights.map((item) => (
            <li
              key={item}
              className="flex items-start gap-2.5 text-sm leading-relaxed text-ink"
            >
              <CheckCircle
                size={18}
                weight="regular"
                className="mt-0.5 shrink-0 text-brand"
                aria-hidden="true"
              />
              <span>{item}</span>
            </li>
          ))}
        </ul>

        <div className="mt-7 flex flex-wrap gap-3">
          {pdfUrl ? (
            <ButtonLink href={pdfUrl} external variant="primary" size="md">
              <FilePdf size={18} weight="regular" aria-hidden="true" />
              <span>{pdfLabel}</span>
            </ButtonLink>
          ) : (
            <Button
              type="button"
              variant="primary"
              size="md"
              onClick={() => setPdfNotice(true)}
            >
              <FilePdf size={18} weight="regular" aria-hidden="true" />
              <span>{pdfLabel}</span>
            </Button>
          )}
          <Button
            type="button"
            variant="secondary"
            size="md"
            onClick={() => setPreviewOpen(true)}
          >
            <Eye size={18} weight="regular" aria-hidden="true" />
            <span>{pngLabel}</span>
          </Button>
        </div>

        {pdfNotice && !pdfUrl ? (
          <p
            role="status"
            className="mt-4 rounded-[6px] border border-border bg-surface-subtle px-4 py-3 text-xs leading-relaxed text-ink-muted"
          >
            Berkas brosur PDF siap cetak sedang diperbarui oleh Panitia PSB.
            Anda dapat melihat pratinjau brosur resmi atau menghubungi WhatsApp
            Panitia PSB untuk salinan terbaru.
          </p>
        ) : null}
      </div>

      <LightboxModal
        isOpen={previewOpen}
        onClose={() => setPreviewOpen(false)}
        title={`Brosur Resmi PSB TA ${academicYear}`}
        footer={
          resolvedPngUrl ? (
            <div className="flex flex-wrap items-center justify-between gap-3">
              <p className="text-xs text-ink-muted">
                Pratinjau Brosur Resmi PSB Tahun Ajaran {academicYear}.
              </p>
              <ButtonLink
                href={resolvedPngUrl}
                external
                variant="secondary"
                size="sm"
              >
                <span>Buka Gambar Resolusi Tinggi</span>
              </ButtonLink>
            </div>
          ) : (
            <p className="text-xs text-ink-muted">
              Slot aset BROSUR-PNG (resolusi tinggi) siap digantikan dengan
              berkas brosur resmi Pondok Pesantren Al-Muflihin.
            </p>
          )
        }
      >
        <div className="mx-auto max-w-md">
          <PlaceholderFrame
            shotId={media.shotId}
            aspectRatio={media.aspectRatio}
            subject={media.subject}
            src={media.imageUrl}
            objectPosition={media.objectPosition}
            sizes="(min-width: 640px) 448px, 90vw"
            aspectClass="aspect-[3/4]"
            variant="stage"
          />
        </div>
      </LightboxModal>
    </div>
  );
}
