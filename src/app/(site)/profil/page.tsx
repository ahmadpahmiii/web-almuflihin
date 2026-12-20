import type { Metadata } from "next";
import { getProfilPesantren } from "@/features/profil/data/profilRepository";
import { EditorialImageReveal } from "@/shared/motion/EditorialImageReveal";
import { ParallaxPhoto } from "@/shared/motion/ParallaxPhoto";
import { Reveal } from "@/shared/motion/Reveal";
import { Container } from "@/shared/ui/Container";
import { PlaceholderFrame } from "@/shared/ui/PlaceholderFrame";

export const metadata: Metadata = {
  title: "Profil & Manhaj",
  description:
    "Sejarah, manhaj Darunnajah dan Gontor, visi, misi, Panca Jiwa, motto pondok, serta fasilitas Pondok Pesantren Al-Muflihin Cirebon.",
};

export default async function ProfilPage() {
  const profil = await getProfilPesantren();

  return (
    <>
      {/* 1. Editorial Page Header (vertical stack) */}
      <section className="border-b border-border bg-canvas py-16 lg:py-24">
        <Container>
          <div className="max-w-3xl">
            <p
              dir="rtl"
              lang="ar"
              className="text-left font-arabic text-xl text-brand sm:text-2xl"
            >
              {profil.arabicName}
            </p>
            <h1 className="mt-3 font-serif text-4xl font-medium tracking-[-0.025em] text-ink leading-[1.12] sm:text-5xl">
              Profil Pondok Pesantren Al-Muflihin
            </h1>
            <p className="mt-4 max-w-[62ch] text-base leading-[1.65] text-ink-muted sm:text-lg">
              {profil.tagline}
            </p>
          </div>
        </Container>
      </section>

      {/* 2. Sejarah & Manhaj Darunnajah dan Gontor */}
      <section
        aria-labelledby="sejarah-heading"
        className="bg-surface py-20 lg:py-28"
      >
        <Container>
          <div className="grid grid-cols-1 items-start gap-12 lg:grid-cols-12">
            <div className="lg:col-span-6">
              <Reveal>
                <p className="font-mono text-xs font-medium tracking-[0.08em] text-brand uppercase">
                  Sejak {profil.foundedYear}
                </p>
                <h2
                  id="sejarah-heading"
                  className="mt-3 font-serif text-3xl font-medium tracking-[-0.02em] text-ink md:text-4xl"
                >
                  {profil.historyTitle}
                </h2>
                <div className="mt-6 max-w-[65ch] space-y-5 text-base leading-[1.7] text-ink-muted">
                  {profil.historyParagraphs.map((paragraph) => (
                    <p key={paragraph.slice(0, 32)}>{paragraph}</p>
                  ))}
                </div>
              </Reveal>
            </div>

            <div className="lg:col-span-6 lg:sticky lg:top-24">
              <ParallaxPhoto amplitudePercent={3.5}>
                <PlaceholderFrame
                  shotId={profil.historyMedia.shotId}
                  aspectRatio={profil.historyMedia.aspectRatio}
                  subject={profil.historyMedia.subject}
                  src={profil.historyMedia.imageUrl}
                  objectPosition={profil.historyMedia.objectPosition}
                  aspectClass="aspect-[16/10]"
                  sizes="(min-width: 1280px) 600px, (min-width: 1024px) 48vw, 94vw"
                  priority
                  variant="stage"
                  frameless
                />
              </ParallaxPhoto>
            </div>
          </div>
        </Container>
      </section>

      {/* 3. Visi & Misi (clean numbered architectural list) */}
      <section
        aria-labelledby="visi-misi-heading"
        className="border-t border-border bg-canvas py-20 lg:py-28"
      >
        <Container>
          <div className="max-w-3xl">
            <h2
              id="visi-misi-heading"
              className="font-serif text-3xl font-medium tracking-[-0.02em] text-ink md:text-4xl"
            >
              Visi &amp; Misi
            </h2>
            <blockquote className="mt-6 rounded-[8px] border border-border bg-surface p-6 font-serif text-xl font-medium leading-relaxed text-brand sm:p-8 sm:text-2xl">
              &ldquo;{profil.vision}&rdquo;
            </blockquote>
          </div>

          <ol className="mt-10 grid grid-cols-1 gap-4 md:grid-cols-2">
            {profil.missions.map((mission, index) => (
              <li
                key={mission.slice(0, 28)}
                className="flex gap-4 rounded-[8px] border border-border bg-surface p-6"
              >
                <span className="font-mono text-sm font-medium text-brand tabular-nums">
                  {String(index + 1).padStart(2, "0")}
                </span>
                <p className="text-sm leading-[1.65] text-ink sm:text-base">
                  {mission}
                </p>
              </li>
            ))}
          </ol>
        </Container>
      </section>

      {/* 4. Panca Jiwa & 4 Motto Pondok */}
      <section
        aria-labelledby="nilai-pondok-heading"
        className="border-t border-border bg-surface py-20 lg:py-28"
      >
        <Container>
          <div className="max-w-2xl">
            <h2
              id="nilai-pondok-heading"
              className="font-serif text-3xl font-medium tracking-[-0.02em] text-ink md:text-4xl"
            >
              Panca Jiwa &amp; Motto Pondok
            </h2>
            <p className="mt-4 max-w-[60ch] text-base leading-[1.65] text-ink-muted">
              Lima jiwa pesantren dan empat motto hidup yang menjiwai seluruh
              interaksi pendidikan selama 24 jam di asrama maupun di kelas.
            </p>
          </div>

          {/* Panca Jiwa (5 items) */}
          <div className="mt-12">
            <h3 className="font-serif text-xl font-medium text-ink">
              Panca Jiwa Pesantren
            </h3>
            <div className="mt-5 grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-5">
              {profil.pancaJiwa.map((jiwa, index) => (
                <article
                  key={jiwa.title}
                  className="rounded-[8px] border border-border bg-canvas p-5"
                >
                  <span className="font-mono text-xs font-medium text-brand tabular-nums">
                    {String(index + 1).padStart(2, "0")}
                  </span>
                  <h4 className="mt-2 font-serif text-lg font-medium text-ink">
                    {jiwa.title}
                  </h4>
                  <p className="mt-2 text-sm leading-relaxed text-ink-muted">
                    {jiwa.description}
                  </p>
                </article>
              ))}
            </div>
          </div>

          {/* 4 Motto Pondok (2x2 flat hairline grid with English subtitles) */}
          <div className="mt-14">
            <h3 className="font-serif text-xl font-medium text-ink">
              Empat Motto Pondok
            </h3>
            <div className="mt-5 overflow-hidden rounded-[8px] border border-border bg-canvas">
              <div className="grid grid-cols-1 md:grid-cols-2">
                {profil.mottos.map((motto, index) => (
                  <article
                    key={motto.idTitle}
                    className={`p-7 sm:p-8 ${
                      index % 2 === 1 ? "md:border-l md:border-border" : ""
                    } ${index >= 2 ? "border-t border-border" : index === 1 ? "border-t border-border md:border-t-0" : ""}`}
                  >
                    <p className="font-mono text-xs text-brand">
                      {motto.enSubtitle}
                    </p>
                    <h4 className="mt-2 font-serif text-2xl font-medium text-ink">
                      {motto.idTitle}
                    </h4>
                    <p className="mt-2.5 max-w-[46ch] text-sm leading-[1.65] text-ink-muted sm:text-base">
                      {motto.description}
                    </p>
                  </article>
                ))}
              </div>
            </div>
          </div>
        </Container>
      </section>

      {/* 5. Pengasuh & Fasilitas Pondok */}
      <section
        aria-labelledby="pengasuh-fasilitas-heading"
        className="border-t border-border bg-canvas py-20 lg:py-28"
      >
        <Container>
          <div className="max-w-2xl">
            <h2
              id="pengasuh-fasilitas-heading"
              className="font-serif text-3xl font-medium tracking-[-0.02em] text-ink md:text-4xl"
            >
              Pengasuh &amp; Fasilitas Pondok
            </h2>
            <p className="mt-4 max-w-[60ch] text-base leading-[1.65] text-ink-muted">
              Kepemimpinan pengasuhan bersama jajaran dewan asatidz didukung
              sarana belajar, ibadah, dan hunian santri yang tertib.
            </p>
          </div>

          {/* Leadership */}
          <div className="mt-10 space-y-6">
            {profil.leadership.map((member) => (
              <article
                key={member.name}
                className="grid grid-cols-1 items-center gap-8 rounded-[8px] border border-border bg-surface p-6 sm:p-8 lg:grid-cols-12"
              >
                <div className="mx-auto w-full max-w-[280px] lg:col-span-4 lg:max-w-none">
                  <EditorialImageReveal>
                    <PlaceholderFrame
                      shotId={member.media.shotId}
                      aspectRatio={member.media.aspectRatio}
                      subject={member.media.subject}
                      src={member.media.imageUrl}
                      objectPosition={member.media.objectPosition}
                      aspectClass="aspect-[3/4]"
                      sizes="(min-width: 1280px) 360px, (min-width: 1024px) 30vw, 280px"
                    />
                  </EditorialImageReveal>
                </div>
                <div className="lg:col-span-8">
                  <p className="font-mono text-xs text-brand">{member.role}</p>
                  <h3 className="mt-2 font-serif text-2xl font-medium text-ink sm:text-3xl">
                    {member.name}
                  </h3>
                  <p className="mt-4 max-w-[60ch] text-base leading-[1.7] text-ink-muted">
                    {member.bio}
                  </p>
                </div>
              </article>
            ))}
          </div>

          {/* Facilities */}
          <div className="mt-12 grid grid-cols-1 gap-6 md:grid-cols-3">
            {profil.facilities.map((facility) => (
              <article
                key={facility.id}
                className="group flex flex-col rounded-[8px] border border-border bg-surface p-5 transition-colors duration-200 hover:border-border-strong"
              >
                <PlaceholderFrame
                  shotId={facility.media.shotId}
                  aspectRatio={facility.media.aspectRatio}
                  subject={facility.media.subject}
                  src={facility.media.imageUrl}
                  objectPosition={facility.media.objectPosition}
                  aspectClass="aspect-[4/3]"
                  hoverZoom
                />
                <h3 className="mt-5 font-serif text-xl font-medium text-ink">
                  {facility.name}
                </h3>
                <p className="mt-2 text-sm leading-[1.65] text-ink-muted">
                  {facility.description}
                </p>
              </article>
            ))}
          </div>
        </Container>
      </section>
    </>
  );
}
