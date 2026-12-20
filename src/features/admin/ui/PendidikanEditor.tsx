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
  BentoPillar,
  DailyScheduleItem,
  ExtracurricularCategory,
  ExtracurricularItem,
  FeaturedProgram,
  PendidikanData,
  PendidikanMediaSlot,
  ProgramCategory,
  SchedulePeriod,
  TmiStage,
} from "@/features/pendidikan/domain/types";
import { formatWibDateTime } from "@/shared/lib/formatters";
import { Button } from "@/shared/ui/Button";
import {
  EKSTRACURRICULAR_CATEGORIES,
  PROGRAM_CATEGORIES,
  pendidikanSettingsSchema,
  SCHEDULE_PERIODS,
} from "@/shared/validation/cmsSchemas";

export interface PendidikanEditorProps {
  initialData: AdminSingletonData<PendidikanData>;
}

type PendidikanTabId = "ikhtisar" | "pilar" | "program" | "ekskul";

interface KeyedString {
  _key: string;
  value: string;
}

interface KeyedStage extends Omit<TmiStage, "highlights"> {
  highlights: KeyedString[];
}

interface KeyedPillar extends Omit<BentoPillar, "highlights"> {
  highlights: KeyedString[];
}

interface KeyedScheduleItem extends DailyScheduleItem {
  _key: string;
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

interface MediaSlotFieldsProps {
  idPrefix: string;
  label: string;
  value: PendidikanMediaSlot;
  onChange: (next: PendidikanMediaSlot) => void;
  errorPrefix?: string;
  fieldErrors: Record<string, string[]>;
}

function MediaSlotFields({
  idPrefix,
  label,
  value,
  onChange,
  errorPrefix,
  fieldErrors,
}: MediaSlotFieldsProps) {
  const errKey = (field: string) =>
    errorPrefix ? `${errorPrefix}.${field}` : field;

  return (
    <div className="space-y-4 rounded-[8px] border border-border bg-canvas p-4">
      <p className="text-sm font-semibold text-ink">{label}</p>
      <div className="grid gap-3 md:grid-cols-2">
        <div className="flex flex-col gap-1.5">
          <label
            htmlFor={`${idPrefix}-shot`}
            className="text-xs font-medium text-ink-muted"
          >
            Shot ID
          </label>
          <input
            id={`${idPrefix}-shot`}
            type="text"
            value={value.shotId}
            onChange={(event) =>
              onChange({ ...value, shotId: event.target.value })
            }
            className={`${INPUT_CLASS} font-mono text-xs`}
          />
          <FieldError message={fieldErrors[errKey("shotId")]?.[0]} />
        </div>

        <div className="flex flex-col gap-1.5">
          <label
            htmlFor={`${idPrefix}-aspect`}
            className="text-xs font-medium text-ink-muted"
          >
            Rasio Aspek
          </label>
          <input
            id={`${idPrefix}-aspect`}
            type="text"
            value={value.aspectRatio}
            onChange={(event) =>
              onChange({ ...value, aspectRatio: event.target.value })
            }
            className={`${INPUT_CLASS} font-mono text-xs`}
          />
          <FieldError message={fieldErrors[errKey("aspectRatio")]?.[0]} />
        </div>

        <div className="flex flex-col gap-1.5">
          <label
            htmlFor={`${idPrefix}-subject`}
            className="text-xs font-medium text-ink-muted"
          >
            Subjek Media
          </label>
          <input
            id={`${idPrefix}-subject`}
            type="text"
            value={value.subject}
            onChange={(event) =>
              onChange({ ...value, subject: event.target.value })
            }
            className={INPUT_CLASS}
          />
          <FieldError message={fieldErrors[errKey("subject")]?.[0]} />
        </div>

        <div className="flex flex-col gap-1.5">
          <label
            htmlFor={`${idPrefix}-alt`}
            className="text-xs font-medium text-ink-muted"
          >
            Teks Alternatif (Alt)
          </label>
          <input
            id={`${idPrefix}-alt`}
            type="text"
            value={value.alt}
            onChange={(event) =>
              onChange({ ...value, alt: event.target.value })
            }
            className={INPUT_CLASS}
          />
          <FieldError message={fieldErrors[errKey("alt")]?.[0]} />
        </div>
      </div>

      <BlobUploadField
        label={`Unggah ${label}`}
        kind="image"
        value={value.imageUrl ?? ""}
        onChange={(url) => onChange({ ...value, imageUrl: url })}
        objectPosition={value.objectPosition ?? "50% 50%"}
        onObjectPositionChange={(position) =>
          onChange({ ...value, objectPosition: position })
        }
        error={fieldErrors[errKey("imageUrl")]?.[0]}
      />
    </div>
  );
}

function toKeyedStrings(
  values: readonly string[],
  prefix: string,
): KeyedString[] {
  return values.map((value, idx) => ({
    _key: `${prefix}-${idx}-${value.slice(0, 10)}`,
    value,
  }));
}

export function PendidikanEditor({ initialData }: PendidikanEditorProps) {
  const router = useRouter();
  const [activeTab, setActiveTab] = useState<PendidikanTabId>("ikhtisar");
  const [fromDatabase, setFromDatabase] = useState(initialData.fromDatabase);
  const [updatedAt, setUpdatedAt] = useState<string | null>(
    initialData.updatedAt,
  );

  const [overviewTitle, setOverviewTitle] = useState(
    initialData.data.overviewTitle,
  );
  const [overviewSummary, setOverviewSummary] = useState(
    initialData.data.overviewSummary,
  );
  const [headerMedia, setHeaderMedia] = useState<PendidikanMediaSlot>({
    ...initialData.data.headerMedia,
    imageUrl: initialData.data.headerMedia.imageUrl ?? "",
    objectPosition: initialData.data.headerMedia.objectPosition ?? "50% 50%",
  });

  const [stages, setStages] = useState<KeyedStage[]>(() =>
    initialData.data.stages.map((stage) => ({
      ...stage,
      highlights: toKeyedStrings(stage.highlights, stage.id),
    })),
  );

  const [bentoPillars, setBentoPillars] = useState<KeyedPillar[]>(() =>
    initialData.data.bentoPillars.map((pillar) => ({
      ...pillar,
      highlights: toKeyedStrings(pillar.highlights ?? [], pillar.id),
      media: pillar.media
        ? {
            ...pillar.media,
            imageUrl: pillar.media.imageUrl ?? "",
            objectPosition: pillar.media.objectPosition ?? "50% 50%",
          }
        : undefined,
    })),
  );

  const [featuredPrograms, setFeaturedPrograms] = useState<FeaturedProgram[]>(
    initialData.data.featuredPrograms,
  );
  const [extracurriculars, setExtracurriculars] = useState<
    ExtracurricularItem[]
  >(initialData.data.extracurriculars);
  const [dailySchedule, setDailySchedule] = useState<KeyedScheduleItem[]>(() =>
    initialData.data.dailySchedule.map((item, idx) => ({
      ...item,
      _key: `sched-${idx}-${item.time}`,
    })),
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
      overviewTitle,
      overviewSummary,
      headerMedia: {
        ...headerMedia,
        imageUrl: headerMedia.imageUrl?.trim() || undefined,
      },
      stages: stages.map((stage) => ({
        ...stage,
        highlights: stage.highlights.map((h) => h.value),
      })),
      bentoPillars: bentoPillars.map((pillar) => ({
        id: pillar.id,
        tabLabel: pillar.tabLabel?.trim() || undefined,
        metaLabel: pillar.metaLabel?.trim() || undefined,
        watermark: pillar.watermark?.trim() || undefined,
        surfaceTint: pillar.surfaceTint?.trim() || undefined,
        title: pillar.title,
        description: pillar.description,
        highlight: pillar.highlight,
        highlights:
          pillar.highlights.length > 0
            ? pillar.highlights.map((h) => h.value)
            : undefined,
        media: pillar.media
          ? {
              ...pillar.media,
              imageUrl: pillar.media.imageUrl?.trim() || undefined,
            }
          : undefined,
      })),
      featuredPrograms,
      extracurriculars,
      dailySchedule: dailySchedule.map(({ time, activity, period, note }) => ({
        time,
        activity,
        period,
        note: note?.trim() || undefined,
      })),
    };

    const parsed = pendidikanSettingsSchema.safeParse(payload, {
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
        text: `${parsed.error.issues[0]?.message ?? "Data pendidikan belum valid."} (${parsed.error.issues[0]?.path.join(".") || "umum"})`,
      });
      return;
    }

