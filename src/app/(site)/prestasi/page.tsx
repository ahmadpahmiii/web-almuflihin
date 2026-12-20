import type { Metadata } from "next";
import { getAllPrestasi } from "@/features/prestasi/data/prestasiRepository";
import { PrestasiGalleryClient } from "@/features/prestasi/ui/PrestasiGalleryClient";
import { Container } from "@/shared/ui/Container";

export const metadata: Metadata = {
  title: "Prestasi",
  description:
    "Arsip prestasi santri dan dewan asatidz Pondok Pesantren Al-Muflihin Cirebon di tingkat kabupaten, provinsi, hingga nasional.",
};

export default async function PrestasiPage() {
  const prestasi = await getAllPrestasi();

  return (
    <>
      <section className="border-b border-border bg-canvas py-16 lg:py-24">
        <Container>
          <div className="max-w-3xl">
            <h1 className="font-serif text-4xl font-medium tracking-[-0.025em] text-ink leading-[1.12] sm:text-5xl">
              Prestasi Santri &amp; Guru
            </h1>
            <p className="mt-4 max-w-[60ch] text-base leading-[1.65] text-ink-muted sm:text-lg">
              Rekam jejak capaian akademik, Al-Qur&apos;an, olahraga, dan
              inovasi pembelajaran Pondok Pesantren Al-Muflihin.
            </p>
          </div>
        </Container>
      </section>

      <section className="bg-canvas py-16 lg:py-24">
        <Container>
          <PrestasiGalleryClient items={prestasi} />
        </Container>
      </section>
    </>
  );
}
