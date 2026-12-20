import {
  ArrowRight,
  CalendarBlank,
  MapPin,
} from "@phosphor-icons/react/dist/ssr";
import Link from "next/link";
import { getBentoPillars } from "@/features/pendidikan/data/pendidikanRepository";
import { PillarWipeShowcase } from "@/features/pendidikan/ui/PillarWipeShowcase";
import { getFeaturedPrestasi } from "@/features/prestasi/data/prestasiRepository";
import { FeaturedPrestasiGrid } from "@/features/prestasi/ui/FeaturedPrestasiGrid";
import { getProfilPesantren } from "@/features/profil/data/profilRepository";
import { CampusFlightHero } from "@/features/profil/ui/CampusFlightHero";
import { getPsbConfig } from "@/features/psb/data/psbRepository";
import {
  getAllAgenda,
  getLatestWarta,
} from "@/features/warta/data/wartaRepository";
import {
  formatWibDate,
  formatWibShortDate,
  getWibDateParts,
  splitAgendaByWib,
} from "@/shared/lib/formatters";
import { AnimatedRule } from "@/shared/motion/AnimatedRule";
import { MetricCounter } from "@/shared/motion/MetricCounter";
import { Reveal } from "@/shared/motion/Reveal";
import { Badge } from "@/shared/ui/Badge";
import { ButtonLink } from "@/shared/ui/Button";
import { Container } from "@/shared/ui/Container";
import { EmptyState } from "@/shared/ui/EmptyState";
import { PlaceholderFrame } from "@/shared/ui/PlaceholderFrame";

