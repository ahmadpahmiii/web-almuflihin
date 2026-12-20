"use client";

import {
  ArrowRight,
  Eye,
  EyeSlash,
  LockSimple,
  WarningCircle,
} from "@phosphor-icons/react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { type FormEvent, useState } from "react";
import { Button } from "@/shared/ui/Button";

export interface AdminLoginFormProps {
  adminConfigured: boolean;
  dbConfigured: boolean;
}

interface LoginResponsePayload {
  message?: string;
  fieldErrors?: Record<string, string[]>;
}

export function AdminLoginForm({
  adminConfigured,
  dbConfigured,
}: AdminLoginFormProps) {
  const router = useRouter();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  const [fieldErrors, setFieldErrors] = useState<Record<string, string[]>>({});

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setErrorMessage(null);
    setFieldErrors({});

    const nextFieldErrors: Record<string, string[]> = {};
    if (!email.trim()) {
      nextFieldErrors.email = ["Alamat email admin wajib diisi."];
    }
    if (!password) {
      nextFieldErrors.password = ["Kata sandi admin wajib diisi."];
    }
    if (Object.keys(nextFieldErrors).length > 0) {
      setFieldErrors(nextFieldErrors);
      return;
    }

    setSubmitting(true);
    try {
      const response = await fetch("/api/admin/login", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          email: email.trim(),
          password,
        }),
      });

      const payload = (await response
        .json()
        .catch(() => ({}))) as LoginResponsePayload;

      if (!response.ok) {
        if (payload.fieldErrors) {
          setFieldErrors(payload.fieldErrors);
        }
        setErrorMessage(
          payload.message ?? "Gagal masuk. Periksa kembali kredensial Anda.",
        );
        return;
      }

      router.push("/admin");
      router.refresh();
    } catch {
      setErrorMessage("Terjadi gangguan jaringan. Silakan coba lagi.");
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <div className="w-full max-w-[440px] rounded-[8px] border border-border bg-surface p-6 sm:p-8">
      <div className="flex items-center gap-3">
        <span
          aria-hidden="true"
          className="flex h-10 w-10 shrink-0 items-center justify-center rounded-[6px] border border-brand/20 bg-brand font-serif text-sm font-semibold text-white"
        >
          AM
        </span>
        <div>
          <p className="text-xs font-medium uppercase tracking-wider text-ink-subtle">
            Panel CMS Admin
          </p>
          <h1 className="font-serif text-2xl font-medium tracking-[-0.02em] text-ink">
            Masuk Pengelola Konten
          </h1>
        </div>
      </div>

      <p className="mt-3 text-sm leading-relaxed text-ink-muted">
        Masuk untuk mengelola warta, agenda, prestasi, galeri, dan pengaturan
        situs Pondok Pesantren Al-Muflihin.
      </p>

      {!adminConfigured ? (
        <div
          role="alert"
          className="mt-5 flex items-start gap-2.5 rounded-[6px] border border-status-warn-fg/25 bg-status-warn-bg p-3.5 text-sm text-status-warn-fg"
        >
          <WarningCircle
            size={18}
            weight="regular"
            aria-hidden="true"
            className="mt-0.5 shrink-0"
          />
          <div>
            <p className="font-medium">Konfigurasi admin belum lengkap.</p>
            <p className="mt-1 text-xs leading-relaxed">
              Pastikan variabel environment{" "}
              <code className="font-mono">ADMIN_EMAIL</code>,{" "}
              <code className="font-mono">ADMIN_PASSWORD</code>, dan{" "}
              <code className="font-mono">ADMIN_SESSION_SECRET</code> (minimal
              32 karakter) sudah diatur.
            </p>
          </div>
        </div>
      ) : null}

      {!dbConfigured ? (
        <div className="mt-4 rounded-[6px] border border-border bg-surface-subtle p-3 text-xs leading-relaxed text-ink-muted">
          Catatan: <code className="font-mono">DATABASE_URL</code> belum diatur.
          Situs publik menggunakan data bawaan sementara, dan penyimpanan CMS
          memerlukan koneksi Neon Postgres.
        </div>
      ) : null}

      <form onSubmit={handleSubmit} className="mt-6 space-y-5" noValidate>
        <div className="flex flex-col gap-2">
          <label htmlFor="admin-email" className="text-sm font-medium text-ink">
            Email Admin
          </label>
          <input
            id="admin-email"
            name="email"
            type="email"
            autoComplete="username"
            value={email}
            onChange={(event) => setEmail(event.target.value)}
            aria-invalid={Boolean(fieldErrors.email?.length)}
            aria-describedby={
              fieldErrors.email?.length ? "admin-email-error" : undefined
            }
            placeholder="admin@almuflihin.sch.id"
            disabled={submitting}
            className="h-11 w-full rounded-[6px] border border-border-strong bg-surface px-3.5 text-sm text-ink placeholder:text-ink-subtle focus:border-brand focus:outline-none disabled:bg-surface-subtle disabled:opacity-60"
          />
          {fieldErrors.email?.[0] ? (
            <p
              id="admin-email-error"
              role="alert"
              className="text-xs text-status-error-fg"
            >
              {fieldErrors.email[0]}
            </p>
          ) : null}
        </div>

        <div className="flex flex-col gap-2">
          <label
            htmlFor="admin-password"
            className="text-sm font-medium text-ink"
          >
            Kata Sandi
          </label>
          <div className="relative">
            <input
              id="admin-password"
              name="password"
              type={showPassword ? "text" : "password"}
              autoComplete="current-password"
              value={password}
              onChange={(event) => setPassword(event.target.value)}
              aria-invalid={Boolean(fieldErrors.password?.length)}
              aria-describedby={
                fieldErrors.password?.length
                  ? "admin-password-error"
                  : undefined
              }
              placeholder="Masukkan kata sandi"
              disabled={submitting}
              className="h-11 w-full rounded-[6px] border border-border-strong bg-surface pr-11 pl-3.5 text-sm text-ink placeholder:text-ink-subtle focus:border-brand focus:outline-none disabled:bg-surface-subtle disabled:opacity-60"
            />
            <button
              type="button"
              onClick={() => setShowPassword((prev) => !prev)}
              aria-label={
                showPassword ? "Sembunyikan kata sandi" : "Tampilkan kata sandi"
              }
              className="absolute top-1.5 right-1.5 inline-flex h-8 w-8 items-center justify-center rounded-[4px] text-ink-muted transition-colors hover:bg-surface-subtle hover:text-ink"
            >
              {showPassword ? (
                <EyeSlash size={18} weight="regular" aria-hidden="true" />
              ) : (
                <Eye size={18} weight="regular" aria-hidden="true" />
              )}
            </button>
          </div>
          {fieldErrors.password?.[0] ? (
            <p
              id="admin-password-error"
              role="alert"
              className="text-xs text-status-error-fg"
            >
              {fieldErrors.password[0]}
            </p>
          ) : null}
        </div>

        {errorMessage ? (
          <div
            role="alert"
            className="flex items-start gap-2 rounded-[6px] border border-status-error-fg/25 bg-status-error-bg px-3.5 py-2.5 text-sm text-status-error-fg"
          >
            <WarningCircle
              size={18}
              weight="regular"
              aria-hidden="true"
              className="mt-0.5 shrink-0"
            />
            <span>{errorMessage}</span>
          </div>
        ) : null}

        <Button
          type="submit"
          variant="primary"
          size="md"
          disabled={submitting || !adminConfigured}
          className="w-full"
        >
          <LockSimple size={18} weight="regular" aria-hidden="true" />
          <span>{submitting ? "Memverifikasi..." : "Masuk ke Panel CMS"}</span>
          <ArrowRight size={16} weight="regular" aria-hidden="true" />
        </Button>
      </form>

      <div className="mt-6 border-t border-border pt-4 text-center">
        <Link
          href="/"
          className="text-xs font-medium text-ink-muted transition-colors hover:text-brand"
        >
          Kembali ke beranda situs publik
        </Link>
      </div>
    </div>
  );
}
