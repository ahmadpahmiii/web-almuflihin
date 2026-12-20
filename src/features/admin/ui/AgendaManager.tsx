"use client";

import {
  CheckCircle,
  MagnifyingGlass,
  PencilSimple,
  Plus,
  Trash,
  WarningCircle,
} from "@phosphor-icons/react";
import { useRouter } from "next/navigation";
import { type FormEvent, useState } from "react";
import type {
  AdminAgendaItem,
  AdminApiErrorPayload,
  AdminApiSuccessPayload,
} from "@/features/admin/domain/types";
import { BlobUploadField } from "@/features/admin/ui/BlobUploadField";
import type {
  AgendaCategory,
  WartaMediaSlot,
} from "@/features/warta/domain/types";
import { formatWibDateTime } from "@/shared/lib/formatters";
import { toWibDatetimeLocalValue } from "@/shared/lib/wibDatetime";
import { Button } from "@/shared/ui/Button";
import {
  AGENDA_CATEGORIES,
  agendaInputSchema,
} from "@/shared/validation/cmsSchemas";

export interface AgendaManagerProps {
  initialItems: AdminAgendaItem[];
  dbConfigured: boolean;
  mockCount: number;
}

interface AgendaFormState {
  id: string | null;
  title: string;
  slug: string;
  category: AgendaCategory;
  startDateLocal: string;
  endDateLocal: string;
  location: string;
  summary: string;
  infoUrl: string;
  hasPoster: boolean;
  posterMedia: WartaMediaSlot;
}

const INPUT_CLASS =
  "h-10 w-full rounded-[6px] border border-border-strong bg-surface px-3 text-sm text-ink placeholder:text-ink-subtle focus:border-brand focus:outline-none disabled:bg-surface-subtle disabled:opacity-60";

const TEXTAREA_CLASS =
  "w-full rounded-[6px] border border-border-strong bg-surface px-3 py-2 text-sm text-ink placeholder:text-ink-subtle focus:border-brand focus:outline-none disabled:bg-surface-subtle disabled:opacity-60";

function toSlug(value: string): string {
  return value
    .toLowerCase()
    .normalize("NFKD")
    .replace(/[\u0300-\u036f]/g, "")
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "")
    .slice(0, 120);
}

const DEFAULT_POSTER_MEDIA: WartaMediaSlot = {
  shotId: "AGENDA-POSTER",
  aspectRatio: "4:3",
  subject: "Poster informasi kegiatan Pondok Pesantren Al-Muflihin Cirebon",
  alt: "Poster kegiatan Pondok Pesantren Al-Muflihin",
  imageUrl: "",
  objectPosition: "50% 50%",
};

function createEmptyAgendaForm(): AgendaFormState {
  return {
    id: null,
    title: "",
    slug: "",
    category: "Akademik",
    startDateLocal: toWibDatetimeLocalValue(new Date().toISOString()),
    endDateLocal: "",
    location: "Kompleks Pondok Pesantren Al-Muflihin, Cirebon",
    summary: "",
    infoUrl: "",
    hasPoster: false,
    posterMedia: { ...DEFAULT_POSTER_MEDIA },
  };
}

function itemToForm(item: AdminAgendaItem): AgendaFormState {
  return {
    id: item.id,
    title: item.title,
    slug: item.slug,
    category: item.category,
    startDateLocal: toWibDatetimeLocalValue(item.startDate),
    endDateLocal: item.endDate ? toWibDatetimeLocalValue(item.endDate) : "",
    location: item.location,
    summary: item.summary,
    infoUrl: item.infoUrl ?? "",
    hasPoster: Boolean(item.posterMedia),
    posterMedia: item.posterMedia
      ? {
          shotId: item.posterMedia.shotId,
          aspectRatio: item.posterMedia.aspectRatio,
          subject: item.posterMedia.subject,
          alt: item.posterMedia.alt,
          imageUrl: item.posterMedia.imageUrl ?? "",
          objectPosition: item.posterMedia.objectPosition ?? "50% 50%",
        }
      : { ...DEFAULT_POSTER_MEDIA },
  };
}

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

