import {
  ArrowRight,
  CalendarBlank,
  MapPin,
  Trophy,
} from "@phosphor-icons/react/dist/ssr";
import Link from "next/link";
import { getBentoPillars } from "@/features/pendidikan/data/pendidikanRepository";
import { getFeaturedPrestasi } from "@/features/prestasi/data/prestasiRepository";
import { getProfilPesantren } from "@/features/profil/data/profilRepository";
import { CampusWalkthroughStory } from "@/features/profil/ui/CampusWalkthroughStory";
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
import { EditorialImageReveal } from "@/shared/motion/EditorialImageReveal";
import { HeroEntranceItem } from "@/shared/motion/HeroEntrance";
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
      {/* 1. Asymmetric Split Hero */}
      <section
        aria-labelledby="hero-heading"
        className="flex min-h-[calc(100dvh-72px)] items-start bg-canvas pt-10 pb-14 lg:items-center lg:pt-8 lg:pb-24"
      >
        <Container>
          <div className="grid grid-cols-1 items-center gap-10 lg:grid-cols-12 lg:gap-12">
            <div className="lg:col-span-6">
              <HeroEntranceItem delay={0}>
                <p
                  dir="rtl"
                  lang="ar"
                  className="text-left font-arabic text-xl leading-relaxed text-brand sm:text-2xl"
                >
                  {profil.arabicGreeting}
                </p>
              </HeroEntranceItem>

              <HeroEntranceItem delay={0.07}>
                <h1
                  id="hero-heading"
                  className="mt-4 font-serif text-[2rem] font-medium tracking-[-0.025em] text-ink leading-[1.15] sm:text-5xl lg:text-[3rem] xl:text-[3.5rem]"
                >
                  Generasi Shalih,
                  <br />
                  <span className="inline-block pb-1 italic leading-[1.15] text-brand">
                    Cerdas
                  </span>{" "}
                  &amp; Berprestasi
                </h1>
              </HeroEntranceItem>

              <HeroEntranceItem delay={0.14}>
                <p className="mt-5 max-w-[48ch] text-base leading-[1.65] text-ink-muted sm:text-lg">
                  Pendidikan berasrama TMI 6 tahun bermanhaj Darunnajah dan
                  Gontor di Cirebon: ilmu agama, bahasa aktif, dan karakter
                  mandiri.
                </p>
              </HeroEntranceItem>

              <HeroEntranceItem delay={0.21}>
                <div className="mt-8 flex flex-wrap items-center gap-3">
                  <ButtonLink
                    href="/psb"
                    variant="primary"
                    size="lg"
                    className="group"
                  >
                    <span>Daftar PSB</span>
                    <ArrowRight
                      size={18}
                      weight="regular"
                      aria-hidden="true"
                      className="transition-transform duration-200 group-hover:translate-x-1"
                    />
                  </ButtonLink>
                  <ButtonLink href="/profil" variant="secondary" size="lg">
                    Jelajahi Profil
                  </ButtonLink>
                </div>
              </HeroEntranceItem>
            </div>

            <div className="lg:col-span-6">
              <EditorialImageReveal immediate delay={0.1}>
                <PlaceholderFrame
                  shotId={profil.heroMedia.shotId}
                  aspectRatio={profil.heroMedia.aspectRatio}
                  subject={profil.heroMedia.subject}
                  aspectClass="aspect-[4/3]"
                  sizes="(min-width: 1024px) 50vw, 100vw"
                  priority
                  variant="stage"
                />
              </EditorialImageReveal>
            </div>
          </div>
        </Container>
      </section>

      {/* 2. Inline Typographic Metric Band */}
      <section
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

      {/* 3. Signature Scroll-Scrubbed 24-Hour Campus Walkthrough */}
      <CampusWalkthroughStory
        title={profil.walkthroughTitle}
        subtitle={profil.walkthroughSubtitle}
        chapters={profil.walkthroughChapters}
      />

      {/* 4. Asymmetric Bento Grid: Pendidikan TMI */}
      <section
        aria-labelledby="bento-pendidikan-heading"
        className="bg-surface py-20 lg:py-28"
      >
        <Container>
          <Reveal>
            <div className="max-w-2xl">
              <p className="font-mono text-xs font-medium tracking-[0.08em] text-brand uppercase">
                Kurikulum Terpadu
              </p>
              <h2
                id="bento-pendidikan-heading"
                className="mt-3 font-serif text-3xl font-medium tracking-[-0.02em] text-ink md:text-4xl"
              >
                Pilar Pendidikan TMI 6 Tahun
              </h2>
              <p className="mt-4 max-w-[60ch] text-base leading-[1.65] text-ink-muted">
                Seluruh aktivitas belajar formal dan pembinaan asrama dirancang
                saling menguatkan untuk mencetak santri berilmu luas dan
                berakhlak mulia.
              </p>
            </div>
          </Reveal>

          <div className="mt-12 grid grid-cols-1 gap-6 lg:grid-cols-12">
            {bentoPillars.map((pillar, index) => {
              const spanClass =
                index === 0
                  ? "lg:col-span-7"
                  : index === 1
                    ? "lg:col-span-5"
                    : "lg:col-span-6";

              return (
                <Reveal
                  key={pillar.id}
                  delay={index * 0.05}
                  className={spanClass}
                >
                  <article className="group flex h-full flex-col rounded-[8px] border border-border bg-canvas p-6 transition-colors duration-200 hover:border-border-strong sm:p-7">
                    {pillar.media ? (
                      <EditorialImageReveal
                        delay={index * 0.06}
                        className="mb-6"
                      >
                        <PlaceholderFrame
                          shotId={pillar.media.shotId}
                          aspectRatio={pillar.media.aspectRatio}
                          subject={pillar.media.subject}
                          aspectClass={
                            index === 0 ? "aspect-[16/9]" : "aspect-[4/3]"
                          }
                          hoverZoom
                        />
                      </EditorialImageReveal>
                    ) : null}

                    <div className="flex flex-1 flex-col">
                      <p className="font-mono text-xs font-medium text-brand">
                        {pillar.highlight}
                      </p>
                      <h3 className="mt-2.5 font-serif text-2xl font-medium tracking-[-0.015em] text-ink">
                        {pillar.title}
                      </h3>
                      <p className="mt-2.5 max-w-[54ch] text-sm leading-[1.65] text-ink-muted sm:text-base">
                        {pillar.description}
                      </p>
                    </div>
                  </article>
                </Reveal>
              );
            })}
          </div>

          <div className="mt-10">
            <ButtonLink
              href="/pendidikan"
              variant="secondary"
              size="md"
              className="group"
            >
              <span>Lihat Kurikulum TMI</span>
              <ArrowRight
                size={16}
                weight="regular"
                aria-hidden="true"
                className="transition-transform duration-200 group-hover:translate-x-1"
              />
            </ButtonLink>
          </div>
        </Container>
      </section>

      {/* 5. Editorial Horizontal List: Prestasi Terbaru */}
      <section
        aria-labelledby="prestasi-heading"
        className="border-t border-border bg-canvas py-20 lg:py-28"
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

          <div className="mt-12 grid grid-cols-1 gap-6 md:grid-cols-3">
            {featuredPrestasi.map((item, index) => (
              <Reveal key={item.id} delay={index * 0.05}>
                <article className="group flex h-full flex-col rounded-[8px] border border-border bg-surface p-5 transition-colors duration-200 hover:border-border-strong">
                  <PlaceholderFrame
                    shotId={item.media.shotId}
                    aspectRatio={item.media.aspectRatio}
                    subject={item.media.subject}
                    aspectClass="aspect-[4/3]"
                    hoverZoom
                  />

                  <div className="mt-5 flex flex-wrap items-center gap-2">
                    <Badge tone="brand">{item.level}</Badge>
                    <span className="font-mono text-xs text-ink-subtle tabular-nums">
                      {formatWibShortDate(item.achievedAt)}
                    </span>
                  </div>

                  <h3 className="mt-3 font-serif text-xl font-medium leading-snug tracking-[-0.015em] text-ink">
                    {item.title}
                  </h3>

                  <p className="mt-2 flex items-start gap-2 text-sm text-ink-muted">
                    <Trophy
                      size={16}
                      weight="regular"
                      className="mt-0.5 shrink-0 text-brand"
                      aria-hidden="true"
                    />
                    <span>{item.recipientName}</span>
                  </p>

                  <p className="mt-1 text-xs text-ink-subtle">
                    {item.eventName} · {item.location}
                  </p>
                </article>
              </Reveal>
            ))}
          </div>

          <div className="mt-10">
            <ButtonLink href="/prestasi" variant="secondary" size="md">
              <span>Semua Prestasi</span>
              <ArrowRight size={16} weight="regular" aria-hidden="true" />
            </ButtonLink>
          </div>
        </Container>
      </section>

      {/* 6. Split Feed: Warta Terbaru (7 cols) + Agenda Terdekat (5 cols) */}
      <section
        aria-labelledby="warta-agenda-heading"
        className="border-t border-border bg-surface py-20 lg:py-28"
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
                    className="group grid grid-cols-1 gap-5 rounded-[8px] border border-border bg-canvas p-4 transition-colors duration-200 hover:border-border-strong sm:grid-cols-12 sm:items-center sm:p-5"
                  >
                    <div className="sm:col-span-5">
                      <Link href={`/warta/${article.slug}`} className="block">
                        <PlaceholderFrame
                          shotId={article.coverMedia.shotId}
                          aspectRatio={article.coverMedia.aspectRatio}
                          subject={article.coverMedia.subject}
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
                        className="flex gap-4 rounded-[8px] border border-border bg-canvas p-4"
                      >
                        <div className="flex h-16 w-16 shrink-0 flex-col items-center justify-center rounded-[6px] border border-border bg-surface text-center">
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

      {/* 7. Architectural PSB Conversion Band (Deep Forest #133A2C) */}
      <section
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
