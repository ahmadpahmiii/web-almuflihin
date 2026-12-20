import { CheckCircle } from "@phosphor-icons/react/dist/ssr";
import type { Metadata } from "next";
import { getPsbConfig } from "@/features/psb/data/psbRepository";
import { BrochureCard } from "@/features/psb/ui/BrochureCard";
import { PsbRegistrationForm } from "@/features/psb/ui/PsbRegistrationForm";
import { Badge, type BadgeTone } from "@/shared/ui/Badge";
import { Container } from "@/shared/ui/Container";

export const metadata: Metadata = {
  title: "Pendaftaran Santri Baru (PSB)",
  description:
    "Jadwal gelombang, syarat pendaftaran, rincian biaya, brosur resmi, dan formulir pendaftaran awal Pondok Pesantren Al-Muflihin Cirebon.",
};

function getWaveBadgeTone(
  status: "Akan Datang" | "Dibuka" | "Ditutup",
): BadgeTone {
  switch (status) {
    case "Dibuka":
      return "open";
    case "Akan Datang":
      return "warn";
    case "Ditutup":
      return "neutral";
  }
}

export default async function PsbPage() {
  const psb = await getPsbConfig();

  return (
    <>
      {/* 1. Active PSB Status Header */}
      <section className="border-b border-border bg-canvas py-16 lg:py-24">
        <Container>
          <div className="max-w-3xl">
            <div className="flex flex-wrap items-center gap-3">
              <Badge tone={psb.isOpen ? "open" : "neutral"}>
                {psb.statusBadgeText}
              </Badge>
              <span className="font-mono text-xs text-ink-subtle tabular-nums">
                Tahun Ajaran {psb.academicYear}
              </span>
            </div>
            <h1 className="mt-4 font-serif text-4xl font-medium tracking-[-0.025em] text-ink leading-[1.12] sm:text-5xl">
              Pendaftaran Santri Baru
            </h1>
            <p className="mt-4 max-w-[62ch] text-base leading-[1.65] text-ink-muted sm:text-lg">
              {psb.summary}
            </p>
          </div>
        </Container>
      </section>

      {/* 2. 3-Column Gelombang Timeline */}
      <section
        id="gelombang"
        aria-labelledby="gelombang-heading"
        className="bg-surface py-16 lg:py-24"
      >
        <Container>
          <h2
            id="gelombang-heading"
            className="font-serif text-3xl font-medium tracking-[-0.02em] text-ink"
          >
            Jadwal Gelombang Pendaftaran
          </h2>

          <div className="mt-8 grid grid-cols-1 gap-5 md:grid-cols-3">
            {psb.waves.map((wave) => {
              const isOpen = wave.status === "Dibuka";
              return (
                <article
                  key={wave.id}
                  className={`flex flex-col rounded-[8px] border p-6 ${
                    isOpen
                      ? "border-brand bg-brand-soft/40"
                      : "border-border bg-canvas"
                  }`}
                >
                  <div className="flex items-center justify-between gap-2">
                    <h3 className="font-serif text-xl font-medium text-ink">
                      {wave.name}
                    </h3>
                    <Badge tone={getWaveBadgeTone(wave.status)}>
                      {wave.status}
                    </Badge>
                  </div>

                  <p className="mt-4 font-mono text-sm font-medium text-brand tabular-nums">
                    {wave.dateRangeLabel}
                  </p>

                  <p className="mt-3 text-sm leading-relaxed text-ink-muted">
                    {wave.note}
                  </p>
                </article>
              );
            })}
          </div>
        </Container>
      </section>

      {/* 3. Persyaratan & Rincian Biaya */}
      <section
        aria-labelledby="syarat-biaya-heading"
        className="border-t border-border bg-canvas py-16 lg:py-24"
      >
        <Container>
          <h2
            id="syarat-biaya-heading"
            className="font-serif text-3xl font-medium tracking-[-0.02em] text-ink"
          >
            Persyaratan &amp; Rincian Biaya
          </h2>

          <div className="mt-8 grid grid-cols-1 gap-8 lg:grid-cols-12">
            {/* Persyaratan */}
            <div className="rounded-[8px] border border-border bg-surface p-6 sm:p-8 lg:col-span-7">
              <h3 className="font-serif text-xl font-medium text-ink">
                Persyaratan Pendaftaran
              </h3>
              <ul className="mt-5 space-y-3">
                {psb.requirements.map((item) => (
                  <li
                    key={item}
                    className="flex items-start gap-2.5 text-sm leading-relaxed text-ink-muted"
                  >
                    <CheckCircle
                      size={18}
                      weight="regular"
                      className="mt-0.5 shrink-0 text-brand"
                      aria-hidden="true"
                    />
                    <span>{item}</span>
                  </li>
                ))}
              </ul>
            </div>

            {/* Rincian Biaya */}
            <div className="rounded-[8px] border border-border bg-surface p-6 sm:p-8 lg:col-span-5">
              <h3 className="font-serif text-xl font-medium text-ink">
                Informasi Biaya
              </h3>
              <div className="mt-4 rounded-[6px] border border-brand/20 bg-brand-soft p-4">
                <p className="text-xs font-medium text-brand">
                  Biaya Pendaftaran Awal
                </p>
                <p className="mt-1 font-serif text-3xl font-medium text-brand tabular-nums">
                  {psb.registrationFeeText}
                </p>
              </div>

              <dl className="mt-6 divide-y divide-border">
                {psb.feeBreakdown.map((fee) => (
                  <div key={fee.label} className="py-4 first:pt-0 last:pb-0">
                    <dt className="text-sm font-medium text-ink">
                      {fee.label}
                    </dt>
                    <dd className="mt-1 font-mono text-sm font-medium text-brand tabular-nums">
                      {fee.amount}
                    </dd>
                    <dd className="mt-1 text-xs leading-relaxed text-ink-muted">
                      {fee.note}
                    </dd>
                  </div>
                ))}
              </dl>
            </div>
          </div>
        </Container>
      </section>

      {/* 4. Brochure Card */}
      <section
        aria-labelledby="brosur-heading"
        className="border-t border-border bg-surface py-16 lg:py-24"
      >
        <Container>
          <h2 id="brosur-heading" className="sr-only">
            Unduh Brosur Resmi PSB
          </h2>
          <BrochureCard
            academicYear={psb.academicYear}
            highlights={psb.brochureHighlights}
            pdfUrl={psb.brochurePdfUrl}
            pdfLabel={psb.brochurePdfLabel}
            pngUrl={psb.brochurePngUrl}
            pngLabel={psb.brochurePngLabel}
            media={psb.brochureMedia}
          />
        </Container>
      </section>

      {/* 5. Lean 6-Field PSB Form -> WhatsApp */}
      <section
        id="formulir-psb"
        aria-labelledby="form-psb-heading"
        className="border-t border-border bg-canvas py-16 lg:py-24"
      >
        <Container>
          <div className="grid grid-cols-1 gap-10 lg:grid-cols-12">
            <div className="lg:col-span-5">
              <h2
                id="form-psb-heading"
                className="font-serif text-3xl font-medium tracking-[-0.02em] text-ink"
              >
                Kirim Data Calon Santri
              </h2>
              <p className="mt-4 max-w-[46ch] text-base leading-[1.65] text-ink-muted">
                Pendaftaran awal tidak meminta NIK atau dokumen sensitif secara
                daring. Setelah mengirim format ke WhatsApp, tim Panitia PSB
                akan memandu jadwal tes seleksi dan verifikasi berkas langsung
                di pondok.
              </p>

              <dl className="mt-8 space-y-3 rounded-[8px] border border-border bg-surface p-5 text-sm">
                <div>
                  <dt className="text-xs text-ink-subtle">
                    Sekretariat Panitia PSB
                  </dt>
                  <dd className="mt-0.5 font-medium text-ink">
                    {psb.panitiaLabel}
                  </dd>
                </div>
                <div>
                  <dt className="text-xs text-ink-subtle">WhatsApp Resmi</dt>
                  <dd className="mt-0.5 font-mono text-sm font-medium text-brand tabular-nums">
                    {psb.panitiaDisplayPhone}
                  </dd>
                </div>
              </dl>
            </div>

            <div className="lg:col-span-7">
              <PsbRegistrationForm
                academicYear={psb.academicYear}
                panitiaWhatsapp={psb.panitiaWhatsapp}
                panitiaLabel={psb.panitiaLabel}
              />
            </div>
          </div>
        </Container>
      </section>
    </>
  );
}
