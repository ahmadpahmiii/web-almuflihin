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
  AdminPrestasiItem,
} from "@/features/admin/domain/types";
import { BlobUploadField } from "@/features/admin/ui/BlobUploadField";
import type {
  PrestasiCategory,
  PrestasiLevel,
  PrestasiMediaSlot,
} from "@/features/prestasi/domain/types";
import { formatWibShortDate } from "@/shared/lib/formatters";
import { Button } from "@/shared/ui/Button";
import {
  PRESTASI_CATEGORIES,
  PRESTASI_LEVELS,
  prestasiInputSchema,
} from "@/shared/validation/cmsSchemas";

export interface PrestasiManagerProps {
  initialItems: AdminPrestasiItem[];
  dbConfigured: boolean;
  mockCount: number;
}

interface PrestasiFormState {
  id: string | null;
  title: string;
  recipientName: string;
  category: PrestasiCategory;
  level: PrestasiLevel;
  eventName: string;
  location: string;
  achievedAt: string;
  summary: string;
  featured: boolean;
  media: PrestasiMediaSlot;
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

function createEmptyPrestasiForm(): PrestasiFormState {
  return {
    id: null,
    title: "",
    recipientName: "",
    category: "Prestasi Santri",
    level: "Provinsi",
    eventName: "",
    location: "Cirebon, Jawa Barat",
    achievedAt: todayWibDateOnly(),
    summary: "",
    featured: false,
    media: {
      shotId: "PRESTASI-MEDIA",
      aspectRatio: "4:3",
      subject: "Dokumentasi penyerahan piala atau piagam prestasi Al-Muflihin",
      alt: "Dokumentasi prestasi santri atau guru Pondok Pesantren Al-Muflihin",
      imageUrl: "",
      objectPosition: "50% 50%",
    },
  };
}

function itemToForm(item: AdminPrestasiItem): PrestasiFormState {
  return {
    id: item.id,
    title: item.title,
    recipientName: item.recipientName,
    category: item.category,
    level: item.level,
    eventName: item.eventName,
    location: item.location,
    achievedAt: item.achievedAt,
    summary: item.summary,
    featured: item.featured,
    media: {
      shotId: item.media.shotId,
      aspectRatio: item.media.aspectRatio,
      subject: item.media.subject,
      alt: item.media.alt,
      imageUrl: item.media.imageUrl ?? "",
      objectPosition: item.media.objectPosition ?? "50% 50%",
    },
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

export function PrestasiManager({
  initialItems,
  dbConfigured,
  mockCount,
}: PrestasiManagerProps) {
  const router = useRouter();
  const [items, setItems] = useState<AdminPrestasiItem[]>(initialItems);
  const [search, setSearch] = useState("");
  const [categoryFilter, setCategoryFilter] = useState<string>("Semua");
  const [mode, setMode] = useState<"list" | "form">("list");
  const [form, setForm] = useState<PrestasiFormState>(createEmptyPrestasiForm);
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
      item.recipientName.toLowerCase().includes(query) ||
      item.eventName.toLowerCase().includes(query);
    return matchesCategory && matchesSearch;
  });

  function openCreateForm() {
    setForm(createEmptyPrestasiForm());
    setFieldErrors({});
    setFeedback(null);
    setMode("form");
  }

  function openEditForm(item: AdminPrestasiItem) {
    setForm(itemToForm(item));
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
      recipientName: form.recipientName,
      category: form.category,
      level: form.level,
      eventName: form.eventName,
      location: form.location,
      achievedAt: form.achievedAt,
      summary: form.summary,
      featured: form.featured,
      media: {
        shotId: form.media.shotId,
        aspectRatio: form.media.aspectRatio,
        subject: form.media.subject,
        alt: form.media.alt,
        imageUrl: form.media.imageUrl?.trim() || undefined,
        objectPosition: form.media.objectPosition || "50% 50%",
      },
    };

    const parsed = prestasiInputSchema.safeParse(payload, { jitless: true });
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
          "Periksa kembali kolom prestasi yang belum valid.",
      });
      return;
    }

    setSubmitting(true);
    try {
      const isEditing = Boolean(form.id);
      const endpoint = isEditing
        ? `/api/admin/prestasi/${form.id}`
        : "/api/admin/prestasi";
      const response = await fetch(endpoint, {
        method: isEditing ? "PUT" : "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(parsed.data),
      });

      const result = (await response.json().catch(() => ({}))) as
        | AdminApiSuccessPayload<AdminPrestasiItem>
        | AdminApiErrorPayload;

      if (!response.ok) {
        const errPayload = result as AdminApiErrorPayload;
        if (errPayload.fieldErrors) {
          setFieldErrors(errPayload.fieldErrors);
        }
        setFeedback({
          type: "error",
          text: errPayload.message ?? "Gagal menyimpan catatan prestasi.",
        });
        return;
      }

      const saved = (result as AdminApiSuccessPayload<AdminPrestasiItem>).data;
      setItems((prev) => {
        const exists = prev.some((entry) => entry.id === saved.id);
        const next = exists
          ? prev.map((entry) => (entry.id === saved.id ? saved : entry))
          : [saved, ...prev];
        return next.toSorted((a, b) =>
          b.achievedAt.localeCompare(a.achievedAt),
        );
      });

      setFeedback({
        type: "success",
        text:
          (result as AdminApiSuccessPayload<AdminPrestasiItem>).message ??
          "Catatan prestasi berhasil disimpan.",
      });
      setMode("list");
      router.refresh();
    } catch {
      setFeedback({
        type: "error",
        text: "Terjadi gangguan jaringan saat menyimpan catatan prestasi.",
      });
    } finally {
      setSubmitting(false);
    }
  }

  async function handleDelete(id: string) {
    setDeletingId(id);
    setFeedback(null);
    try {
      const response = await fetch(`/api/admin/prestasi/${id}`, {
        method: "DELETE",
      });
      const result = (await response.json().catch(() => ({}))) as {
        message?: string;
      };
      if (!response.ok) {
        setFeedback({
          type: "error",
          text: result.message ?? "Gagal menghapus catatan prestasi.",
        });
        return;
      }
      setItems((prev) => prev.filter((item) => item.id !== id));
      setConfirmDeleteId(null);
      setFeedback({
        type: "success",
        text: result.message ?? "Catatan prestasi berhasil dihapus.",
      });
      router.refresh();
    } catch {
      setFeedback({
        type: "error",
        text: "Terjadi gangguan jaringan saat menghapus prestasi.",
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
          menampilkan {mockCount} catatan prestasi bawaan; operasi simpan dan
          hapus dinonaktifkan hingga Neon Postgres terhubung.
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
                  placeholder="Cari prestasi, peraih, atau ajang..."
                  aria-label="Cari prestasi"
                  className="h-10 w-full rounded-[6px] border border-border-strong bg-surface pr-3 pl-9 text-sm text-ink placeholder:text-ink-subtle focus:border-brand focus:outline-none"
                />
              </div>

              <select
                value={categoryFilter}
                onChange={(event) => setCategoryFilter(event.target.value)}
                aria-label="Filter kategori prestasi"
                className="h-10 rounded-[6px] border border-border-strong bg-surface px-3 text-sm text-ink focus:border-brand focus:outline-none"
              >
                <option value="Semua">Semua Kategori</option>
                {PRESTASI_CATEGORIES.map((category) => (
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
              <span>Tambah Prestasi</span>
            </Button>
          </div>

          {filteredItems.length === 0 ? (
            <div className="rounded-[8px] border border-border bg-surface p-8 text-center">
              <p className="font-serif text-lg font-medium text-ink">
                Belum ada catatan prestasi pada tampilan ini
              </p>
              <p className="mt-1 text-sm text-ink-muted">
                {items.length === 0
                  ? `Database masih kosong (${mockCount} prestasi bawaan aktif di situs publik). Gunakan "Seed Data Awal" di Ringkasan atau tambahkan prestasi baru.`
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
                      <span className="rounded-full bg-brand-soft px-2.5 py-0.5 text-xs font-medium text-brand">
                        Tingkat {item.level}
                      </span>
                      {item.featured ? (
                        <span className="rounded-full bg-status-open-bg px-2.5 py-0.5 text-xs font-medium text-status-open-fg">
                          Sorotan
                        </span>
                      ) : null}
                      <span className="font-mono text-xs text-ink-subtle">
                        {formatWibShortDate(item.achievedAt)}
                      </span>
                    </div>

                    <h2 className="font-serif text-lg font-medium text-ink">
                      {item.title}
                    </h2>
                    <p className="text-xs font-medium text-ink-muted">
                      {item.recipientName} · {item.eventName} ({item.location})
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
              {form.id ? "Sunting Catatan Prestasi" : "Tambah Catatan Prestasi"}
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
                htmlFor="prestasi-title"
                className="text-sm font-medium text-ink"
              >
                Judul Penghargaan / Prestasi
              </label>
              <input
                id="prestasi-title"
                type="text"
                value={form.title}
                onChange={(event) =>
                  setForm((prev) => ({ ...prev, title: event.target.value }))
                }
                placeholder="Juara 1 Kejuaraan Taekwondo Nasional"
                className={INPUT_CLASS}
              />
              <FieldError message={fieldErrors.title?.[0]} />
            </div>

            <div className="flex flex-col gap-1.5">
              <label
                htmlFor="prestasi-recipient"
                className="text-sm font-medium text-ink"
              >
                Nama Peraih / Kontingen
              </label>
              <input
                id="prestasi-recipient"
                type="text"
                value={form.recipientName}
                onChange={(event) =>
                  setForm((prev) => ({
                    ...prev,
                    recipientName: event.target.value,
                  }))
                }
                className={INPUT_CLASS}
              />
              <FieldError message={fieldErrors.recipientName?.[0]} />
            </div>

            <div className="flex flex-col gap-1.5">
              <label
                htmlFor="prestasi-achieved-at"
                className="text-sm font-medium text-ink"
              >
                Tanggal Pencapaian
              </label>
              <input
                id="prestasi-achieved-at"
                type="date"
                value={form.achievedAt}
                onChange={(event) =>
                  setForm((prev) => ({
                    ...prev,
                    achievedAt: event.target.value,
                  }))
                }
                className={`${INPUT_CLASS} font-mono text-xs`}
              />
              <FieldError message={fieldErrors.achievedAt?.[0]} />
            </div>

            <div className="flex flex-col gap-1.5">
              <label
                htmlFor="prestasi-category"
                className="text-sm font-medium text-ink"
              >
                Kategori
              </label>
              <select
                id="prestasi-category"
                value={form.category}
                onChange={(event) =>
                  setForm((prev) => ({
                    ...prev,
                    category: event.target.value as PrestasiCategory,
                  }))
                }
                className={INPUT_CLASS}
              >
                {PRESTASI_CATEGORIES.map((category) => (
                  <option key={category} value={category}>
                    {category}
                  </option>
                ))}
              </select>
              <FieldError message={fieldErrors.category?.[0]} />
            </div>

            <div className="flex flex-col gap-1.5">
              <label
                htmlFor="prestasi-level"
                className="text-sm font-medium text-ink"
              >
                Tingkat
              </label>
              <select
                id="prestasi-level"
                value={form.level}
                onChange={(event) =>
                  setForm((prev) => ({
                    ...prev,
                    level: event.target.value as PrestasiLevel,
                  }))
                }
                className={INPUT_CLASS}
              >
                {PRESTASI_LEVELS.map((level) => (
                  <option key={level} value={level}>
                    {level}
                  </option>
                ))}
              </select>
              <FieldError message={fieldErrors.level?.[0]} />
            </div>

            <div className="flex flex-col gap-1.5">
              <label
                htmlFor="prestasi-event"
                className="text-sm font-medium text-ink"
              >
                Nama Ajang / Kompetisi
              </label>
              <input
                id="prestasi-event"
                type="text"
                value={form.eventName}
                onChange={(event) =>
                  setForm((prev) => ({
                    ...prev,
                    eventName: event.target.value,
                  }))
                }
                className={INPUT_CLASS}
              />
              <FieldError message={fieldErrors.eventName?.[0]} />
            </div>

            <div className="flex flex-col gap-1.5">
              <label
                htmlFor="prestasi-location"
                className="text-sm font-medium text-ink"
              >
                Lokasi Penyelenggaraan
              </label>
              <input
                id="prestasi-location"
                type="text"
                value={form.location}
                onChange={(event) =>
                  setForm((prev) => ({ ...prev, location: event.target.value }))
                }
                className={INPUT_CLASS}
              />
              <FieldError message={fieldErrors.location?.[0]} />
            </div>

            <div className="flex flex-col gap-1.5 md:col-span-2">
              <label
                htmlFor="prestasi-summary"
                className="text-sm font-medium text-ink"
              >
                Ringkasan Prestasi
              </label>
              <textarea
                id="prestasi-summary"
                rows={3}
                maxLength={500}
                value={form.summary}
                onChange={(event) =>
                  setForm((prev) => ({ ...prev, summary: event.target.value }))
                }
                className={TEXTAREA_CLASS}
              />
              <FieldError message={fieldErrors.summary?.[0]} />
            </div>

            <div className="flex items-center gap-2.5 md:col-span-2">
              <input
                id="prestasi-featured"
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
                htmlFor="prestasi-featured"
                className="text-sm font-medium text-ink"
              >
                Tampilkan sebagai Prestasi Pilihan di Halaman Beranda
              </label>
            </div>
          </div>

          <fieldset className="space-y-4 rounded-[8px] border border-border bg-canvas p-4">
            <legend className="px-2 text-sm font-semibold text-ink">
              Dokumentasi Foto Prestasi
            </legend>

            <div className="grid gap-4 md:grid-cols-2">
              <div className="flex flex-col gap-1.5">
                <label
                  htmlFor="prestasi-shot-id"
                  className="text-xs font-medium text-ink-muted"
                >
                  Shot ID
                </label>
                <input
                  id="prestasi-shot-id"
                  type="text"
                  value={form.media.shotId}
                  onChange={(event) =>
                    setForm((prev) => ({
                      ...prev,
                      media: { ...prev.media, shotId: event.target.value },
                    }))
                  }
                  className={`${INPUT_CLASS} font-mono text-xs`}
                />
                <FieldError message={fieldErrors["media.shotId"]?.[0]} />
              </div>

              <div className="flex flex-col gap-1.5">
                <label
                  htmlFor="prestasi-aspect"
                  className="text-xs font-medium text-ink-muted"
                >
                  Rasio Aspek
                </label>
                <select
                  id="prestasi-aspect"
                  value={form.media.aspectRatio}
                  onChange={(event) =>
                    setForm((prev) => ({
                      ...prev,
                      media: { ...prev.media, aspectRatio: event.target.value },
                    }))
                  }
                  className={INPUT_CLASS}
                >
                  <option value="4:3">4:3</option>
                  <option value="16:9">16:9</option>
                  <option value="3:4">3:4</option>
                  <option value="1:1">1:1</option>
                </select>
              </div>

              <div className="flex flex-col gap-1.5">
                <label
                  htmlFor="prestasi-subject"
                  className="text-xs font-medium text-ink-muted"
                >
                  Subjek Foto
                </label>
                <input
                  id="prestasi-subject"
                  type="text"
                  value={form.media.subject}
                  onChange={(event) =>
                    setForm((prev) => ({
                      ...prev,
                      media: { ...prev.media, subject: event.target.value },
                    }))
                  }
                  className={INPUT_CLASS}
                />
                <FieldError message={fieldErrors["media.subject"]?.[0]} />
              </div>

              <div className="flex flex-col gap-1.5">
                <label
                  htmlFor="prestasi-alt"
                  className="text-xs font-medium text-ink-muted"
                >
                  Teks Alternatif (Alt)
                </label>
                <input
                  id="prestasi-alt"
                  type="text"
                  value={form.media.alt}
                  onChange={(event) =>
                    setForm((prev) => ({
                      ...prev,
                      media: { ...prev.media, alt: event.target.value },
                    }))
                  }
                  className={INPUT_CLASS}
                />
                <FieldError message={fieldErrors["media.alt"]?.[0]} />
              </div>
            </div>

            <BlobUploadField
              label="Unggah Foto Prestasi"
              kind="image"
              value={form.media.imageUrl ?? ""}
              onChange={(url) =>
                setForm((prev) => ({
                  ...prev,
                  media: { ...prev.media, imageUrl: url },
                }))
              }
              objectPosition={form.media.objectPosition ?? "50% 50%"}
              onObjectPositionChange={(position) =>
                setForm((prev) => ({
                  ...prev,
                  media: { ...prev.media, objectPosition: position },
                }))
              }
              error={fieldErrors["media.imageUrl"]?.[0]}
            />
          </fieldset>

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
                  : "Simpan Prestasi"}
            </Button>
          </div>
        </form>
      )}
    </div>
  );
}
