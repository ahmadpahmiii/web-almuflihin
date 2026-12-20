import { CheckCircle } from "@phosphor-icons/react/dist/ssr";
import type { Metadata } from "next";
import { getPendidikanData } from "@/features/pendidikan/data/pendidikanRepository";
import type { SchedulePeriod } from "@/features/pendidikan/domain/types";
import { ExtracurricularFilter } from "@/features/pendidikan/ui/ExtracurricularFilter";
import { ProgramTabs } from "@/features/pendidikan/ui/ProgramTabs";
import { EditorialImageReveal } from "@/shared/motion/EditorialImageReveal";
import { Badge } from "@/shared/ui/Badge";
import { Container } from "@/shared/ui/Container";
import { PlaceholderFrame } from "@/shared/ui/PlaceholderFrame";

export const metadata: Metadata = {
  title: "Pendidikan TMI",
  description:
    "Sistem pendidikan TMI 6 tahun (SMP/MTs dan SMA/MA), 18 program unggulan, ekstrakurikuler, serta jadwal harian santri Pondok Pesantren Al-Muflihin.",
};

const SCHEDULE_PERIODS: readonly SchedulePeriod[] = [
  "Pagi & Ibadah",
  "Akademik & Siang",
  "Sore & Malam",
];

export default async function PendidikanPage() {
  const pendidikan = await getPendidikanData();

  return (
    <>
      {/* 1. Editorial Header */}
      <section className="border-b border-border bg-canvas py-16 lg:py-24">
        <Container>
          <div className="grid grid-cols-1 items-center gap-10 lg:grid-cols-12">
            <div className="lg:col-span-6">
              <p className="font-mono text-xs font-medium tracking-[0.08em] text-brand uppercase">
                Manhaj Darunnajah &amp; Gontor
              </p>
              <h1 className="mt-3 font-serif text-4xl font-medium tracking-[-0.025em] text-ink leading-[1.12] sm:text-5xl">
                {pendidikan.overviewTitle}
              </h1>
              <p className="mt-4 max-w-[58ch] text-base leading-[1.65] text-ink-muted sm:text-lg">
                {pendidikan.overviewSummary}
              </p>
            </div>
            <div className="lg:col-span-6">
              <EditorialImageReveal immediate delay={0.08}>
                <PlaceholderFrame
                  shotId={pendidikan.headerMedia.shotId}
                  aspectRatio={pendidikan.headerMedia.aspectRatio}
                  subject={pendidikan.headerMedia.subject}
                  src={pendidikan.headerMedia.imageUrl}
                  objectPosition={pendidikan.headerMedia.objectPosition}
                  aspectClass="aspect-[16/9]"
                  sizes="(min-width: 1280px) 600px, (min-width: 1024px) 48vw, 94vw"
                  priority
                  variant="stage"
                />
              </EditorialImageReveal>
            </div>
          </div>
        </Container>
      </section>

      {/* 2. Sistem TMI 6 Tahun Timeline */}
      <section
        aria-labelledby="tmi-timeline-heading"
        className="bg-surface py-20 lg:py-28"
      >
        <Container>
          <div className="max-w-2xl">
            <h2
              id="tmi-timeline-heading"
              className="font-serif text-3xl font-medium tracking-[-0.02em] text-ink md:text-4xl"
            >
              Jenjang Pendidikan 6 Tahun
            </h2>
            <p className="mt-4 max-w-[60ch] text-base leading-[1.65] text-ink-muted">
              Alur berjenjang yang memadukan pembinaan ibadah, bahasa asing,
              kitab kuning, dan kurikulum nasional secara seimbang.
            </p>
          </div>

          <div className="mt-12 grid grid-cols-1 gap-6 lg:grid-cols-2">
            {pendidikan.stages.map((stage, index) => (
              <article
                key={stage.id}
                className="flex flex-col rounded-[8px] border border-border bg-canvas p-7 sm:p-8"
              >
                <div className="flex flex-wrap items-center gap-2">
                  <Badge tone="brand">{stage.equivalent}</Badge>
                  <span className="font-mono text-xs text-ink-subtle tabular-nums">
                    Tahap {String(index + 1).padStart(2, "0")} ·{" "}
                    {stage.duration}
                  </span>
                </div>

                <h3 className="mt-4 font-serif text-2xl font-medium text-ink">
                  {stage.level}
                </h3>

                <p className="mt-2 text-xs font-medium text-ink-subtle">
                  Syarat masuk: {stage.entryRequirement}
                </p>

                <p className="mt-4 max-w-[58ch] text-sm leading-[1.65] text-ink-muted sm:text-base">
                  {stage.focus}
                </p>

                <ul className="mt-6 space-y-2.5 border-t border-border pt-5">
                  {stage.highlights.map((item) => (
                    <li
                      key={item}
                      className="flex items-start gap-2.5 text-sm leading-relaxed text-ink"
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
              </article>
            ))}
          </div>
        </Container>
      </section>

      {/* 3. 18 Program Unggulan (Categorized Tabs) */}
      <section
        aria-labelledby="program-unggulan-heading"
        className="border-t border-border bg-canvas py-20 lg:py-28"
      >
        <Container>
          <div className="max-w-2xl">
            <h2
              id="program-unggulan-heading"
              className="font-serif text-3xl font-medium tracking-[-0.02em] text-ink md:text-4xl"
            >
              18 Program Unggulan
            </h2>
            <p className="mt-4 max-w-[60ch] text-base leading-[1.65] text-ink-muted">
              Dikelompokkan ke dalam empat rumpun pembinaan utama agar calon
              wali santri mudah meninjau fokus pendidikan secara menyeluruh.
            </p>
          </div>

          <div className="mt-10">
            <ProgramTabs programs={pendidikan.featuredPrograms} />
          </div>
        </Container>
      </section>

      {/* 4. Ekstrakurikuler & Kegiatan Mingguan */}
      <section
        aria-labelledby="ekskul-heading"
        className="border-t border-border bg-surface py-20 lg:py-28"
      >
        <Container>
          <div className="max-w-2xl">
            <h2
              id="ekskul-heading"
              className="font-serif text-3xl font-medium tracking-[-0.02em] text-ink md:text-4xl"
            >
              Ekstrakurikuler &amp; Kegiatan Mingguan
            </h2>
            <p className="mt-4 max-w-[60ch] text-base leading-[1.65] text-ink-muted">
              Wadah pengembangan bakat kepemimpinan, olahraga, beladiri, seni
              Islami, serta jurnalistik santri di luar jam kelas formal.
            </p>
          </div>

          <div className="mt-10">
            <ExtracurricularFilter items={pendidikan.extracurriculars} />
          </div>
        </Container>
      </section>

      {/* 5. Jadwal Harian Santri (3 grouped blocks) */}
      <section
        aria-labelledby="jadwal-harian-heading"
        className="border-t border-border bg-canvas py-20 lg:py-28"
      >
        <Container>
          <div className="max-w-2xl">
            <h2
              id="jadwal-harian-heading"
              className="font-serif text-3xl font-medium tracking-[-0.02em] text-ink md:text-4xl"
            >
              Jadwal Harian Santri
            </h2>
            <p className="mt-4 max-w-[60ch] text-base leading-[1.65] text-ink-muted">
              Seluruh aktivitas harian dari pukul 04.00 WIB hingga 22.00 WIB
              tertata rapi untuk menumbuhkan disiplin dan keseimbangan jasmani
              maupun rohani.
            </p>
          </div>

          <div className="mt-12 grid grid-cols-1 gap-6 lg:grid-cols-3">
            {SCHEDULE_PERIODS.map((period) => {
              const items = pendidikan.dailySchedule.filter(
                (entry) => entry.period === period,
              );
              return (
                <section
                  key={period}
                  className="rounded-[8px] border border-border bg-surface p-6"
                >
                  <h3 className="border-b border-border pb-3 font-serif text-xl font-medium text-ink">
                    {period}
                  </h3>
                  <ul className="mt-5 space-y-4">
                    {items.map((entry) => (
                      <li key={entry.time} className="space-y-1">
                        <span className="inline-block rounded-[4px] bg-brand-soft px-2 py-0.5 font-mono text-xs font-medium text-brand tabular-nums">
                          {entry.time}
                        </span>
                        <p className="text-sm leading-relaxed text-ink">
                          {entry.activity}
                        </p>
                        {entry.note ? (
                          <p className="text-xs text-ink-subtle">
                            {entry.note}
                          </p>
                        ) : null}
                      </li>
                    ))}
                  </ul>
                </section>
              );
            })}
          </div>
        </Container>
      </section>
    </>
  );
}
