import type { Metadata } from "next";
import { getGaleriData } from "@/features/galeri/data/galeriRepository";
import { GaleriGridClient } from "@/features/galeri/ui/GaleriGridClient";
import { YouTubePosterFacade } from "@/features/galeri/ui/YouTubePosterFacade";
import { Container } from "@/shared/ui/Container";

export const metadata: Metadata = {
  title: "Galeri",
  description:
    "Dokumentasi foto kegiatan kampus, akademik TMI, prestasi santri, serta video resmi Pondok Pesantren Al-Muflihin Cirebon.",
};

export default async function GaleriPage() {
  const galeri = await getGaleriData();

  return (
    <>
      <section className="border-b border-border bg-canvas py-16 lg:py-24">
        <Container>
          <div className="max-w-3xl">
            <h1 className="font-serif text-4xl font-medium tracking-[-0.025em] text-ink leading-[1.12] sm:text-5xl">
              Galeri Foto &amp; Video
            </h1>
            <p className="mt-4 max-w-[60ch] text-base leading-[1.65] text-ink-muted sm:text-lg">
              Rekam jejak visual keseharian santri, sarana pendidikan, dan momen
              kebersamaan di Pondok Pesantren Al-Muflihin Cirebon.
            </p>
          </div>
        </Container>
      </section>

      <section
        aria-labelledby="galeri-foto-heading"
        className="bg-canvas py-16 lg:py-24"
      >
        <Container>
          <h2
            id="galeri-foto-heading"
            className="mb-6 font-serif text-3xl font-medium tracking-[-0.02em] text-ink"
          >
            Album Foto Kegiatan
          </h2>
          <GaleriGridClient photos={galeri.photos} />
        </Container>
      </section>

      <section
        aria-labelledby="galeri-video-heading"
        className="border-t border-border bg-surface py-16 lg:py-24"
      >
        <Container>
          <div className="mb-10 max-w-2xl">
            <h2
              id="galeri-video-heading"
              className="font-serif text-3xl font-medium tracking-[-0.02em] text-ink"
            >
              Video Dokumentasi
            </h2>
            <p className="mt-3 max-w-[60ch] text-base leading-[1.65] text-ink-muted">
              Pemutar video YouTube hanya dimuat setelah Anda menekan tombol
              putar agar halaman tetap ringan diakses lewat jaringan seluler.
            </p>
          </div>

          <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
            {galeri.videos.map((video) => (
              <YouTubePosterFacade key={video.id} video={video} />
            ))}
          </div>
        </Container>
      </section>
    </>
  );
}
