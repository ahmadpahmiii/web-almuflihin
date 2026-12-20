"use client";

import {
  AddressBook,
  ArrowRight,
  BookOpen,
  Buildings,
  CalendarBlank,
  CheckCircle,
  CloudCheck,
  Database,
  GraduationCap,
  Images,
  Medal,
  Megaphone,
  Newspaper,
  Plant,
  WarningCircle,
} from "@phosphor-icons/react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState } from "react";
import type { AdminSummaryData } from "@/features/admin/domain/types";
import type { SiteSettingsKey } from "@/shared/db/schema";
import { Button } from "@/shared/ui/Button";

export interface DashboardOverviewClientProps {
  summary: AdminSummaryData;
}

const SETTINGS_LABELS: Record<SiteSettingsKey, string> = {
  psb: "Pengaturan PSB",
  pengumuman: "Pengumuman",
  profil: "Profil & Tur Kampus",
  pendidikan: "Pendidikan TMI",
  kontak: "Kontak & FAQ",
};

const ALL_SETTINGS_KEYS: readonly SiteSettingsKey[] = [
  "psb",
  "pengumuman",
  "profil",
  "pendidikan",
  "kontak",
] as const;

interface EditorCardItem {
  href: string;
  title: string;
  description: string;
  countLabel: string;
  group: "Koleksi" | "Pengaturan Situs";
}

function EditorIcon({ href }: { href: string }) {
  switch (href) {
    case "/admin/warta":
      return <Newspaper size={20} weight="regular" aria-hidden="true" />;
    case "/admin/agenda":
      return <CalendarBlank size={20} weight="regular" aria-hidden="true" />;
    case "/admin/prestasi":
      return <Medal size={20} weight="regular" aria-hidden="true" />;
    case "/admin/galeri":
      return <Images size={20} weight="regular" aria-hidden="true" />;
    case "/admin/psb":
      return <GraduationCap size={20} weight="regular" aria-hidden="true" />;
    case "/admin/pengumuman":
      return <Megaphone size={20} weight="regular" aria-hidden="true" />;
    case "/admin/profil":
      return <Buildings size={20} weight="regular" aria-hidden="true" />;
    case "/admin/pendidikan":
      return <BookOpen size={20} weight="regular" aria-hidden="true" />;
    case "/admin/kontak":
      return <AddressBook size={20} weight="regular" aria-hidden="true" />;
    default:
      return <Newspaper size={20} weight="regular" aria-hidden="true" />;
  }
}