export function AgendaManager({
  initialItems,
  dbConfigured,
  mockCount,
}: AgendaManagerProps) {
  const router = useRouter();
  const [items, setItems] = useState<AdminAgendaItem[]>(initialItems);
  const [search, setSearch] = useState("");
  const [categoryFilter, setCategoryFilter] = useState<string>("Semua");
  const [mode, setMode] = useState<"list" | "form">("list");
  const [form, setForm] = useState<AgendaFormState>(createEmptyAgendaForm);
  const [slugTouched, setSlugTouched] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [deletingId, setDeletingId] = useState<string | null>(null);
  const [confirmDeleteId, setConfirmDeleteId] = useState<string | null>(null);
  const [fieldErrors, setFieldErrors] = useState<Record<string, string[]>>({});
  const [feedback, setFeedback] = useState<{
    type: "success" | "error";
    text: string;
  } | null>(null);

  const filteredItems = items.filter((item) => {
    const matchesCategory =
      categoryFilter === "Semua" || item.category === categoryFilter;
    const query = search.trim().toLowerCase();
    const matchesSearch =
      !query ||
      item.title.toLowerCase().includes(query) ||
      item.slug.toLowerCase().includes(query) ||
      item.location.toLowerCase().includes(query);
    return matchesCategory && matchesSearch;
  });

  function openCreateForm() {
    setForm(createEmptyAgendaForm());
    setSlugTouched(false);
    setFieldErrors({});
    setFeedback(null);
    setMode("form");
  }

  function openEditForm(item: AdminAgendaItem) {
    setForm(itemToForm(item));
    setSlugTouched(true);
    setFieldErrors({});
    setFeedback(null);
    setMode("form");
  }

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setFieldErrors({});
    setFeedback(null);

    const payload = {
      title: form.title,
      slug: form.slug,
      category: form.category,
      startDate: form.startDateLocal,
      endDate: form.endDateLocal.trim() || undefined,
      location: form.location,
      summary: form.summary,
      infoUrl: form.infoUrl.trim() || undefined,
      posterMedia: form.hasPoster
        ? {
            shotId: form.posterMedia.shotId,
            aspectRatio: form.posterMedia.aspectRatio,
            subject: form.posterMedia.subject,
            alt: form.posterMedia.alt,
            imageUrl: form.posterMedia.imageUrl?.trim() || undefined,
            objectPosition: form.posterMedia.objectPosition || "50% 50%",
          }
        : null,
    };

    const parsed = agendaInputSchema.safeParse(payload, { jitless: true });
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
          "Periksa kembali kolom agenda yang belum valid.",
      });
      return;
    }

    setSubmitting(true);
    try {
      const isEditing = Boolean(form.id);
      const endpoint = isEditing
        ? `/api/admin/agenda/${form.id}`
        : "/api/admin/agenda";
      const response = await fetch(endpoint, {
        method: isEditing ? "PUT" : "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(parsed.data),
      });

      const result = (await response.json().catch(() => ({}))) as
        | AdminApiSuccessPayload<AdminAgendaItem>
        | AdminApiErrorPayload;

      if (!response.ok) {
        const errPayload = result as AdminApiErrorPayload;
        if (errPayload.fieldErrors) {
          setFieldErrors(errPayload.fieldErrors);
        }
        setFeedback({
          type: "error",
          text: errPayload.message ?? "Gagal menyimpan agenda pesantren.",
        });
        return;
      }

      const saved = (result as AdminApiSuccessPayload<AdminAgendaItem>).data;
      setItems((prev) => {
        const exists = prev.some((entry) => entry.id === saved.id);
        const next = exists
          ? prev.map((entry) => (entry.id === saved.id ? saved : entry))
          : [saved, ...prev];
        return next.toSorted(
          (a, b) => Date.parse(b.startDate) - Date.parse(a.startDate),
        );
      });

      setFeedback({
        type: "success",
        text:
          (result as AdminApiSuccessPayload<AdminAgendaItem>).message ??
          "Agenda pesantren berhasil disimpan.",
      });
      setMode("list");
      router.refresh();
    } catch {
      setFeedback({
        type: "error",
        text: "Terjadi gangguan jaringan saat menyimpan agenda.",
      });
    } finally {
      setSubmitting(false);
    }
  }

  async function handleDelete(id: string) {
    setDeletingId(id);
    setFeedback(null);
    try {
      const response = await fetch(`/api/admin/agenda/${id}`, {
        method: "DELETE",
      });
      const result = (await response.json().catch(() => ({}))) as {
        message?: string;
      };
      if (!response.ok) {
        setFeedback({
          type: "error",
          text: result.message ?? "Gagal menghapus agenda.",
        });
        return;
      }
      setItems((prev) => prev.filter((item) => item.id !== id));
      setConfirmDeleteId(null);
      setFeedback({
        type: "success",
        text: result.message ?? "Agenda berhasil dihapus.",
      });
      router.refresh();
    } catch {
      setFeedback({
        type: "error",
        text: "Terjadi gangguan jaringan saat menghapus agenda.",
      });
    } finally {
      setDeletingId(null);
    }
  }

  return (
    <div className="space-y-5">
      {!dbConfigured ? (
        <div
          role="status"
          className="rounded-[8px] border border-status-warn-fg/30 bg-status-warn-bg p-4 text-sm text-status-warn-fg"
        >
          Database belum dikonfigurasi (
          <code className="font-mono">DATABASE_URL</code> kosong). Situs publik
          menampilkan {mockCount} agenda bawaan; operasi simpan dan hapus
          dinonaktifkan hingga Neon Postgres terhubung.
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

      {mode === "list" ? (
        <div className="space-y-4">
          <div className="flex flex-col gap-3 rounded-[8px] border border-border bg-surface p-4 sm:flex-row sm:items-center sm:justify-between">
            <div className="flex flex-1 flex-col gap-3 sm:flex-row sm:items-center">
              <div className="relative flex-1">
                <MagnifyingGlass
                  size={16}
                  weight="regular"
                  aria-hidden="true"
                  className="pointer-events-none absolute top-3 left-3 text-ink-subtle"
                />
                <input
                  type="search"
                  value={search}
                  onChange={(event) => setSearch(event.target.value)}
                  placeholder="Cari judul, slug, atau lokasi..."
                  aria-label="Cari agenda"
                  className="h-10 w-full rounded-[6px] border border-border-strong bg-surface pr-3 pl-9 text-sm text-ink placeholder:text-ink-subtle focus:border-brand focus:outline-none"
                />
              </div>

              <select
                value={categoryFilter}
                onChange={(event) => setCategoryFilter(event.target.value)}
                aria-label="Filter kategori agenda"
                className="h-10 rounded-[6px] border border-border-strong bg-surface px-3 text-sm text-ink focus:border-brand focus:outline-none"
              >
                <option value="Semua">Semua Kategori</option>
                {AGENDA_CATEGORIES.map((category) => (
                  <option key={category} value={category}>
                    {category}
                  </option>
                ))}
              </select>
            </div>

            <Button
              type="button"
              variant="primary"
              size="sm"
              disabled={!dbConfigured}
              onClick={openCreateForm}
            >
              <Plus size={16} weight="regular" aria-hidden="true" />
              <span>Tambah Agenda</span>
            </Button>
          </div>

          {filteredItems.length === 0 ? (
            <div className="rounded-[8px] border border-border bg-surface p-8 text-center">
              <p className="font-serif text-lg font-medium text-ink">
                Belum ada agenda pada tampilan ini
              </p>
              <p className="mt-1 text-sm text-ink-muted">
                {items.length === 0
                  ? `Database masih kosong (${mockCount} agenda bawaan aktif di situs publik). Gunakan "Seed Data Awal" di Ringkasan atau tambahkan agenda baru.`
                  : "Ubah kata kunci pencarian atau pilih kategori lain."}
              </p>
            </div>
          ) : (
            <div className="space-y-3">
              {filteredItems.map((item) => {
                const cutoffMs = Date.parse(item.endDate ?? item.startDate);
                const isUpcoming = cutoffMs >= Date.now();
                return (
                  <article
                    key={item.id}
                    className="flex flex-col justify-between gap-4 rounded-[8px] border border-border bg-surface p-4 sm:flex-row sm:items-center"
                  >
                    <div className="min-w-0 flex-1 space-y-1.5">
                      <div className="flex flex-wrap items-center gap-2">
                        <span className="rounded-full bg-surface-subtle px-2.5 py-0.5 text-xs font-medium text-ink-muted">
                          {item.category}
                        </span>
                        <span
                          className={`rounded-full px-2.5 py-0.5 text-xs font-medium ${
                            isUpcoming
                              ? "bg-status-open-bg text-status-open-fg"
                              : "bg-surface-subtle text-ink-subtle"
                          }`}
                        >
                          {isUpcoming ? "Akan Datang" : "Telah Selesai"}
                        </span>
                        <span className="font-mono text-xs text-ink-subtle">
                          {formatWibDateTime(item.startDate)}
                        </span>
                      </div>

                      <h2 className="font-serif text-lg font-medium text-ink">
                        {item.title}
                      </h2>
                      <p className="text-xs leading-relaxed text-ink-muted">
                        {item.summary}
                      </p>
                      <p className="font-mono text-[11px] text-ink-subtle">
                        {item.location} · /{item.slug}
                      </p>
                    </div>

                    <div className="flex shrink-0 flex-wrap items-center gap-2">
                      <Button
                        type="button"
                        variant="secondary"
                        size="sm"
                        disabled={!dbConfigured}
                        onClick={() => openEditForm(item)}
                      >
                        <PencilSimple
                          size={15}
                          weight="regular"
                          aria-hidden="true"
                        />
                        <span>Sunting</span>
                      </Button>

                      {confirmDeleteId === item.id ? (
                        <div className="flex items-center gap-1.5 rounded-[6px] border border-status-error-fg/25 bg-status-error-bg px-2.5 py-1">
                          <span className="text-xs font-medium text-status-error-fg">
                            Hapus?
                          </span>
                          <button
                            type="button"
                            disabled={deletingId === item.id}
                            onClick={() => handleDelete(item.id)}
                            className="rounded-[4px] bg-status-error-fg px-2 py-1 text-xs font-medium text-white active:scale-[0.98] disabled:opacity-50"
                          >
                            {deletingId === item.id ? "Menghapus..." : "Ya"}
                          </button>
                          <button
                            type="button"
                            disabled={deletingId === item.id}
                            onClick={() => setConfirmDeleteId(null)}
                            className="rounded-[4px] px-2 py-1 text-xs font-medium text-ink hover:bg-surface"
                          >
                            Batal
                          </button>
                        </div>
                      ) : (
                        <Button
                          type="button"
                          variant="ghost"
                          size="sm"
                          disabled={!dbConfigured}
                          onClick={() => setConfirmDeleteId(item.id)}
                        >
                          <Trash
                            size={15}
                            weight="regular"
                            aria-hidden="true"
                          />
                          <span>Hapus</span>
                        </Button>
                      )}
                    </div>
                  </article>
                );
              })}
            </div>
          )}
        </div>
      ) : (
        <form
          onSubmit={handleSubmit}
          noValidate
          className="space-y-6 rounded-[8px] border border-border bg-surface p-5 sm:p-6"
        >
          <div className="flex flex-wrap items-center justify-between gap-3 border-b border-border pb-4">
            <div>
              <h2 className="font-serif text-xl font-medium text-ink">
                {form.id ? "Sunting Agenda Pesantren" : "Tambah Agenda Baru"}
              </h2>
              <p className="mt-0.5 text-xs text-ink-muted">
                Sistem otomatis mengelompokkan agenda Akan Datang dan Telah
                Selesai berdasarkan waktu WIB.
              </p>
            </div>
            <Button
              type="button"
              variant="secondary"
              size="sm"
              onClick={() => setMode("list")}
            >
              Kembali ke Daftar
            </Button>
          </div>

          <div className="grid gap-5 md:grid-cols-2">
            <div className="flex flex-col gap-1.5 md:col-span-2">
              <label
                htmlFor="agenda-title"
                className="text-sm font-medium text-ink"
              >
                Nama Kegiatan
              </label>
              <input
                id="agenda-title"
                type="text"
                value={form.title}
                onChange={(event) => {
                  const nextTitle = event.target.value;
                  setForm((prev) => ({
                    ...prev,
                    title: nextTitle,
                    slug:
                      !slugTouched && !prev.id ? toSlug(nextTitle) : prev.slug,
                  }));
                }}
                placeholder="Tes Seleksi Masuk PSB Gelombang 2"
                className={INPUT_CLASS}
              />
              <FieldError message={fieldErrors.title?.[0]} />
            </div>

            <div className="flex flex-col gap-1.5">
              <div className="flex items-center justify-between gap-2">
                <label
                  htmlFor="agenda-slug"
                  className="text-sm font-medium text-ink"
                >
                  Slug URL
                </label>
                <button
                  type="button"
                  onClick={() => {
                    setSlugTouched(false);
                    setForm((prev) => ({ ...prev, slug: toSlug(prev.title) }));
                  }}
                  className="text-xs font-medium text-brand hover:underline"
                >
                  Buat dari Judul
                </button>
              </div>
              <input
                id="agenda-slug"
                type="text"
                value={form.slug}
                onChange={(event) => {
                  setSlugTouched(true);
                  setForm((prev) => ({ ...prev, slug: event.target.value }));
                }}
                className={`${INPUT_CLASS} font-mono text-xs`}
              />
              <FieldError message={fieldErrors.slug?.[0]} />
            </div>

            <div className="flex flex-col gap-1.5">
              <label
                htmlFor="agenda-category"
                className="text-sm font-medium text-ink"
              >
                Kategori
              </label>
              <select
                id="agenda-category"
                value={form.category}
                onChange={(event) =>
                  setForm((prev) => ({
                    ...prev,
                    category: event.target.value as AgendaCategory,
                  }))
                }
                className={INPUT_CLASS}
              >
                {AGENDA_CATEGORIES.map((category) => (
                  <option key={category} value={category}>
                    {category}
                  </option>
                ))}
              </select>
              <FieldError message={fieldErrors.category?.[0]} />
            </div>

            <div className="flex flex-col gap-1.5">
              <label
                htmlFor="agenda-start"
                className="text-sm font-medium text-ink"
              >
                Waktu Mulai (WIB)
              </label>
              <input
                id="agenda-start"
                type="datetime-local"
                value={form.startDateLocal}
                onChange={(event) =>
                  setForm((prev) => ({
                    ...prev,
                    startDateLocal: event.target.value,
                  }))
                }
                className={`${INPUT_CLASS} font-mono text-xs`}
              />
              <FieldError message={fieldErrors.startDate?.[0]} />
            </div>

            <div className="flex flex-col gap-1.5">
              <label
                htmlFor="agenda-end"
                className="text-sm font-medium text-ink"
              >
                Waktu Selesai (WIB, Opsional)
              </label>
              <input
                id="agenda-end"
                type="datetime-local"
                value={form.endDateLocal}
                onChange={(event) =>
                  setForm((prev) => ({
                    ...prev,
                    endDateLocal: event.target.value,
                  }))
                }
                className={`${INPUT_CLASS} font-mono text-xs`}
              />
              <FieldError message={fieldErrors.endDate?.[0]} />
            </div>

            <div className="flex flex-col gap-1.5">
              <label
                htmlFor="agenda-location"
                className="text-sm font-medium text-ink"
              >
                Lokasi Kegiatan
              </label>
              <input
                id="agenda-location"
                type="text"
                value={form.location}
                onChange={(event) =>
                  setForm((prev) => ({ ...prev, location: event.target.value }))
                }
                className={INPUT_CLASS}
              />
              <FieldError message={fieldErrors.location?.[0]} />
            </div>

            <div className="flex flex-col gap-1.5">
              <label
                htmlFor="agenda-info-url"
                className="text-sm font-medium text-ink"
              >
                Tautan Informasi (Opsional)
              </label>
              <input
                id="agenda-info-url"
                type="text"
                value={form.infoUrl}
                onChange={(event) =>
                  setForm((prev) => ({ ...prev, infoUrl: event.target.value }))
                }
                placeholder="/psb atau https://..."
                className={`${INPUT_CLASS} font-mono text-xs`}
              />
              <FieldError message={fieldErrors.infoUrl?.[0]} />
            </div>

            <div className="flex flex-col gap-1.5 md:col-span-2">
              <label
                htmlFor="agenda-summary"
                className="text-sm font-medium text-ink"
              >
                Ringkasan Kegiatan
              </label>
              <textarea
                id="agenda-summary"
                rows={3}
                maxLength={400}
                value={form.summary}
                onChange={(event) =>
                  setForm((prev) => ({ ...prev, summary: event.target.value }))
                }
                className={TEXTAREA_CLASS}
              />
              <FieldError message={fieldErrors.summary?.[0]} />
            </div>
          </div>

          <div className="space-y-4 rounded-[8px] border border-border bg-canvas p-4">
            <div className="flex items-center gap-2.5">
              <input
                id="agenda-has-poster"
                type="checkbox"
                checked={form.hasPoster}
                onChange={(event) =>
                  setForm((prev) => ({
                    ...prev,
                    hasPoster: event.target.checked,
                  }))
                }
                className="h-4 w-4 rounded border-border-strong accent-brand"
              />
              <label
                htmlFor="agenda-has-poster"
                className="text-sm font-medium text-ink"
              >
                Sertakan Poster Kegiatan (Opsional)
              </label>
            </div>

            {form.hasPoster ? (
              <div className="space-y-4 border-t border-border pt-4">
                <div className="grid gap-4 md:grid-cols-2">
                  <div className="flex flex-col gap-1.5">
                    <label
                      htmlFor="agenda-poster-shot"
                      className="text-xs font-medium text-ink-muted"
                    >
                      Shot ID
                    </label>
                    <input
                      id="agenda-poster-shot"
                      type="text"
                      value={form.posterMedia.shotId}
                      onChange={(event) =>
                        setForm((prev) => ({
                          ...prev,
                          posterMedia: {
                            ...prev.posterMedia,
                            shotId: event.target.value,
                          },
                        }))
                      }
                      className={`${INPUT_CLASS} font-mono text-xs`}
                    />
                    <FieldError
                      message={fieldErrors["posterMedia.shotId"]?.[0]}
                    />
                  </div>

                  <div className="flex flex-col gap-1.5">
                    <label
                      htmlFor="agenda-poster-aspect"
                      className="text-xs font-medium text-ink-muted"
                    >
                      Rasio Aspek
                    </label>
                    <select
                      id="agenda-poster-aspect"
                      value={form.posterMedia.aspectRatio}
                      onChange={(event) =>
                        setForm((prev) => ({
                          ...prev,
                          posterMedia: {
                            ...prev.posterMedia,
                            aspectRatio: event.target.value,
                          },
                        }))
                      }
                      className={INPUT_CLASS}
                    >
                      <option value="4:3">4:3</option>
                      <option value="3:4">3:4 (Poster Tegak)</option>
                      <option value="16:9">16:9</option>
                      <option value="1:1">1:1</option>
                    </select>
                  </div>

                  <div className="flex flex-col gap-1.5">
                    <label
                      htmlFor="agenda-poster-subject"
                      className="text-xs font-medium text-ink-muted"
                    >
                      Subjek Poster
                    </label>
                    <input
                      id="agenda-poster-subject"
                      type="text"
                      value={form.posterMedia.subject}
                      onChange={(event) =>
                        setForm((prev) => ({
                          ...prev,
                          posterMedia: {
                            ...prev.posterMedia,
                            subject: event.target.value,
                          },
                        }))
                      }
                      className={INPUT_CLASS}
                    />
                    <FieldError
                      message={fieldErrors["posterMedia.subject"]?.[0]}
                    />
                  </div>

                  <div className="flex flex-col gap-1.5">
                    <label
                      htmlFor="agenda-poster-alt"
                      className="text-xs font-medium text-ink-muted"
                    >
                      Teks Alternatif (Alt)
                    </label>
                    <input
                      id="agenda-poster-alt"
                      type="text"
                      value={form.posterMedia.alt}
                      onChange={(event) =>
                        setForm((prev) => ({
                          ...prev,
                          posterMedia: {
                            ...prev.posterMedia,
                            alt: event.target.value,
                          },
                        }))
                      }
                      className={INPUT_CLASS}
                    />
                    <FieldError message={fieldErrors["posterMedia.alt"]?.[0]} />
                  </div>
                </div>

                <BlobUploadField
                  label="Unggah Poster Agenda"
                  kind="image"
                  value={form.posterMedia.imageUrl ?? ""}
                  onChange={(url) =>
                    setForm((prev) => ({
                      ...prev,
                      posterMedia: { ...prev.posterMedia, imageUrl: url },
                    }))
                  }
                  objectPosition={form.posterMedia.objectPosition ?? "50% 50%"}
                  onObjectPositionChange={(position) =>
                    setForm((prev) => ({
                      ...prev,
                      posterMedia: {
                        ...prev.posterMedia,
                        objectPosition: position,
                      },
                    }))
                  }
                  error={fieldErrors["posterMedia.imageUrl"]?.[0]}
                />
              </div>
            ) : null}
          </div>

          <div className="flex flex-wrap items-center justify-end gap-3 border-t border-border pt-4">
            <Button
              type="button"
              variant="secondary"
              size="md"
              disabled={submitting}
              onClick={() => setMode("list")}
            >
              Batal
            </Button>
            <Button
              type="submit"
              variant="primary"
              size="md"
              disabled={submitting || !dbConfigured}
            >
              {submitting
                ? "Menyimpan..."
                : form.id
                  ? "Simpan Perubahan"
                  : "Simpan Agenda"}
            </Button>
          </div>
        </form>
      )}
    </div>
  );
}
