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
import type {
  FaqItem,
  KontakData,
  SocialLink,
  SocialPlatform,
} from "@/features/kontak/domain/types";
import { formatWibDateTime } from "@/shared/lib/formatters";
import { Button } from "@/shared/ui/Button";
import {
  kontakSettingsSchema,
  SOCIAL_PLATFORMS,
} from "@/shared/validation/cmsSchemas";

export interface KontakEditorProps {
  initialData: AdminSingletonData<KontakData>;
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

interface KeyedSocialLink extends SocialLink {
  _key: string;
}

export function KontakEditor({ initialData }: KontakEditorProps) {
  const router = useRouter();
  const [fromDatabase, setFromDatabase] = useState(initialData.fromDatabase);
  const [updatedAt, setUpdatedAt] = useState<string | null>(
    initialData.updatedAt,
  );

  const [institutionName, setInstitutionName] = useState(
    initialData.data.institutionName,
  );
  const [address, setAddress] = useState(initialData.data.address);
  const [postalCode, setPostalCode] = useState(initialData.data.postalCode);
  const [officeHours, setOfficeHours] = useState(initialData.data.officeHours);
  const [phoneDisplay, setPhoneDisplay] = useState(
    initialData.data.phoneDisplay,
  );
  const [whatsappNumber, setWhatsappNumber] = useState(
    initialData.data.whatsappNumber,
  );
  const [email, setEmail] = useState(initialData.data.email);
  const [googleMapsEmbedUrl, setGoogleMapsEmbedUrl] = useState(
    initialData.data.googleMapsEmbedUrl,
  );
  const [googleMapsDirectUrl, setGoogleMapsDirectUrl] = useState(
    initialData.data.googleMapsDirectUrl,
  );
  const [socialLinks, setSocialLinks] = useState<KeyedSocialLink[]>(() =>
    initialData.data.socialLinks.map((item, idx) => ({
      ...item,
      _key: `social-${idx}-${item.platform}`,
    })),
  );
  const [faqs, setFaqs] = useState<FaqItem[]>(initialData.data.faqs);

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
      address,
      postalCode,
      officeHours,
      phoneDisplay,
      whatsappNumber,
      email,
      googleMapsEmbedUrl,
      googleMapsDirectUrl,
      socialLinks: socialLinks.map(({ platform, label, handle, url }) => ({
        platform,
        label,
        handle,
        url,
      })),
      faqs,
    };

