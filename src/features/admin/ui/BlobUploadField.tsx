"use client";

import {
  ArrowSquareOut,
  FilePdf,
  Trash,
  UploadSimple,
  WarningCircle,
} from "@phosphor-icons/react";
import { upload } from "@vercel/blob/client";
import { type ChangeEvent, useEffect, useId, useRef, useState } from "react";
import {
  type BlobUploadKind,
  buildBlobPathname,
  isAllowedImageMime,
  isAllowedPdfMime,
  MAX_BLOB_UPLOAD_BYTES,
} from "@/features/admin/domain/blobConstants";
import { sanitizeHref, sanitizeMediaUrl } from "@/shared/lib/sanitizeWarta";

export interface BlobUploadFieldProps {
  id?: string;
  label: string;
  kind?: BlobUploadKind;
  value: string;
  onChange: (url: string) => void;
  objectPosition?: string;
  onObjectPositionChange?: (position: string) => void;
  helperText?: string;
  error?: string;
  disabled?: boolean;
  allowManualUrl?: boolean;
}

const OBJECT_POSITION_OPTIONS = [
  { value: "50% 50%", label: "Tengah (50% 50%)" },
  { value: "50% 25%", label: "Fokus Atas (50% 25%)" },
  { value: "50% 75%", label: "Fokus Bawah (50% 75%)" },
  { value: "25% 50%", label: "Fokus Kiri (25% 50%)" },
  { value: "75% 50%", label: "Fokus Kanan (75% 50%)" },
] as const;