export default async function HomePage() {
  const [profil, bentoPillars, featuredPrestasi, latestWarta, allAgenda, psb] =
    await Promise.all([
      getProfilPesantren(),
      getBentoPillars(),
      getFeaturedPrestasi(3),
      getLatestWarta(3),
      getAllAgenda(),
      getPsbConfig(),
    ]);

  const { upcoming: upcomingAgenda } = splitAgendaByWib(allAgenda);
  const topAgenda = upcomingAgenda.slice(0, 3);
  const activeWave = psb.waves.find((wave) => wave.status === "Dibuka");

  return (
    <>
      {/* Zone 1: Full-Bleed Opening + Scroll-Scrubbed 24-Hour Campus Flight */}
      <CampusFlightHero
        arabicGreeting={profil.arabicGreeting}
        panoramaMedia={profil.historyMedia}
        courtyardMedia={profil.heroMedia}
        courtyardHotspots={profil.courtyardHotspots}
        chapters={profil.walkthroughChapters}
        academicYear={psb.academicYear}
      />

      {/* Zone 2.1: Inline Typographic Metric Band */}
      <section
        id="ringkasan-angka"
        aria-label="Ringkasan angka pesantren"
        className="border-t border-border bg-surface py-12 lg:py-16"
      >
        <Container>
          <dl className="grid grid-cols-2 divide-y divide-border lg:grid-cols-4 lg:divide-x lg:divide-y-0">
            {profil.stats.map((stat, index) => (
              <div
                key={stat.label}
                className={`py-5 lg:py-2 ${
                  index % 2 === 1
                    ? "border-l border-border pl-6 lg:border-l-0"
                    : "pr-6"
                } ${index === 0 ? "lg:pl-0" : "lg:pl-8"} ${
                  index === profil.stats.length - 1 ? "lg:pr-0" : "lg:pr-8"
                }`}
              >
                <dt className="text-sm text-ink-muted">{stat.label}</dt>
                <dd className="mt-1.5 flex items-baseline gap-2 font-serif text-3xl font-medium tracking-[-0.02em] text-ink tabular-nums sm:text-4xl">
                  <MetricCounter value={stat.value} />
                  {stat.unit ? (
                    <span className="font-sans text-sm font-normal text-ink-subtle">
                      {stat.unit}
                    </span>
                  ) : null}
                </dd>
              </div>
            ))}
          </dl>
        </Container>
      </section>

      {/* Zone 2.2: Blendy 4-Pillar TMI Interactive Wipe Showcase */}
      <PillarWipeShowcase pillars={bentoPillars} />

      {/* Zone 2.3: Editorial Prestasi Terbaru + Lightbox */}
      <section
        id="prestasi"
        aria-labelledby="prestasi-heading"
        className="border-t border-border bg-surface py-20 lg:py-28"
      >
        <Container>
          <Reveal>
            <div className="max-w-2xl">
              <h2
                id="prestasi-heading"
                className="font-serif text-3xl font-medium tracking-[-0.02em] text-ink md:text-4xl"
              >
                Prestasi Terbaru
              </h2>
              <p className="mt-4 max-w-[60ch] text-base leading-[1.65] text-ink-muted">
                Capaian membanggakan santri dan dewan asatidz Pondok Pesantren
                Al-Muflihin di tingkat kabupaten, provinsi, hingga nasional.
              </p>
            </div>
          </Reveal>

          <FeaturedPrestasiGrid items={featuredPrestasi} />

          <div className="mt-10">
            <ButtonLink href="/prestasi" variant="secondary" size="md">
              <span>Semua Prestasi</span>
              <ArrowRight size={16} weight="regular" aria-hidden="true" />
            </ButtonLink>
          </div>
        </Container>
      </section>

      {/* Zone 2.4: Split Feed: Warta Terbaru (7 cols) + Agenda Terdekat (5 cols) */}
      <section
        id="warta-agenda"
        aria-labelledby="warta-agenda-heading"
        className="border-t border-border bg-canvas py-20 lg:py-28"
      >
        <Container>
          <Reveal>
            <div className="max-w-2xl">
              <h2
                id="warta-agenda-heading"
                className="font-serif text-3xl font-medium tracking-[-0.02em] text-ink md:text-4xl"
              >
                Warta &amp; Agenda Pesantren
              </h2>
              <p className="mt-4 max-w-[60ch] text-base leading-[1.65] text-ink-muted">
                Berita kegiatan terbaru, pengumuman resmi, dan jadwal penting
                kalender akademik Pondok Pesantren Al-Muflihin.
              </p>
            </div>
          </Reveal>

          <div className="mt-12 grid grid-cols-1 gap-12 lg:grid-cols-12 lg:gap-10">
            {/* Warta Terbaru */}
            <div className="lg:col-span-7">
              <h3 className="pb-3 font-serif text-xl font-medium text-ink">
                Warta Terbaru
              </h3>
              <AnimatedRule />

              <div className="mt-6 space-y-6">
                {latestWarta.map((article) => (
                  <article
                    key={article.id}
                    className="group grid grid-cols-1 gap-5 rounded-[8px] border border-border bg-surface p-4 transition-colors duration-200 hover:border-border-strong sm:grid-cols-12 sm:items-center sm:p-5"
                  >
                    <div className="sm:col-span-5">
                      <Link href={`/warta/${article.slug}`} className="block">
                        <PlaceholderFrame
                          shotId={article.coverMedia.shotId}
                          aspectRatio={article.coverMedia.aspectRatio}
                          subject={article.coverMedia.subject}
                          src={article.coverMedia.imageUrl}
                          objectPosition={article.coverMedia.objectPosition}
                          sizes="(min-width: 1280px) 280px, (min-width: 640px) 40vw, 94vw"
                          aspectClass="aspect-[16/10]"
                          hoverZoom
                        />
                      </Link>
                    </div>
                    <div className="sm:col-span-7">
                      <div className="flex flex-wrap items-center gap-2">
                        <Badge tone="neutral">{article.category}</Badge>
                        <span className="font-mono text-xs text-ink-subtle tabular-nums">
                          {formatWibDate(article.publishedAt)}
                        </span>
                      </div>
                      <h4 className="mt-2.5 font-serif text-xl font-medium leading-snug text-ink">
                        <Link
                          href={`/warta/${article.slug}`}
                          className="transition-colors hover:text-brand hover:underline"
                        >
                          {article.title}
                        </Link>
                      </h4>
                      <p className="mt-2 line-clamp-2 text-sm leading-relaxed text-ink-muted">
                        {article.excerpt}
                      </p>
                    </div>
                  </article>
                ))}
              </div>
            </div>

            {/* Agenda Terdekat */}
            <div className="lg:col-span-5">
              <h3 className="pb-3 font-serif text-xl font-medium text-ink">
                Agenda Terdekat
              </h3>
              <AnimatedRule delay={0.08} />

              <div className="mt-6 space-y-4">
                {topAgenda.length > 0 ? (
                  topAgenda.map((agenda) => {
                    const dateParts = getWibDateParts(agenda.startDate);
                    return (
                      <article
                        key={agenda.id}
                        className="flex gap-4 rounded-[8px] border border-border bg-surface p-4"
                      >
                        <div className="flex h-16 w-16 shrink-0 flex-col items-center justify-center rounded-[6px] border border-border bg-canvas text-center">
                          <span className="font-mono text-xl font-medium leading-none text-brand tabular-nums">
                            {dateParts.day}
                          </span>
                          <span className="mt-1 text-xs font-medium text-ink-muted">
                            {dateParts.monthShort}
                          </span>
                        </div>
                        <div className="min-w-0 flex-1">
                          <Badge tone="brand">{agenda.category}</Badge>
                          <h4 className="mt-2 font-serif text-lg font-medium leading-snug text-ink">
                            {agenda.title}
                          </h4>
                          <p className="mt-1.5 flex items-start gap-1.5 text-xs text-ink-muted">
                            <MapPin
                              size={14}
                              weight="regular"
                              className="mt-0.5 shrink-0 text-ink-subtle"
                              aria-hidden="true"
                            />
                            <span>{agenda.location}</span>
                          </p>
                          <p className="mt-1 flex items-center gap-1.5 font-mono text-xs text-ink-subtle tabular-nums">
                            <CalendarBlank
                              size={13}
                              weight="regular"
                              className="shrink-0"
                              aria-hidden="true"
                            />
                            <span>{formatWibShortDate(agenda.startDate)}</span>
                          </p>
                        </div>
                      </article>
                    );
                  })
                ) : (
                  <EmptyState
                    title="Belum Ada Agenda Terdekat"
                    description="Belum ada agenda mendatang yang dijadwalkan saat ini. Pantau terus pengumuman resmi pondok."
                  />
                )}
              </div>
            </div>
          </div>

          <div className="mt-10">
            <ButtonLink href="/warta" variant="secondary" size="md">
              <span>Arsip Warta &amp; Agenda</span>
              <ArrowRight size={16} weight="regular" aria-hidden="true" />
            </ButtonLink>
          </div>
        </Container>
      </section>

      {/* Zone 2.5: Architectural PSB Conversion Band (Deep Forest #133A2C) */}
      <section
        id="cta-psb"
        aria-labelledby="cta-psb-heading"
        className="bg-brand py-20 text-white lg:py-24"
      >
        <Container>
          <div className="max-w-2xl">
            <p className="font-mono text-xs font-medium tracking-[0.08em] text-white/80 uppercase">
              Tahun Ajaran {psb.academicYear}
            </p>
            <h2
              id="cta-psb-heading"
              className="mt-3 font-serif text-3xl font-medium tracking-[-0.02em] text-white md:text-4xl"
            >
              Pendaftaran Santri Baru{" "}
              {psb.isOpen ? "Telah Dibuka" : "Segera Hadir"}
            </h2>
            <p className="mt-4 max-w-[56ch] text-base leading-[1.65] text-white/85">
              {activeWave
                ? `${activeWave.name} (${activeWave.dateRangeLabel}) sedang berlangsung untuk jenjang SMP / Kelas 1 TMI dan MA / Kelas 4 TMI. Biaya pendaftaran ${psb.registrationFeeText}.`
                : psb.summary}
            </p>
            <div className="mt-8">
              <ButtonLink href="/psb" variant="inverse" size="lg">
                <span>Mulai Pendaftaran PSB</span>
                <ArrowRight size={18} weight="regular" aria-hidden="true" />
              </ButtonLink>
            </div>
          </div>
        </Container>
      </section>
    </>
  );
}