    const parsed = kontakSettingsSchema.safeParse(payload, { jitless: true });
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
          "Periksa kembali kolom kontak dan FAQ yang belum valid.",
      });
      return;
    }

    setSubmitting(true);
    try {
      const response = await fetch("/api/admin/settings/kontak", {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(parsed.data),
      });

      const result = (await response.json().catch(() => ({}))) as
        | AdminApiSuccessPayload<AdminSingletonData<KontakData>>
        | AdminApiErrorPayload;

      if (!response.ok) {
        const errPayload = result as AdminApiErrorPayload;
        if (errPayload.fieldErrors) {
          setFieldErrors(errPayload.fieldErrors);
        }
        setFeedback({
          type: "error",
          text: errPayload.message ?? "Gagal menyimpan data kontak dan FAQ.",
        });
        return;
      }

      const saved = (
        result as AdminApiSuccessPayload<AdminSingletonData<KontakData>>
      ).data;
      setFromDatabase(saved.fromDatabase);
      setUpdatedAt(saved.updatedAt);
      setFeedback({
        type: "success",
        text:
          (result as AdminApiSuccessPayload<AdminSingletonData<KontakData>>)
            .message ?? "Data kontak dan FAQ berhasil disimpan.",
      });
      router.refresh();
    } catch {
      setFeedback({
        type: "error",
        text: "Terjadi gangguan jaringan saat menyimpan kontak.",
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
            untuk mempublikasikan data kontak ini.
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
        <section className="space-y-5 rounded-[8px] border border-border bg-surface p-5 sm:p-6">
          <div className="flex flex-wrap items-center justify-between gap-2 border-b border-border pb-4">
            <h2 className="font-serif text-xl font-medium text-ink">
              Alamat & Layanan Sekretariat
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
                htmlFor="kontak-inst"
                className="text-sm font-medium text-ink"
              >
                Nama Lembaga
              </label>
              <input
                id="kontak-inst"
                type="text"
                value={institutionName}
                onChange={(event) => setInstitutionName(event.target.value)}
                className={INPUT_CLASS}
              />
              <FieldError message={fieldErrors.institutionName?.[0]} />
            </div>

            <div className="flex flex-col gap-1.5">
              <label
                htmlFor="kontak-postal"
                className="text-sm font-medium text-ink"
              >
                Kode Pos
              </label>
              <input
                id="kontak-postal"
                type="text"
                value={postalCode}
                onChange={(event) => setPostalCode(event.target.value)}
                className={`${INPUT_CLASS} font-mono text-xs`}
              />
              <FieldError message={fieldErrors.postalCode?.[0]} />
            </div>

            <div className="flex flex-col gap-1.5 md:col-span-2">
              <label
                htmlFor="kontak-address"
                className="text-sm font-medium text-ink"
              >
                Alamat Lengkap Kampus
              </label>
              <textarea
                id="kontak-address"
                rows={2}
                value={address}
                onChange={(event) => setAddress(event.target.value)}
                className={TEXTAREA_CLASS}
              />
              <FieldError message={fieldErrors.address?.[0]} />
            </div>

            <div className="flex flex-col gap-1.5 md:col-span-2">
              <label
                htmlFor="kontak-hours"
                className="text-sm font-medium text-ink"
              >
                Jam Layanan Kantor
              </label>
              <input
                id="kontak-hours"
                type="text"
                value={officeHours}
                onChange={(event) => setOfficeHours(event.target.value)}
                className={INPUT_CLASS}
              />
              <FieldError message={fieldErrors.officeHours?.[0]} />
            </div>

            <div className="flex flex-col gap-1.5">
              <label
                htmlFor="kontak-phone"
                className="text-sm font-medium text-ink"
              >
                Nomor Telepon Tampilan
              </label>
              <input
                id="kontak-phone"
                type="text"
                value={phoneDisplay}
                onChange={(event) => setPhoneDisplay(event.target.value)}
                className={INPUT_CLASS}
              />
              <FieldError message={fieldErrors.phoneDisplay?.[0]} />
            </div>

            <div className="flex flex-col gap-1.5">
              <label
                htmlFor="kontak-wa"
                className="text-sm font-medium text-ink"
              >
                Nomor WhatsApp (Format 62...)
              </label>
              <input
                id="kontak-wa"
                type="text"
                value={whatsappNumber}
                onChange={(event) => setWhatsappNumber(event.target.value)}
                className={`${INPUT_CLASS} font-mono text-xs`}
              />
              <FieldError message={fieldErrors.whatsappNumber?.[0]} />
            </div>

            <div className="flex flex-col gap-1.5 md:col-span-2">
              <label
                htmlFor="kontak-email"
                className="text-sm font-medium text-ink"
              >
                Alamat Email Resmi
              </label>
              <input
                id="kontak-email"
                type="email"
                value={email}
                onChange={(event) => setEmail(event.target.value)}
                className={INPUT_CLASS}
              />
              <FieldError message={fieldErrors.email?.[0]} />
            </div>

            <div className="flex flex-col gap-1.5 md:col-span-2">
              <label
                htmlFor="kontak-maps-embed"
                className="text-sm font-medium text-ink"
              >
                URL Sematan Google Maps (Iframe)
              </label>
              <input
                id="kontak-maps-embed"
                type="url"
                value={googleMapsEmbedUrl}
                onChange={(event) => setGoogleMapsEmbedUrl(event.target.value)}
                placeholder="https://www.google.com/maps/embed?pb=..."
                className={`${INPUT_CLASS} font-mono text-xs`}
              />
              <p className="text-xs leading-relaxed text-ink-subtle">
                Harus dimulai dengan{" "}
                <code className="font-mono">
                  https://www.google.com/maps/embed...
                </code>{" "}
                atau{" "}
                <code className="font-mono">
                  https://maps.google.com/maps...
                </code>{" "}
                agar sesuai dengan kebijakan keamanan CSP frame-src.
              </p>
              <FieldError message={fieldErrors.googleMapsEmbedUrl?.[0]} />
            </div>

            <div className="flex flex-col gap-1.5 md:col-span-2">
              <label
                htmlFor="kontak-maps-direct"
                className="text-sm font-medium text-ink"
              >
                URL Tautan Langsung Google Maps
              </label>
              <input
                id="kontak-maps-direct"
                type="url"
                value={googleMapsDirectUrl}
                onChange={(event) => setGoogleMapsDirectUrl(event.target.value)}
                className={`${INPUT_CLASS} font-mono text-xs`}
              />
              <FieldError message={fieldErrors.googleMapsDirectUrl?.[0]} />
            </div>
          </div>
        </section>

        {/* Tautan Media Sosial */}
        <section className="space-y-4 rounded-[8px] border border-border bg-surface p-5 sm:p-6">
          <div className="flex flex-wrap items-center justify-between gap-2 border-b border-border pb-4">
            <h2 className="font-serif text-xl font-medium text-ink">
              Kanal Media Sosial ({socialLinks.length})
            </h2>
            <Button
              type="button"
              variant="secondary"
              size="sm"
              onClick={() =>
                setSocialLinks((prev) => [
                  ...prev,
                  {
                    _key: `social-${Date.now()}`,
                    platform: "instagram",
                    label: "Instagram",
                    handle: "@ponpesalmuflihin",
                    url: "https://www.instagram.com/",
                  },
                ])
              }
            >
              <Plus size={15} weight="regular" aria-hidden="true" />
              <span>Tambah Kanal</span>
            </Button>
          </div>

          <div className="space-y-3">
            {socialLinks.map((item, index) => (
              <div
                key={item._key}
                className="space-y-3 rounded-[8px] border border-border bg-canvas p-4"
              >
                <div className="flex items-center justify-between gap-2">
                  <span className="font-mono text-xs text-ink-muted">
                    Kanal #{index + 1}
                  </span>
                  {socialLinks.length > 1 ? (
                    <button
                      type="button"
                      onClick={() =>
                        setSocialLinks((prev) =>
                          prev.filter((entry) => entry._key !== item._key),
                        )
                      }
                      className="text-xs font-medium text-status-error-fg hover:underline"
                    >
                      Hapus
                    </button>
                  ) : null}
                </div>

                <div className="grid gap-3 md:grid-cols-4">
                  <div className="flex flex-col gap-1.5">
                    <label
                      htmlFor={`soc-platform-${item._key}`}
                      className="text-xs font-medium text-ink-muted"
                    >
                      Platform
                    </label>
                    <select
                      id={`soc-platform-${item._key}`}
                      value={item.platform}
                      onChange={(event) =>
                        setSocialLinks((prev) =>
                          prev.map((entry) =>
                            entry._key === item._key
                              ? {
                                  ...entry,
                                  platform: event.target
                                    .value as SocialPlatform,
                                }
                              : entry,
                          ),
                        )
                      }
                      className={INPUT_CLASS}
                    >
                      {SOCIAL_PLATFORMS.map((platform) => (
                        <option key={platform} value={platform}>
                          {platform}
                        </option>
                      ))}
                    </select>
                  </div>

                  <div className="flex flex-col gap-1.5">
                    <label
                      htmlFor={`soc-label-${item._key}`}
                      className="text-xs font-medium text-ink-muted"
                    >
                      Label
                    </label>
                    <input
                      id={`soc-label-${item._key}`}
                      type="text"
                      value={item.label}
                      onChange={(event) =>
                        setSocialLinks((prev) =>
                          prev.map((entry) =>
                            entry._key === item._key
                              ? { ...entry, label: event.target.value }
                              : entry,
                          ),
                        )
                      }
                      className={INPUT_CLASS}
                    />
                  </div>

                  <div className="flex flex-col gap-1.5">
                    <label
                      htmlFor={`soc-handle-${item._key}`}
                      className="text-xs font-medium text-ink-muted"
                    >
                      Nama Akun / Handle
                    </label>
                    <input
                      id={`soc-handle-${item._key}`}
                      type="text"
                      value={item.handle}
                      onChange={(event) =>
                        setSocialLinks((prev) =>
                          prev.map((entry) =>
                            entry._key === item._key
                              ? { ...entry, handle: event.target.value }
                              : entry,
                          ),
                        )
                      }
                      className={INPUT_CLASS}
                    />
                  </div>

                  <div className="flex flex-col gap-1.5">
                    <label
                      htmlFor={`soc-url-${item._key}`}
                      className="text-xs font-medium text-ink-muted"
                    >
                      URL Profil
                    </label>
                    <input
                      id={`soc-url-${item._key}`}
                      type="url"
                      value={item.url}
                      onChange={(event) =>
                        setSocialLinks((prev) =>
                          prev.map((entry) =>
                            entry._key === item._key
                              ? { ...entry, url: event.target.value }
                              : entry,
                          ),
                        )
                      }
                      className={`${INPUT_CLASS} font-mono text-xs`}
                    />
                    <FieldError
                      message={fieldErrors[`socialLinks.${index}.url`]?.[0]}
                    />
                  </div>
                </div>
              </div>
            ))}
          </div>
        </section>

        {/* FAQ */}
        <section className="space-y-4 rounded-[8px] border border-border bg-surface p-5 sm:p-6">
          <div className="flex flex-wrap items-center justify-between gap-2 border-b border-border pb-4">
            <h2 className="font-serif text-xl font-medium text-ink">
              Tanya Jawab (FAQ) Wali Santri ({faqs.length})
            </h2>
            <Button
              type="button"
              variant="secondary"
              size="sm"
              onClick={() =>
                setFaqs((prev) => [
                  ...prev,
                  {
                    id: `faq-${Date.now()}`,
                    question: "",
                    answer: "",
                  },
                ])
              }
            >
              <Plus size={15} weight="regular" aria-hidden="true" />
              <span>Tambah Pertanyaan</span>
            </Button>
          </div>

          <div className="space-y-4">
            {faqs.map((faq, index) => (
              <div
                key={faq.id}
                className="space-y-3 rounded-[8px] border border-border bg-canvas p-4"
              >
                <div className="flex items-center justify-between gap-2">
                  <span className="font-mono text-xs text-ink-muted">
                    FAQ #{index + 1}
                  </span>
                  {faqs.length > 1 ? (
                    <button
                      type="button"
                      onClick={() =>
                        setFaqs((prev) =>
                          prev.filter((item) => item.id !== faq.id),
                        )
                      }
                      className="inline-flex items-center gap-1 rounded-[4px] px-2 py-1 text-xs font-medium text-status-error-fg hover:bg-status-error-bg"
                    >
                      <Trash size={14} weight="regular" aria-hidden="true" />
                      <span>Hapus</span>
                    </button>
                  ) : null}
                </div>

                <div className="flex flex-col gap-1.5">
                  <label
                    htmlFor={`faq-q-${faq.id}`}
                    className="text-xs font-medium text-ink-muted"
                  >
                    Pertanyaan
                  </label>
                  <input
                    id={`faq-q-${faq.id}`}
                    type="text"
                    value={faq.question}
                    onChange={(event) =>
                      setFaqs((prev) =>
                        prev.map((item) =>
                          item.id === faq.id
                            ? { ...item, question: event.target.value }
                            : item,
                        ),
                      )
                    }
                    className={INPUT_CLASS}
                  />
                  <FieldError
                    message={fieldErrors[`faqs.${index}.question`]?.[0]}
                  />
                </div>

                <div className="flex flex-col gap-1.5">
                  <label
                    htmlFor={`faq-a-${faq.id}`}
                    className="text-xs font-medium text-ink-muted"
                  >
                    Jawaban
                  </label>
                  <textarea
                    id={`faq-a-${faq.id}`}
                    rows={3}
                    value={faq.answer}
                    onChange={(event) =>
                      setFaqs((prev) =>
                        prev.map((item) =>
                          item.id === faq.id
                            ? { ...item, answer: event.target.value }
                            : item,
                        ),
                      )
                    }
                    className={TEXTAREA_CLASS}
                  />
                  <FieldError
                    message={fieldErrors[`faqs.${index}.answer`]?.[0]}
                  />
                </div>
              </div>
            ))}
          </div>

          <div className="flex justify-end border-t border-border pt-4">
            <Button
              type="submit"
              variant="primary"
              size="md"
              disabled={submitting || !initialData.dbConfigured}
            >
              {submitting ? "Menyimpan..." : "Simpan Kontak & FAQ"}
            </Button>
          </div>
        </section>
      </form>
    </div>
  );
}
