import {
  ArrowSquareOut,
  Clock,
  EnvelopeSimple,
  FacebookLogo,
  InstagramLogo,
  MapPin,
  Phone,
  TiktokLogo,
  WhatsappLogo,
  YoutubeLogo,
} from "@phosphor-icons/react/dist/ssr";
import type { Metadata } from "next";
import { getKontakData } from "@/features/kontak/data/kontakRepository";
import type { SocialPlatform } from "@/features/kontak/domain/types";
import { FaqAccordion } from "@/features/kontak/ui/FaqAccordion";
import { ButtonLink } from "@/shared/ui/Button";
import { Container } from "@/shared/ui/Container";

export const metadata: Metadata = {
  title: "Kontak & Lokasi",
  description:
    "Alamat lengkap, peta lokasi Google Maps, nomor WhatsApp Panitia PSB, kanal media sosial resmi, dan FAQ wali santri Pondok Pesantren Al-Muflihin.",
};

function SocialIcon({ platform }: { platform: SocialPlatform }) {
  switch (platform) {
    case "instagram":
      return <InstagramLogo size={18} weight="regular" aria-hidden="true" />;
    case "youtube":
      return <YoutubeLogo size={18} weight="regular" aria-hidden="true" />;
    case "tiktok":
      return <TiktokLogo size={18} weight="regular" aria-hidden="true" />;
    case "facebook":
      return <FacebookLogo size={18} weight="regular" aria-hidden="true" />;
    case "whatsapp":
      return <WhatsappLogo size={18} weight="regular" aria-hidden="true" />;
  }
}

