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
  AdminApiErrorPayload,
  AdminApiSuccessPayload,
  AdminWartaItem,
} from "@/features/admin/domain/types";
import { BlobUploadField } from "@/features/admin/ui/BlobUploadField";
import { WartaTiptapEditor } from "@/features/admin/ui/WartaTiptapEditor";
import type { MediaSlot } from "@/features/profil/domain/types";
import type { WartaCategory } from "@/features/warta/domain/types";
import { formatWibDateTime } from "@/shared/lib/formatters";
import { toWibDatetimeLocalValue } from "@/shared/lib/wibDatetime";
import { Button } from "@/shared/ui/Button";
import {
  WARTA_CATEGORIES,
  wartaInputSchema,
} from "@/shared/validation/cmsSchemas";

export interface WartaManagerProps {
  initialItems: AdminWartaItem[];
  dbConfigured: boolean;
  mockCount: number;
}

interface WartaFormState {
  id: string | null;
  title: string;
  slug: string;
  category: WartaCategory;
  publishedAtLocal: string;
  authorName: string;
  readingTimeMinutes: number;
  excerpt: string;
  featured: boolean;
  coverMedia: MediaSlot;
  bodyHtml: string;
  bodyJson: Record<string, unknown> | null;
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

function createEmptyWartaForm(): WartaFormState {
  return {
    id: null,
    title: "",
    slug: "",
    category: "Pengumuman",
    publishedAtLocal: toWibDatetimeLocalValue(new Date().toISOString()),
    authorName: "Humas Pondok Pesantren Al-Muflihin",
    readingTimeMinutes: 3,
    excerpt: "",
    featured: false,
    coverMedia: {
      shotId: "WARTA-COVER",
      aspectRatio: "16:9",
      subject: "Dokumentasi berita Pondok Pesantren Al-Muflihin Cirebon",
      alt: "Dokumentasi kegiatan Pondok Pesantren Al-Muflihin",
      imageUrl: "",
      objectPosition: "50% 50%",
    },
    bodyHtml: "<p></p>",
    bodyJson: null,
  };
}

function itemToForm(item: AdminWartaItem): WartaFormState {
  return {
    id: item.id,
    title: item.title,
    slug: item.slug,
    category: item.category,
    publishedAtLocal: toWibDatetimeLocalValue(item.publishedAt),
    authorName: item.authorName,
    readingTimeMinutes: item.readingTimeMinutes,
    excerpt: item.excerpt,
    featured: item.featured,
    coverMedia: {
      shotId: item.coverMedia.shotId,
      aspectRatio: item.coverMedia.aspectRatio,
      subject: item.coverMedia.subject,
      alt: item.coverMedia.alt,
      imageUrl: item.coverMedia.imageUrl ?? "",
      objectPosition: item.coverMedia.objectPosition ?? "50% 50%",
    },
    bodyHtml: item.bodyHtml,
    bodyJson: item.bodyJson,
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

export function WartaManager({
  initialItems,
  dbConfigured,
  mockCount,
}: WartaManagerProps) {
  const router = useRouter();
  const [items, setItems] = useState<AdminWartaItem[]>(initialItems);
  const [search, setSearch] = useState("");
  const [categoryFilter, setCategoryFilter] = useState<string>("Semua");
  const [mode, setMode] = useState<"list" | "form">("list");
  const [form, setForm] = useState<WartaFormState>(createEmptyWartaForm);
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
      item.authorName.toLowerCase().includes(query);
    return matchesCategory && matchesSearch;
  });

  function openCreateForm() {
    setForm(createEmptyWartaForm());
    setSlugTouched(false);
    setFieldErrors({});
    setFeedback(null);
    setMode("form");
  }

  function openEditForm(item: AdminWartaItem) {
    setForm(itemToForm(item));
    setSlugTouched(true);
    setFieldErrors({});
    setFeedback(null);
    setMode("form");
  }

  function closeForm() {
    setMode("list");
    setFieldErrors({});
  }

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setFieldErrors({});
    setFeedback(null);

    const payload = {
      title: form.title,
      slug: form.slug,
      category: form.category,
      publishedAt: form.publishedAtLocal,
      authorName: form.authorName,
      readingTimeMinutes: form.readingTimeMinutes,
      excerpt: form.excerpt,
      featured: form.featured,
      coverMedia: {
        shotId: form.coverMedia.shotId,
        aspectRatio: form.coverMedia.aspectRatio,
        subject: form.coverMedia.subject,
        alt: form.coverMedia.alt,
        imageUrl: form.coverMedia.imageUrl?.trim() || undefined,
        objectPosition: form.coverMedia.objectPosition || "50% 50%",
      },
      bodyHtml: form.bodyHtml,
      bodyJson: form.bodyJson ?? undefined,
    };

    const parsed = wartaInputSchema.safeParse(payload, { jitless: true });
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
          "Periksa kembali kolom yang masih belum valid.",
      });
      return;
    }

    setSubmitting(true);
    try {
      const isEditing = Boolean(form.id);
      const endpoint = isEditing
        ? `/api/admin/warta/${form.id}`
        : "/api/admin/warta";
      const response = await fetch(endpoint, {
        method: isEditing ? "PUT" : "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(parsed.data),
      });

      const result = (await response.json().catch(() => ({}))) as
        | AdminApiSuccessPayload<AdminWartaItem>
        | AdminApiErrorPayload;

      if (!response.ok) {
        const errPayload = result as AdminApiErrorPayload;
        if (errPayload.fieldErrors) {
          setFieldErrors(errPayload.fieldErrors);
        }
        setFeedback({
          type: "error",
          text: errPayload.message ?? "Gagal menyimpan artikel warta.",
        });
        return;
      }

      const saved = (result as AdminApiSuccessPayload<AdminWartaItem>).data;
      setItems((prev) => {
        const exists = prev.some((entry) => entry.id === saved.id);
        const next = exists
          ? prev.map((entry) => (entry.id === saved.id ? saved : entry))
          : [saved, ...prev];
        return next.toSorted(
          (a, b) => Date.parse(b.publishedAt) - Date.parse(a.publishedAt),
        );
      });

      setFeedback({
        type: "success",
        text:
          (result as AdminApiSuccessPayload<AdminWartaItem>).message ??
          "Artikel warta berhasil disimpan.",
      });
      setMode("list");
      router.refresh();
    } catch {
      setFeedback({
        type: "error",
        text: "Terjadi gangguan jaringan saat menyimpan artikel warta.",
      });
    } finally {
      setSubmitting(false);
    }
  }

  async function handleDelete(id: string) {
    setDeletingId(id);
    setFeedback(null);
    try {
      const response = await fetch(`/api/admin/warta/${id}`, {
        method: "DELETE",
      });
      const result = (await response.json().catch(() => ({}))) as {
        message?: string;
      };
      if (!response.ok) {
        setFeedback({
          type: "error",
          text: result.message ?? "Gagal menghapus artikel warta.",
        });
        return;
      }
      setItems((prev) => prev.filter((item) => item.id !== id));
      setConfirmDeleteId(null);
      setFeedback({
        type: "success",
        text: result.message ?? "Artikel warta berhasil dihapus.",
      });
      router.refresh();
    } catch {
      setFeedback({
        type: "error",
        text: "Terjadi gangguan jaringan saat menghapus artikel.",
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
          menampilkan {mockCount} artikel bawaan; operasi simpan dan hapus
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
                  placeholder="Cari judul, slug, atau penulis..."
                  aria-label="Cari artikel warta"
                  className="h-10 w-full rounded-[6px] border border-border-strong bg-surface pr-3 pl-9 text-sm text-ink placeholder:text-ink-subtle focus:border-brand focus:outline-none"
                />
              </div>

              <select
                value={categoryFilter}
                onChange={(event) => setCategoryFilter(event.target.value)}
                aria-label="Filter kategori warta"
                className="h-10 rounded-[6px] border border-border-strong bg-surface px-3 text-sm text-ink focus:border-brand focus:outline-none"
              >
                <option value="Semua">Semua Kategori</option>
                {WARTA_CATEGORIES.map((category) => (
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
              <span>Tulis Warta Baru</span>
            </Button>
          </div>

          {filteredItems.length === 0 ? (
            <div className="rounded-[8px] border border-border bg-surface p-8 text-center">
              <p className="font-serif text-lg font-medium text-ink">
                Belum ada artikel warta pada tampilan ini
              </p>
              <p className="mt-1 text-sm text-ink-muted">
                {items.length === 0
                  ? `Database masih kosong (${mockCount} artikel bawaan aktif di situs publik). Gunakan "Seed Data Awal" di Ringkasan atau tulis artikel baru.`
                  : "Ubah kata kunci pencarian atau pilih kategori lain."}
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
                      <span className="rounded-full bg-surface-subtle px-2.5 py-0.5 text-xs font-medium text-ink-muted">
                        {item.category}
                      </span>
                      {item.featured ? (
                        <span className="rounded-full bg-status-open-bg px-2.5 py-0.5 text-xs font-medium text-status-open-fg">
                          Sorotan Utama
                        </span>
                      ) : null}
                      <span className="font-mono text-xs text-ink-subtle">
                        {formatWibDateTime(item.publishedAt)}
                      </span>
                    </div>

                    <h2 className="font-serif text-lg font-medium text-ink">
                      {item.title}
                    </h2>
                    <p className="line-clamp-2 text-xs leading-relaxed text-ink-muted">
                      {item.excerpt}
                    </p>
                    <p className="font-mono text-[11px] text-ink-subtle">
                      /{item.slug} · {item.authorName} ·{" "}
                      {item.readingTimeMinutes} menit baca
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
            <div>
              <h2 className="font-serif text-xl font-medium text-ink">
                {form.id ? "Sunting Artikel Warta" : "Tulis Artikel Warta Baru"}
              </h2>
              <p className="mt-0.5 text-xs text-ink-muted">
                Seluruh waktu terbit menggunakan zona waktu WIB (Asia/Jakarta).
              </p>
            </div>
            <Button
              type="button"
              variant="secondary"
              size="sm"
              onClick={closeForm}
            >
              Kembali ke Daftar
            </Button>
          </div>

          <div className="grid gap-5 md:grid-cols-2">
            <div className="flex flex-col gap-1.5 md:col-span-2">
              <label
                htmlFor="warta-title"
                className="text-sm font-medium text-ink"
              >
                Judul Artikel
              </label>
              <input
                id="warta-title"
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
                placeholder="Pembukaan Pendaftaran Santri Baru Gelombang 2"
                className={INPUT_CLASS}
              />
              <FieldError message={fieldErrors.title?.[0]} />
            </div>

            <div className="flex flex-col gap-1.5">
              <div className="flex items-center justify-between gap-2">
                <label
                  htmlFor="warta-slug"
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
                id="warta-slug"
                type="text"
                value={form.slug}
                onChange={(event) => {
                  setSlugTouched(true);
                  setForm((prev) => ({ ...prev, slug: event.target.value }));
                }}
                placeholder="pembukaan-psb-gelombang-2"
                className={`${INPUT_CLASS} font-mono text-xs`}
              />
              <FieldError message={fieldErrors.slug?.[0]} />
            </div>

            <div className="flex flex-col gap-1.5">
              <label
                htmlFor="warta-category"
                className="text-sm font-medium text-ink"
              >
                Kategori
              </label>
              <select
                id="warta-category"
                value={form.category}
                onChange={(event) =>
                  setForm((prev) => ({
                    ...prev,
                    category: event.target.value as WartaCategory,
                  }))
                }
                className={INPUT_CLASS}
              >
                {WARTA_CATEGORIES.map((category) => (
                  <option key={category} value={category}>
                    {category}
                  </option>
                ))}
              </select>
              <FieldError message={fieldErrors.category?.[0]} />
            </div>

            <div className="flex flex-col gap-1.5">
              <label
                htmlFor="warta-published"
                className="text-sm font-medium text-ink"
              >
                Tanggal & Jam Terbit (WIB)
              </label>
              <input
                id="warta-published"
                type="datetime-local"
                value={form.publishedAtLocal}
                onChange={(event) =>
                  setForm((prev) => ({
                    ...prev,
                    publishedAtLocal: event.target.value,
                  }))
                }
                className={`${INPUT_CLASS} font-mono text-xs`}
              />
              <FieldError message={fieldErrors.publishedAt?.[0]} />
            </div>

            <div className="flex flex-col gap-1.5">
              <label
                htmlFor="warta-author"
                className="text-sm font-medium text-ink"
              >
                Nama Penulis
              </label>
              <input
                id="warta-author"
                type="text"
                value={form.authorName}
                onChange={(event) =>
                  setForm((prev) => ({
                    ...prev,
                    authorName: event.target.value,
                  }))
                }
                className={INPUT_CLASS}
              />
              <FieldError message={fieldErrors.authorName?.[0]} />
            </div>

            <div className="flex flex-col gap-1.5">
              <label
                htmlFor="warta-reading-time"
                className="text-sm font-medium text-ink"
              >
                Estimasi Waktu Baca (Menit)
              </label>
              <input
                id="warta-reading-time"
                type="number"
                min={1}
                max={60}
                value={form.readingTimeMinutes}
                onChange={(event) =>
                  setForm((prev) => ({
                    ...prev,
                    readingTimeMinutes: Number(event.target.value) || 1,
                  }))
                }
                className={INPUT_CLASS}
              />
              <FieldError message={fieldErrors.readingTimeMinutes?.[0]} />
            </div>

            <div className="flex items-center gap-2.5 pt-6">
              <input
                id="warta-featured"
                type="checkbox"
                checked={form.featured}
                onChange={(event) =>
                  setForm((prev) => ({
                    ...prev,
                    featured: event.target.checked,
                  }))
                }
                className="h-4 w-4 rounded border-border-strong accent-brand"
              />
              <label
                htmlFor="warta-featured"
                className="text-sm font-medium text-ink"
              >
                Tampilkan sebagai Sorotan Utama
              </label>
            </div>

            <div className="flex flex-col gap-1.5 md:col-span-2">
              <div className="flex items-center justify-between gap-2">
                <label
                  htmlFor="warta-excerpt"
                  className="text-sm font-medium text-ink"
                >
                  Ringkasan Singkat (Excerpt)
                </label>
                <span className="font-mono text-xs text-ink-subtle tabular-nums">
                  {form.excerpt.length}/200
                </span>
              </div>
              <textarea
                id="warta-excerpt"
                rows={3}
                maxLength={200}
                value={form.excerpt}
                onChange={(event) =>
                  setForm((prev) => ({ ...prev, excerpt: event.target.value }))
                }
                placeholder="Ringkasan satu hingga dua kalimat yang muncul pada kartu berita."
                className={TEXTAREA_CLASS}
              />
              <FieldError message={fieldErrors.excerpt?.[0]} />
            </div>
          </div>

          {/* Cover Media */}
          <fieldset className="space-y-4 rounded-[8px] border border-border bg-canvas p-4">
            <legend className="px-2 text-sm font-semibold text-ink">
              Foto Sampul Artikel
            </legend>

            <div className="grid gap-4 md:grid-cols-2">
              <div className="flex flex-col gap-1.5">
                <label
                  htmlFor="warta-shot-id"
                  className="text-xs font-medium text-ink-muted"
                >
                  Shot ID
                </label>
                <input
                  id="warta-shot-id"
                  type="text"
                  value={form.coverMedia.shotId}
                  onChange={(event) =>
                    setForm((prev) => ({
                      ...prev,
                      coverMedia: {
                        ...prev.coverMedia,
                        shotId: event.target.value,
                      },
                    }))
                  }
                  className={`${INPUT_CLASS} font-mono text-xs`}
                />
                <FieldError message={fieldErrors["coverMedia.shotId"]?.[0]} />
              </div>

              <div className="flex flex-col gap-1.5">
                <label
                  htmlFor="warta-aspect"
                  className="text-xs font-medium text-ink-muted"
                >
                  Rasio Aspek
                </label>
                <select
                  id="warta-aspect"
                  value={form.coverMedia.aspectRatio}
                  onChange={(event) =>
                    setForm((prev) => ({
                      ...prev,
                      coverMedia: {
                        ...prev.coverMedia,
                        aspectRatio: event.target.value,
                      },
                    }))
                  }
                  className={INPUT_CLASS}
                >
                  <option value="16:9">16:9 (Lanskap)</option>
                  <option value="4:3">4:3 (Standar)</option>
                  <option value="3:2">3:2 (Editorial)</option>
                  <option value="1:1">1:1 (Persegi)</option>
                </select>
                <FieldError
                  message={fieldErrors["coverMedia.aspectRatio"]?.[0]}
                />
              </div>

              <div className="flex flex-col gap-1.5">
                <label
                  htmlFor="warta-subject"
                  className="text-xs font-medium text-ink-muted"
                >
                  Subjek Media
                </label>
                <input
                  id="warta-subject"
                  type="text"
                  value={form.coverMedia.subject}
                  onChange={(event) =>
                    setForm((prev) => ({
                      ...prev,
                      coverMedia: {
                        ...prev.coverMedia,
                        subject: event.target.value,
                      },
                    }))
                  }
                  className={INPUT_CLASS}
                />
                <FieldError message={fieldErrors["coverMedia.subject"]?.[0]} />
              </div>

              <div className="flex flex-col gap-1.5">
                <label
                  htmlFor="warta-alt"
                  className="text-xs font-medium text-ink-muted"
                >
                  Teks Alternatif (Alt)
                </label>
                <input
                  id="warta-alt"
                  type="text"
                  value={form.coverMedia.alt}
                  onChange={(event) =>
                    setForm((prev) => ({
                      ...prev,
                      coverMedia: {
                        ...prev.coverMedia,
                        alt: event.target.value,
                      },
                    }))
                  }
                  className={INPUT_CLASS}
                />
                <FieldError message={fieldErrors["coverMedia.alt"]?.[0]} />
              </div>
            </div>

            <BlobUploadField
              label="Unggah Foto Sampul"
              kind="image"
              value={form.coverMedia.imageUrl ?? ""}
              onChange={(url) =>
                setForm((prev) => ({
                  ...prev,
                  coverMedia: { ...prev.coverMedia, imageUrl: url },
                }))
              }
              objectPosition={form.coverMedia.objectPosition ?? "50% 50%"}
              onObjectPositionChange={(position) =>
                setForm((prev) => ({
                  ...prev,
                  coverMedia: { ...prev.coverMedia, objectPosition: position },
                }))
              }
              error={fieldErrors["coverMedia.imageUrl"]?.[0]}
            />
          </fieldset>

          {/* TipTap Rich Text Editor */}
          <WartaTiptapEditor
            value={form.bodyHtml}
            onChange={({ html, json }) =>
              setForm((prev) => ({ ...prev, bodyHtml: html, bodyJson: json }))
            }
            error={fieldErrors.bodyHtml?.[0] ?? fieldErrors.bodyJson?.[0]}
            helperText="Gunakan subjudul H2/H3, daftar poin, kutipan, tautan, atau sisipkan foto langsung melalui Vercel Blob."
            disabled={submitting}
          />

          <div className="flex flex-wrap items-center justify-end gap-3 border-t border-border pt-4">
            <Button
              type="button"
              variant="secondary"
              size="md"
              disabled={submitting}
              onClick={closeForm}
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
                  : "Publikasikan Warta"}
            </Button>
          </div>
        </form>
      )}
    </div>
  );
}
