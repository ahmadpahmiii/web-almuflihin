"use client";

import {
  CheckCircle,
  Info,
  Plus,
  Trash,
  WarningCircle,
} from "@phosphor-icons/react";
import { useRouter } from "next/navigation";
import { type FormEvent, useState } from "react";
import type {
  AdminApiErrorPayload,
  AdminApiSuccessPayload,
  AdminSingletonData,
} from "@/features/admin/domain/types";
import { BlobUploadField } from "@/features/admin/ui/BlobUploadField";
import type {
  PsbBrochureMedia,
  PsbConfig,
  PsbFeeItem,
  PsbWave,
  WaveStatus,
} from "@/features/psb/domain/types";
import { formatWibDateTime } from "@/shared/lib/formatters";
import { Button } from "@/shared/ui/Button";
import {
  psbSettingsSchema,
  WAVE_STATUSES,
} from "@/shared/validation/cmsSchemas";

export interface PsbEditorProps {
  initialData: AdminSingletonData<PsbConfig>;
}

interface KeyedFeeItem extends PsbFeeItem {
  _key: string;
}

interface KeyedStringItem {
  _key: string;
  value: string;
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

function toKeyedStrings(
  values: readonly string[],
  prefix: string,
): KeyedStringItem[] {
  return values.map((value, idx) => ({
    _key: `${prefix}-${idx}-${value.slice(0, 12)}`,
    value,
  }));
}

function toKeyedFees(fees: readonly PsbFeeItem[]): KeyedFeeItem[] {
  return fees.map((item, idx) => ({
    ...item,
    _key: `fee-${idx}-${item.label.slice(0, 12)}`,
  }));
}

export function PsbEditor({ initialData }: PsbEditorProps) {
  const router = useRouter();
  const [fromDatabase, setFromDatabase] = useState(initialData.fromDatabase);
  const [updatedAt, setUpdatedAt] = useState<string | null>(
    initialData.updatedAt,
  );

  const [academicYear, setAcademicYear] = useState(
    initialData.data.academicYear,
  );
  const [isOpen, setIsOpen] = useState(initialData.data.isOpen);
  const [statusBadgeText, setStatusBadgeText] = useState(
    initialData.data.statusBadgeText,
  );
  const [summary, setSummary] = useState(initialData.data.summary);
  const [waves, setWaves] = useState<PsbWave[]>(initialData.data.waves);
  const [registrationFeeText, setRegistrationFeeText] = useState(
    initialData.data.registrationFeeText,
  );
  const [feeBreakdown, setFeeBreakdown] = useState<KeyedFeeItem[]>(() =>
    toKeyedFees(initialData.data.feeBreakdown),
  );
  const [requirements, setRequirements] = useState<KeyedStringItem[]>(() =>
    toKeyedStrings(initialData.data.requirements, "req"),
  );
  const [brochureHighlights, setBrochureHighlights] = useState<
    KeyedStringItem[]
  >(() => toKeyedStrings(initialData.data.brochureHighlights, "hl"));
  const [brochurePdfUrl, setBrochurePdfUrl] = useState(
    initialData.data.brochurePdfUrl ?? "",
  );
  const [brochurePdfLabel, setBrochurePdfLabel] = useState(
    initialData.data.brochurePdfLabel,
  );
  const [brochurePngUrl, setBrochurePngUrl] = useState(
    initialData.data.brochurePngUrl ??
      initialData.data.brochureMedia.imageUrl ??
      "",
  );
  const [brochurePngLabel, setBrochurePngLabel] = useState(
    initialData.data.brochurePngLabel,
  );
  const [brochureMedia, setBrochureMedia] = useState<PsbBrochureMedia>(() => ({
    ...initialData.data.brochureMedia,
    imageUrl:
      initialData.data.brochureMedia.imageUrl ??
      initialData.data.brochurePngUrl ??
      "",
    objectPosition: initialData.data.brochureMedia.objectPosition ?? "50% 50%",
  }));
  const [panitiaWhatsapp, setPanitiaWhatsapp] = useState(
    initialData.data.panitiaWhatsapp,
  );
  const [panitiaDisplayPhone, setPanitiaDisplayPhone] = useState(
    initialData.data.panitiaDisplayPhone,
  );
  const [panitiaLabel, setPanitiaLabel] = useState(
    initialData.data.panitiaLabel,
  );

  const [submitting, setSubmitting] = useState(false);
  const [fieldErrors, setFieldErrors] = useState<Record<string, string[]>>({});
  const [feedback, setFeedback] = useState<{
    type: "success" | "error";
    text: string;
  } | null>(null);

  function syncBrochureImageUrl(nextUrl: string) {
    setBrochurePngUrl(nextUrl);
    setBrochureMedia((prev) => ({
      ...prev,
      imageUrl: nextUrl,
    }));
  }

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setFieldErrors({});
    setFeedback(null);

    const syncedPngUrl =
      brochurePngUrl.trim() || brochureMedia.imageUrl?.trim() || undefined;

    const payload = {
      academicYear,
      isOpen,
      statusBadgeText,
      summary,
      waves,
      registrationFeeText,
      feeBreakdown: feeBreakdown.map(({ label, amount, note }) => ({
        label,
        amount,
        note,
      })),
      requirements: requirements.map((item) => item.value),
      brochureHighlights: brochureHighlights.map((item) => item.value),
      brochurePdfUrl: brochurePdfUrl.trim() || undefined,
      brochurePdfLabel,
      brochurePngUrl: syncedPngUrl,
      brochurePngLabel,
      brochureMedia: {
        shotId: brochureMedia.shotId,
        aspectRatio: brochureMedia.aspectRatio,
        subject: brochureMedia.subject,
        alt: brochureMedia.alt,
        imageUrl: syncedPngUrl,
        objectPosition: brochureMedia.objectPosition || "50% 50%",
      },
      panitiaWhatsapp,
      panitiaDisplayPhone,
      panitiaLabel,
    };

    const parsed = psbSettingsSchema.safeParse(payload, { jitless: true });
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
          "Periksa kembali kolom pengaturan PSB yang belum valid.",
      });
      return;
    }

    setSubmitting(true);
    try {
      const response = await fetch("/api/admin/settings/psb", {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(parsed.data),
      });

      const result = (await response.json().catch(() => ({}))) as
        | AdminApiSuccessPayload<AdminSingletonData<PsbConfig>>
        | AdminApiErrorPayload;

      if (!response.ok) {
        const errPayload = result as AdminApiErrorPayload;
        if (errPayload.fieldErrors) {
          setFieldErrors(errPayload.fieldErrors);
        }
        setFeedback({
          type: "error",
          text: errPayload.message ?? "Gagal menyimpan pengaturan PSB.",
        });
        return;
      }

      const saved = (
        result as AdminApiSuccessPayload<AdminSingletonData<PsbConfig>>
      ).data;
      setFromDatabase(saved.fromDatabase);
      setUpdatedAt(saved.updatedAt);
      setFeedback({
        type: "success",
        text:
          (result as AdminApiSuccessPayload<AdminSingletonData<PsbConfig>>)
            .message ?? "Pengaturan PSB berhasil disimpan.",
      });
      router.refresh();
    } catch {
      setFeedback({
        type: "error",
        text: "Terjadi gangguan jaringan saat menyimpan pengaturan PSB.",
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
            Pengaturan PSB untuk menyimpan ke Neon Postgres.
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

      <form onSubmit={handleSubmit} noValidate className="space-y-6">
        {/* Status & Ringkasan PSB */}
        <section className="space-y-5 rounded-[8px] border border-border bg-surface p-5 sm:p-6">
          <div className="flex flex-wrap items-center justify-between gap-2 border-b border-border pb-4">
            <h2 className="font-serif text-xl font-medium text-ink">
              Status & Informasi Umum PSB
            </h2>
            {updatedAt ? (
              <span className="font-mono text-xs text-ink-subtle">
                Terakhir disimpan: {formatWibDateTime(updatedAt)}
              </span>
            ) : null}
          </div>

          <div className="grid gap-5 md:grid-cols-2">
            <div className="flex flex-col gap-1.5">
              <label
                htmlFor="psb-academic-year"
                className="text-sm font-medium text-ink"
              >
                Tahun Ajaran
              </label>
              <input
                id="psb-academic-year"
                type="text"
                value={academicYear}
                onChange={(event) => setAcademicYear(event.target.value)}
                className={INPUT_CLASS}
              />
              <FieldError message={fieldErrors.academicYear?.[0]} />
            </div>

            <div className="flex flex-col gap-1.5">
              <label
                htmlFor="psb-status-badge"
                className="text-sm font-medium text-ink"
              >
                Teks Badge Status
              </label>
              <input
                id="psb-status-badge"
                type="text"
                value={statusBadgeText}
                onChange={(event) => setStatusBadgeText(event.target.value)}
                className={INPUT_CLASS}
              />
              <FieldError message={fieldErrors.statusBadgeText?.[0]} />
            </div>

            <div className="flex items-center gap-2.5 md:col-span-2">
              <input
                id="psb-is-open"
                type="checkbox"
                checked={isOpen}
                onChange={(event) => setIsOpen(event.target.checked)}
                className="h-4 w-4 rounded border-border-strong accent-brand"
              />
              <label
                htmlFor="psb-is-open"
                className="text-sm font-medium text-ink"
              >
                Pendaftaran Santri Baru Sedang Dibuka
              </label>
            </div>

            <div className="flex flex-col gap-1.5 md:col-span-2">
              <label
                htmlFor="psb-summary"
                className="text-sm font-medium text-ink"
              >
                Ringkasan Pendaftaran
              </label>
              <textarea
                id="psb-summary"
                rows={3}
                value={summary}
                onChange={(event) => setSummary(event.target.value)}
                className={TEXTAREA_CLASS}
              />
              <FieldError message={fieldErrors.summary?.[0]} />
            </div>
          </div>
        </section>

        {/* Gelombang Pendaftaran */}
        <section className="space-y-4 rounded-[8px] border border-border bg-surface p-5 sm:p-6">
          <div className="flex flex-wrap items-center justify-between gap-2 border-b border-border pb-4">
            <div>
              <h2 className="font-serif text-xl font-medium text-ink">
                Gelombang Pendaftaran ({waves.length})
              </h2>
              <p className="text-xs text-ink-muted">
                Kelola jadwal, status, dan keterangan setiap gelombang PSB.
              </p>
            </div>
            <Button
              type="button"
              variant="secondary"
              size="sm"
              onClick={() =>
                setWaves((prev) => [
                  ...prev,
                  {
                    id: `gelombang-${Date.now()}`,
                    name: `Gelombang ${prev.length + 1}`,
                    dateRangeLabel: "01 Jul · 31 Agu",
                    startDate: "2027-07-01",
                    endDate: "2027-08-31",
                    status: "Akan Datang",
                    note: "Keterangan gelombang pendaftaran.",
                  },
                ])
              }
            >
              <Plus size={15} weight="regular" aria-hidden="true" />
              <span>Tambah Gelombang</span>
            </Button>
          </div>

          <FieldError message={fieldErrors.waves?.[0]} />

          <div className="space-y-4">
            {waves.map((wave, index) => (
              <div
                key={wave.id}
                className="space-y-4 rounded-[8px] border border-border bg-canvas p-4"
              >
                <div className="flex items-center justify-between gap-2">
                  <span className="font-mono text-xs font-medium text-ink">
                    Gelombang #{index + 1}
                  </span>
                  {waves.length > 1 ? (
                    <button
                      type="button"
                      onClick={() =>
                        setWaves((prev) =>
                          prev.filter((item) => item.id !== wave.id),
                        )
                      }
                      className="inline-flex items-center gap-1 rounded-[4px] px-2 py-1 text-xs font-medium text-status-error-fg hover:bg-status-error-bg"
                    >
                      <Trash size={14} weight="regular" aria-hidden="true" />
                      <span>Hapus</span>
                    </button>
                  ) : null}
                </div>

                <div className="grid gap-4 md:grid-cols-3">
                  <div className="flex flex-col gap-1.5">
                    <label
                      htmlFor={`wave-name-${wave.id}`}
                      className="text-xs font-medium text-ink-muted"
                    >
                      Nama Gelombang
                    </label>
                    <input
                      id={`wave-name-${wave.id}`}
                      type="text"
                      value={wave.name}
                      onChange={(event) =>
                        setWaves((prev) =>
                          prev.map((item) =>
                            item.id === wave.id
                              ? { ...item, name: event.target.value }
                              : item,
                          ),
                        )
                      }
                      className={INPUT_CLASS}
                    />
                    <FieldError
                      message={fieldErrors[`waves.${index}.name`]?.[0]}
                    />
                  </div>

                  <div className="flex flex-col gap-1.5">
                    <label
                      htmlFor={`wave-range-${wave.id}`}
                      className="text-xs font-medium text-ink-muted"
                    >
                      Label Rentang Tanggal
                    </label>
                    <input
                      id={`wave-range-${wave.id}`}
                      type="text"
                      value={wave.dateRangeLabel}
                      onChange={(event) =>
                        setWaves((prev) =>
                          prev.map((item) =>
                            item.id === wave.id
                              ? { ...item, dateRangeLabel: event.target.value }
                              : item,
                          ),
                        )
                      }
                      className={INPUT_CLASS}
                    />
                  </div>

                  <div className="flex flex-col gap-1.5">
                    <label
                      htmlFor={`wave-status-${wave.id}`}
                      className="text-xs font-medium text-ink-muted"
                    >
                      Status
                    </label>
                    <select
                      id={`wave-status-${wave.id}`}
                      value={wave.status}
                      onChange={(event) =>
                        setWaves((prev) =>
                          prev.map((item) =>
                            item.id === wave.id
                              ? {
                                  ...item,
                                  status: event.target.value as WaveStatus,
                                }
                              : item,
                          ),
                        )
                      }
                      className={INPUT_CLASS}
                    >
                      {WAVE_STATUSES.map((status) => (
                        <option key={status} value={status}>
                          {status}
                        </option>
                      ))}
                    </select>
                  </div>

                  <div className="flex flex-col gap-1.5">
                    <label
                      htmlFor={`wave-start-${wave.id}`}
                      className="text-xs font-medium text-ink-muted"
                    >
                      Tanggal Mulai
                    </label>
                    <input
                      id={`wave-start-${wave.id}`}
                      type="date"
                      value={wave.startDate}
                      onChange={(event) =>
                        setWaves((prev) =>
                          prev.map((item) =>
                            item.id === wave.id
                              ? { ...item, startDate: event.target.value }
                              : item,
                          ),
                        )
                      }
                      className={`${INPUT_CLASS} font-mono text-xs`}
                    />
                    <FieldError
                      message={fieldErrors[`waves.${index}.startDate`]?.[0]}
                    />
                  </div>

                  <div className="flex flex-col gap-1.5">
                    <label
                      htmlFor={`wave-end-${wave.id}`}
                      className="text-xs font-medium text-ink-muted"
                    >
                      Tanggal Selesai
                    </label>
                    <input
                      id={`wave-end-${wave.id}`}
                      type="date"
                      value={wave.endDate}
                      onChange={(event) =>
                        setWaves((prev) =>
                          prev.map((item) =>
                            item.id === wave.id
                              ? { ...item, endDate: event.target.value }
                              : item,
                          ),
                        )
                      }
                      className={`${INPUT_CLASS} font-mono text-xs`}
                    />
                    <FieldError
                      message={fieldErrors[`waves.${index}.endDate`]?.[0]}
                    />
                  </div>

                  <div className="flex flex-col gap-1.5 md:col-span-3">
                    <label
                      htmlFor={`wave-note-${wave.id}`}
                      className="text-xs font-medium text-ink-muted"
                    >
                      Catatan Gelombang
                    </label>
                    <input
                      id={`wave-note-${wave.id}`}
                      type="text"
                      value={wave.note}
                      onChange={(event) =>
                        setWaves((prev) =>
                          prev.map((item) =>
                            item.id === wave.id
                              ? { ...item, note: event.target.value }
                              : item,
                          ),
                        )
                      }
                      className={INPUT_CLASS}
                    />
                    <FieldError
                      message={fieldErrors[`waves.${index}.note`]?.[0]}
                    />
                  </div>
                </div>
              </div>
            ))}
          </div>
        </section>

        {/* Biaya & Rincian */}
        <section className="space-y-4 rounded-[8px] border border-border bg-surface p-5 sm:p-6">
          <div className="flex flex-wrap items-center justify-between gap-2 border-b border-border pb-4">
            <h2 className="font-serif text-xl font-medium text-ink">
              Biaya Pendaftaran & Rincian
            </h2>
            <Button
              type="button"
              variant="secondary"
              size="sm"
              onClick={() =>
                setFeeBreakdown((prev) => [
                  ...prev,
                  {
                    _key: `fee-${Date.now()}`,
                    label: "Komponen Biaya Baru",
                    amount: "Sesuai Brosur Resmi",
                    note: "Keterangan komponen biaya.",
                  },
                ])
              }
            >
              <Plus size={15} weight="regular" aria-hidden="true" />
              <span>Tambah Komponen Biaya</span>
            </Button>
          </div>

          <div className="flex flex-col gap-1.5 max-w-sm">
            <label
              htmlFor="psb-reg-fee"
              className="text-sm font-medium text-ink"
            >
              Nominal Biaya Pendaftaran Ringkas
            </label>
            <input
              id="psb-reg-fee"
              type="text"
              value={registrationFeeText}
              onChange={(event) => setRegistrationFeeText(event.target.value)}
              className={INPUT_CLASS}
            />
            <FieldError message={fieldErrors.registrationFeeText?.[0]} />
          </div>

          <div className="space-y-3">
            {feeBreakdown.map((item, index) => (
              <div
                key={item._key}
                className="space-y-3 rounded-[8px] border border-border bg-canvas p-4"
              >
                <div className="flex items-center justify-between gap-2">
                  <span className="font-mono text-xs font-medium text-ink-muted">
                    Komponen #{index + 1}
                  </span>
                  {feeBreakdown.length > 1 ? (
                    <button
                      type="button"
                      onClick={() =>
                        setFeeBreakdown((prev) =>
                          prev.filter((entry) => entry._key !== item._key),
                        )
                      }
                      className="text-xs font-medium text-status-error-fg hover:underline"
                    >
                      Hapus
                    </button>
                  ) : null}
                </div>

                <div className="grid gap-3 md:grid-cols-2">
                  <div className="flex flex-col gap-1.5">
                    <label
                      htmlFor={`fee-label-${item._key}`}
                      className="text-xs font-medium text-ink-muted"
                    >
                      Nama Komponen
                    </label>
                    <input
                      id={`fee-label-${item._key}`}
                      type="text"
                      value={item.label}
                      onChange={(event) =>
                        setFeeBreakdown((prev) =>
                          prev.map((entry) =>
                            entry._key === item._key
                              ? { ...entry, label: event.target.value }
                              : entry,
                          ),
                        )
                      }
                      className={INPUT_CLASS}
                    />
                    <FieldError
                      message={fieldErrors[`feeBreakdown.${index}.label`]?.[0]}
                    />
                  </div>

                  <div className="flex flex-col gap-1.5">
                    <label
                      htmlFor={`fee-amount-${item._key}`}
                      className="text-xs font-medium text-ink-muted"
                    >
                      Nominal / Keterangan
                    </label>
                    <input
                      id={`fee-amount-${item._key}`}
                      type="text"
                      value={item.amount}
                      onChange={(event) =>
                        setFeeBreakdown((prev) =>
                          prev.map((entry) =>
                            entry._key === item._key
                              ? { ...entry, amount: event.target.value }
                              : entry,
                          ),
                        )
                      }
                      className={INPUT_CLASS}
                    />
                    <FieldError
                      message={fieldErrors[`feeBreakdown.${index}.amount`]?.[0]}
                    />
                  </div>

                  <div className="flex flex-col gap-1.5 md:col-span-2">
                    <label
                      htmlFor={`fee-note-${item._key}`}
                      className="text-xs font-medium text-ink-muted"
                    >
                      Penjelasan Komponen
                    </label>
                    <input
                      id={`fee-note-${item._key}`}
                      type="text"
                      value={item.note}
                      onChange={(event) =>
                        setFeeBreakdown((prev) =>
                          prev.map((entry) =>
                            entry._key === item._key
                              ? { ...entry, note: event.target.value }
                              : entry,
                          ),
                        )
                      }
                      className={INPUT_CLASS}
                    />
                    <FieldError
                      message={fieldErrors[`feeBreakdown.${index}.note`]?.[0]}
                    />
                  </div>
                </div>
              </div>
            ))}
          </div>
        </section>

        {/* Persyaratan & Sorotan Brosur */}
        <section className="grid gap-5 lg:grid-cols-2">
          <div className="space-y-4 rounded-[8px] border border-border bg-surface p-5">
            <div className="flex items-center justify-between gap-2 border-b border-border pb-3">
              <h2 className="font-serif text-lg font-medium text-ink">
                Persyaratan Pendaftaran
              </h2>
              <Button
                type="button"
                variant="secondary"
                size="sm"
                onClick={() =>
                  setRequirements((prev) => [
                    ...prev,
                    { _key: `req-${Date.now()}`, value: "" },
                  ])
                }
              >
                <Plus size={15} weight="regular" aria-hidden="true" />
                <span>Tambah</span>
              </Button>
            </div>
            <FieldError message={fieldErrors.requirements?.[0]} />
            <div className="space-y-2.5">
              {requirements.map((req, index) => (
                <div key={req._key} className="flex items-start gap-2">
                  <input
                    type="text"
                    aria-label={`Persyaratan ${index + 1}`}
                    value={req.value}
                    onChange={(event) =>
                      setRequirements((prev) =>
                        prev.map((item) =>
                          item._key === req._key
                            ? { ...item, value: event.target.value }
                            : item,
                        ),
                      )
                    }
                    className={INPUT_CLASS}
                  />
                  {requirements.length > 1 ? (
                    <button
                      type="button"
                      aria-label={`Hapus persyaratan ${index + 1}`}
                      onClick={() =>
                        setRequirements((prev) =>
                          prev.filter((item) => item._key !== req._key),
                        )
                      }
                      className="inline-flex h-10 w-10 shrink-0 items-center justify-center rounded-[6px] border border-border text-status-error-fg hover:bg-status-error-bg"
                    >
                      <Trash size={15} weight="regular" aria-hidden="true" />
                    </button>
                  ) : null}
                </div>
              ))}
            </div>
          </div>

          <div className="space-y-4 rounded-[8px] border border-border bg-surface p-5">
            <div className="flex items-center justify-between gap-2 border-b border-border pb-3">
              <h2 className="font-serif text-lg font-medium text-ink">
                Isi Sorotan Brosur
              </h2>
              <Button
                type="button"
                variant="secondary"
                size="sm"
                onClick={() =>
                  setBrochureHighlights((prev) => [
                    ...prev,
                    { _key: `hl-${Date.now()}`, value: "" },
                  ])
                }
              >
                <Plus size={15} weight="regular" aria-hidden="true" />
                <span>Tambah</span>
              </Button>
            </div>
            <FieldError message={fieldErrors.brochureHighlights?.[0]} />
            <div className="space-y-2.5">
              {brochureHighlights.map((hl, index) => (
                <div key={hl._key} className="flex items-start gap-2">
                  <input
                    type="text"
                    aria-label={`Sorotan brosur ${index + 1}`}
                    value={hl.value}
                    onChange={(event) =>
                      setBrochureHighlights((prev) =>
                        prev.map((item) =>
                          item._key === hl._key
                            ? { ...item, value: event.target.value }
                            : item,
                        ),
                      )
                    }
                    className={INPUT_CLASS}
                  />
                  {brochureHighlights.length > 1 ? (
                    <button
                      type="button"
                      aria-label={`Hapus sorotan brosur ${index + 1}`}
                      onClick={() =>
                        setBrochureHighlights((prev) =>
                          prev.filter((item) => item._key !== hl._key),
                        )
                      }
                      className="inline-flex h-10 w-10 shrink-0 items-center justify-center rounded-[6px] border border-border text-status-error-fg hover:bg-status-error-bg"
                    >
                      <Trash size={15} weight="regular" aria-hidden="true" />
                    </button>
                  ) : null}
                </div>
              ))}
            </div>
          </div>
        </section>

        {/* Berkas Brosur PDF & Gambar PNG (Sinkron) */}
        <section className="space-y-5 rounded-[8px] border border-border bg-surface p-5 sm:p-6">
          <div className="border-b border-border pb-4">
            <h2 className="font-serif text-xl font-medium text-ink">
              Berkas Brosur Resmi PSB (PDF & Gambar Pratinjau)
            </h2>
            <p className="mt-1 text-xs text-ink-muted">
              Gambar brosur otomatis disinkronkan antara pratinjau kartu brosur
              dan tautan unduhan PNG beresolusi tinggi.
            </p>
          </div>

          <div className="grid gap-5 lg:grid-cols-2">
            <div className="space-y-4 rounded-[8px] border border-border bg-canvas p-4">
              <div className="flex flex-col gap-1.5">
                <label
                  htmlFor="psb-pdf-label"
                  className="text-xs font-medium text-ink-muted"
                >
                  Label Tombol Brosur PDF
                </label>
                <input
                  id="psb-pdf-label"
                  type="text"
                  value={brochurePdfLabel}
                  onChange={(event) => setBrochurePdfLabel(event.target.value)}
                  className={INPUT_CLASS}
                />
                <FieldError message={fieldErrors.brochurePdfLabel?.[0]} />
              </div>

              <BlobUploadField
                label="Berkas Brosur PDF (Siap Cetak)"
                kind="pdf"
                value={brochurePdfUrl}
                onChange={setBrochurePdfUrl}
                error={fieldErrors.brochurePdfUrl?.[0]}
              />
            </div>

            <div className="space-y-4 rounded-[8px] border border-border bg-canvas p-4">
              <div className="flex flex-col gap-1.5">
                <label
                  htmlFor="psb-png-label"
                  className="text-xs font-medium text-ink-muted"
                >
                  Label Tombol Brosur PNG
                </label>
                <input
                  id="psb-png-label"
                  type="text"
                  value={brochurePngLabel}
                  onChange={(event) => setBrochurePngLabel(event.target.value)}
                  className={INPUT_CLASS}
                />
                <FieldError message={fieldErrors.brochurePngLabel?.[0]} />
              </div>

              <BlobUploadField
                label="Gambar Pratinjau Brosur (PNG/WebP/JPG)"
                kind="image"
                value={brochureMedia.imageUrl ?? brochurePngUrl}
                onChange={syncBrochureImageUrl}
                objectPosition={brochureMedia.objectPosition ?? "50% 50%"}
                onObjectPositionChange={(position) =>
                  setBrochureMedia((prev) => ({
                    ...prev,
                    objectPosition: position,
                  }))
                }
                error={
                  fieldErrors.brochurePngUrl?.[0] ??
                  fieldErrors["brochureMedia.imageUrl"]?.[0]
                }
              />

              <div className="grid gap-3 sm:grid-cols-2">
                <div className="flex flex-col gap-1.5">
                  <label
                    htmlFor="psb-brochure-shot"
                    className="text-xs font-medium text-ink-muted"
                  >
                    Shot ID
                  </label>
                  <input
                    id="psb-brochure-shot"
                    type="text"
                    value={brochureMedia.shotId}
                    onChange={(event) =>
                      setBrochureMedia((prev) => ({
                        ...prev,
                        shotId: event.target.value,
                      }))
                    }
                    className={`${INPUT_CLASS} font-mono text-xs`}
                  />
                </div>

                <div className="flex flex-col gap-1.5">
                  <label
                    htmlFor="psb-brochure-alt"
                    className="text-xs font-medium text-ink-muted"
                  >
                    Teks Alternatif (Alt)
                  </label>
                  <input
                    id="psb-brochure-alt"
                    type="text"
                    value={brochureMedia.alt}
                    onChange={(event) =>
                      setBrochureMedia((prev) => ({
                        ...prev,
                        alt: event.target.value,
                      }))
                    }
                    className={INPUT_CLASS}
                  />
                </div>
              </div>
            </div>
          </div>
        </section>

        {/* Kontak Panitia PSB */}
        <section className="space-y-4 rounded-[8px] border border-border bg-surface p-5 sm:p-6">
          <h2 className="border-b border-border pb-3 font-serif text-xl font-medium text-ink">
            Kontak Panitia PSB (Tujuan WhatsApp Formulir)
          </h2>

          <div className="grid gap-5 md:grid-cols-3">
            <div className="flex flex-col gap-1.5">
              <label
                htmlFor="psb-wa-number"
                className="text-sm font-medium text-ink"
              >
                Nomor WhatsApp (Format 62...)
              </label>
              <input
                id="psb-wa-number"
                type="text"
                value={panitiaWhatsapp}
                onChange={(event) => setPanitiaWhatsapp(event.target.value)}
                className={`${INPUT_CLASS} font-mono text-xs`}
              />
              <FieldError message={fieldErrors.panitiaWhatsapp?.[0]} />
            </div>

            <div className="flex flex-col gap-1.5">
              <label
                htmlFor="psb-display-phone"
                className="text-sm font-medium text-ink"
              >
                Nomor Tampilan Publik
              </label>
              <input
                id="psb-display-phone"
                type="text"
                value={panitiaDisplayPhone}
                onChange={(event) => setPanitiaDisplayPhone(event.target.value)}
                className={INPUT_CLASS}
              />
              <FieldError message={fieldErrors.panitiaDisplayPhone?.[0]} />
            </div>

            <div className="flex flex-col gap-1.5">
              <label
                htmlFor="psb-panitia-label"
                className="text-sm font-medium text-ink"
              >
                Label Sekretariat Panitia
              </label>
              <input
                id="psb-panitia-label"
                type="text"
                value={panitiaLabel}
                onChange={(event) => setPanitiaLabel(event.target.value)}
                className={INPUT_CLASS}
              />
              <FieldError message={fieldErrors.panitiaLabel?.[0]} />
            </div>
          </div>

          <div className="flex justify-end border-t border-border pt-4">
            <Button
              type="submit"
              variant="primary"
              size="md"
              disabled={submitting || !initialData.dbConfigured}
            >
              {submitting ? "Menyimpan..." : "Simpan Pengaturan PSB"}
            </Button>
          </div>
        </section>
      </form>
    </div>
  );
}
