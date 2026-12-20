"use client";

import { CheckCircle, Info, WarningCircle } from "@phosphor-icons/react";
import { useRouter } from "next/navigation";
import { type FormEvent, useState } from "react";
import type {
  AdminApiErrorPayload,
  AdminApiSuccessPayload,
  AdminSingletonData,
} from "@/features/admin/domain/types";
import type { AnnouncementConfig } from "@/features/profil/domain/types";
import { formatWibDateTime } from "@/shared/lib/formatters";
import { toWibDatetimeLocalValue } from "@/shared/lib/wibDatetime";
import { Button } from "@/shared/ui/Button";
import { pengumumanSettingsSchema } from "@/shared/validation/cmsSchemas";

export interface PengumumanEditorProps {
  initialData: AdminSingletonData<AnnouncementConfig>;
}

const INPUT_CLASS =
  "h-10 w-full rounded-[6px] border border-border-strong bg-surface px-3 text-sm text-ink placeholder:text-ink-subtle focus:border-brand focus:outline-none disabled:bg-surface-subtle disabled:opacity-60";

const TEXTAREA_CLASS =
  "w-full rounded-[6px] border border-border-strong bg-surface px-3 py-2 text-sm text-ink placeholder:text-ink-subtle focus:border-brand focus:outline-none disabled:bg-surface-subtle disabled:opacity-60";

function FieldError({ message }: { message?: string }) {
  if (!message) {
    return null;
  }
  return (
    <p role="alert" className="text-xs text-status-error-fg">
      {message}
    </p>
  );
}

