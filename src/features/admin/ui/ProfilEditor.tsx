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
  FacilityItem,
  LeadershipMember,
  MediaSlot,
  MottoItem,
  PancaJiwaItem,
  ProfilPesantren,
  StatItem,
  WalkthroughChapter,
  WalkthroughHotspot,
} from "@/features/profil/domain/types";
import { formatWibDateTime } from "@/shared/lib/formatters";
import { Button } from "@/shared/ui/Button";
import { profilSettingsSchema } from "@/shared/validation/cmsSchemas";

export interface ProfilEditorProps {
  initialData: AdminSingletonData<ProfilPesantren>;
}

type ProfilTabId = "identitas" | "tur" | "sejarah" | "pimpinan";

interface KeyedString {
  _key: string;
  value: string;
}

interface KeyedHotspot extends WalkthroughHotspot {
  _key: string;
}

interface KeyedStat extends StatItem {
  _key: string;
}

interface KeyedChapter {
  id: string;
  sceneNumber: string;
  timeLabel: string;
  title: string;
  description: string;
  highlights: KeyedString[];
  media: MediaSlot;
  hotspots: KeyedHotspot[];
  transitionClipUrl: string;
}

interface KeyedPancaJiwa extends PancaJiwaItem {
  _key: string;
}

interface KeyedMotto extends MottoItem {
  _key: string;
}

