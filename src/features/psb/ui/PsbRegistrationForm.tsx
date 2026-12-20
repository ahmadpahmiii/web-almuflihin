"use client";

import { Check, CheckCircle, Copy, WhatsappLogo } from "@phosphor-icons/react";
import { useState } from "react";
import {
  buildPsbWhatsappMessage,
  buildPsbWhatsappUrl,
} from "@/shared/lib/formatters";
import { Button, ButtonLink } from "@/shared/ui/Button";
import {
  PSB_EDUCATION_LEVELS,
  PSB_GENDERS,
  type PsbFormValues,
  psbFormSchema,
} from "../domain/psbSchema";

type FieldErrors = Partial<Record<keyof PsbFormValues, string>>;

interface PsbRegistrationFormProps {
  academicYear: string;
  panitiaWhatsapp: string;
  panitiaLabel: string;
}

const INPUT_BASE =
  "w-full rounded-[6px] border bg-surface px-3.5 py-2.5 text-sm text-ink placeholder:text-ink-subtle transition-colors focus-visible:outline-2 focus-visible:outline-offset-0 focus-visible:outline-brand";

export function PsbRegistrationForm({
  academicYear,
  panitiaWhatsapp,
  panitiaLabel,
}: PsbRegistrationFormProps) {
  const [studentName, setStudentName] = useState("");
  const [gender, setGender] = useState<PsbFormValues["gender"] | "">("");
  const [educationLevel, setEducationLevel] = useState<
    PsbFormValues["educationLevel"] | ""
  >("");
  const [originSchool, setOriginSchool] = useState("");
  const [city, setCity] = useState("");
  const [guardianName, setGuardianName] = useState("");

  const [errors, setErrors] = useState<FieldErrors>({});
  const [submitted, setSubmitted] = useState<{
    message: string;
    whatsappUrl: string;
  } | null>(null);
  const [copied, setCopied] = useState(false);

  const clearFieldError = (field: keyof PsbFormValues) => {
    setErrors((prev) => {
      if (!prev[field]) return prev;
      const next = { ...prev };
      delete next[field];
      return next;
    });
  };

  const handleSubmit = (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    setCopied(false);

    const parsed = psbFormSchema.safeParse(
      {
        studentName,
        gender,
        educationLevel,
        originSchool,
        city,
        guardianName,
      },
      { jitless: true },
    );

    if (!parsed.success) {
      const nextErrors: FieldErrors = {};
      for (const issue of parsed.error.issues) {
        const key = issue.path[0] as keyof PsbFormValues | undefined;
        if (key && !nextErrors[key]) {
          nextErrors[key] = issue.message;
        }
      }
      setErrors(nextErrors);
      setSubmitted(null);
      return;
    }

    setErrors({});
    const message = buildPsbWhatsappMessage(parsed.data, academicYear);
    const whatsappUrl = buildPsbWhatsappUrl(
      panitiaWhatsapp,
      parsed.data,
      academicYear,
    );

    setSubmitted({ message, whatsappUrl });
    window.open(whatsappUrl, "_blank", "noopener,noreferrer");
  };

  const handleCopy = async () => {
    if (!submitted) return;
    try {
      await navigator.clipboard.writeText(submitted.message);
      setCopied(true);
    } catch {
      const textarea = document.createElement("textarea");
      textarea.value = submitted.message;
      textarea.setAttribute("readonly", "");
      textarea.style.position = "absolute";
      textarea.style.left = "-9999px";
      document.body.appendChild(textarea);
      textarea.select();
      document.execCommand("copy");
      document.body.removeChild(textarea);
      setCopied(true);
    }
  };

  return (
    <div className="rounded-[8px] border border-border bg-surface p-6 sm:p-8">
      <div className="border-b border-border pb-5">
        <h3 className="font-serif text-2xl font-medium text-ink">
          Formulir Pendaftaran Awal
        </h3>
        <p className="mt-2 text-sm leading-relaxed text-ink-muted">
          Isi 6 kolom berikut untuk mengirim format pendaftaran resmi langsung
          ke WhatsApp {panitiaLabel}.
        </p>
      </div>

      <form onSubmit={handleSubmit} noValidate className="mt-6 space-y-5">
        {/* 1. Nama Lengkap Calon Santri */}
        <div className="flex flex-col gap-2">
          <label
            htmlFor="psb-studentName"
            className="text-sm font-medium text-ink"
          >
            Nama Lengkap Calon Santri
          </label>
          <input
            id="psb-studentName"
            name="studentName"
            type="text"
            autoComplete="name"
            value={studentName}
            onChange={(e) => {
              setStudentName(e.target.value);
              clearFieldError("studentName");
            }}
            placeholder="Contoh: Muhammad Rayhan Pratama"
            aria-invalid={Boolean(errors.studentName)}
            aria-describedby={
              errors.studentName ? "error-studentName" : undefined
            }
            className={`${INPUT_BASE} ${
              errors.studentName
                ? "border-status-error-fg"
                : "border-border-strong"
            }`}
          />
          {errors.studentName ? (
            <p
              id="error-studentName"
              role="alert"
              className="text-xs font-medium text-status-error-fg"
            >
              {errors.studentName}
            </p>
          ) : null}
        </div>

        {/* 2. Jenis Kelamin (Segmented Radio) */}
        <fieldset className="flex flex-col gap-2">
          <legend className="mb-2 text-sm font-medium text-ink">
            Jenis Kelamin
          </legend>
          <div className="grid grid-cols-2 gap-3">
            {PSB_GENDERS.map((option) => {
              const checked = gender === option;
              return (
                <label
                  key={option}
                  className={`flex cursor-pointer items-center justify-center rounded-[6px] border px-4 py-2.5 text-sm font-medium transition-colors active:scale-[0.98] has-[:focus-visible]:outline-2 has-[:focus-visible]:outline-offset-2 has-[:focus-visible]:outline-brand ${
                    checked
                      ? "border-brand bg-brand-soft text-brand"
                      : errors.gender
                        ? "border-status-error-fg bg-surface text-ink hover:bg-surface-subtle"
                        : "border-border-strong bg-surface text-ink hover:bg-surface-subtle"
                  }`}
                >
                  <input
                    type="radio"
                    name="gender"
                    value={option}
                    checked={checked}
                    onChange={() => {
                      setGender(option);
                      clearFieldError("gender");
                    }}
                    className="sr-only"
                  />
                  <span>{option}</span>
                </label>
              );
            })}
          </div>
          {errors.gender ? (
            <p
              role="alert"
              className="text-xs font-medium text-status-error-fg"
            >
              {errors.gender}
            </p>
          ) : null}
        </fieldset>

        {/* 3. Jenjang Pendidikan Tujuan */}
        <div className="flex flex-col gap-2">
          <label
            htmlFor="psb-educationLevel"
            className="text-sm font-medium text-ink"
          >
            Jenjang Pendidikan Tujuan
          </label>
          <select
            id="psb-educationLevel"
            name="educationLevel"
            value={educationLevel}
            onChange={(e) => {
              setEducationLevel(
                e.target.value as PsbFormValues["educationLevel"] | "",
              );
              clearFieldError("educationLevel");
            }}
            aria-invalid={Boolean(errors.educationLevel)}
            aria-describedby={
              errors.educationLevel ? "error-educationLevel" : undefined
            }
            className={`${INPUT_BASE} ${
              errors.educationLevel
                ? "border-status-error-fg"
                : "border-border-strong"
            }`}
          >
            <option value="">Pilih jenjang tujuan</option>
            {PSB_EDUCATION_LEVELS.map((level) => (
              <option key={level} value={level}>
                {level}
              </option>
            ))}
          </select>
          {errors.educationLevel ? (
            <p
              id="error-educationLevel"
              role="alert"
              className="text-xs font-medium text-status-error-fg"
            >
              {errors.educationLevel}
            </p>
          ) : null}
        </div>

        {/* 4. Asal Sekolah */}
        <div className="flex flex-col gap-2">
          <label
            htmlFor="psb-originSchool"
            className="text-sm font-medium text-ink"
          >
            Asal Sekolah
          </label>
          <input
            id="psb-originSchool"
            name="originSchool"
            type="text"
            value={originSchool}
            onChange={(e) => {
              setOriginSchool(e.target.value);
              clearFieldError("originSchool");
            }}
            placeholder="Contoh: SDN 1 Gebang Ilir"
            aria-invalid={Boolean(errors.originSchool)}
            aria-describedby={
              errors.originSchool ? "error-originSchool" : undefined
            }
            className={`${INPUT_BASE} ${
              errors.originSchool
                ? "border-status-error-fg"
                : "border-border-strong"
            }`}
          />
          {errors.originSchool ? (
            <p
              id="error-originSchool"
              role="alert"
              className="text-xs font-medium text-status-error-fg"
            >
              {errors.originSchool}
            </p>
          ) : null}
        </div>

        {/* 5. Kota / Kabupaten Asal */}
        <div className="flex flex-col gap-2">
          <label htmlFor="psb-city" className="text-sm font-medium text-ink">
            Kota / Kabupaten Asal
          </label>
          <input
            id="psb-city"
            name="city"
            type="text"
            value={city}
            onChange={(e) => {
              setCity(e.target.value);
              clearFieldError("city");
            }}
            placeholder="Contoh: Kabupaten Cirebon"
            aria-invalid={Boolean(errors.city)}
            aria-describedby={errors.city ? "error-city" : undefined}
            className={`${INPUT_BASE} ${
              errors.city ? "border-status-error-fg" : "border-border-strong"
            }`}
          />
          {errors.city ? (
            <p
              id="error-city"
              role="alert"
              className="text-xs font-medium text-status-error-fg"
            >
              {errors.city}
            </p>
          ) : null}
        </div>

        {/* 6. Nama Orang Tua / Wali */}
        <div className="flex flex-col gap-2">
          <label
            htmlFor="psb-guardianName"
            className="text-sm font-medium text-ink"
          >
            Nama Orang Tua / Wali
          </label>
          <input
            id="psb-guardianName"
            name="guardianName"
            type="text"
            value={guardianName}
            onChange={(e) => {
              setGuardianName(e.target.value);
              clearFieldError("guardianName");
            }}
            placeholder="Contoh: H. Abdullah Karim"
            aria-invalid={Boolean(errors.guardianName)}
            aria-describedby={
              errors.guardianName ? "error-guardianName" : undefined
            }
            className={`${INPUT_BASE} ${
              errors.guardianName
                ? "border-status-error-fg"
                : "border-border-strong"
            }`}
          />
          {errors.guardianName ? (
            <p
              id="error-guardianName"
              role="alert"
              className="text-xs font-medium text-status-error-fg"
            >
              {errors.guardianName}
            </p>
          ) : null}
        </div>

        <div className="pt-2">
          <Button type="submit" variant="primary" size="lg" className="w-full">
            <WhatsappLogo size={20} weight="regular" aria-hidden="true" />
            <span>Kirim Format ke WhatsApp Panitia</span>
          </Button>
        </div>

        <p className="text-xs leading-relaxed text-ink-muted">
          Data formulir ini langsung dikirim ke WhatsApp resmi Panitia PSB dan
          tidak disimpan di database publik.
        </p>
      </form>

      {/* Inline confirmation + copy fallback */}
      {submitted ? (
        <div
          aria-live="polite"
          className="mt-6 rounded-[8px] border border-brand/25 bg-brand-soft p-5"
        >
          <div className="flex items-start gap-2.5">
            <CheckCircle
              size={20}
              weight="regular"
              className="mt-0.5 shrink-0 text-brand"
              aria-hidden="true"
            />
            <div>
              <h4 className="text-sm font-semibold text-brand">
                Format Pendaftaran Siap Dikirim
              </h4>
              <p className="mt-1 text-xs leading-relaxed text-ink">
                Jika jendela WhatsApp tidak terbuka otomatis, gunakan tombol di
                bawah atau salin pesan untuk ditempelkan langsung.
              </p>
            </div>
          </div>

          <pre className="mt-4 overflow-x-auto whitespace-pre-wrap rounded-[6px] border border-border bg-surface p-4 font-mono text-xs leading-relaxed text-ink">
            {submitted.message}
          </pre>

          <div className="mt-4 flex flex-wrap gap-2.5">
            <ButtonLink
              href={submitted.whatsappUrl}
              external
              variant="primary"
              size="sm"
            >
              <WhatsappLogo size={16} weight="regular" aria-hidden="true" />
              <span>Buka WhatsApp Lagi</span>
            </ButtonLink>
            <Button
              type="button"
              variant="secondary"
              size="sm"
              onClick={handleCopy}
            >
              {copied ? (
                <Check size={16} weight="regular" aria-hidden="true" />
              ) : (
                <Copy size={16} weight="regular" aria-hidden="true" />
              )}
              <span>
                {copied ? "Format Tersalin" : "Salin Format Pendaftaran"}
              </span>
            </Button>
          </div>

          {copied ? (
            <p className="mt-2.5 text-xs font-medium text-brand">
              Format pendaftaran berhasil disalin.
            </p>
          ) : null}
        </div>
      ) : null}
    </div>
  );
}
