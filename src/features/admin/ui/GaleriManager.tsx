"use client";

import {
  CheckCircle,
  Images,
  MagnifyingGlass,
  PencilSimple,
  Plus,
  Trash,
  VideoCamera,
  WarningCircle,
} from "@phosphor-icons/react";
import { useRouter } from "next/navigation";
import { type FormEvent, useState } from "react";
import type {
  AdminApiErrorPayload,
  AdminApiSuccessPayload,
  AdminGaleriItem,
} from "@/features/admin/domain/types";
import { BlobUploadField } from "@/features/admin/ui/BlobUploadField";
import type {
  GaleriCategory,
  GaleriMediaSlot,
} from "@/features/galeri/domain/types";
import type { GaleriAlbumPhotoItem } from "@/shared/db/schema";
import { formatWibShortDate } from "@/shared/lib/formatters";
import { extractYoutubeId } from "@/shared/lib/youtube";
import { Button } from "@/shared/ui/Button";
import {
  GALERI_CATEGORIES,
  galeriInputSchema,
} from "@/shared/validation/cmsSchemas";

export interface GaleriManagerProps {
  initialItems: AdminGaleriItem[];
  dbConfigured: boolean;
  mockCount: number;
}

interface GaleriFormState {
  id: string | null;
  title: string;
  mediaType: "Album Foto" | "Video YouTube";
  category: GaleriCategory;
  capturedAt: string;
  photos: GaleriAlbumPhotoItem[];
  youtubeUrl: string;
  duration: string;
  description: string;
  hasThumbnail: boolean;
  thumbnail: GaleriMediaSlot;
}

const INPUT_CLASS =
  "h-10 w-full rounded-[6px] border border-border-strong bg-surface px-3 text-sm text-ink placeholder:text-ink-subtle focus:border-brand focus:outline-none disabled:bg-surface-subtle disabled:opacity-60";

const TEXTAREA_CLASS =
  "w-full rounded-[6px] border border-border-strong bg-surface px-3 py-2 text-sm text-ink placeholder:text-ink-subtle focus:border-brand focus:outline-none disabled:bg-surface-subtle disabled:opacity-60";

function todayWibDateOnly(): string {
  const parts = new Intl.DateTimeFormat("en-CA", {
    timeZone: "Asia/Jakarta",
    year: "numeric",
    month: "2-digit",
    day: "2-digit",
  }).formatToParts(new Date());
  const y = parts.find((p) => p.type === "year")?.value ?? "2026";
  const m = parts.find((p) => p.type === "month")?.value ?? "01";
  const d = parts.find((p) => p.type === "day")?.value ?? "01";
  return `${y}-${m}-${d}`;
}

function createEmptyPhoto(index: number): GaleriAlbumPhotoItem {
  return {
    id: `foto-${Date.now()}-${index}`,
    caption: "",
    capturedAt: todayWibDateOnly(),
    media: {
      shotId: `GALERI-${String(index).padStart(2, "0")}`,
      aspectRatio: "4:3",
      subject: "Dokumentasi foto kegiatan Pondok Pesantren Al-Muflihin Cirebon",
      alt: "Dokumentasi foto kegiatan Pondok Pesantren Al-Muflihin",
      imageUrl: "",
      objectPosition: "50% 50%",
    },
  };
}

const DEFAULT_VIDEO_THUMBNAIL: GaleriMediaSlot = {
  shotId: "VIDEO-THUMB",
  aspectRatio: "16:9",
  subject: "Poster sampul video dokumentasi Pondok Pesantren Al-Muflihin",
  alt: "Sampul video dokumentasi Pondok Pesantren Al-Muflihin",
  imageUrl: "",
  objectPosition: "50% 50%",
};

function createEmptyGaleriForm(): GaleriFormState {
  return {
    id: null,
    title: "",
    mediaType: "Album Foto",
    category: "Kegiatan Santri",
    capturedAt: todayWibDateOnly(),
    photos: [createEmptyPhoto(1)],
    youtubeUrl: "",
    duration: "03:30",
    description: "",
    hasThumbnail: false,
    thumbnail: { ...DEFAULT_VIDEO_THUMBNAIL },
  };
}