    setSubmitting(true);
    try {
      const response = await fetch("/api/admin/settings/pendidikan", {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(parsed.data),
      });

      const result = (await response.json().catch(() => ({}))) as
        | AdminApiSuccessPayload<AdminSingletonData<PendidikanData>>
        | AdminApiErrorPayload;

      if (!response.ok) {
        const errPayload = result as AdminApiErrorPayload;
        if (errPayload.fieldErrors) {
          setFieldErrors(errPayload.fieldErrors);
        }
        setFeedback({
          type: "error",
          text: errPayload.message ?? "Gagal menyimpan data pendidikan TMI.",
        });
        return;
      }

      const saved = (
        result as AdminApiSuccessPayload<AdminSingletonData<PendidikanData>>
      ).data;
      setFromDatabase(saved.fromDatabase);
      setUpdatedAt(saved.updatedAt);
      setFeedback({
        type: "success",
        text:
          (result as AdminApiSuccessPayload<AdminSingletonData<PendidikanData>>)
            .message ?? "Data pendidikan TMI berhasil disimpan.",
      });
      router.refresh();
    } catch {
      setFeedback({
        type: "error",
        text: "Terjadi gangguan jaringan saat menyimpan data pendidikan.",
      });
    } finally {
      setSubmitting(false);
    }
  }

  const tabs: { id: PendidikanTabId; label: string }[] = [
    { id: "ikhtisar", label: "Ikhtisar & Jenjang TMI" },
    { id: "pilar", label: "4 Pilar Pendidikan" },
    {
      id: "program",
      label: `Program Unggulan (${featuredPrograms.length})`,
    },
    { id: "ekskul", label: "Ekstrakurikuler & Jadwal Harian" },
  ];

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
            Pendidikan TMI untuk mempublikasikan ke Neon Postgres.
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

      <form onSubmit={handleSubmit} noValidate className="space-y-5">
        <div className="flex flex-col gap-3 rounded-[8px] border border-border bg-surface p-3 sm:flex-row sm:items-center sm:justify-between">
          <div
            role="tablist"
            aria-label="Bagian pendidikan TMI"
            className="flex flex-wrap gap-1.5"
          >
            {tabs.map((tab) => (
              <button
                key={tab.id}
                type="button"
                role="tab"
                aria-selected={activeTab === tab.id}
                onClick={() => setActiveTab(tab.id)}
                className={`rounded-[6px] px-3 py-2 text-xs font-medium transition-colors active:scale-[0.98] ${
                  activeTab === tab.id
                    ? "bg-brand text-white"
                    : "bg-surface-subtle text-ink-muted hover:text-ink"
                }`}
              >
                {tab.label}
              </button>
            ))}
          </div>

          <div className="flex items-center gap-3">
            {updatedAt ? (
              <span className="hidden font-mono text-[11px] text-ink-subtle xl:inline">
                Disimpan: {formatWibDateTime(updatedAt)}
              </span>
            ) : null}
            <Button
              type="submit"
              variant="primary"
              size="sm"
              disabled={submitting || !initialData.dbConfigured}
            >
              {submitting ? "Menyimpan..." : "Simpan Pendidikan TMI"}
            </Button>
          </div>
        </div>

        {/* TAB 1: Ikhtisar & Jenjang TMI */}
        {activeTab === "ikhtisar" ? (
          <div className="space-y-6">
            <section className="space-y-4 rounded-[8px] border border-border bg-surface p-5 sm:p-6">
              <h2 className="border-b border-border pb-3 font-serif text-xl font-medium text-ink">
                Ikhtisar Pendidikan TMI
              </h2>

              <div className="flex flex-col gap-1.5">
                <label
                  htmlFor="pend-overview-title"
                  className="text-sm font-medium text-ink"
                >
                  Judul Utama Pendidikan
                </label>
                <input
                  id="pend-overview-title"
                  type="text"
                  value={overviewTitle}
                  onChange={(event) => setOverviewTitle(event.target.value)}
                  className={INPUT_CLASS}
                />
                <FieldError message={fieldErrors.overviewTitle?.[0]} />
              </div>

              <div className="flex flex-col gap-1.5">
                <label
                  htmlFor="pend-overview-summary"
                  className="text-sm font-medium text-ink"
                >
                  Ringkasan Pendidikan
                </label>
                <textarea
                  id="pend-overview-summary"
                  rows={3}
                  value={overviewSummary}
                  onChange={(event) => setOverviewSummary(event.target.value)}
                  className={TEXTAREA_CLASS}
                />
                <FieldError message={fieldErrors.overviewSummary?.[0]} />
              </div>

              <MediaSlotFields
                idPrefix="pend-header-media"
                label="Foto Utama Halaman Pendidikan (PROG-01)"
                value={headerMedia}
                onChange={setHeaderMedia}
                errorPrefix="headerMedia"
                fieldErrors={fieldErrors}
              />
            </section>

            <section className="space-y-4 rounded-[8px] border border-border bg-surface p-5 sm:p-6">
              <div className="flex items-center justify-between border-b border-border pb-3">
                <h2 className="font-serif text-xl font-medium text-ink">
                  Jenjang Pendidikan TMI ({stages.length})
                </h2>
                <Button
                  type="button"
                  variant="secondary"
                  size="sm"
                  onClick={() =>
                    setStages((prev) => [
                      ...prev,
                      {
                        id: `jenjang-${Date.now()}`,
                        level: "Jenjang Baru",
                        duration: "3 Tahun",
                        equivalent: "Setara ...",
                        entryRequirement: "Syarat masuk jenjang",
                        focus: "Fokus pembelajaran jenjang ini.",
                        highlights: [
                          {
                            _key: `st-hl-${Date.now()}`,
                            value: "Capaian unggulan",
                          },
                        ],
                      },
                    ])
                  }
                >
                  <Plus size={15} weight="regular" aria-hidden="true" />
                  <span>Tambah Jenjang</span>
                </Button>
              </div>

              <div className="space-y-4">
                {stages.map((stage, idx) => (
                  <div
                    key={stage.id}
                    className="space-y-4 rounded-[8px] border border-border bg-canvas p-4"
                  >
                    <div className="flex items-center justify-between">
                      <span className="font-mono text-xs font-semibold text-brand">
                        Jenjang #{idx + 1} · {stage.level}
                      </span>
                      {stages.length > 1 ? (
                        <button
                          type="button"
                          onClick={() =>
                            setStages((prev) =>
                              prev.filter((item) => item.id !== stage.id),
                            )
                          }
                          className="text-xs text-status-error-fg hover:underline"
                        >
                          Hapus
                        </button>
                      ) : null}
                    </div>

                    <div className="grid gap-3 md:grid-cols-2">
                      <div className="flex flex-col gap-1">
                        <label
                          htmlFor={`st-level-${stage.id}`}
                          className="text-xs font-medium text-ink-muted"
                        >
                          Tingkat / Kelas
                        </label>
                        <input
                          id={`st-level-${stage.id}`}
                          type="text"
                          value={stage.level}
                          onChange={(event) =>
                            setStages((prev) =>
                              prev.map((item) =>
                                item.id === stage.id
                                  ? { ...item, level: event.target.value }
                                  : item,
                              ),
                            )
                          }
                          className={INPUT_CLASS}
                        />
                      </div>

                      <div className="flex flex-col gap-1">
                        <label
                          htmlFor={`st-dur-${stage.id}`}
                          className="text-xs font-medium text-ink-muted"
                        >
                          Durasi Studi
                        </label>
                        <input
                          id={`st-dur-${stage.id}`}
                          type="text"
                          value={stage.duration}
                          onChange={(event) =>
                            setStages((prev) =>
                              prev.map((item) =>
                                item.id === stage.id
                                  ? { ...item, duration: event.target.value }
                                  : item,
                              ),
                            )
                          }
                          className={INPUT_CLASS}
                        />
                      </div>

                      <div className="flex flex-col gap-1">
                        <label
                          htmlFor={`st-eq-${stage.id}`}
                          className="text-xs font-medium text-ink-muted"
                        >
                          Kesetaraan Formal
                        </label>
                        <input
                          id={`st-eq-${stage.id}`}
                          type="text"
                          value={stage.equivalent}
                          onChange={(event) =>
                            setStages((prev) =>
                              prev.map((item) =>
                                item.id === stage.id
                                  ? { ...item, equivalent: event.target.value }
                                  : item,
                              ),
                            )
                          }
                          className={INPUT_CLASS}
                        />
                      </div>

                      <div className="flex flex-col gap-1">
                        <label
                          htmlFor={`st-req-${stage.id}`}
                          className="text-xs font-medium text-ink-muted"
                        >
                          Syarat Lulusan Masuk
                        </label>
                        <input
                          id={`st-req-${stage.id}`}
                          type="text"
                          value={stage.entryRequirement}
                          onChange={(event) =>
                            setStages((prev) =>
                              prev.map((item) =>
                                item.id === stage.id
                                  ? {
                                      ...item,
                                      entryRequirement: event.target.value,
                                    }
                                  : item,
                              ),
                            )
                          }
                          className={INPUT_CLASS}
                        />
                      </div>

                      <div className="flex flex-col gap-1 md:col-span-2">
                        <label
                          htmlFor={`st-focus-${stage.id}`}
                          className="text-xs font-medium text-ink-muted"
                        >
                          Fokus Kurikulum
                        </label>
                        <textarea
                          id={`st-focus-${stage.id}`}
                          rows={2}
                          value={stage.focus}
                          onChange={(event) =>
                            setStages((prev) =>
                              prev.map((item) =>
                                item.id === stage.id
                                  ? { ...item, focus: event.target.value }
                                  : item,
                              ),
                            )
                          }
                          className={TEXTAREA_CLASS}
                        />
                      </div>
                    </div>

                    <div className="space-y-2 rounded-[6px] border border-border bg-surface p-3">
                      <div className="flex items-center justify-between">
                        <span className="text-xs font-semibold text-ink">
                          Poin Unggulan Jenjang
                        </span>
                        <button
                          type="button"
                          onClick={() =>
                            setStages((prev) =>
                              prev.map((item) =>
                                item.id === stage.id
                                  ? {
                                      ...item,
                                      highlights: [
                                        ...item.highlights,
                                        {
                                          _key: `st-hl-${Date.now()}`,
                                          value: "",
                                        },
                                      ],
                                    }
                                  : item,
                              ),
                            )
                          }
                          className="text-xs font-medium text-brand hover:underline"
                        >
                          + Tambah Poin
                        </button>
                      </div>
                      {stage.highlights.map((hl, hlIdx) => (
                        <div key={hl._key} className="flex items-center gap-2">
                          <input
                            type="text"
                            aria-label={`Sorotan jenjang ${idx + 1} poin ${hlIdx + 1}`}
                            value={hl.value}
                            onChange={(event) =>
                              setStages((prev) =>
                                prev.map((item) =>
                                  item.id === stage.id
                                    ? {
                                        ...item,
                                        highlights: item.highlights.map((h) =>
                                          h._key === hl._key
                                            ? {
                                                ...h,
                                                value: event.target.value,
                                              }
                                            : h,
                                        ),
                                      }
                                    : item,
                                ),
                              )
                            }
                            className={INPUT_CLASS}
                          />
                          {stage.highlights.length > 1 ? (
                            <button
                              type="button"
                              onClick={() =>
                                setStages((prev) =>
                                  prev.map((item) =>
                                    item.id === stage.id
                                      ? {
                                          ...item,
                                          highlights: item.highlights.filter(
                                            (h) => h._key !== hl._key,
                                          ),
                                        }
                                      : item,
                                  ),
                                )
                              }
                              className="text-xs text-status-error-fg hover:underline"
                            >
                              Hapus
                            </button>
                          ) : null}
                        </div>
                      ))}
                    </div>
                  </div>
                ))}
              </div>
            </section>
          </div>
        ) : null}

        {/* TAB 2: 4 Pilar Pendidikan */}
        {activeTab === "pilar" ? (
          <section className="space-y-4 rounded-[8px] border border-border bg-surface p-5 sm:p-6">
            <div className="flex items-center justify-between border-b border-border pb-3">
              <div>
                <h2 className="font-serif text-xl font-medium text-ink">
                  Pilar Pendidikan Pondok ({bentoPillars.length})
                </h2>
                <p className="text-xs text-ink-muted">
                  Ditampilkan pada etalase interaktif pilar pendidikan di
                  beranda.
                </p>
              </div>
              <Button
                type="button"
                variant="secondary"
                size="sm"
                onClick={() =>
                  setBentoPillars((prev) => [
                    ...prev,
                    {
                      id: `pillar-${Date.now()}`,
                      tabLabel: `0${prev.length + 1} Pilar Baru`,
                      metaLabel: `Pilar 0${prev.length + 1}`,
                      watermark: "MANHAJ",
                      surfaceTint: "#FFFFFF",
                      title: "Judul Pilar Baru",
                      description: "Deskripsi pilar pendidikan.",
                      highlight: "Sorotan singkat",
                      highlights: [
                        { _key: `pl-hl-${Date.now()}`, value: "Poin utama" },
                      ],
                      media: {
                        shotId: `PILAR-${prev.length + 1}`,
                        aspectRatio: "4:3",
                        subject: "Foto pilar pendidikan Al-Muflihin",
                        alt: "Foto pilar pendidikan Al-Muflihin",
                        imageUrl: "",
                        objectPosition: "50% 50%",
                      },
                    },
                  ])
                }
              >
                <Plus size={15} weight="regular" aria-hidden="true" />
                <span>Tambah Pilar</span>
              </Button>
            </div>

            <div className="space-y-5">
              {bentoPillars.map((pillar, idx) => (
                <div
                  key={pillar.id}
                  className="space-y-4 rounded-[8px] border border-border bg-canvas p-4"
                >
                  <div className="flex items-center justify-between">
                    <span className="font-mono text-xs font-semibold text-brand">
                      Pilar #{idx + 1} · {pillar.title}
                    </span>
                    {bentoPillars.length > 1 ? (
                      <button
                        type="button"
                        onClick={() =>
                          setBentoPillars((prev) =>
                            prev.filter((item) => item.id !== pillar.id),
                          )
                        }
                        className="text-xs text-status-error-fg hover:underline"
                      >
                        Hapus
                      </button>
                    ) : null}
                  </div>

                  <div className="grid gap-3 md:grid-cols-3">
                    <div className="flex flex-col gap-1.5">
                      <label
                        htmlFor={`pil-tab-${pillar.id}`}
                        className="text-xs font-medium text-ink-muted"
                      >
                        Label Tab
                      </label>
                      <input
                        id={`pil-tab-${pillar.id}`}
                        type="text"
                        value={pillar.tabLabel ?? ""}
                        onChange={(event) =>
                          setBentoPillars((prev) =>
                            prev.map((item) =>
                              item.id === pillar.id
                                ? { ...item, tabLabel: event.target.value }
                                : item,
                            ),
                          )
                        }
                        className={INPUT_CLASS}
                      />
                    </div>

                    <div className="flex flex-col gap-1.5">
                      <label
                        htmlFor={`pil-meta-${pillar.id}`}
                        className="text-xs font-medium text-ink-muted"
                      >
                        Label Meta
                      </label>
                      <input
                        id={`pil-meta-${pillar.id}`}
                        type="text"
                        value={pillar.metaLabel ?? ""}
                        onChange={(event) =>
                          setBentoPillars((prev) =>
                            prev.map((item) =>
                              item.id === pillar.id
                                ? { ...item, metaLabel: event.target.value }
                                : item,
                            ),
                          )
                        }
                        className={INPUT_CLASS}
                      />
                    </div>

                    <div className="flex flex-col gap-1.5">
                      <label
                        htmlFor={`pil-hl-${pillar.id}`}
                        className="text-xs font-medium text-ink-muted"
                      >
                        Teks Sorotan
                      </label>
                      <input
                        id={`pil-hl-${pillar.id}`}
                        type="text"
                        value={pillar.highlight}
                        onChange={(event) =>
                          setBentoPillars((prev) =>
                            prev.map((item) =>
                              item.id === pillar.id
                                ? { ...item, highlight: event.target.value }
                                : item,
                            ),
                          )
                        }
                        className={INPUT_CLASS}
                      />
                    </div>

                    <div className="flex flex-col gap-1.5">
                      <label
                        htmlFor={`pil-watermark-${pillar.id}`}
                        className="text-xs font-medium text-ink-muted"
                      >
                        Watermark Tipografi (Opsional)
                      </label>
                      <input
                        id={`pil-watermark-${pillar.id}`}
                        type="text"
                        value={pillar.watermark ?? ""}
                        onChange={(event) =>
                          setBentoPillars((prev) =>
                            prev.map((item) =>
                              item.id === pillar.id
                                ? { ...item, watermark: event.target.value }
                                : item,
                            ),
                          )
                        }
                        className={`${INPUT_CLASS} font-mono text-xs`}
                      />
                      <FieldError
                        message={
                          fieldErrors[`bentoPillars.${idx}.watermark`]?.[0]
                        }
                      />
                    </div>

                    <div className="flex flex-col gap-1.5">
                      <label
                        htmlFor={`pil-tint-${pillar.id}`}
                        className="text-xs font-medium text-ink-muted"
                      >
                        Warna Latar Kartu (Opsional)
                      </label>
                      <input
                        id={`pil-tint-${pillar.id}`}
                        type="text"
                        value={pillar.surfaceTint ?? ""}
                        onChange={(event) =>
                          setBentoPillars((prev) =>
                            prev.map((item) =>
                              item.id === pillar.id
                                ? { ...item, surfaceTint: event.target.value }
                                : item,
                            ),
                          )
                        }
                        className={`${INPUT_CLASS} font-mono text-xs`}
                      />
                      <FieldError
                        message={
                          fieldErrors[`bentoPillars.${idx}.surfaceTint`]?.[0]
                        }
                      />
                    </div>

                    <div className="flex flex-col gap-1.5 md:col-span-3">
                      <label
                        htmlFor={`pil-title-${pillar.id}`}
                        className="text-xs font-medium text-ink-muted"
                      >
                        Judul Pilar
                      </label>
                      <input
                        id={`pil-title-${pillar.id}`}
                        type="text"
                        value={pillar.title}
                        onChange={(event) =>
                          setBentoPillars((prev) =>
                            prev.map((item) =>
                              item.id === pillar.id
                                ? { ...item, title: event.target.value }
                                : item,
                            ),
                          )
                        }
                        className={INPUT_CLASS}
                      />
                      <FieldError
                        message={fieldErrors[`bentoPillars.${idx}.title`]?.[0]}
                      />
                    </div>

                    <div className="flex flex-col gap-1.5 md:col-span-3">
                      <label
                        htmlFor={`pil-desc-${pillar.id}`}
                        className="text-xs font-medium text-ink-muted"
                      >
                        Deskripsi Pilar
                      </label>
                      <textarea
                        id={`pil-desc-${pillar.id}`}
                        rows={2}
                        value={pillar.description}
                        onChange={(event) =>
                          setBentoPillars((prev) =>
                            prev.map((item) =>
                              item.id === pillar.id
                                ? { ...item, description: event.target.value }
                                : item,
                            ),
                          )
                        }
                        className={TEXTAREA_CLASS}
                      />
                      <FieldError
                        message={
                          fieldErrors[`bentoPillars.${idx}.description`]?.[0]
                        }
                      />
                    </div>
                  </div>

                  {/* Poin Sorotan Pilar (highlights) */}
                  <div className="space-y-3 rounded-[6px] border border-border bg-surface p-3">
                    <div className="flex items-center justify-between gap-2">
                      <span className="text-xs font-semibold text-ink">
                        Poin Sorotan Pilar ({pillar.highlights.length})
                      </span>
                      <button
                        type="button"
                        onClick={() =>
                          setBentoPillars((prev) =>
                            prev.map((item) =>
                              item.id === pillar.id
                                ? {
                                    ...item,
                                    highlights: [
                                      ...item.highlights,
                                      {
                                        _key: `pl-hl-${Date.now()}-${item.highlights.length}`,
                                        value: "",
                                      },
                                    ],
                                  }
                                : item,
                            ),
                          )
                        }
                        className="text-xs font-medium text-brand hover:underline active:scale-[0.98]"
                      >
                        + Tambah Poin
                      </button>
                    </div>

                    {pillar.highlights.length === 0 ? (
                      <p className="text-xs text-ink-subtle">
                        Belum ada poin sorotan tambahan. Klik + Tambah Poin
                        untuk menambahkan daftar poin pada etalase beranda.
                      </p>
                    ) : (
                      pillar.highlights.map((hl, hlIdx) => (
                        <div key={hl._key} className="flex flex-col gap-1.5">
                          <label
                            htmlFor={`pil-hls-${pillar.id}-${hl._key}`}
                            className="text-[11px] font-medium text-ink-muted"
                          >
                            Poin Sorotan #{hlIdx + 1}
                          </label>
                          <div className="flex items-center gap-2">
                            <input
                              id={`pil-hls-${pillar.id}-${hl._key}`}
                              type="text"
                              value={hl.value}
                              onChange={(event) =>
                                setBentoPillars((prev) =>
                                  prev.map((item) =>
                                    item.id === pillar.id
                                      ? {
                                          ...item,
                                          highlights: item.highlights.map(
                                            (h) =>
                                              h._key === hl._key
                                                ? {
                                                    ...h,
                                                    value: event.target.value,
                                                  }
                                                : h,
                                          ),
                                        }
                                      : item,
                                  ),
                                )
                              }
                              className={INPUT_CLASS}
                            />
                            <button
                              type="button"
                              onClick={() =>
                                setBentoPillars((prev) =>
                                  prev.map((item) =>
                                    item.id === pillar.id
                                      ? {
                                          ...item,
                                          highlights: item.highlights.filter(
                                            (h) => h._key !== hl._key,
                                          ),
                                        }
                                      : item,
                                  ),
                                )
                              }
                              className="text-xs text-status-error-fg hover:underline active:scale-[0.98]"
                            >
                              Hapus
                            </button>
                          </div>
                          <FieldError
                            message={
                              fieldErrors[
                                `bentoPillars.${idx}.highlights.${hlIdx}`
                              ]?.[0]
                            }
                          />
                        </div>
                      ))
                    )}
                  </div>

                  {pillar.media ? (
                    <MediaSlotFields
                      idPrefix={`pil-media-${pillar.id}`}
                      label={`Foto Pilar #${idx + 1}`}
                      value={pillar.media}
                      onChange={(nextMedia) =>
                        setBentoPillars((prev) =>
                          prev.map((item) =>
                            item.id === pillar.id
                              ? { ...item, media: nextMedia }
                              : item,
                          ),
                        )
                      }
                      errorPrefix={`bentoPillars.${idx}.media`}
                      fieldErrors={fieldErrors}
                    />
                  ) : null}
                </div>
              ))}
            </div>
          </section>
        ) : null}

        {/* TAB 3: 18 Program Unggulan */}
        {activeTab === "program" ? (
          <section className="space-y-4 rounded-[8px] border border-border bg-surface p-5 sm:p-6">
            <div className="flex flex-wrap items-center justify-between gap-2 border-b border-border pb-3">
              <div>
                <h2 className="font-serif text-xl font-medium text-ink">
                  Program Unggulan Pondok ({featuredPrograms.length})
                </h2>
                <p className="text-xs text-ink-muted">
                  Kelola daftar lengkap 18 program unggulan beserta nomor urut
                  dan kategorinya.
                </p>
              </div>
              <Button
                type="button"
                variant="secondary"
                size="sm"
                onClick={() =>
                  setFeaturedPrograms((prev) => [
                    ...prev,
                    {
                      id: `prog-${Date.now()}`,
                      number: prev.length + 1,
                      title: "Program Baru",
                      category: "Al-Qur'an & Ibadah",
                      summary: "Penjelasan ringkas program unggulan.",
                    },
                  ])
                }
              >
                <Plus size={15} weight="regular" aria-hidden="true" />
                <span>Tambah Program</span>
              </Button>
            </div>

            <div className="space-y-3">
              {featuredPrograms.map((program, idx) => (
                <div
                  key={program.id}
                  className="space-y-3 rounded-[8px] border border-border bg-canvas p-4"
                >
                  <div className="flex items-center justify-between">
                    <span className="font-mono text-xs font-semibold text-brand">
                      Program #{String(program.number).padStart(2, "0")}
                    </span>
                    {featuredPrograms.length > 1 ? (
                      <button
                        type="button"
                        onClick={() =>
                          setFeaturedPrograms((prev) =>
                            prev.filter((item) => item.id !== program.id),
                          )
                        }
                        className="inline-flex items-center gap-1 text-xs text-status-error-fg hover:underline"
                      >
                        <Trash size={14} weight="regular" aria-hidden="true" />
                        <span>Hapus</span>
                      </button>
                    ) : null}
                  </div>

                  <div className="grid gap-3 md:grid-cols-4">
                    <div className="flex flex-col gap-1">
                      <label
                        htmlFor={`prog-num-${program.id}`}
                        className="text-xs font-medium text-ink-muted"
                      >
                        Nomor
                      </label>
                      <input
                        id={`prog-num-${program.id}`}
                        type="number"
                        min={1}
                        max={100}
                        value={program.number}
                        onChange={(event) =>
                          setFeaturedPrograms((prev) =>
                            prev.map((item) =>
                              item.id === program.id
                                ? {
                                    ...item,
                                    number: Number(event.target.value) || 1,
                                  }
                                : item,
                            ),
                          )
                        }
                        className={`${INPUT_CLASS} font-mono text-xs`}
                      />
                    </div>

                    <div className="flex flex-col gap-1 md:col-span-2">
                      <label
                        htmlFor={`prog-title-${program.id}`}
                        className="text-xs font-medium text-ink-muted"
                      >
                        Nama Program
                      </label>
                      <input
                        id={`prog-title-${program.id}`}
                        type="text"
                        value={program.title}
                        onChange={(event) =>
                          setFeaturedPrograms((prev) =>
                            prev.map((item) =>
                              item.id === program.id
                                ? { ...item, title: event.target.value }
                                : item,
                            ),
                          )
                        }
                        className={INPUT_CLASS}
                      />
                      <FieldError
                        message={
                          fieldErrors[`featuredPrograms.${idx}.title`]?.[0]
                        }
                      />
                    </div>

                    <div className="flex flex-col gap-1">
                      <label
                        htmlFor={`prog-cat-${program.id}`}
                        className="text-xs font-medium text-ink-muted"
                      >
                        Kategori
                      </label>
                      <select
                        id={`prog-cat-${program.id}`}
                        value={program.category}
                        onChange={(event) =>
                          setFeaturedPrograms((prev) =>
                            prev.map((item) =>
                              item.id === program.id
                                ? {
                                    ...item,
                                    category: event.target
                                      .value as ProgramCategory,
                                  }
                                : item,
                            ),
                          )
                        }
                        className={INPUT_CLASS}
                      >
                        {PROGRAM_CATEGORIES.map((category) => (
                          <option key={category} value={category}>
                            {category}
                          </option>
                        ))}
                      </select>
                    </div>

                    <div className="flex flex-col gap-1 md:col-span-4">
                      <label
                        htmlFor={`prog-summary-${program.id}`}
                        className="text-xs font-medium text-ink-muted"
                      >
                        Ringkasan Program
                      </label>
                      <input
                        id={`prog-summary-${program.id}`}
                        type="text"
                        value={program.summary}
                        onChange={(event) =>
                          setFeaturedPrograms((prev) =>
                            prev.map((item) =>
                              item.id === program.id
                                ? { ...item, summary: event.target.value }
                                : item,
                            ),
                          )
                        }
                        className={INPUT_CLASS}
                      />
                      <FieldError
                        message={
                          fieldErrors[`featuredPrograms.${idx}.summary`]?.[0]
                        }
                      />
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </section>
        ) : null}

        {/* TAB 4: Ekstrakurikuler & Jadwal Harian */}
        {activeTab === "ekskul" ? (
          <div className="space-y-6">
            <section className="space-y-4 rounded-[8px] border border-border bg-surface p-5 sm:p-6">
              <div className="flex items-center justify-between border-b border-border pb-3">
                <h2 className="font-serif text-xl font-medium text-ink">
                  Ekstrakurikuler Santri ({extracurriculars.length})
                </h2>
                <Button
                  type="button"
                  variant="secondary"
                  size="sm"
                  onClick={() =>
                    setExtracurriculars((prev) => [
                      ...prev,
                      {
                        id: `ekskul-${Date.now()}`,
                        name: "Ekstrakurikuler Baru",
                        category: "Keilmuan & Sosial",
                        schedule: "Sabtu · 16.00 WIB",
                        description: "Penjelasan kegiatan ekstrakurikuler.",
                      },
                    ])
                  }
                >
                  <Plus size={15} weight="regular" aria-hidden="true" />
                  <span>Tambah Ekskul</span>
                </Button>
              </div>

              <div className="space-y-3">
                {extracurriculars.map((ekskul) => (
                  <div
                    key={ekskul.id}
                    className="space-y-3 rounded-[8px] border border-border bg-canvas p-4"
                  >
                    <div className="flex items-center justify-between">
                      <span className="font-mono text-xs text-ink-muted">
                        {ekskul.name}
                      </span>
                      {extracurriculars.length > 1 ? (
                        <button
                          type="button"
                          onClick={() =>
                            setExtracurriculars((prev) =>
                              prev.filter((item) => item.id !== ekskul.id),
                            )
                          }
                          className="text-xs text-status-error-fg hover:underline"
                        >
                          Hapus
                        </button>
                      ) : null}
                    </div>

                    <div className="grid gap-3 md:grid-cols-3">
                      <div className="flex flex-col gap-1">
                        <label
                          htmlFor={`eks-name-${ekskul.id}`}
                          className="text-xs font-medium text-ink-muted"
                        >
                          Nama Ekskul
                        </label>
                        <input
                          id={`eks-name-${ekskul.id}`}
                          type="text"
                          value={ekskul.name}
                          onChange={(event) =>
                            setExtracurriculars((prev) =>
                              prev.map((item) =>
                                item.id === ekskul.id
                                  ? { ...item, name: event.target.value }
                                  : item,
                              ),
                            )
                          }
                          className={INPUT_CLASS}
                        />
                      </div>

                      <div className="flex flex-col gap-1">
                        <label
                          htmlFor={`eks-cat-${ekskul.id}`}
                          className="text-xs font-medium text-ink-muted"
                        >
                          Kategori
                        </label>
                        <select
                          id={`eks-cat-${ekskul.id}`}
                          value={ekskul.category}
                          onChange={(event) =>
                            setExtracurriculars((prev) =>
                              prev.map((item) =>
                                item.id === ekskul.id
                                  ? {
                                      ...item,
                                      category: event.target
                                        .value as ExtracurricularCategory,
                                    }
                                  : item,
                              ),
                            )
                          }
                          className={INPUT_CLASS}
                        >
                          {EKSTRACURRICULAR_CATEGORIES.map((category) => (
                            <option key={category} value={category}>
                              {category}
                            </option>
                          ))}
                        </select>
                      </div>

                      <div className="flex flex-col gap-1">
                        <label
                          htmlFor={`eks-sched-${ekskul.id}`}
                          className="text-xs font-medium text-ink-muted"
                        >
                          Jadwal Latihan
                        </label>
                        <input
                          id={`eks-sched-${ekskul.id}`}
                          type="text"
                          value={ekskul.schedule}
                          onChange={(event) =>
                            setExtracurriculars((prev) =>
                              prev.map((item) =>
                                item.id === ekskul.id
                                  ? { ...item, schedule: event.target.value }
                                  : item,
                              ),
                            )
                          }
                          className={INPUT_CLASS}
                        />
                      </div>

                      <div className="flex flex-col gap-1 md:col-span-3">
                        <label
                          htmlFor={`eks-desc-${ekskul.id}`}
                          className="text-xs font-medium text-ink-muted"
                        >
                          Deskripsi
                        </label>
                        <input
                          id={`eks-desc-${ekskul.id}`}
                          type="text"
                          value={ekskul.description}
                          onChange={(event) =>
                            setExtracurriculars((prev) =>
                              prev.map((item) =>
                                item.id === ekskul.id
                                  ? { ...item, description: event.target.value }
                                  : item,
                              ),
                            )
                          }
                          className={INPUT_CLASS}
                        />
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            </section>

            <section className="space-y-4 rounded-[8px] border border-border bg-surface p-5 sm:p-6">
              <div className="flex items-center justify-between border-b border-border pb-3">
                <h2 className="font-serif text-xl font-medium text-ink">
                  Jadwal Harian Santri ({dailySchedule.length})
                </h2>
                <Button
                  type="button"
                  variant="secondary"
                  size="sm"
                  onClick={() =>
                    setDailySchedule((prev) => [
                      ...prev,
                      {
                        _key: `sched-${Date.now()}`,
                        time: "00.00 WIB",
                        activity: "Kegiatan baru",
                        period: "Pagi & Ibadah",
                        note: "",
                      },
                    ])
                  }
                >
                  <Plus size={15} weight="regular" aria-hidden="true" />
                  <span>Tambah Jadwal</span>
                </Button>
              </div>

              <div className="space-y-3">
                {dailySchedule.map((row) => (
                  <div
                    key={row._key}
                    className="grid gap-3 rounded-[8px] border border-border bg-canvas p-3.5 md:grid-cols-12"
                  >
                    <div className="flex flex-col gap-1 md:col-span-2">
                      <label
                        htmlFor={`sch-time-${row._key}`}
                        className="text-xs font-medium text-ink-muted"
                      >
                        Waktu (WIB)
                      </label>
                      <input
                        id={`sch-time-${row._key}`}
                        type="text"
                        value={row.time}
                        onChange={(event) =>
                          setDailySchedule((prev) =>
                            prev.map((item) =>
                              item._key === row._key
                                ? { ...item, time: event.target.value }
                                : item,
                            ),
                          )
                        }
                        className={`${INPUT_CLASS} font-mono text-xs`}
                      />
                    </div>

                    <div className="flex flex-col gap-1 md:col-span-3">
                      <label
                        htmlFor={`sch-period-${row._key}`}
                        className="text-xs font-medium text-ink-muted"
                      >
                        Periode
                      </label>
                      <select
                        id={`sch-period-${row._key}`}
                        value={row.period}
                        onChange={(event) =>
                          setDailySchedule((prev) =>
                            prev.map((item) =>
                              item._key === row._key
                                ? {
                                    ...item,
                                    period: event.target
                                      .value as SchedulePeriod,
                                  }
                                : item,
                            ),
                          )
                        }
                        className={INPUT_CLASS}
                      >
                        {SCHEDULE_PERIODS.map((period) => (
                          <option key={period} value={period}>
                            {period}
                          </option>
                        ))}
                      </select>
                    </div>

                    <div className="flex flex-col gap-1 md:col-span-4">
                      <label
                        htmlFor={`sch-act-${row._key}`}
                        className="text-xs font-medium text-ink-muted"
                      >
                        Aktivitas
                      </label>
                      <input
                        id={`sch-act-${row._key}`}
                        type="text"
                        value={row.activity}
                        onChange={(event) =>
                          setDailySchedule((prev) =>
                            prev.map((item) =>
                              item._key === row._key
                                ? { ...item, activity: event.target.value }
                                : item,
                            ),
                          )
                        }
                        className={INPUT_CLASS}
                      />
                    </div>

                    <div className="flex flex-col gap-1 md:col-span-2">
                      <label
                        htmlFor={`sch-note-${row._key}`}
                        className="text-xs font-medium text-ink-muted"
                      >
                        Catatan (Opsional)
                      </label>
                      <input
                        id={`sch-note-${row._key}`}
                        type="text"
                        value={row.note ?? ""}
                        onChange={(event) =>
                          setDailySchedule((prev) =>
                            prev.map((item) =>
                              item._key === row._key
                                ? { ...item, note: event.target.value }
                                : item,
                            ),
                          )
                        }
                        className={INPUT_CLASS}
                      />
                    </div>

                    <div className="flex items-end justify-end md:col-span-1">
                      {dailySchedule.length > 1 ? (
                        <button
                          type="button"
                          aria-label="Hapus jadwal"
                          onClick={() =>
                            setDailySchedule((prev) =>
                              prev.filter((item) => item._key !== row._key),
                            )
                          }
                          className="inline-flex h-10 w-10 items-center justify-center rounded-[6px] border border-border text-status-error-fg hover:bg-status-error-bg"
                        >
                          <Trash
                            size={15}
                            weight="regular"
                            aria-hidden="true"
                          />
                        </button>
                      ) : null}
                    </div>
                  </div>
                ))}
              </div>
            </section>
          </div>
        ) : null}

        <div className="flex justify-end rounded-[8px] border border-border bg-surface p-4">
          <Button
            type="submit"
            variant="primary"
            size="md"
            disabled={submitting || !initialData.dbConfigured}
          >
            {submitting ? "Menyimpan..." : "Simpan Seluruh Pendidikan TMI"}
          </Button>
        </div>
      </form>
    </div>
  );
}