export function DashboardOverviewClient({
  summary,
}: DashboardOverviewClientProps) {
  const router = useRouter();
  const [confirmSeed, setConfirmSeed] = useState(false);
  const [seeding, setSeeding] = useState(false);
  const [seedFeedback, setSeedFeedback] = useState<{
    type: "success" | "error";
    text: string;
  } | null>(null);

  const seededSet = new Set(summary.seededSettingsKeys);

  const editorCards: EditorCardItem[] = [
    {
      href: "/admin/warta",
      title: "Warta",
      description:
        "Artikel berita, pengumuman resmi, dan liputan kegiatan dengan editor TipTap.",
      countLabel: `${summary.counts.warta} artikel tersimpan`,
      group: "Koleksi",
    },
    {
      href: "/admin/agenda",
      title: "Agenda",
      description:
        "Jadwal kegiatan akademik, PSB, dan hari besar Islam dalam zona waktu WIB.",
      countLabel: `${summary.counts.agenda} agenda tersimpan`,
      group: "Koleksi",
    },
    {
      href: "/admin/prestasi",
      title: "Prestasi",
      description:
        "Rekam jejak penghargaan santri dan dewan guru dari tingkat daerah hingga internasional.",
      countLabel: `${summary.counts.prestasi} prestasi tersimpan`,
      group: "Koleksi",
    },
    {
      href: "/admin/galeri",
      title: "Galeri",
      description:
        "Album foto dokumentasi pondok serta video kegiatan resmi dari YouTube.",
      countLabel: `${summary.counts.galeri} entri galeri`,
      group: "Koleksi",
    },
    {
      href: "/admin/psb",
      title: "Pengaturan PSB",
      description:
        "Gelombang pendaftaran, rincian biaya, persyaratan, brosur PDF/PNG, dan kontak panitia.",
      countLabel: seededSet.has("psb")
        ? "Tersimpan di database"
        : "Data bawaan aktif",
      group: "Pengaturan Situs",
    },
    {
      href: "/admin/pengumuman",
      title: "Pengumuman",
      description:
        "Pita informasi ringkas di bagian atas situs publik lengkap dengan batas kedaluwarsa WIB.",
      countLabel: seededSet.has("pengumuman")
        ? "Tersimpan di database"
        : "Data bawaan aktif",
      group: "Pengaturan Situs",
    },
    {
      href: "/admin/profil",
      title: "Profil & Tur Kampus",
      description:
        "Identitas pondok, statistik utama, 4 bab tur kampus 24 jam, sejarah, pimpinan, dan fasilitas.",
      countLabel: seededSet.has("profil")
        ? "Tersimpan di database"
        : "Data bawaan aktif",
      group: "Pengaturan Situs",
    },
    {
      href: "/admin/pendidikan",
      title: "Pendidikan TMI",
      description:
        "Jenjang TMI, 4 pilar pendidikan, 18 program unggulan, ekstrakurikuler, dan jadwal harian.",
      countLabel: seededSet.has("pendidikan")
        ? "Tersimpan di database"
        : "Data bawaan aktif",
      group: "Pengaturan Situs",
    },
    {
      href: "/admin/kontak",
      title: "Kontak & FAQ",
      description:
        "Alamat lengkap, jam layanan, peta Google Maps, tautan media sosial, dan daftar tanya jawab.",
      countLabel: seededSet.has("kontak")
        ? "Tersimpan di database"
        : "Data bawaan aktif",
      group: "Pengaturan Situs",
    },
  ];

  async function handleSeedInitialData() {
    setSeeding(true);
    setSeedFeedback(null);

    try {
      const response = await fetch("/api/admin/seed", {
        method: "POST",
      });
      const payload = (await response.json().catch(() => ({}))) as {
        message?: string;
        data?: {
          wartaCount?: number;
          agendaCount?: number;
          prestasiCount?: number;
          galeriCount?: number;
          settingsCount?: number;
        };
      };

      if (!response.ok) {
        setSeedFeedback({
          type: "error",
          text:
            payload.message ??
            "Gagal menyemai data awal ke database. Periksa koneksi Neon Postgres.",
        });
        return;
      }

      const d = payload.data;
      setSeedFeedback({
        type: "success",
        text: `${
          payload.message ?? "Data awal berhasil disemai."
        } (${d?.wartaCount ?? 0} warta, ${d?.agendaCount ?? 0} agenda, ${d?.prestasiCount ?? 0} prestasi, ${d?.galeriCount ?? 0} galeri, ${d?.settingsCount ?? 0} pengaturan).`,
      });
      setConfirmSeed(false);
      router.refresh();
    } catch {
      setSeedFeedback({
        type: "error",
        text: "Terjadi gangguan jaringan saat menyemai data awal.",
      });
    } finally {
      setSeeding(false);
    }
  }

  return (
    <div className="space-y-6">
      {/* System Status Cards */}
      <section
        aria-label="Status koneksi sistem"
        className="grid gap-4 md:grid-cols-2"
      >
        <div
          className={`rounded-[8px] border p-4 ${
            summary.status.dbConfigured
              ? "border-border bg-surface"
              : "border-status-warn-fg/30 bg-status-warn-bg"
          }`}
        >
          <div className="flex items-start gap-3">
            <Database
              size={20}
              weight="regular"
              aria-hidden="true"
              className={
                summary.status.dbConfigured
                  ? "mt-0.5 shrink-0 text-brand"
                  : "mt-0.5 shrink-0 text-status-warn-fg"
              }
            />
            <div className="min-w-0 flex-1">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <h2 className="text-sm font-semibold text-ink">
                  Database Neon Postgres
                </h2>
                <span
                  className={`rounded-full px-2.5 py-0.5 text-xs font-medium ${
                    summary.status.dbConfigured
                      ? "bg-status-open-bg text-status-open-fg"
                      : "bg-surface text-status-warn-fg"
                  }`}
                >
                  {summary.status.dbConfigured
                    ? "Terhubung"
                    : "Belum Dikonfigurasi"}
                </span>
              </div>
              <p className="mt-1 text-xs leading-relaxed text-ink-muted">
                {summary.status.dbConfigured
                  ? summary.usingMockFallback
                    ? "DATABASE_URL aktif, namun seluruh tabel masih kosong. Situs publik menampilkan data bawaan hingga data disemai atau ditambahkan."
                    : "DATABASE_URL aktif dan cache publik diperbarui otomatis setiap kali konten disimpan."
                  : "Variabel DATABASE_URL belum diatur. Situs publik menampilkan data bawaan sementara dan penyimpanan CMS dinonaktifkan."}
              </p>
            </div>
          </div>
        </div>

        <div
          className={`rounded-[8px] border p-4 ${
            summary.status.blobConfigured
              ? "border-border bg-surface"
              : "border-status-warn-fg/30 bg-status-warn-bg"
          }`}
        >
          <div className="flex items-start gap-3">
            <CloudCheck
              size={20}
              weight="regular"
              aria-hidden="true"
              className={
                summary.status.blobConfigured
                  ? "mt-0.5 shrink-0 text-brand"
                  : "mt-0.5 shrink-0 text-status-warn-fg"
              }
            />
            <div className="min-w-0 flex-1">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <h2 className="text-sm font-semibold text-ink">
                  Penyimpanan Media Vercel Blob
                </h2>
                <span
                  className={`rounded-full px-2.5 py-0.5 text-xs font-medium ${
                    summary.status.blobConfigured
                      ? "bg-status-open-bg text-status-open-fg"
                      : "bg-surface text-status-warn-fg"
                  }`}
                >
                  {summary.status.blobConfigured
                    ? "Siap Unggah"
                    : "Token Belum Diatur"}
                </span>
              </div>
              <p className="mt-1 text-xs leading-relaxed text-ink-muted">
                {summary.status.blobConfigured
                  ? "Unggah langsung foto dan brosur PDF PSB hingga 8 MB aktif melalui @vercel/blob/client."
                  : "Variabel BLOB_READ_WRITE_TOKEN belum diatur. Anda tetap dapat memasukkan path relatif (/preview/...) secara manual."}
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* Collection Counts & Settings Coverage + Seed Action */}
      <section className="rounded-[8px] border border-border bg-surface p-5 sm:p-6">
        <div className="flex flex-col gap-4 border-b border-border pb-5 sm:flex-row sm:items-center sm:justify-between">
          <div>
            <h2 className="font-serif text-xl font-medium text-ink">
              Ringkasan Penyimpanan Konten
            </h2>
            <p className="mt-1 text-sm text-ink-muted">
              Pantau jumlah entri pada 4 koleksi dan status 5 pengaturan situs
              di database.
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-2.5">
            {!confirmSeed ? (
              <Button
                type="button"
                variant="secondary"
                size="sm"
                disabled={!summary.status.dbConfigured || seeding}
                onClick={() => {
                  setSeedFeedback(null);
                  setConfirmSeed(true);
                }}
              >
                <Plant size={16} weight="regular" aria-hidden="true" />
                <span>Seed Data Awal</span>
              </Button>
            ) : (
              <div className="flex flex-wrap items-center gap-2 rounded-[6px] border border-border bg-surface-subtle p-2">
                <span className="px-1 text-xs font-medium text-ink">
                  Isi tabel kosong dari data bawaan?
                </span>
                <Button
                  type="button"
                  variant="primary"
                  size="sm"
                  disabled={seeding}
                  onClick={handleSeedInitialData}
                >
                  {seeding ? "Menyemai..." : "Ya, Jalankan Seed"}
                </Button>
                <Button
                  type="button"
                  variant="ghost"
                  size="sm"
                  disabled={seeding}
                  onClick={() => setConfirmSeed(false)}
                >
                  Batal
                </Button>
              </div>
            )}
          </div>
        </div>

        {seedFeedback ? (
          <div
            role={seedFeedback.type === "error" ? "alert" : "status"}
            className={`mt-4 flex items-start gap-2.5 rounded-[6px] border px-3.5 py-2.5 text-sm ${
              seedFeedback.type === "success"
                ? "border-brand/25 bg-status-open-bg text-status-open-fg"
                : "border-status-error-fg/25 bg-status-error-bg text-status-error-fg"
            }`}
          >
            {seedFeedback.type === "success" ? (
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
            <span>{seedFeedback.text}</span>
          </div>
        ) : null}

        <div className="mt-5 grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
          {[
            {
              label: "Warta",
              value: summary.counts.warta,
              href: "/admin/warta",
            },
            {
              label: "Agenda",
              value: summary.counts.agenda,
              href: "/admin/agenda",
            },
            {
              label: "Prestasi",
              value: summary.counts.prestasi,
              href: "/admin/prestasi",
            },
            {
              label: "Galeri",
              value: summary.counts.galeri,
              href: "/admin/galeri",
            },
          ].map((stat) => (
            <Link
              key={stat.label}
              href={stat.href}
              className="rounded-[8px] border border-border bg-canvas px-4 py-3.5 transition-colors hover:border-border-strong hover:bg-surface-subtle"
            >
              <p className="text-xs font-medium text-ink-muted">{stat.label}</p>
              <p className="mt-1 font-sans text-2xl font-semibold text-ink tabular-nums">
                {stat.value}
              </p>
            </Link>
          ))}
        </div>

        <div className="mt-5 border-t border-border pt-4">
          <p className="text-xs font-medium text-ink-muted">
            Status Pengaturan Situs ({summary.counts.settings}/5 tersimpan di
            database)
          </p>
          <div className="mt-2.5 flex flex-wrap gap-2">
            {ALL_SETTINGS_KEYS.map((key) => {
              const isSeeded = seededSet.has(key);
              return (
                <Link
                  key={key}
                  href={`/admin/${key}`}
                  className={`inline-flex items-center gap-1.5 rounded-full border px-3 py-1 text-xs font-medium transition-colors ${
                    isSeeded
                      ? "border-brand/20 bg-status-open-bg text-status-open-fg hover:border-brand/40"
                      : "border-border bg-surface-subtle text-ink-muted hover:border-border-strong"
                  }`}
                >
                  <span>{SETTINGS_LABELS[key]}</span>
                  <span>·</span>
                  <span>{isSeeded ? "Database" : "Bawaan"}</span>
                </Link>
              );
            })}
          </div>
        </div>
      </section>

      {/* Quick Navigation to All 9 CMS Editors */}
      <section aria-label="Pintasan ke seluruh editor CMS">
        <h2 className="font-serif text-xl font-medium text-ink">
          Semua Editor Konten (9 Modul)
        </h2>
        <p className="mt-1 text-sm text-ink-muted">
          Pilih salah satu modul di bawah ini untuk mengelola isi halaman publik
          pondok.
        </p>

        <div className="mt-4 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {editorCards.map((card) => (
            <Link
              key={card.href}
              href={card.href}
              className="group flex flex-col justify-between rounded-[8px] border border-border bg-surface p-5 transition-colors hover:border-brand"
            >
              <div>
                <div className="flex items-center justify-between gap-2">
                  <span className="inline-flex h-9 w-9 items-center justify-center rounded-[6px] border border-border bg-surface-subtle text-brand">
                    <EditorIcon href={card.href} />
                  </span>
                  <span className="rounded-full bg-surface-subtle px-2.5 py-0.5 text-[11px] font-medium text-ink-muted">
                    {card.group}
                  </span>
                </div>

                <h3 className="mt-3.5 font-serif text-lg font-medium text-ink group-hover:text-brand">
                  {card.title}
                </h3>
                <p className="mt-1 text-xs leading-relaxed text-ink-muted">
                  {card.description}
                </p>
              </div>

              <div className="mt-4 flex items-center justify-between border-t border-border pt-3 text-xs">
                <span className="font-mono text-ink-subtle">
                  {card.countLabel}
                </span>
                <span className="inline-flex items-center gap-1 font-medium text-brand">
                  <span>Kelola</span>
                  <ArrowRight size={14} weight="regular" aria-hidden="true" />
                </span>
              </div>
            </Link>
          ))}
        </div>
      </section>
    </div>
  );
}