export function PengumumanEditor({ initialData }: PengumumanEditorProps) {
  const router = useRouter();
  const [fromDatabase, setFromDatabase] = useState(initialData.fromDatabase);
  const [updatedAt, setUpdatedAt] = useState<string | null>(
    initialData.updatedAt,
  );
  const [isActive, setIsActive] = useState(initialData.data.isActive);
  const [message, setMessage] = useState(initialData.data.message);
  const [ctaLabel, setCtaLabel] = useState(initialData.data.ctaLabel ?? "");
  const [ctaHref, setCtaHref] = useState(initialData.data.ctaHref ?? "");
  const [expiresAtLocal, setExpiresAtLocal] = useState(
    initialData.data.expiresAt
      ? toWibDatetimeLocalValue(initialData.data.expiresAt)
      : "",
  );
  const [submitting, setSubmitting] = useState(false);
  const [fieldErrors, setFieldErrors] = useState<Record<string, string[]>>({});
  const [feedback, setFeedback] = useState<{
    type: "success" | "error";
    text: string;
  } | null>(null);

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setFieldErrors({});
    setFeedback(null);

    const payload = {
      isActive,
      message,
      ctaLabel: ctaLabel.trim() || undefined,
      ctaHref: ctaHref.trim() || undefined,
      expiresAt: expiresAtLocal.trim() || undefined,
    };

    const parsed = pengumumanSettingsSchema.safeParse(payload, {
      jitless: true,
    });
    if (!parsed.success) {
      const nextErrors: Record<string, string[]> = {};
      for (const issue of parsed.error.issues) {
        const key = issue.path.length > 0 ? issue.path.join(".") : "_form";
        nextErrors[key] = [...(nextErrors[key] ?? []), issue.message];
      }
      setFieldErrors(nextErrors);
      setFeedback({
        type: "error",
        text:
          parsed.error.issues[0]?.message ??
          "Periksa kembali kolom pengumuman yang belum valid.",
      });
      return;
    }

    setSubmitting(true);
    try {
      const response = await fetch("/api/admin/settings/pengumuman", {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(parsed.data),
      });

      const result = (await response.json().catch(() => ({}))) as
        | AdminApiSuccessPayload<AdminSingletonData<AnnouncementConfig>>
        | AdminApiErrorPayload;

      if (!response.ok) {
        const errPayload = result as AdminApiErrorPayload;
        if (errPayload.fieldErrors) {
          setFieldErrors(errPayload.fieldErrors);
        }
        setFeedback({
          type: "error",
          text: errPayload.message ?? "Gagal menyimpan pengaturan pengumuman.",
        });
        return;
      }

      const saved = (
        result as AdminApiSuccessPayload<AdminSingletonData<AnnouncementConfig>>
      ).data;
      setFromDatabase(saved.fromDatabase);
      setUpdatedAt(saved.updatedAt);
      setIsActive(saved.data.isActive);
      setMessage(saved.data.message);
      setCtaLabel(saved.data.ctaLabel ?? "");
      setCtaHref(saved.data.ctaHref ?? "");
      setExpiresAtLocal(
        saved.data.expiresAt
          ? toWibDatetimeLocalValue(saved.data.expiresAt)
          : "",
      );

      setFeedback({
        type: "success",
        text:
          (
            result as AdminApiSuccessPayload<
              AdminSingletonData<AnnouncementConfig>
            >
          ).message ?? "Pengaturan pengumuman berhasil disimpan.",
      });
      router.refresh();
    } catch {
      setFeedback({
        type: "error",
        text: "Terjadi gangguan jaringan saat menyimpan pengumuman.",
      });
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <div className="space-y-5">
      {!initialData.dbConfigured ? (
        <div
          role="status"
          className="rounded-[8px] border border-status-warn-fg/30 bg-status-warn-bg p-4 text-sm text-status-warn-fg"
        >
          Database belum dikonfigurasi (
          <code className="font-mono">DATABASE_URL</code> kosong). Penyimpanan
          dinonaktifkan.
        </div>
      ) : null}

      {!fromDatabase ? (
        <div
          role="status"
          className="flex items-start gap-2.5 rounded-[8px] border border-border bg-surface-subtle px-4 py-3 text-sm text-ink-muted"
        >
          <Info
            size={18}
            weight="regular"
            aria-hidden="true"
            className="mt-0.5 shrink-0 text-brand"
          />
          <span>
            Belum tersimpan di database (menampilkan data bawaan). Klik Simpan
            untuk mempublikasikan versi ini ke database.
          </span>
        </div>
      ) : null}

      {feedback ? (
        <div
          role={feedback.type === "error" ? "alert" : "status"}
          className={`flex items-start gap-2.5 rounded-[8px] border px-4 py-3 text-sm ${
            feedback.type === "success"
              ? "border-brand/25 bg-status-open-bg text-status-open-fg"
              : "border-status-error-fg/25 bg-status-error-bg text-status-error-fg"
          }`}
        >
          {feedback.type === "success" ? (
            <CheckCircle
              size={18}
              weight="regular"
              aria-hidden="true"
              className="mt-0.5 shrink-0"
            />
          ) : (
            <WarningCircle
              size={18}
              weight="regular"
              aria-hidden="true"
              className="mt-0.5 shrink-0"
            />
          )}
          <span>{feedback.text}</span>
        </div>
      ) : null}

      <form
        onSubmit={handleSubmit}
        noValidate
        className="space-y-6 rounded-[8px] border border-border bg-surface p-5 sm:p-6"
      >
        <div className="flex flex-wrap items-center justify-between gap-2 border-b border-border pb-4">
          <h2 className="font-serif text-xl font-medium text-ink">
            Pita Pengumuman Situs
          </h2>
          {updatedAt ? (
            <span className="font-mono text-xs text-ink-subtle">
              Terakhir disimpan: {formatWibDateTime(updatedAt)}
            </span>
          ) : null}
        </div>

        <div className="flex items-center gap-2.5">
          <input
            id="pengumuman-active"
            type="checkbox"
            checked={isActive}
            onChange={(event) => setIsActive(event.target.checked)}
            className="h-4 w-4 rounded border-border-strong accent-brand"
          />
          <label
            htmlFor="pengumuman-active"
            className="text-sm font-medium text-ink"
          >
            Aktifkan Pita Pengumuman di Bagian Atas Situs Publik
          </label>
        </div>

        <div className="flex flex-col gap-1.5">
          <div className="flex items-center justify-between gap-2">
            <label
              htmlFor="pengumuman-message"
              className="text-sm font-medium text-ink"
            >
              Isi Pesan Pengumuman
            </label>
            <span
              className={`font-mono text-xs tabular-nums ${
                message.length > 110
                  ? "text-status-error-fg"
                  : "text-ink-subtle"
              }`}
            >
              {message.length}/110
            </span>
          </div>
          <textarea
            id="pengumuman-message"
            rows={2}
            maxLength={110}
            value={message}
            onChange={(event) => setMessage(event.target.value)}
            placeholder="Pendaftaran Santri Baru Gelombang 2 telah dibuka hingga 14 Maret 2027."
            className={TEXTAREA_CLASS}
          />
          <FieldError message={fieldErrors.message?.[0]} />
        </div>

        <div className="grid gap-5 md:grid-cols-3">
          <div className="flex flex-col gap-1.5">
            <label
              htmlFor="pengumuman-cta-label"
              className="text-sm font-medium text-ink"
            >
              Label Tautan (Opsional)
            </label>
            <input
              id="pengumuman-cta-label"
              type="text"
              value={ctaLabel}
              onChange={(event) => setCtaLabel(event.target.value)}
              placeholder="Lihat Info PSB"
              className={INPUT_CLASS}
            />
            <FieldError message={fieldErrors.ctaLabel?.[0]} />
          </div>

          <div className="flex flex-col gap-1.5">
            <label
              htmlFor="pengumuman-cta-href"
              className="text-sm font-medium text-ink"
            >
              Tujuan Tautan (Opsional)
            </label>
            <input
              id="pengumuman-cta-href"
              type="text"
              value={ctaHref}
              onChange={(event) => setCtaHref(event.target.value)}
              placeholder="/psb"
              className={`${INPUT_CLASS} font-mono text-xs`}
            />
            <FieldError message={fieldErrors.ctaHref?.[0]} />
          </div>

          <div className="flex flex-col gap-1.5">
            <label
              htmlFor="pengumuman-expires"
              className="text-sm font-medium text-ink"
            >
              Batas Tayang (WIB, Opsional)
            </label>
            <input
              id="pengumuman-expires"
              type="datetime-local"
              value={expiresAtLocal}
              onChange={(event) => setExpiresAtLocal(event.target.value)}
              className={`${INPUT_CLASS} font-mono text-xs`}
            />
            <FieldError message={fieldErrors.expiresAt?.[0]} />
          </div>
        </div>

        <div className="flex justify-end border-t border-border pt-4">
          <Button
            type="submit"
            variant="primary"
            size="md"
            disabled={submitting || !initialData.dbConfigured}
          >
            {submitting ? "Menyimpan..." : "Simpan Pengumuman"}
          </Button>
        </div>
      </form>
    </div>
  );
}