function itemToForm(item: AdminGaleriItem): GaleriFormState {
  return {
    id: item.id,
    title: item.title,
    mediaType: item.mediaType,
    category: item.category,
    capturedAt: item.capturedAt,
    photos:
      item.photos.length > 0
        ? item.photos.map((photo) => ({
            ...photo,
            media: {
              ...photo.media,
              imageUrl: photo.media.imageUrl ?? "",
              objectPosition: photo.media.objectPosition ?? "50% 50%",
            },
          }))
        : [createEmptyPhoto(1)],
    youtubeUrl: item.youtubeUrl ?? "",
    duration: item.duration ?? "03:30",
    description: item.description ?? "",
    hasThumbnail: Boolean(item.thumbnail),
    thumbnail: item.thumbnail
      ? {
          ...item.thumbnail,
          imageUrl: item.thumbnail.imageUrl ?? "",
          objectPosition: item.thumbnail.objectPosition ?? "50% 50%",
        }
      : { ...DEFAULT_VIDEO_THUMBNAIL },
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

export function GaleriManager({
  initialItems,
  dbConfigured,
  mockCount,
}: GaleriManagerProps) {
  const router = useRouter();
  const [items, setItems] = useState<AdminGaleriItem[]>(initialItems);
  const [search, setSearch] = useState("");
  const [typeFilter, setTypeFilter] = useState<string>("Semua");
  const [mode, setMode] = useState<"list" | "form">("list");
  const [form, setForm] = useState<GaleriFormState>(createEmptyGaleriForm);
  const [submitting, setSubmitting] = useState(false);
  const [deletingId, setDeletingId] = useState<string | null>(null);
  const [confirmDeleteId, setConfirmDeleteId] = useState<string | null>(null);
  const [fieldErrors, setFieldErrors] = useState<Record<string, string[]>>({});
  const [feedback, setFeedback] = useState<{
    type: "success" | "error";
    text: string;
  } | null>(null);

  const filteredItems = items.filter((item) => {
    const matchesType = typeFilter === "Semua" || item.mediaType === typeFilter;
    const query = search.trim().toLowerCase();
    const matchesSearch =
      !query ||
      item.title.toLowerCase().includes(query) ||
      item.category.toLowerCase().includes(query);
    return matchesType && matchesSearch;
  });

  const extractedYoutubeId = extractYoutubeId(form.youtubeUrl);

  function openCreateForm() {
    setForm(createEmptyGaleriForm());
    setFieldErrors({});
    setFeedback(null);
    setMode("form");
  }

  function openEditForm(item: AdminGaleriItem) {
    setForm(itemToForm(item));
    setFieldErrors({});
    setFeedback(null);
    setMode("form");
  }

  function updatePhoto(
    photoId: string,
    updater: (photo: GaleriAlbumPhotoItem) => GaleriAlbumPhotoItem,
  ) {
    setForm((prev) => ({
      ...prev,
      photos: prev.photos.map((photo) =>
        photo.id === photoId ? updater(photo) : photo,
      ),
    }));
  }

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setFieldErrors({});
    setFeedback(null);

    const payload =
      form.mediaType === "Album Foto"
        ? {
            title: form.title,
            mediaType: "Album Foto" as const,
            category: form.category,
            capturedAt: form.capturedAt,
            photos: form.photos.map((photo) => ({
              id: photo.id,
              caption: photo.caption,
              capturedAt: photo.capturedAt?.trim() || undefined,
              media: {
                shotId: photo.media.shotId,
                aspectRatio: photo.media.aspectRatio,
                subject: photo.media.subject,
                alt: photo.media.alt,
                imageUrl: photo.media.imageUrl?.trim() || undefined,
                objectPosition: photo.media.objectPosition || "50% 50%",
              },
            })),
          }
        : {
            title: form.title,
            mediaType: "Video YouTube" as const,
            category: form.category,
            capturedAt: form.capturedAt,
            youtubeUrl: form.youtubeUrl,
            duration: form.duration.trim() || undefined,
            description: form.description.trim() || undefined,
            thumbnail: form.hasThumbnail
              ? {
                  shotId: form.thumbnail.shotId,
                  aspectRatio: form.thumbnail.aspectRatio,
                  subject: form.thumbnail.subject,
                  alt: form.thumbnail.alt,
                  imageUrl: form.thumbnail.imageUrl?.trim() || undefined,
                  objectPosition: form.thumbnail.objectPosition || "50% 50%",
                }
              : null,
          };

    const parsed = galeriInputSchema.safeParse(payload, { jitless: true });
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
          "Periksa kembali kolom galeri yang belum valid.",
      });
      return;
    }

    setSubmitting(true);
    try {
      const isEditing = Boolean(form.id);
      const endpoint = isEditing
        ? `/api/admin/galeri/${form.id}`
        : "/api/admin/galeri";
      const response = await fetch(endpoint, {
        method: isEditing ? "PUT" : "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(parsed.data),
      });

      const result = (await response.json().catch(() => ({}))) as
        | AdminApiSuccessPayload<AdminGaleriItem>
        | AdminApiErrorPayload;

      if (!response.ok) {
        const errPayload = result as AdminApiErrorPayload;
        if (errPayload.fieldErrors) {
          setFieldErrors(errPayload.fieldErrors);
        }
        setFeedback({
          type: "error",
          text: errPayload.message ?? "Gagal menyimpan item galeri.",
        });
        return;
      }

      const saved = (result as AdminApiSuccessPayload<AdminGaleriItem>).data;
      setItems((prev) => {
        const exists = prev.some((entry) => entry.id === saved.id);
        const next = exists
          ? prev.map((entry) => (entry.id === saved.id ? saved : entry))
          : [saved, ...prev];
        return next.toSorted((a, b) =>
          b.capturedAt.localeCompare(a.capturedAt),
        );
      });

      setFeedback({
        type: "success",
        text:
          (result as AdminApiSuccessPayload<AdminGaleriItem>).message ??
          "Item galeri berhasil disimpan.",
      });
      setMode("list");
      router.refresh();
    } catch {
      setFeedback({
        type: "error",
        text: "Terjadi gangguan jaringan saat menyimpan item galeri.",
      });
    } finally {
      setSubmitting(false);
    }
  }

  async function handleDelete(id: string) {
    setDeletingId(id);
    setFeedback(null);
    try {
      const response = await fetch(`/api/admin/galeri/${id}`, {
        method: "DELETE",
      });
      const result = (await response.json().catch(() => ({}))) as {
        message?: string;
      };
      if (!response.ok) {
        setFeedback({
          type: "error",
          text: result.message ?? "Gagal menghapus item galeri.",
        });
        return;
      }
      setItems((prev) => prev.filter((item) => item.id !== id));
      setConfirmDeleteId(null);
      setFeedback({
        type: "success",
        text: result.message ?? "Item galeri berhasil dihapus.",
      });
      router.refresh();
    } catch {
      setFeedback({
        type: "error",
        text: "Terjadi gangguan jaringan saat menghapus item galeri.",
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
          menampilkan {mockCount} item galeri bawaan; operasi simpan dan hapus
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
                  placeholder="Cari judul album atau video..."
                  aria-label="Cari galeri"
                  className="h-10 w-full rounded-[6px] border border-border-strong bg-surface pr-3 pl-9 text-sm text-ink placeholder:text-ink-subtle focus:border-brand focus:outline-none"
                />
              </div>

              <select
                value={typeFilter}
                onChange={(event) => setTypeFilter(event.target.value)}
                aria-label="Filter tipe galeri"
                className="h-10 rounded-[6px] border border-border-strong bg-surface px-3 text-sm text-ink focus:border-brand focus:outline-none"
              >
                <option value="Semua">Semua Tipe</option>
                <option value="Album Foto">Album Foto</option>
                <option value="Video YouTube">Video YouTube</option>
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
              <span>Tambah Item Galeri</span>
            </Button>
          </div>

          {filteredItems.length === 0 ? (
            <div className="rounded-[8px] border border-border bg-surface p-8 text-center">
              <p className="font-serif text-lg font-medium text-ink">
                Belum ada entri galeri pada tampilan ini
              </p>
              <p className="mt-1 text-sm text-ink-muted">
                {items.length === 0
                  ? `Database masih kosong (${mockCount} foto dan video bawaan aktif di situs publik). Gunakan "Seed Data Awal" di Ringkasan atau tambahkan galeri baru.`
                  : "Ubah kata kunci pencarian atau pilih tipe lain."}
              </p>
            </div>
          ) : (
            <div className="space-y-3">
              {filteredItems.map((item) => (
                <article
                  key={item.id}
                  className="flex flex-col justify-between gap-4 rounded-[8px] border border-border bg-surface p-4 sm:flex-row sm:items-center"
                >
                  <div className="min-w-0 flex-1 space-y-1.5">
                    <div className="flex flex-wrap items-center gap-2">
                      <span className="inline-flex items-center gap-1 rounded-full bg-brand-soft px-2.5 py-0.5 text-xs font-medium text-brand">
                        {item.mediaType === "Video YouTube" ? (
                          <VideoCamera
                            size={13}
                            weight="regular"
                            aria-hidden="true"
                          />
                        ) : (
                          <Images
                            size={13}
                            weight="regular"
                            aria-hidden="true"
                          />
                        )}
                        <span>{item.mediaType}</span>
                      </span>
                      <span className="rounded-full bg-surface-subtle px-2.5 py-0.5 text-xs font-medium text-ink-muted">
                        {item.category}
                      </span>
                      <span className="font-mono text-xs text-ink-subtle">
                        {formatWibShortDate(item.capturedAt)}
                      </span>
                    </div>

                    <h2 className="font-serif text-lg font-medium text-ink">
                      {item.title}
                    </h2>
                    <p className="font-mono text-xs text-ink-muted">
                      {item.mediaType === "Album Foto"
                        ? `${item.photos.length} foto dalam album`
                        : `YouTube ID: ${item.youtubeId ?? "-"} · Durasi ${item.duration ?? "03:00"}`}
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
                        <Trash size={15} weight="regular" aria-hidden="true" />
                        <span>Hapus</span>
                      </Button>
                    )}
                  </div>
                </article>
              ))}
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
            <h2 className="font-serif text-xl font-medium text-ink">
              {form.id ? "Sunting Item Galeri" : "Tambah Item Galeri Baru"}
            </h2>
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
                htmlFor="galeri-title"
                className="text-sm font-medium text-ink"
              >
                Judul Album atau Video
              </label>
              <input
                id="galeri-title"
                type="text"
                value={form.title}
                onChange={(event) =>
                  setForm((prev) => ({ ...prev, title: event.target.value }))
                }
                placeholder="Dokumentasi Khutbatul Arsy Tahun Ajaran Baru"
                className={INPUT_CLASS}
              />
              <FieldError message={fieldErrors.title?.[0]} />
            </div>

            <div className="flex flex-col gap-1.5">
              <label
                htmlFor="galeri-media-type"
                className="text-sm font-medium text-ink"
              >
                Jenis Media
              </label>
              <select
                id="galeri-media-type"
                value={form.mediaType}
                onChange={(event) =>
                  setForm((prev) => ({
                    ...prev,
                    mediaType: event.target.value as
                      | "Album Foto"
                      | "Video YouTube",
                  }))
                }
                className={INPUT_CLASS}
              >
                <option value="Album Foto">Album Foto</option>
                <option value="Video YouTube">Video YouTube</option>
              </select>
              <FieldError message={fieldErrors.mediaType?.[0]} />
            </div>

            <div className="flex flex-col gap-1.5">
              <label
                htmlFor="galeri-category"
                className="text-sm font-medium text-ink"
              >
                Kategori
              </label>
              <select
                id="galeri-category"
                value={form.category}
                onChange={(event) =>
                  setForm((prev) => ({
                    ...prev,
                    category: event.target.value as GaleriCategory,
                  }))
                }
                className={INPUT_CLASS}
              >
                {GALERI_CATEGORIES.map((category) => (
                  <option key={category} value={category}>
                    {category}
                  </option>
                ))}
              </select>
              <FieldError message={fieldErrors.category?.[0]} />
            </div>

            <div className="flex flex-col gap-1.5">
              <label
                htmlFor="galeri-captured-at"
                className="text-sm font-medium text-ink"
              >
                Tanggal Dokumentasi
              </label>
              <input
                id="galeri-captured-at"
                type="date"
                value={form.capturedAt}
                onChange={(event) =>
                  setForm((prev) => ({
                    ...prev,
                    capturedAt: event.target.value,
                  }))
                }
                className={`${INPUT_CLASS} font-mono text-xs`}
              />
              <FieldError message={fieldErrors.capturedAt?.[0]} />
            </div>
          </div>

          {form.mediaType === "Album Foto" ? (
            <div className="space-y-4 rounded-[8px] border border-border bg-canvas p-4">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <div>
                  <h3 className="text-sm font-semibold text-ink">
                    Daftar Foto dalam Album ({form.photos.length})
                  </h3>
                  <p className="text-xs text-ink-muted">
                    Minimal 1 foto dengan keterangan dan slot media.
                  </p>
                </div>
                <Button
                  type="button"
                  variant="secondary"
                  size="sm"
                  onClick={() =>
                    setForm((prev) => ({
                      ...prev,
                      photos: [
                        ...prev.photos,
                        createEmptyPhoto(prev.photos.length + 1),
                      ],
                    }))
                  }
                >
                  <Plus size={15} weight="regular" aria-hidden="true" />
                  <span>Tambah Foto</span>
                </Button>
              </div>

              <FieldError message={fieldErrors.photos?.[0]} />

              <div className="space-y-4">
                {form.photos.map((photo, index) => (
                  <div
                    key={photo.id}
                    className="space-y-4 rounded-[8px] border border-border bg-surface p-4"
                  >
                    <div className="flex items-center justify-between gap-2 border-b border-border pb-2.5">
                      <span className="font-mono text-xs font-medium text-ink">
                        Foto #{index + 1} ({photo.id})
                      </span>
                      {form.photos.length > 1 ? (
                        <button
                          type="button"
                          onClick={() =>
                            setForm((prev) => ({
                              ...prev,
                              photos: prev.photos.filter(
                                (item) => item.id !== photo.id,
                              ),
                            }))
                          }
                          className="inline-flex items-center gap-1 rounded-[4px] px-2 py-1 text-xs font-medium text-status-error-fg hover:bg-status-error-bg"
                        >
                          <Trash
                            size={14}
                            weight="regular"
                            aria-hidden="true"
                          />
                          <span>Hapus Foto</span>
                        </button>
                      ) : null}
                    </div>

                    <div className="grid gap-4 md:grid-cols-2">
                      <div className="flex flex-col gap-1.5 md:col-span-2">
                        <label
                          htmlFor={`photo-caption-${photo.id}`}
                          className="text-xs font-medium text-ink-muted"
                        >
                          Keterangan Foto (Caption)
                        </label>
                        <input
                          id={`photo-caption-${photo.id}`}
                          type="text"
                          value={photo.caption}
                          onChange={(event) =>
                            updatePhoto(photo.id, (curr) => ({
                              ...curr,
                              caption: event.target.value,
                            }))
                          }
                          className={INPUT_CLASS}
                        />
                        <FieldError
                          message={fieldErrors[`photos.${index}.caption`]?.[0]}
                        />
                      </div>

                      <div className="flex flex-col gap-1.5">
                        <label
                          htmlFor={`photo-date-${photo.id}`}
                          className="text-xs font-medium text-ink-muted"
                        >
                          Tanggal Foto (Opsional)
                        </label>
                        <input
                          id={`photo-date-${photo.id}`}
                          type="date"
                          value={photo.capturedAt ?? ""}
                          onChange={(event) =>
                            updatePhoto(photo.id, (curr) => ({
                              ...curr,
                              capturedAt: event.target.value,
                            }))
                          }
                          className={`${INPUT_CLASS} font-mono text-xs`}
                        />
                      </div>

                      <div className="flex flex-col gap-1.5">
                        <label
                          htmlFor={`photo-shot-${photo.id}`}
                          className="text-xs font-medium text-ink-muted"
                        >
                          Shot ID
                        </label>
                        <input
                          id={`photo-shot-${photo.id}`}
                          type="text"
                          value={photo.media.shotId}
                          onChange={(event) =>
                            updatePhoto(photo.id, (curr) => ({
                              ...curr,
                              media: {
                                ...curr.media,
                                shotId: event.target.value,
                              },
                            }))
                          }
                          className={`${INPUT_CLASS} font-mono text-xs`}
                        />
                      </div>

                      <div className="flex flex-col gap-1.5">
                        <label
                          htmlFor={`photo-subject-${photo.id}`}
                          className="text-xs font-medium text-ink-muted"
                        >
                          Subjek Media
                        </label>
                        <input
                          id={`photo-subject-${photo.id}`}
                          type="text"
                          value={photo.media.subject}
                          onChange={(event) =>
                            updatePhoto(photo.id, (curr) => ({
                              ...curr,
                              media: {
                                ...curr.media,
                                subject: event.target.value,
                              },
                            }))
                          }
                          className={INPUT_CLASS}
                        />
                        <FieldError
                          message={
                            fieldErrors[`photos.${index}.media.subject`]?.[0]
                          }
                        />
                      </div>

                      <div className="flex flex-col gap-1.5">
                        <label
                          htmlFor={`photo-alt-${photo.id}`}
                          className="text-xs font-medium text-ink-muted"
                        >
                          Teks Alternatif (Alt)
                        </label>
                        <input
                          id={`photo-alt-${photo.id}`}
                          type="text"
                          value={photo.media.alt}
                          onChange={(event) =>
                            updatePhoto(photo.id, (curr) => ({
                              ...curr,
                              media: { ...curr.media, alt: event.target.value },
                            }))
                          }
                          className={INPUT_CLASS}
                        />
                        <FieldError
                          message={
                            fieldErrors[`photos.${index}.media.alt`]?.[0]
                          }
                        />
                      </div>
                    </div>

                    <BlobUploadField
                      label={`Unggah Berkas Foto #${index + 1}`}
                      kind="image"
                      value={photo.media.imageUrl ?? ""}
                      onChange={(url) =>
                        updatePhoto(photo.id, (curr) => ({
                          ...curr,
                          media: { ...curr.media, imageUrl: url },
                        }))
                      }
                      objectPosition={photo.media.objectPosition ?? "50% 50%"}
                      onObjectPositionChange={(position) =>
                        updatePhoto(photo.id, (curr) => ({
                          ...curr,
                          media: { ...curr.media, objectPosition: position },
                        }))
                      }
                      error={fieldErrors[`photos.${index}.media.imageUrl`]?.[0]}
                    />
                  </div>
                ))}
              </div>
            </div>
          ) : (
            <div className="space-y-4 rounded-[8px] border border-border bg-canvas p-4">
              <div className="grid gap-4 md:grid-cols-2">
                <div className="flex flex-col gap-1.5 md:col-span-2">
                  <label
                    htmlFor="galeri-youtube-url"
                    className="text-sm font-medium text-ink"
                  >
                    Tautan Video YouTube
                  </label>
                  <input
                    id="galeri-youtube-url"
                    type="url"
                    value={form.youtubeUrl}
                    onChange={(event) =>
                      setForm((prev) => ({
                        ...prev,
                        youtubeUrl: event.target.value,
                      }))
                    }
                    placeholder="https://www.youtube.com/watch?v=..."
                    className={`${INPUT_CLASS} font-mono text-xs`}
                  />
                  <p className="font-mono text-xs text-ink-muted">
                    {extractedYoutubeId
                      ? `ID Video terdeteksi: ${extractedYoutubeId}`
                      : "Masukkan URL YouTube valid (youtube.com/watch?v=..., youtu.be/..., atau shorts)."}
                  </p>
                  <FieldError message={fieldErrors.youtubeUrl?.[0]} />
                </div>

                <div className="flex flex-col gap-1.5">
                  <label
                    htmlFor="galeri-duration"
                    className="text-sm font-medium text-ink"
                  >
                    Durasi Video (Contoh: 03:45)
                  </label>
                  <input
                    id="galeri-duration"
                    type="text"
                    value={form.duration}
                    onChange={(event) =>
                      setForm((prev) => ({
                        ...prev,
                        duration: event.target.value,
                      }))
                    }
                    className={`${INPUT_CLASS} font-mono text-xs`}
                  />
                </div>

                <div className="flex flex-col gap-1.5 md:col-span-2">
                  <label
                    htmlFor="galeri-description"
                    className="text-sm font-medium text-ink"
                  >
                    Deskripsi Video
                  </label>
                  <textarea
                    id="galeri-description"
                    rows={3}
                    value={form.description}
                    onChange={(event) =>
                      setForm((prev) => ({
                        ...prev,
                        description: event.target.value,
                      }))
                    }
                    className={TEXTAREA_CLASS}
                  />
                </div>
              </div>

              <div className="border-t border-border pt-4">
                <div className="flex items-center gap-2.5">
                  <input
                    id="galeri-has-thumb"
                    type="checkbox"
                    checked={form.hasThumbnail}
                    onChange={(event) =>
                      setForm((prev) => ({
                        ...prev,
                        hasThumbnail: event.target.checked,
                      }))
                    }
                    className="h-4 w-4 rounded border-border-strong accent-brand"
                  />
                  <label
                    htmlFor="galeri-has-thumb"
                    className="text-sm font-medium text-ink"
                  >
                    Gunakan Poster Thumbnail Kustom (Opsional)
                  </label>
                </div>

                {form.hasThumbnail ? (
                  <div className="mt-4 space-y-4">
                    <div className="grid gap-4 md:grid-cols-2">
                      <div className="flex flex-col gap-1.5">
                        <label
                          htmlFor="galeri-thumb-shot"
                          className="text-xs font-medium text-ink-muted"
                        >
                          Shot ID
                        </label>
                        <input
                          id="galeri-thumb-shot"
                          type="text"
                          value={form.thumbnail.shotId}
                          onChange={(event) =>
                            setForm((prev) => ({
                              ...prev,
                              thumbnail: {
                                ...prev.thumbnail,
                                shotId: event.target.value,
                              },
                            }))
                          }
                          className={`${INPUT_CLASS} font-mono text-xs`}
                        />
                      </div>

                      <div className="flex flex-col gap-1.5">
                        <label
                          htmlFor="galeri-thumb-alt"
                          className="text-xs font-medium text-ink-muted"
                        >
                          Teks Alternatif (Alt)
                        </label>
                        <input
                          id="galeri-thumb-alt"
                          type="text"
                          value={form.thumbnail.alt}
                          onChange={(event) =>
                            setForm((prev) => ({
                              ...prev,
                              thumbnail: {
                                ...prev.thumbnail,
                                alt: event.target.value,
                              },
                            }))
                          }
                          className={INPUT_CLASS}
                        />
                      </div>
                    </div>

                    <BlobUploadField
                      label="Unggah Thumbnail Video"
                      kind="image"
                      value={form.thumbnail.imageUrl ?? ""}
                      onChange={(url) =>
                        setForm((prev) => ({
                          ...prev,
                          thumbnail: { ...prev.thumbnail, imageUrl: url },
                        }))
                      }
                      objectPosition={
                        form.thumbnail.objectPosition ?? "50% 50%"
                      }
                      onObjectPositionChange={(position) =>
                        setForm((prev) => ({
                          ...prev,
                          thumbnail: {
                            ...prev.thumbnail,
                            objectPosition: position,
                          },
                        }))
                      }
                      error={fieldErrors["thumbnail.imageUrl"]?.[0]}
                    />
                  </div>
                ) : null}
              </div>
            </div>
          )}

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
                  : "Simpan Item Galeri"}
            </Button>
          </div>
        </form>
      )}
    </div>
  );
}