interface KeyedLeader extends LeadershipMember {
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
  value: MediaSlot;
  onChange: (next: MediaSlot) => void;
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

function toKeyedHotspots(
  hotspots: readonly WalkthroughHotspot[] | undefined,
  prefix: string,
): KeyedHotspot[] {
  return (hotspots ?? []).map((item, idx) => ({
    ...item,
    _key: `${prefix}-hs-${idx}-${item.label.slice(0, 10)}`,
  }));
}

function toKeyedChapters(
  chapters: readonly WalkthroughChapter[],
): KeyedChapter[] {
  return chapters.map((chapter) => ({
    id: chapter.id,
    sceneNumber: chapter.sceneNumber,
    timeLabel: chapter.timeLabel,
    title: chapter.title,
    description: chapter.description,
    highlights: toKeyedStrings(chapter.highlights, `${chapter.id}-hl`),
    media: {
      ...chapter.media,
      imageUrl: chapter.media.imageUrl ?? "",
      objectPosition: chapter.media.objectPosition ?? "50% 50%",
    },
    hotspots: toKeyedHotspots(chapter.hotspots, chapter.id),
    transitionClipUrl: chapter.transitionClipUrl ?? "",
  }));
}

export function ProfilEditor({ initialData }: ProfilEditorProps) {
  const router = useRouter();
  const [activeTab, setActiveTab] = useState<ProfilTabId>("identitas");
  const [fromDatabase, setFromDatabase] = useState(initialData.fromDatabase);
  const [updatedAt, setUpdatedAt] = useState<string | null>(
    initialData.updatedAt,
  );

  // Identitas & Hero
  const [institutionName, setInstitutionName] = useState(
    initialData.data.institutionName,
  );
  const [arabicName, setArabicName] = useState(initialData.data.arabicName);
  const [arabicGreeting, setArabicGreeting] = useState(
    initialData.data.arabicGreeting,
  );
  const [tagline, setTagline] = useState(initialData.data.tagline);
  const [shortSummary, setShortSummary] = useState(
    initialData.data.shortSummary,
  );
  const [foundedYear, setFoundedYear] = useState(initialData.data.foundedYear);
  const [heroMedia, setHeroMedia] = useState<MediaSlot>({
    ...initialData.data.heroMedia,
    imageUrl: initialData.data.heroMedia.imageUrl ?? "",
    objectPosition: initialData.data.heroMedia.objectPosition ?? "50% 50%",
  });
  const [courtyardHotspots, setCourtyardHotspots] = useState<KeyedHotspot[]>(
    () => toKeyedHotspots(initialData.data.courtyardHotspots, "courtyard"),
  );

  // Stats & Tur 24 Jam
  const [stats, setStats] = useState<KeyedStat[]>(() =>
    initialData.data.stats.map((item, idx) => ({
      ...item,
      _key: `stat-${idx}-${item.label.slice(0, 10)}`,
    })),
  );
  const [walkthroughTitle, setWalkthroughTitle] = useState(
    initialData.data.walkthroughTitle,
  );
  const [walkthroughSubtitle, setWalkthroughSubtitle] = useState(
    initialData.data.walkthroughSubtitle,
  );
  const [walkthroughChapters, setWalkthroughChapters] = useState<
    KeyedChapter[]
  >(() => toKeyedChapters(initialData.data.walkthroughChapters));

  // Sejarah, Visi, Misi, Panca Jiwa, Motto
  const [historyTitle, setHistoryTitle] = useState(
    initialData.data.historyTitle,
  );
  const [historyParagraphs, setHistoryParagraphs] = useState<KeyedString[]>(
    () => toKeyedStrings(initialData.data.historyParagraphs, "hist"),
  );
  const [historyMedia, setHistoryMedia] = useState<MediaSlot>({
    ...initialData.data.historyMedia,
    imageUrl: initialData.data.historyMedia.imageUrl ?? "",
    objectPosition: initialData.data.historyMedia.objectPosition ?? "50% 50%",
  });
  const [vision, setVision] = useState(initialData.data.vision);
  const [missions, setMissions] = useState<KeyedString[]>(() =>
    toKeyedStrings(initialData.data.missions, "misi"),
  );
  const [pancaJiwa, setPancaJiwa] = useState<KeyedPancaJiwa[]>(() =>
    initialData.data.pancaJiwa.map((item, idx) => ({
      ...item,
      _key: `pj-${idx}-${item.title.slice(0, 10)}`,
    })),
  );
  const [mottos, setMottos] = useState<KeyedMotto[]>(() =>
    initialData.data.mottos.map((item, idx) => ({
      ...item,
      _key: `motto-${idx}-${item.idTitle.slice(0, 10)}`,
    })),
  );

  // Pimpinan & Fasilitas
  const [leadership, setLeadership] = useState<KeyedLeader[]>(() =>
    initialData.data.leadership.map((item, idx) => ({
      ...item,
      media: {
        ...item.media,
        imageUrl: item.media.imageUrl ?? "",
        objectPosition: item.media.objectPosition ?? "50% 50%",
      },
      _key: `leader-${idx}-${item.name.slice(0, 10)}`,
    })),
  );
  const [facilities, setFacilities] = useState<FacilityItem[]>(() =>
    initialData.data.facilities.map((item) => ({
      ...item,
      media: {
        ...item.media,
        imageUrl: item.media.imageUrl ?? "",
        objectPosition: item.media.objectPosition ?? "50% 50%",
      },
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
      institutionName,
      arabicName,
      arabicGreeting,
      tagline,
      shortSummary,
      foundedYear,
      heroMedia: {
        ...heroMedia,
        imageUrl: heroMedia.imageUrl?.trim() || undefined,
      },
      courtyardHotspots:
        courtyardHotspots.length > 0
          ? courtyardHotspots.map(({ label, u, v, inTime, outTime }) => ({
              label,
              u,
              v,
              inTime,
              outTime,
            }))
          : undefined,
      stats: stats.map(({ label, value, unit }) => ({
        label,
        value,
        unit: unit?.trim() || undefined,
      })),
      walkthroughTitle,
      walkthroughSubtitle,
      walkthroughChapters: walkthroughChapters.map((ch) => ({
        id: ch.id,
        sceneNumber: ch.sceneNumber,
        timeLabel: ch.timeLabel,
        title: ch.title,
        description: ch.description,
        highlights: ch.highlights.map((h) => h.value),
        media: {
          ...ch.media,
          imageUrl: ch.media.imageUrl?.trim() || undefined,
        },
        hotspots:
          ch.hotspots.length > 0
            ? ch.hotspots.map(({ label, u, v, inTime, outTime }) => ({
                label,
                u,
                v,
                inTime,
                outTime,
              }))
            : undefined,
        transitionClipUrl: ch.transitionClipUrl.trim() || undefined,
      })),
      historyTitle,
      historyParagraphs: historyParagraphs.map((p) => p.value),
      historyMedia: {
        ...historyMedia,
        imageUrl: historyMedia.imageUrl?.trim() || undefined,
      },
      vision,
      missions: missions.map((m) => m.value),
      pancaJiwa: pancaJiwa.map(({ title, description }) => ({
        title,
        description,
      })),
      mottos: mottos.map(({ idTitle, enSubtitle, description }) => ({
        idTitle,
        enSubtitle,
        description,
      })),
      leadership: leadership.map(({ name, role, bio, media }) => ({
        name,
        role,
        bio,
        media: {
          ...media,
          imageUrl: media.imageUrl?.trim() || undefined,
        },
      })),
      facilities: facilities.map((fac) => ({
        ...fac,
        media: {
          ...fac.media,
          imageUrl: fac.media.imageUrl?.trim() || undefined,
        },
      })),
    };

    const parsed = profilSettingsSchema.safeParse(payload, { jitless: true });
    if (!parsed.success) {
      const nextErrors: Record<string, string[]> = {};
      for (const issue of parsed.error.issues) {
        const key = issue.path.length > 0 ? issue.path.join(".") : "_form";
        nextErrors[key] = [...(nextErrors[key] ?? []), issue.message];
      }
      setFieldErrors(nextErrors);
      setFeedback({
        type: "error",
        text: `${parsed.error.issues[0]?.message ?? "Data profil belum valid."} (${parsed.error.issues[0]?.path.join(".") || "umum"})`,
      });
      return;
    }

    setSubmitting(true);
    try {
      const response = await fetch("/api/admin/settings/profil", {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(parsed.data),
      });

      const result = (await response.json().catch(() => ({}))) as
        | AdminApiSuccessPayload<AdminSingletonData<ProfilPesantren>>
        | AdminApiErrorPayload;

      if (!response.ok) {
        const errPayload = result as AdminApiErrorPayload;
        if (errPayload.fieldErrors) {
          setFieldErrors(errPayload.fieldErrors);
        }
        setFeedback({
          type: "error",
          text: errPayload.message ?? "Gagal menyimpan profil pesantren.",
        });
        return;
      }

      const saved = (
        result as AdminApiSuccessPayload<AdminSingletonData<ProfilPesantren>>
      ).data;
      setFromDatabase(saved.fromDatabase);
      setUpdatedAt(saved.updatedAt);
      setFeedback({
        type: "success",
        text:
          (
            result as AdminApiSuccessPayload<
              AdminSingletonData<ProfilPesantren>
            >
          ).message ?? "Profil pesantren berhasil disimpan.",
      });
      router.refresh();
    } catch {
      setFeedback({
        type: "error",
        text: "Terjadi gangguan jaringan saat menyimpan profil.",
      });
    } finally {
      setSubmitting(false);
    }
  }

  const tabs: { id: ProfilTabId; label: string }[] = [
    { id: "identitas", label: "Identitas & Hero" },
    { id: "tur", label: "Statistik & Tur 24 Jam" },
    { id: "sejarah", label: "Sejarah, Visi & Panca Jiwa" },
    { id: "pimpinan", label: "Pimpinan & Fasilitas" },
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
            Profil Pesantren untuk mempublikasikan ke Neon Postgres.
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
        {/* Tab Bar + Save Header */}
        <div className="flex flex-col gap-3 rounded-[8px] border border-border bg-surface p-3 sm:flex-row sm:items-center sm:justify-between">
          <div
            role="tablist"
            aria-label="Bagian profil pesantren"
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
              {submitting ? "Menyimpan..." : "Simpan Profil Pesantren"}
            </Button>
          </div>
        </div>

        {/* TAB 1: Identitas & Hero */}
        {activeTab === "identitas" ? (
          <div className="space-y-6 rounded-[8px] border border-border bg-surface p-5 sm:p-6">
            <h2 className="border-b border-border pb-3 font-serif text-xl font-medium text-ink">
              Identitas Lembaga & Pembuka Beranda (Hero)
            </h2>

            <div className="grid gap-5 md:grid-cols-2">
              <div className="flex flex-col gap-1.5">
                <label
                  htmlFor="profil-inst"
                  className="text-sm font-medium text-ink"
                >
                  Nama Lembaga
                </label>
                <input
                  id="profil-inst"
                  type="text"
                  value={institutionName}
                  onChange={(event) => setInstitutionName(event.target.value)}
                  className={INPUT_CLASS}
                />
                <FieldError message={fieldErrors.institutionName?.[0]} />
              </div>

              <div className="flex flex-col gap-1.5">
                <label
                  htmlFor="profil-founded"
                  className="text-sm font-medium text-ink"
                >
                  Tahun Berdiri (TMI)
                </label>
                <input
                  id="profil-founded"
                  type="number"
                  min={1900}
                  max={2100}
                  value={foundedYear}
                  onChange={(event) =>
                    setFoundedYear(Number(event.target.value) || 2003)
                  }
                  className={`${INPUT_CLASS} font-mono text-xs`}
                />
                <FieldError message={fieldErrors.foundedYear?.[0]} />
              </div>

              <div className="flex flex-col gap-1.5">
                <label
                  htmlFor="profil-arabic-name"
                  className="text-sm font-medium text-ink"
                >
                  Nama Arab (Kaligrafi)
                </label>
                <input
                  id="profil-arabic-name"
                  type="text"
                  dir="rtl"
                  lang="ar"
                  value={arabicName}
                  onChange={(event) => setArabicName(event.target.value)}
                  className={INPUT_CLASS}
                />
                <FieldError message={fieldErrors.arabicName?.[0]} />
              </div>

              <div className="flex flex-col gap-1.5">
                <label
                  htmlFor="profil-arabic-greeting"
                  className="text-sm font-medium text-ink"
                >
                  Salam Pembuka Arab
                </label>
                <input
                  id="profil-arabic-greeting"
                  type="text"
                  dir="rtl"
                  lang="ar"
                  value={arabicGreeting}
                  onChange={(event) => setArabicGreeting(event.target.value)}
                  className={INPUT_CLASS}
                />
                <FieldError message={fieldErrors.arabicGreeting?.[0]} />
              </div>

              <div className="flex flex-col gap-1.5 md:col-span-2">
                <label
                  htmlFor="profil-tagline"
                  className="text-sm font-medium text-ink"
                >
                  Tagline Utama
                </label>
                <input
                  id="profil-tagline"
                  type="text"
                  value={tagline}
                  onChange={(event) => setTagline(event.target.value)}
                  className={INPUT_CLASS}
                />
                <FieldError message={fieldErrors.tagline?.[0]} />
              </div>

              <div className="flex flex-col gap-1.5 md:col-span-2">
                <label
                  htmlFor="profil-short-summary"
                  className="text-sm font-medium text-ink"
                >
                  Ringkasan Singkat Hero
                </label>
                <textarea
                  id="profil-short-summary"
                  rows={3}
                  value={shortSummary}
                  onChange={(event) => setShortSummary(event.target.value)}
                  className={TEXTAREA_CLASS}
                />
                <FieldError message={fieldErrors.shortSummary?.[0]} />
              </div>
            </div>

            <MediaSlotFields
              idPrefix="profil-hero"
              label="Foto Latar Hero Beranda (HERO-01)"
              value={heroMedia}
              onChange={setHeroMedia}
              errorPrefix="heroMedia"
              fieldErrors={fieldErrors}
            />

            <div className="space-y-3 rounded-[8px] border border-border bg-canvas p-4">
              <div className="flex items-center justify-between gap-2">
                <div>
                  <h3 className="text-sm font-semibold text-ink">
                    Pin Hotspot Halaman Kampus ({courtyardHotspots.length})
                  </h3>
                  <p className="text-xs text-ink-muted">
                    Titik penanda arsitektural pada adegan pembuka Tur Kampus.
                  </p>
                </div>
                <Button
                  type="button"
                  variant="secondary"
                  size="sm"
                  onClick={() =>
                    setCourtyardHotspots((prev) => [
                      ...prev,
                      {
                        _key: `cy-hs-${Date.now()}`,
                        label: "TITIK BARU",
                        u: 0.5,
                        v: 0.5,
                        inTime: 1.8,
                        outTime: 2.4,
                      },
                    ])
                  }
                >
                  <Plus size={15} weight="regular" aria-hidden="true" />
                  <span>Tambah Pin</span>
                </Button>
              </div>

              {courtyardHotspots.map((hs, idx) => (
                <div
                  key={hs._key}
                  className="grid gap-3 rounded-[6px] border border-border bg-surface p-3 md:grid-cols-6"
                >
                  <div className="flex flex-col gap-1 md:col-span-2">
                    <label
                      htmlFor={`cy-label-${hs._key}`}
                      className="text-[11px] font-medium text-ink-muted"
                    >
                      Label Pin
                    </label>
                    <input
                      id={`cy-label-${hs._key}`}
                      type="text"
                      value={hs.label}
                      onChange={(event) =>
                        setCourtyardHotspots((prev) =>
                          prev.map((item) =>
                            item._key === hs._key
                              ? { ...item, label: event.target.value }
                              : item,
                          ),
                        )
                      }
                      className={INPUT_CLASS}
                    />
                  </div>
                  {(["u", "v", "inTime", "outTime"] as const).map((numKey) => (
                    <div key={numKey} className="flex flex-col gap-1">
                      <label
                        htmlFor={`cy-${numKey}-${hs._key}`}
                        className="text-[11px] font-medium text-ink-muted"
                      >
                        {numKey}
                      </label>
                      <input
                        id={`cy-${numKey}-${hs._key}`}
                        type="number"
                        step="0.01"
                        value={hs[numKey]}
                        onChange={(event) =>
                          setCourtyardHotspots((prev) =>
                            prev.map((item) =>
                              item._key === hs._key
                                ? {
                                    ...item,
                                    [numKey]: Number(event.target.value) || 0,
                                  }
                                : item,
                            ),
                          )
                        }
                        className={`${INPUT_CLASS} font-mono text-xs`}
                      />
                    </div>
                  ))}
                  <div className="flex justify-end md:col-span-6">
                    <button
                      type="button"
                      onClick={() =>
                        setCourtyardHotspots((prev) =>
                          prev.filter((item) => item._key !== hs._key),
                        )
                      }
                      className="text-xs font-medium text-status-error-fg hover:underline"
                    >
                      Hapus Pin #{idx + 1}
                    </button>
                  </div>
                </div>
              ))}
            </div>
          </div>
        ) : null}

        {/* TAB 2: Statistik & Tur Kampus 24 Jam */}
        {activeTab === "tur" ? (
          <div className="space-y-6">
            <section className="space-y-4 rounded-[8px] border border-border bg-surface p-5 sm:p-6">
              <div className="flex items-center justify-between gap-2 border-b border-border pb-3">
                <h2 className="font-serif text-xl font-medium text-ink">
                  Statistik Utama Pondok ({stats.length})
                </h2>
                <Button
                  type="button"
                  variant="secondary"
                  size="sm"
                  onClick={() =>
                    setStats((prev) => [
                      ...prev,
                      {
                        _key: `stat-${Date.now()}`,
                        label: "Metrik Baru",
                        value: "0",
                        unit: "",
                      },
                    ])
                  }
                >
                  <Plus size={15} weight="regular" aria-hidden="true" />
                  <span>Tambah Statistik</span>
                </Button>
              </div>

              <div className="grid gap-4 md:grid-cols-2">
                {stats.map((stat, idx) => (
                  <div
                    key={stat._key}
                    className="space-y-3 rounded-[8px] border border-border bg-canvas p-4"
                  >
                    <div className="flex items-center justify-between">
                      <span className="font-mono text-xs text-ink-muted">
                        Statistik #{idx + 1}
                      </span>
                      {stats.length > 1 ? (
                        <button
                          type="button"
                          onClick={() =>
                            setStats((prev) =>
                              prev.filter((item) => item._key !== stat._key),
                            )
                          }
                          className="text-xs text-status-error-fg hover:underline"
                        >
                          Hapus
                        </button>
                      ) : null}
                    </div>
                    <div className="grid gap-3 sm:grid-cols-3">
                      <div className="flex flex-col gap-1 sm:col-span-3">
                        <label
                          htmlFor={`stat-label-${stat._key}`}
                          className="text-xs font-medium text-ink-muted"
                        >
                          Label
                        </label>
                        <input
                          id={`stat-label-${stat._key}`}
                          type="text"
                          value={stat.label}
                          onChange={(event) =>
                            setStats((prev) =>
                              prev.map((item) =>
                                item._key === stat._key
                                  ? { ...item, label: event.target.value }
                                  : item,
                              ),
                            )
                          }
                          className={INPUT_CLASS}
                        />
                      </div>
                      <div className="flex flex-col gap-1">
                        <label
                          htmlFor={`stat-val-${stat._key}`}
                          className="text-xs font-medium text-ink-muted"
                        >
                          Nilai
                        </label>
                        <input
                          id={`stat-val-${stat._key}`}
                          type="text"
                          value={stat.value}
                          onChange={(event) =>
                            setStats((prev) =>
                              prev.map((item) =>
                                item._key === stat._key
                                  ? { ...item, value: event.target.value }
                                  : item,
                              ),
                            )
                          }
                          className={INPUT_CLASS}
                        />
                      </div>
                      <div className="flex flex-col gap-1 sm:col-span-2">
                        <label
                          htmlFor={`stat-unit-${stat._key}`}
                          className="text-xs font-medium text-ink-muted"
                        >
                          Satuan (Opsional)
                        </label>
                        <input
                          id={`stat-unit-${stat._key}`}
                          type="text"
                          value={stat.unit ?? ""}
                          onChange={(event) =>
                            setStats((prev) =>
                              prev.map((item) =>
                                item._key === stat._key
                                  ? { ...item, unit: event.target.value }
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

            <section className="space-y-5 rounded-[8px] border border-border bg-surface p-5 sm:p-6">
              <div className="flex flex-wrap items-center justify-between gap-2 border-b border-border pb-3">
                <div>
                  <h2 className="font-serif text-xl font-medium text-ink">
                    Tur Kampus 24 Jam ({walkthroughChapters.length} Bab)
                  </h2>
                  <p className="text-xs text-ink-muted">
                    Mengendalikan adegan interaktif 04.00 WIB hingga 21.00 WIB
                    di beranda.
                  </p>
                </div>
                <Button
                  type="button"
                  variant="secondary"
                  size="sm"
                  onClick={() =>
                    setWalkthroughChapters((prev) => [
                      ...prev,
                      {
                        id: `bab-${Date.now()}`,
                        sceneNumber: String(prev.length + 1).padStart(2, "0"),
                        timeLabel: "12.00 WIB",
                        title: "Bab Baru",
                        description: "Deskripsi kegiatan santri pada jam ini.",
                        highlights: [
                          { _key: `hl-${Date.now()}`, value: "Poin kegiatan" },
                        ],
                        media: {
                          shotId: `STORY-${String(prev.length + 1).padStart(2, "0")}`,
                          aspectRatio: "4:3",
                          subject: "Suasana kegiatan kampus Al-Muflihin",
                          alt: "Kegiatan santri Al-Muflihin",
                          imageUrl: "",
                          objectPosition: "50% 50%",
                        },
                        hotspots: [],
                        transitionClipUrl: "",
                      },
                    ])
                  }
                >
                  <Plus size={15} weight="regular" aria-hidden="true" />
                  <span>Tambah Bab</span>
                </Button>
              </div>

              <div className="grid gap-4 md:grid-cols-2">
                <div className="flex flex-col gap-1.5">
                  <label
                    htmlFor="wt-title"
                    className="text-sm font-medium text-ink"
                  >
                    Judul Seksi Tur
                  </label>
                  <input
                    id="wt-title"
                    type="text"
                    value={walkthroughTitle}
                    onChange={(event) =>
                      setWalkthroughTitle(event.target.value)
                    }
                    className={INPUT_CLASS}
                  />
                </div>
                <div className="flex flex-col gap-1.5 md:col-span-2">
                  <label
                    htmlFor="wt-subtitle"
                    className="text-sm font-medium text-ink"
                  >
                    Subjudul Seksi Tur
                  </label>
                  <textarea
                    id="wt-subtitle"
                    rows={2}
                    value={walkthroughSubtitle}
                    onChange={(event) =>
                      setWalkthroughSubtitle(event.target.value)
                    }
                    className={TEXTAREA_CLASS}
                  />
                </div>
              </div>

              <div className="space-y-5">
                {walkthroughChapters.map((chapter, chIndex) => (
                  <div
                    key={chapter.id}
                    className="space-y-4 rounded-[8px] border border-border bg-canvas p-4"
                  >
                    <div className="flex items-center justify-between border-b border-border pb-2.5">
                      <span className="font-mono text-xs font-semibold text-brand">
                        Bab {chapter.sceneNumber} · {chapter.timeLabel}
                      </span>
                      {walkthroughChapters.length > 1 ? (
                        <button
                          type="button"
                          onClick={() =>
                            setWalkthroughChapters((prev) =>
                              prev.filter((item) => item.id !== chapter.id),
                            )
                          }
                          className="text-xs font-medium text-status-error-fg hover:underline"
                        >
                          Hapus Bab
                        </button>
                      ) : null}
                    </div>

                    <div className="grid gap-4 md:grid-cols-3">
                      <div className="flex flex-col gap-1">
                        <label
                          htmlFor={`ch-num-${chapter.id}`}
                          className="text-xs font-medium text-ink-muted"
                        >
                          Nomor Adegan
                        </label>
                        <input
                          id={`ch-num-${chapter.id}`}
                          type="text"
                          value={chapter.sceneNumber}
                          onChange={(event) =>
                            setWalkthroughChapters((prev) =>
                              prev.map((item) =>
                                item.id === chapter.id
                                  ? { ...item, sceneNumber: event.target.value }
                                  : item,
                              ),
                            )
                          }
                          className={`${INPUT_CLASS} font-mono text-xs`}
                        />
                      </div>

                      <div className="flex flex-col gap-1">
                        <label
                          htmlFor={`ch-time-${chapter.id}`}
                          className="text-xs font-medium text-ink-muted"
                        >
                          Label Waktu (WIB)
                        </label>
                        <input
                          id={`ch-time-${chapter.id}`}
                          type="text"
                          value={chapter.timeLabel}
                          onChange={(event) =>
                            setWalkthroughChapters((prev) =>
                              prev.map((item) =>
                                item.id === chapter.id
                                  ? { ...item, timeLabel: event.target.value }
                                  : item,
                              ),
                            )
                          }
                          className={`${INPUT_CLASS} font-mono text-xs`}
                        />
                      </div>

                      <div className="flex flex-col gap-1">
                        <label
                          htmlFor={`ch-clip-${chapter.id}`}
                          className="text-xs font-medium text-ink-muted"
                        >
                          URL Klip Transisi (Opsional)
                        </label>
                        <input
                          id={`ch-clip-${chapter.id}`}
                          type="text"
                          value={chapter.transitionClipUrl}
                          onChange={(event) =>
                            setWalkthroughChapters((prev) =>
                              prev.map((item) =>
                                item.id === chapter.id
                                  ? {
                                      ...item,
                                      transitionClipUrl: event.target.value,
                                    }
                                  : item,
                              ),
                            )
                          }
                          className={`${INPUT_CLASS} font-mono text-xs`}
                        />
                      </div>

                      <div className="flex flex-col gap-1 md:col-span-3">
                        <label
                          htmlFor={`ch-title-${chapter.id}`}
                          className="text-xs font-medium text-ink-muted"
                        >
                          Judul Bab
                        </label>
                        <input
                          id={`ch-title-${chapter.id}`}
                          type="text"
                          value={chapter.title}
                          onChange={(event) =>
                            setWalkthroughChapters((prev) =>
                              prev.map((item) =>
                                item.id === chapter.id
                                  ? { ...item, title: event.target.value }
                                  : item,
                              ),
                            )
                          }
                          className={INPUT_CLASS}
                        />
                      </div>

                      <div className="flex flex-col gap-1 md:col-span-3">
                        <label
                          htmlFor={`ch-desc-${chapter.id}`}
                          className="text-xs font-medium text-ink-muted"
                        >
                          Deskripsi Bab
                        </label>
                        <textarea
                          id={`ch-desc-${chapter.id}`}
                          rows={2}
                          value={chapter.description}
                          onChange={(event) =>
                            setWalkthroughChapters((prev) =>
                              prev.map((item) =>
                                item.id === chapter.id
                                  ? { ...item, description: event.target.value }
                                  : item,
                              ),
                            )
                          }
                          className={TEXTAREA_CLASS}
                        />
                      </div>
                    </div>

                    {/* Highlights */}
                    <div className="space-y-2 rounded-[6px] border border-border bg-surface p-3">
                      <div className="flex items-center justify-between">
                        <span className="text-xs font-semibold text-ink">
                          Sorotan Poin ({chapter.highlights.length})
                        </span>
                        <button
                          type="button"
                          onClick={() =>
                            setWalkthroughChapters((prev) =>
                              prev.map((item) =>
                                item.id === chapter.id
                                  ? {
                                      ...item,
                                      highlights: [
                                        ...item.highlights,
                                        {
                                          _key: `hl-${Date.now()}`,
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
                      {chapter.highlights.map((hl, hlIdx) => (
                        <div key={hl._key} className="flex items-center gap-2">
                          <input
                            type="text"
                            aria-label={`Sorotan bab ${chIndex + 1} poin ${hlIdx + 1}`}
                            value={hl.value}
                            onChange={(event) =>
                              setWalkthroughChapters((prev) =>
                                prev.map((item) =>
                                  item.id === chapter.id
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
                          {chapter.highlights.length > 1 ? (
                            <button
                              type="button"
                              onClick={() =>
                                setWalkthroughChapters((prev) =>
                                  prev.map((item) =>
                                    item.id === chapter.id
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

                    {/* Pin Hotspot Bab */}
                    <div className="space-y-3 rounded-[6px] border border-border bg-surface p-3">
                      <div className="flex flex-wrap items-center justify-between gap-2">
                        <div>
                          <span className="text-xs font-semibold text-ink">
                            Pin Hotspot Bab ({chapter.hotspots.length})
                          </span>
                          <p className="text-[11px] text-ink-muted">
                            Titik penanda arsitektural pada adegan bab ini
                            (koordinat u dan v antara 0 hingga 1).
                          </p>
                        </div>
                        <Button
                          type="button"
                          variant="secondary"
                          size="sm"
                          onClick={() =>
                            setWalkthroughChapters((prev) =>
                              prev.map((item) =>
                                item.id === chapter.id
                                  ? {
                                      ...item,
                                      hotspots: [
                                        ...item.hotspots,
                                        {
                                          _key: `${chapter.id}-hs-${Date.now()}-${item.hotspots.length}`,
                                          label: "TITIK BARU",
                                          u: 0.5,
                                          v: 0.5,
                                          inTime: 1.8,
                                          outTime: 2.4,
                                        },
                                      ],
                                    }
                                  : item,
                              ),
                            )
                          }
                        >
                          <Plus size={15} weight="regular" aria-hidden="true" />
                          <span>Tambah Hotspot</span>
                        </Button>
                      </div>

                      {chapter.hotspots.length === 0 ? (
                        <p className="text-xs text-ink-subtle">
                          Belum ada pin hotspot pada bab ini. Klik Tambah
                          Hotspot untuk menandai titik arsitektural.
                        </p>
                      ) : (
                        chapter.hotspots.map((hs, hsIdx) => (
                          <div
                            key={hs._key}
                            className="grid gap-3 rounded-[6px] border border-border bg-canvas p-3 md:grid-cols-6"
                          >
                            <div className="flex flex-col gap-1.5 md:col-span-2">
                              <label
                                htmlFor={`ch-hs-label-${chapter.id}-${hs._key}`}
                                className="text-[11px] font-medium text-ink-muted"
                              >
                                Label Pin
                              </label>
                              <input
                                id={`ch-hs-label-${chapter.id}-${hs._key}`}
                                type="text"
                                value={hs.label}
                                onChange={(event) =>
                                  setWalkthroughChapters((prev) =>
                                    prev.map((item) =>
                                      item.id === chapter.id
                                        ? {
                                            ...item,
                                            hotspots: item.hotspots.map((h) =>
                                              h._key === hs._key
                                                ? {
                                                    ...h,
                                                    label: event.target.value,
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
                              <FieldError
                                message={
                                  fieldErrors[
                                    `walkthroughChapters.${chIndex}.hotspots.${hsIdx}.label`
                                  ]?.[0]
                                }
                              />
                            </div>

                            {(["u", "v", "inTime", "outTime"] as const).map(
                              (numKey) => (
                                <div
                                  key={numKey}
                                  className="flex flex-col gap-1.5"
                                >
                                  <label
                                    htmlFor={`ch-hs-${numKey}-${chapter.id}-${hs._key}`}
                                    className="text-[11px] font-medium text-ink-muted"
                                  >
                                    {numKey}
                                  </label>
                                  <input
                                    id={`ch-hs-${numKey}-${chapter.id}-${hs._key}`}
                                    type="number"
                                    min={0}
                                    max={
                                      numKey === "u" || numKey === "v"
                                        ? 1
                                        : undefined
                                    }
                                    step="0.01"
                                    value={hs[numKey]}
                                    onChange={(event) => {
                                      const parsedVal = Number(
                                        event.target.value,
                                      );
                                      const nextVal = Number.isFinite(parsedVal)
                                        ? parsedVal
                                        : 0;
                                      setWalkthroughChapters((prev) =>
                                        prev.map((item) =>
                                          item.id === chapter.id
                                            ? {
                                                ...item,
                                                hotspots: item.hotspots.map(
                                                  (h) =>
                                                    h._key === hs._key
                                                      ? {
                                                          ...h,
                                                          [numKey]: nextVal,
                                                        }
                                                      : h,
                                                ),
                                              }
                                            : item,
                                        ),
                                      );
                                    }}
                                    className={`${INPUT_CLASS} font-mono text-xs`}
                                  />
                                  <FieldError
                                    message={
                                      fieldErrors[
                                        `walkthroughChapters.${chIndex}.hotspots.${hsIdx}.${numKey}`
                                      ]?.[0]
                                    }
                                  />
                                </div>
                              ),
                            )}

                            <div className="flex justify-end md:col-span-6">
                              <button
                                type="button"
                                onClick={() =>
                                  setWalkthroughChapters((prev) =>
                                    prev.map((item) =>
                                      item.id === chapter.id
                                        ? {
                                            ...item,
                                            hotspots: item.hotspots.filter(
                                              (h) => h._key !== hs._key,
                                            ),
                                          }
                                        : item,
                                    ),
                                  )
                                }
                                className="text-xs font-medium text-status-error-fg hover:underline active:scale-[0.98]"
                              >
                                Hapus Hotspot #{hsIdx + 1}
                              </button>
                            </div>
                          </div>
                        ))
                      )}
                    </div>

                    <MediaSlotFields
                      idPrefix={`ch-media-${chapter.id}`}
                      label={`Foto Bab ${chapter.sceneNumber}`}
                      value={chapter.media}
                      onChange={(nextMedia) =>
                        setWalkthroughChapters((prev) =>
                          prev.map((item) =>
                            item.id === chapter.id
                              ? { ...item, media: nextMedia }
                              : item,
                          ),
                        )
                      }
                      errorPrefix={`walkthroughChapters.${chIndex}.media`}
                      fieldErrors={fieldErrors}
                    />
                  </div>
                ))}
              </div>
            </section>
          </div>
        ) : null}

        {/* TAB 3: Sejarah, Visi, Misi, Panca Jiwa, Motto */}
        {activeTab === "sejarah" ? (
          <div className="space-y-6">
            <section className="space-y-4 rounded-[8px] border border-border bg-surface p-5 sm:p-6">
              <h2 className="border-b border-border pb-3 font-serif text-xl font-medium text-ink">
                Sejarah, Visi & Misi
              </h2>

              <div className="flex flex-col gap-1.5">
                <label
                  htmlFor="profil-hist-title"
                  className="text-sm font-medium text-ink"
                >
                  Judul Sejarah
                </label>
                <input
                  id="profil-hist-title"
                  type="text"
                  value={historyTitle}
                  onChange={(event) => setHistoryTitle(event.target.value)}
                  className={INPUT_CLASS}
                />
              </div>

              <div className="space-y-2.5">
                <div className="flex items-center justify-between">
                  <span className="text-sm font-medium text-ink">
                    Paragraf Sejarah ({historyParagraphs.length})
                  </span>
                  <Button
                    type="button"
                    variant="secondary"
                    size="sm"
                    onClick={() =>
                      setHistoryParagraphs((prev) => [
                        ...prev,
                        { _key: `hist-${Date.now()}`, value: "" },
                      ])
                    }
                  >
                    <Plus size={15} weight="regular" aria-hidden="true" />
                    <span>Tambah Paragraf</span>
                  </Button>
                </div>

                {historyParagraphs.map((para, idx) => {
                  const paraId = `hist-para-${para._key}`;
                  return (
                    <div key={para._key} className="flex flex-col gap-1.5">
                      <div className="flex items-center justify-between gap-2">
                        <label
                          htmlFor={paraId}
                          className="font-mono text-xs font-medium text-ink-muted"
                        >
                          Paragraf Sejarah #{idx + 1}
                        </label>
                        {historyParagraphs.length > 1 ? (
                          <button
                            type="button"
                            onClick={() =>
                              setHistoryParagraphs((prev) =>
                                prev.filter((item) => item._key !== para._key),
                              )
                            }
                            className="text-xs text-status-error-fg hover:underline active:scale-[0.98]"
                          >
                            Hapus
                          </button>
                        ) : null}
                      </div>
                      <textarea
                        id={paraId}
                        rows={3}
                        value={para.value}
                        onChange={(event) =>
                          setHistoryParagraphs((prev) =>
                            prev.map((item) =>
                              item._key === para._key
                                ? { ...item, value: event.target.value }
                                : item,
                            ),
                          )
                        }
                        className={TEXTAREA_CLASS}
                      />
                      <FieldError
                        message={fieldErrors[`historyParagraphs.${idx}`]?.[0]}
                      />
                    </div>
                  );
                })}
              </div>

              <MediaSlotFields
                idPrefix="profil-history-media"
                label="Foto Sejarah & Kampus (PROFIL-01)"
                value={historyMedia}
                onChange={setHistoryMedia}
                errorPrefix="historyMedia"
                fieldErrors={fieldErrors}
              />

              <div className="flex flex-col gap-1.5 pt-2">
                <label
                  htmlFor="profil-vision"
                  className="text-sm font-medium text-ink"
                >
                  Visi Pesantren
                </label>
                <textarea
                  id="profil-vision"
                  rows={2}
                  value={vision}
                  onChange={(event) => setVision(event.target.value)}
                  className={TEXTAREA_CLASS}
                />
              </div>

              <div className="space-y-2.5">
                <div className="flex items-center justify-between">
                  <span className="text-sm font-medium text-ink">
                    Misi Pesantren ({missions.length})
                  </span>
                  <Button
                    type="button"
                    variant="secondary"
                    size="sm"
                    onClick={() =>
                      setMissions((prev) => [
                        ...prev,
                        { _key: `misi-${Date.now()}`, value: "" },
                      ])
                    }
                  >
                    <Plus size={15} weight="regular" aria-hidden="true" />
                    <span>Tambah Misi</span>
                  </Button>
                </div>

                {missions.map((misi, idx) => (
                  <div key={misi._key} className="flex items-start gap-2">
                    <input
                      type="text"
                      aria-label={`Misi ${idx + 1}`}
                      value={misi.value}
                      onChange={(event) =>
                        setMissions((prev) =>
                          prev.map((item) =>
                            item._key === misi._key
                              ? { ...item, value: event.target.value }
                              : item,
                          ),
                        )
                      }
                      className={INPUT_CLASS}
                    />
                    {missions.length > 1 ? (
                      <button
                        type="button"
                        onClick={() =>
                          setMissions((prev) =>
                            prev.filter((item) => item._key !== misi._key),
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
            </section>

            {/* Panca Jiwa & Motto */}
            <section className="grid gap-5 lg:grid-cols-2">
              <div className="space-y-4 rounded-[8px] border border-border bg-surface p-5">
                <div className="flex items-center justify-between border-b border-border pb-3">
                  <h3 className="font-serif text-lg font-medium text-ink">
                    Panca Jiwa Pondok ({pancaJiwa.length})
                  </h3>
                  <Button
                    type="button"
                    variant="secondary"
                    size="sm"
                    onClick={() =>
                      setPancaJiwa((prev) => [
                        ...prev,
                        {
                          _key: `pj-${Date.now()}`,
                          title: "Nilai Baru",
                          description: "Penjelasan nilai Panca Jiwa.",
                        },
                      ])
                    }
                  >
                    <Plus size={15} weight="regular" aria-hidden="true" />
                    <span>Tambah</span>
                  </Button>
                </div>

                {pancaJiwa.map((pj, idx) => (
                  <div
                    key={pj._key}
                    className="space-y-3 rounded-[8px] border border-border bg-canvas p-3.5"
                  >
                    <div className="flex items-center justify-between gap-2">
                      <span className="font-mono text-xs font-medium text-ink-muted">
                        Nilai Panca Jiwa #{idx + 1}
                      </span>
                      {pancaJiwa.length > 1 ? (
                        <button
                          type="button"
                          onClick={() =>
                            setPancaJiwa((prev) =>
                              prev.filter((item) => item._key !== pj._key),
                            )
                          }
                          className="text-xs text-status-error-fg hover:underline active:scale-[0.98]"
                        >
                          Hapus
                        </button>
                      ) : null}
                    </div>

                    <div className="flex flex-col gap-1.5">
                      <label
                        htmlFor={`pj-title-${pj._key}`}
                        className="text-xs font-medium text-ink-muted"
                      >
                        Judul Nilai
                      </label>
                      <input
                        id={`pj-title-${pj._key}`}
                        type="text"
                        value={pj.title}
                        onChange={(event) =>
                          setPancaJiwa((prev) =>
                            prev.map((item) =>
                              item._key === pj._key
                                ? { ...item, title: event.target.value }
                                : item,
                            ),
                          )
                        }
                        className={INPUT_CLASS}
                      />
                      <FieldError
                        message={fieldErrors[`pancaJiwa.${idx}.title`]?.[0]}
                      />
                    </div>

                    <div className="flex flex-col gap-1.5">
                      <label
                        htmlFor={`pj-desc-${pj._key}`}
                        className="text-xs font-medium text-ink-muted"
                      >
                        Penjelasan Nilai
                      </label>
                      <textarea
                        id={`pj-desc-${pj._key}`}
                        rows={2}
                        value={pj.description}
                        onChange={(event) =>
                          setPancaJiwa((prev) =>
                            prev.map((item) =>
                              item._key === pj._key
                                ? { ...item, description: event.target.value }
                                : item,
                            ),
                          )
                        }
                        className={TEXTAREA_CLASS}
                      />
                      <FieldError
                        message={
                          fieldErrors[`pancaJiwa.${idx}.description`]?.[0]
                        }
                      />
                    </div>
                  </div>
                ))}
              </div>

              <div className="space-y-4 rounded-[8px] border border-border bg-surface p-5">
                <div className="flex items-center justify-between border-b border-border pb-3">
                  <h3 className="font-serif text-lg font-medium text-ink">
                    Motto Pondok ({mottos.length})
                  </h3>
                  <Button
                    type="button"
                    variant="secondary"
                    size="sm"
                    onClick={() =>
                      setMottos((prev) => [
                        ...prev,
                        {
                          _key: `motto-${Date.now()}`,
                          idTitle: "Motto Baru",
                          enSubtitle: "Subtitle",
                          description: "Penjelasan motto pondok.",
                        },
                      ])
                    }
                  >
                    <Plus size={15} weight="regular" aria-hidden="true" />
                    <span>Tambah</span>
                  </Button>
                </div>

                {mottos.map((motto, idx) => (
                  <div
                    key={motto._key}
                    className="space-y-3 rounded-[8px] border border-border bg-canvas p-3.5"
                  >
                    <div className="flex items-center justify-between gap-2">
                      <span className="font-mono text-xs font-medium text-ink-muted">
                        Motto #{idx + 1}
                      </span>
                      {mottos.length > 1 ? (
                        <button
                          type="button"
                          onClick={() =>
                            setMottos((prev) =>
                              prev.filter((item) => item._key !== motto._key),
                            )
                          }
                          className="text-xs text-status-error-fg hover:underline active:scale-[0.98]"
                        >
                          Hapus Motto
                        </button>
                      ) : null}
                    </div>

                    <div className="grid gap-3 sm:grid-cols-2">
                      <div className="flex flex-col gap-1.5">
                        <label
                          htmlFor={`motto-id-${motto._key}`}
                          className="text-xs font-medium text-ink-muted"
                        >
                          Judul Indonesia
                        </label>
                        <input
                          id={`motto-id-${motto._key}`}
                          type="text"
                          value={motto.idTitle}
                          onChange={(event) =>
                            setMottos((prev) =>
                              prev.map((item) =>
                                item._key === motto._key
                                  ? { ...item, idTitle: event.target.value }
                                  : item,
                              ),
                            )
                          }
                          className={INPUT_CLASS}
                        />
                        <FieldError
                          message={fieldErrors[`mottos.${idx}.idTitle`]?.[0]}
                        />
                      </div>

                      <div className="flex flex-col gap-1.5">
                        <label
                          htmlFor={`motto-en-${motto._key}`}
                          className="text-xs font-medium text-ink-muted"
                        >
                          Subjudul Inggris
                        </label>
                        <input
                          id={`motto-en-${motto._key}`}
                          type="text"
                          value={motto.enSubtitle}
                          onChange={(event) =>
                            setMottos((prev) =>
                              prev.map((item) =>
                                item._key === motto._key
                                  ? { ...item, enSubtitle: event.target.value }
                                  : item,
                              ),
                            )
                          }
                          className={INPUT_CLASS}
                        />
                        <FieldError
                          message={fieldErrors[`mottos.${idx}.enSubtitle`]?.[0]}
                        />
                      </div>
                    </div>

                    <div className="flex flex-col gap-1.5">
                      <label
                        htmlFor={`motto-desc-${motto._key}`}
                        className="text-xs font-medium text-ink-muted"
                      >
                        Penjelasan Motto
                      </label>
                      <textarea
                        id={`motto-desc-${motto._key}`}
                        rows={2}
                        value={motto.description}
                        onChange={(event) =>
                          setMottos((prev) =>
                            prev.map((item) =>
                              item._key === motto._key
                                ? { ...item, description: event.target.value }
                                : item,
                            ),
                          )
                        }
                        className={TEXTAREA_CLASS}
                      />
                      <FieldError
                        message={fieldErrors[`mottos.${idx}.description`]?.[0]}
                      />
                    </div>
                  </div>
                ))}
              </div>
            </section>
          </div>
        ) : null}

        {/* TAB 4: Pimpinan & Fasilitas */}
        {activeTab === "pimpinan" ? (
          <div className="space-y-6">
            <section className="space-y-4 rounded-[8px] border border-border bg-surface p-5 sm:p-6">
              <div className="flex items-center justify-between border-b border-border pb-3">
                <h2 className="font-serif text-xl font-medium text-ink">
                  Pimpinan & Pengasuh Pondok ({leadership.length})
                </h2>
                <Button
                  type="button"
                  variant="secondary"
                  size="sm"
                  onClick={() =>
                    setLeadership((prev) => [
                      ...prev,
                      {
                        _key: `leader-${Date.now()}`,
                        name: "Nama Pimpinan",
                        role: "Jabatan",
                        bio: "Biografi singkat pimpinan atau pengasuh pondok.",
                        media: {
                          shotId: `PIMPINAN-${String(prev.length + 1).padStart(2, "0")}`,
                          aspectRatio: "3:4",
                          subject:
                            "Potret pimpinan Pondok Pesantren Al-Muflihin",
                          alt: "Potret pimpinan Pondok Pesantren Al-Muflihin",
                          imageUrl: "",
                          objectPosition: "50% 25%",
                        },
                      },
                    ])
                  }
                >
                  <Plus size={15} weight="regular" aria-hidden="true" />
                  <span>Tambah Pimpinan</span>
                </Button>
              </div>

              <div className="space-y-5">
                {leadership.map((leader, idx) => (
                  <div
                    key={leader._key}
                    className="space-y-4 rounded-[8px] border border-border bg-canvas p-4"
                  >
                    <div className="flex items-center justify-between">
                      <span className="font-mono text-xs font-medium text-ink-muted">
                        Profil Pimpinan #{idx + 1}
                      </span>
                      {leadership.length > 1 ? (
                        <button
                          type="button"
                          onClick={() =>
                            setLeadership((prev) =>
                              prev.filter((item) => item._key !== leader._key),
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
                          htmlFor={`leader-name-${leader._key}`}
                          className="text-xs font-medium text-ink-muted"
                        >
                          Nama Lengkap
                        </label>
                        <input
                          id={`leader-name-${leader._key}`}
                          type="text"
                          value={leader.name}
                          onChange={(event) =>
                            setLeadership((prev) =>
                              prev.map((item) =>
                                item._key === leader._key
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
                          htmlFor={`leader-role-${leader._key}`}
                          className="text-xs font-medium text-ink-muted"
                        >
                          Amanah / Jabatan
                        </label>
                        <input
                          id={`leader-role-${leader._key}`}
                          type="text"
                          value={leader.role}
                          onChange={(event) =>
                            setLeadership((prev) =>
                              prev.map((item) =>
                                item._key === leader._key
                                  ? { ...item, role: event.target.value }
                                  : item,
                              ),
                            )
                          }
                          className={INPUT_CLASS}
                        />
                      </div>

                      <div className="flex flex-col gap-1 md:col-span-2">
                        <label
                          htmlFor={`leader-bio-${leader._key}`}
                          className="text-xs font-medium text-ink-muted"
                        >
                          Profil Ringkas
                        </label>
                        <textarea
                          id={`leader-bio-${leader._key}`}
                          rows={2}
                          value={leader.bio}
                          onChange={(event) =>
                            setLeadership((prev) =>
                              prev.map((item) =>
                                item._key === leader._key
                                  ? { ...item, bio: event.target.value }
                                  : item,
                              ),
                            )
                          }
                          className={TEXTAREA_CLASS}
                        />
                      </div>
                    </div>

                    <MediaSlotFields
                      idPrefix={`leader-media-${leader._key}`}
                      label="Foto Pimpinan"
                      value={leader.media}
                      onChange={(nextMedia) =>
                        setLeadership((prev) =>
                          prev.map((item) =>
                            item._key === leader._key
                              ? { ...item, media: nextMedia }
                              : item,
                          ),
                        )
                      }
                      errorPrefix={`leadership.${idx}.media`}
                      fieldErrors={fieldErrors}
                    />
                  </div>
                ))}
              </div>
            </section>

            <section className="space-y-4 rounded-[8px] border border-border bg-surface p-5 sm:p-6">
              <div className="flex items-center justify-between border-b border-border pb-3">
                <h2 className="font-serif text-xl font-medium text-ink">
                  Sarana & Fasilitas Kampus ({facilities.length})
                </h2>
                <Button
                  type="button"
                  variant="secondary"
                  size="sm"
                  onClick={() =>
                    setFacilities((prev) => [
                      ...prev,
                      {
                        id: `fasilitas-${Date.now()}`,
                        name: "Fasilitas Baru",
                        description: "Deskripsi fasilitas pesantren.",
                        media: {
                          shotId: `FASILITAS-${String(prev.length + 1).padStart(2, "0")}`,
                          aspectRatio: "4:3",
                          subject:
                            "Foto fasilitas Pondok Pesantren Al-Muflihin",
                          alt: "Fasilitas Pondok Pesantren Al-Muflihin",
                          imageUrl: "",
                          objectPosition: "50% 50%",
                        },
                      },
                    ])
                  }
                >
                  <Plus size={15} weight="regular" aria-hidden="true" />
                  <span>Tambah Fasilitas</span>
                </Button>
              </div>

              <div className="space-y-5">
                {facilities.map((facility, idx) => (
                  <div
                    key={facility.id}
                    className="space-y-4 rounded-[8px] border border-border bg-canvas p-4"
                  >
                    <div className="flex items-center justify-between">
                      <span className="font-mono text-xs font-medium text-ink-muted">
                        Fasilitas #{idx + 1}
                      </span>
                      {facilities.length > 1 ? (
                        <button
                          type="button"
                          onClick={() =>
                            setFacilities((prev) =>
                              prev.filter((item) => item.id !== facility.id),
                            )
                          }
                          className="text-xs text-status-error-fg hover:underline"
                        >
                          Hapus
                        </button>
                      ) : null}
                    </div>

                    <div className="grid gap-3">
                      <div className="flex flex-col gap-1">
                        <label
                          htmlFor={`fac-name-${facility.id}`}
                          className="text-xs font-medium text-ink-muted"
                        >
                          Nama Fasilitas
                        </label>
                        <input
                          id={`fac-name-${facility.id}`}
                          type="text"
                          value={facility.name}
                          onChange={(event) =>
                            setFacilities((prev) =>
                              prev.map((item) =>
                                item.id === facility.id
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
                          htmlFor={`fac-desc-${facility.id}`}
                          className="text-xs font-medium text-ink-muted"
                        >
                          Deskripsi Fasilitas
                        </label>
                        <textarea
                          id={`fac-desc-${facility.id}`}
                          rows={2}
                          value={facility.description}
                          onChange={(event) =>
                            setFacilities((prev) =>
                              prev.map((item) =>
                                item.id === facility.id
                                  ? { ...item, description: event.target.value }
                                  : item,
                              ),
                            )
                          }
                          className={TEXTAREA_CLASS}
                        />
                      </div>
                    </div>

                    <MediaSlotFields
                      idPrefix={`fac-media-${facility.id}`}
                      label={`Foto ${facility.name}`}
                      value={facility.media}
                      onChange={(nextMedia) =>
                        setFacilities((prev) =>
                          prev.map((item) =>
                            item.id === facility.id
                              ? { ...item, media: nextMedia }
                              : item,
                          ),
                        )
                      }
                      errorPrefix={`facilities.${idx}.media`}
                      fieldErrors={fieldErrors}
                    />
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
            {submitting ? "Menyimpan..." : "Simpan Seluruh Profil Pesantren"}
          </Button>
        </div>
      </form>
    </div>
  );
}