export function BlobUploadField({
  id,
  label,
  kind = "image",
  value,
  onChange,
  objectPosition,
  onObjectPositionChange,
  helperText,
  error,
  disabled = false,
  allowManualUrl = true,
}: BlobUploadFieldProps) {
  const generatedId = useId();
  const fieldId = id ?? generatedId;
  const fileInputRef = useRef<HTMLInputElement>(null);

  const [uploading, setUploading] = useState(false);
  const [progress, setProgress] = useState(0);
  const [localError, setLocalError] = useState<string | null>(null);
  const [manualInput, setManualInput] = useState(value);

  useEffect(() => {
    setManualInput(value);
    setLocalError(null);
  }, [value]);

  const displayValue = value;
  const activeError = localError ?? error;

  const safeImagePreviewUrl =
    kind === "image" ? sanitizeMediaUrl(displayValue) : undefined;
  const safePdfPreviewUrl =
    kind === "pdf" ? sanitizeHref(displayValue) : undefined;

  async function handleFileSelect(event: ChangeEvent<HTMLInputElement>) {
    const file = event.target.files?.[0];
    event.target.value = "";
    if (!file) {
      return;
    }

    setLocalError(null);

    if (file.size > MAX_BLOB_UPLOAD_BYTES) {
      setLocalError("Ukuran berkas melebihi batas maksimal 8 MB.");
      return;
    }

    if (kind === "pdf") {
      if (!isAllowedPdfMime(file.type)) {
        setLocalError("Berkas brosur harus berformat PDF (application/pdf).");
        return;
      }
    } else if (!isAllowedImageMime(file.type)) {
      setLocalError("Format gambar harus JPG, PNG, WebP, atau AVIF.");
      return;
    }

    setUploading(true);
    setProgress(0);

    try {
      const pathname = buildBlobPathname(file.name, kind);
      const blob = await upload(pathname, file, {
        access: "public",
        handleUploadUrl: "/api/admin/upload",
        clientPayload: JSON.stringify({ kind }),
        onUploadProgress: (progressEvent) => {
          setProgress(Math.round(progressEvent.percentage));
        },
      });

      setManualInput(blob.url);
      onChange(blob.url);
    } catch (uploadError) {
      const message =
        uploadError instanceof Error
          ? uploadError.message
          : "Gagal mengunggah berkas ke Vercel Blob.";
      setLocalError(message);
    } finally {
      setUploading(false);
    }
  }

  function handleManualUrlChange(nextRaw: string) {
    setManualInput(nextRaw);
    const trimmed = nextRaw.trim();
    if (!trimmed) {
      setLocalError(null);
      onChange("");
      return;
    }

    const validUrl =
      kind === "pdf" ? sanitizeHref(trimmed) : sanitizeMediaUrl(trimmed);

    if (!validUrl) {
      setLocalError(
        kind === "pdf"
          ? "URL PDF harus berupa path internal (/...) atau tautan http(s) yang valid."
          : "URL gambar harus berupa path relatif (/...) atau URL Vercel Blob (https://*.public.blob.vercel-storage.com/...).",
      );
      return;
    }

    setLocalError(null);
    onChange(validUrl);
  }

  function handleClear() {
    setLocalError(null);
    setManualInput("");
    onChange("");
  }

  return (
    <div className="space-y-2">
      <div className="flex items-center justify-between gap-2">
        <label htmlFor={fieldId} className="text-sm font-medium text-ink">
          {label}
        </label>
        <span className="font-mono text-[11px] text-ink-subtle">
          {kind === "pdf" ? "PDF maks. 8 MB" : "JPG/PNG/WebP/AVIF maks. 8 MB"}
        </span>
      </div>

      <div className="rounded-[8px] border border-border bg-surface p-3.5">
        <div className="flex flex-wrap items-center gap-2.5">
          <input
            ref={fileInputRef}
            id={`${fieldId}-file`}
            type="file"
            accept={
              kind === "pdf"
                ? "application/pdf,.pdf"
                : "image/jpeg,image/png,image/webp,image/avif"
            }
            disabled={disabled || uploading}
            onChange={handleFileSelect}
            className="sr-only"
          />

          <button
            type="button"
            disabled={disabled || uploading}
            onClick={() => fileInputRef.current?.click()}
            className="inline-flex h-9 items-center gap-2 rounded-[6px] border border-border-strong bg-surface px-3 text-xs font-medium text-ink transition-[color,background-color,border-color,transform] duration-150 active:scale-[0.98] hover:border-brand hover:text-brand disabled:pointer-events-none disabled:opacity-50"
          >
            <UploadSimple size={16} weight="regular" aria-hidden="true" />
            <span>
              {uploading
                ? `Mengunggah (${progress}%)...`
                : kind === "pdf"
                  ? "Unggah PDF ke Blob"
                  : "Unggah Foto ke Blob"}
            </span>
          </button>

          {displayValue ? (
            <button
              type="button"
              disabled={disabled || uploading}
              onClick={handleClear}
              className="inline-flex h-9 items-center gap-1.5 rounded-[6px] border border-border bg-surface-subtle px-3 text-xs font-medium text-ink-muted transition-colors active:scale-[0.98] hover:text-status-error-fg disabled:pointer-events-none disabled:opacity-50"
            >
              <Trash size={15} weight="regular" aria-hidden="true" />
              <span>Hapus</span>
            </button>
          ) : null}
        </div>

        {uploading ? (
          <div className="mt-3 space-y-1.5">
            <div className="h-1.5 w-full overflow-hidden rounded-full bg-surface-subtle">
              <div
                className="h-full bg-brand transition-[width] duration-150"
                style={{ width: `${Math.max(8, progress)}%` }}
              />
            </div>
            <p className="font-mono text-[11px] text-ink-muted tabular-nums">
              Mengunggah langsung ke penyimpanan Blob: {progress}%
            </p>
          </div>
        ) : null}

        {kind === "image" && safeImagePreviewUrl ? (
          <div className="mt-3 flex flex-col gap-3 sm:flex-row sm:items-start">
            <div className="relative h-28 w-44 shrink-0 overflow-hidden rounded-[6px] border border-border bg-surface-subtle">
              {/* biome-ignore lint/performance/noImgElement: Preview langsung URL Blob atau path relatif pada panel admin */}
              <img
                src={safeImagePreviewUrl}
                alt={`Pratinjau ${label}`}
                className="h-full w-full object-cover"
                style={{
                  objectPosition: objectPosition || "50% 50%",
                }}
              />
            </div>

            {onObjectPositionChange ? (
              <div className="flex flex-1 flex-col gap-1.5">
                <label
                  htmlFor={`${fieldId}-position`}
                  className="text-xs font-medium text-ink-muted"
                >
                  Titik Fokus Foto (Object Position)
                </label>
                <select
                  id={`${fieldId}-position`}
                  disabled={disabled}
                  value={objectPosition ?? "50% 50%"}
                  onChange={(event) =>
                    onObjectPositionChange(event.target.value)
                  }
                  className="h-10 w-full rounded-[6px] border border-border-strong bg-surface px-3 text-xs text-ink focus:border-brand focus:outline-none disabled:bg-surface-subtle"
                >
                  {OBJECT_POSITION_OPTIONS.map((option) => (
                    <option key={option.value} value={option.value}>
                      {option.label}
                    </option>
                  ))}
                </select>
              </div>
            ) : null}
          </div>
        ) : null}

        {kind === "pdf" && safePdfPreviewUrl ? (
          <div className="mt-3 flex items-center justify-between gap-3 rounded-[6px] border border-border bg-surface-subtle px-3 py-2.5">
            <div className="flex min-w-0 items-center gap-2.5">
              <FilePdf
                size={20}
                weight="regular"
                aria-hidden="true"
                className="shrink-0 text-brand"
              />
              <span className="truncate font-mono text-xs text-ink">
                {safePdfPreviewUrl}
              </span>
            </div>
            <a
              href={safePdfPreviewUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex shrink-0 items-center gap-1 text-xs font-medium text-brand hover:underline"
            >
              <span>Buka PDF</span>
              <ArrowSquareOut size={14} weight="regular" aria-hidden="true" />
            </a>
          </div>
        ) : null}

        {allowManualUrl ? (
          <div className="mt-3 flex flex-col gap-1.5">
            <label
              htmlFor={fieldId}
              className="text-xs font-medium text-ink-muted"
            >
              URL Berkas (Blob atau path relatif)
            </label>
            <input
              id={fieldId}
              type="text"
              value={manualInput}
              onChange={(event) => handleManualUrlChange(event.target.value)}
              disabled={disabled || uploading}
              placeholder={
                kind === "pdf"
                  ? "/brosur-psb.pdf atau https://..."
                  : "/preview/foto.webp atau https://*.public.blob.vercel-storage.com/..."
              }
              className="h-10 w-full rounded-[6px] border border-border-strong bg-surface px-3 font-mono text-xs text-ink placeholder:text-ink-subtle focus:border-brand focus:outline-none disabled:bg-surface-subtle"
            />
          </div>
        ) : null}
      </div>

      {helperText ? (
        <p className="text-xs leading-relaxed text-ink-subtle">{helperText}</p>
      ) : null}

      {activeError ? (
        <p
          role="alert"
          className="flex items-center gap-1.5 text-xs text-status-error-fg"
        >
          <WarningCircle size={14} weight="regular" aria-hidden="true" />
          <span>{activeError}</span>
        </p>
      ) : null}
    </div>
  );
}