export default async function KontakPage() {
  const kontak = await getKontakData();

  return (
    <>
      {/* Header */}
      <section className="border-b border-border bg-canvas py-16 lg:py-24">
        <Container>
          <div className="max-w-3xl">
            <h1 className="font-serif text-4xl font-medium tracking-[-0.025em] text-ink leading-[1.12] sm:text-5xl">
              Kontak &amp; Lokasi Kampus
            </h1>
            <p className="mt-4 max-w-[60ch] text-base leading-[1.65] text-ink-muted sm:text-lg">
              Hubungi Sekretariat Panitia PSB atau jadwalkan kunjungan langsung
              ke lingkungan Pondok Pesantren Al-Muflihin Gebang Ilir, Cirebon.
            </p>
          </div>
        </Container>
      </section>

      {/* Contact Details + Google Maps Embed */}
      <section className="bg-surface py-16 lg:py-24">
        <Container>
          <div className="grid grid-cols-1 gap-8 lg:grid-cols-12">
            {/* Alamat & Kontak Card */}
            <div className="flex flex-col gap-6 rounded-[8px] border border-border bg-canvas p-6 sm:p-8 lg:col-span-5">
              <div>
                <h2 className="font-serif text-2xl font-medium text-ink">
                  Sekretariat Resmi
                </h2>
                <dl className="mt-5 space-y-4 text-sm">
                  <div className="flex items-start gap-3">
                    <MapPin
                      size={18}
                      weight="regular"
                      className="mt-0.5 shrink-0 text-brand"
                      aria-hidden="true"
                    />
                    <div>
                      <dt className="font-medium text-ink">Alamat Kampus</dt>
                      <dd className="mt-0.5 leading-relaxed text-ink-muted">
                        {kontak.address}
                      </dd>
                    </div>
                  </div>

                  <div className="flex items-start gap-3">
                    <Phone
                      size={18}
                      weight="regular"
                      className="mt-0.5 shrink-0 text-brand"
                      aria-hidden="true"
                    />
                    <div>
                      <dt className="font-medium text-ink">
                        Telepon &amp; WhatsApp PSB
                      </dt>
                      <dd className="mt-0.5 font-mono text-sm text-brand tabular-nums">
                        {kontak.phoneDisplay}
                      </dd>
                    </div>
                  </div>

                  <div className="flex items-start gap-3">
                    <EnvelopeSimple
                      size={18}
                      weight="regular"
                      className="mt-0.5 shrink-0 text-brand"
                      aria-hidden="true"
                    />
                    <div>
                      <dt className="font-medium text-ink">Surel Humas</dt>
                      <dd className="mt-0.5 text-ink-muted">{kontak.email}</dd>
                    </div>
                  </div>

                  <div className="flex items-start gap-3">
                    <Clock
                      size={18}
                      weight="regular"
                      className="mt-0.5 shrink-0 text-brand"
                      aria-hidden="true"
                    />
                    <div>
                      <dt className="font-medium text-ink">Jam Layanan</dt>
                      <dd className="mt-0.5 text-ink-muted">
                        {kontak.officeHours}
                      </dd>
                    </div>
                  </div>
                </dl>
              </div>

              <div className="pt-2">
                <ButtonLink
                  href={`https://wa.me/${kontak.whatsappNumber}`}
                  external
                  variant="primary"
                  size="md"
                  className="w-full sm:w-auto"
                >
                  <WhatsappLogo size={18} weight="regular" aria-hidden="true" />
                  <span>Hubungi via WhatsApp</span>
                </ButtonLink>
              </div>

              <div className="border-t border-border pt-6">
                <h3 className="text-sm font-semibold text-ink">
                  Kanal Media Sosial Resmi
                </h3>
                <ul className="mt-4 space-y-2.5">
                  {kontak.socialLinks.map((social) => (
                    <li key={social.platform}>
                      <a
                        href={social.url}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="flex items-center justify-between gap-3 rounded-[6px] border border-border bg-surface px-3.5 py-2.5 text-sm transition-colors hover:border-brand/40 hover:text-brand"
                      >
                        <span className="flex items-center gap-2.5 font-medium text-ink">
                          <SocialIcon platform={social.platform} />
                          <span>{social.label}</span>
                        </span>
                        <span className="truncate text-xs text-ink-subtle">
                          {social.handle}
                        </span>
                      </a>
                    </li>
                  ))}
                </ul>
              </div>
            </div>

            {/* Google Maps Embed */}
            <div className="flex flex-col gap-4 lg:col-span-7">
              <div className="aspect-[4/3] w-full overflow-hidden rounded-[8px] border border-border bg-surface-subtle lg:aspect-auto lg:min-h-[460px] lg:flex-1">
                <iframe
                  src={kontak.googleMapsEmbedUrl}
                  title="Peta Lokasi Pondok Pesantren Al-Muflihin"
                  loading="lazy"
                  referrerPolicy="no-referrer-when-downgrade"
                  className="h-full w-full border-0"
                />
              </div>

              <div className="flex flex-wrap items-center justify-between gap-3 rounded-[8px] border border-border bg-canvas px-5 py-4">
                <p className="text-sm text-ink-muted">
                  Gebang Ilir, Kec. Gebang, Kab. Cirebon ({kontak.postalCode})
                </p>
                <ButtonLink
                  href={kontak.googleMapsDirectUrl}
                  external
                  variant="secondary"
                  size="sm"
                >
                  <span>Buka di Google Maps</span>
                  <ArrowSquareOut
                    size={15}
                    weight="regular"
                    aria-hidden="true"
                  />
                </ButtonLink>
              </div>
            </div>
          </div>
        </Container>
      </section>

      {/* FAQ Wali Santri */}
      <section
        aria-labelledby="faq-heading"
        className="border-t border-border bg-canvas py-16 lg:py-24"
      >
        <Container>
          <div className="mx-auto max-w-3xl">
            <div className="mb-10">
              <h2
                id="faq-heading"
                className="font-serif text-3xl font-medium tracking-[-0.02em] text-ink md:text-4xl"
              >
                Pertanyaan Umum Wali Santri
              </h2>
              <p className="mt-3 text-base leading-[1.65] text-ink-muted">
                Jawaban ringkas atas hal yang paling sering ditanyakan calon
                orang tua dan wali santri.
              </p>
            </div>

            <FaqAccordion items={kontak.faqs} />
          </div>
        </Container>
      </section>
    </>
  );
}
