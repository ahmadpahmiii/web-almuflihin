import type { Metadata } from "next";
import {
  getAllAgenda,
  getAllWarta,
} from "@/features/warta/data/wartaRepository";
import { AgendaList } from "@/features/warta/ui/AgendaList";
import { WartaListClient } from "@/features/warta/ui/WartaListClient";
import { Container } from "@/shared/ui/Container";

export const metadata: Metadata = {
  title: "Warta & Agenda",
  description:
    "Berita resmi kegiatan santri, pengumuman akademik TMI, serta kalender agenda Pondok Pesantren Al-Muflihin Cirebon.",
};

export default async function WartaPage() {
  const [articles, agenda] = await Promise.all([getAllWarta(), getAllAgenda()]);

  return (
    <>
      <section className="border-b border-border bg-canvas py-16 lg:py-24">
        <Container>
          <div className="max-w-3xl">
            <h1 className="font-serif text-4xl font-medium tracking-[-0.025em] text-ink leading-[1.12] sm:text-5xl">
              Warta &amp; Agenda
            </h1>
            <p className="mt-4 max-w-[60ch] text-base leading-[1.65] text-ink-muted sm:text-lg">
              Liputan kegiatan pesantren, pengumuman resmi, serta jadwal acara
              yang otomatis dipisahkan menurut waktu Indonesia Barat (WIB).
            </p>
          </div>
        </Container>
      </section>

      <section
        aria-labelledby="warta-section-heading"
        className="bg-canvas py-16 lg:py-24"
      >
        <Container>
          <h2
            id="warta-section-heading"
            className="mb-6 font-serif text-3xl font-medium tracking-[-0.02em] text-ink"
          >
            Warta Pesantren
          </h2>
          <WartaListClient articles={articles} />
        </Container>
      </section>

      <section
        aria-labelledby="agenda-section-heading"
        className="border-t border-border bg-surface py-16 lg:py-24"
      >
        <Container>
          <div className="mb-10 max-w-2xl">
            <h2
              id="agenda-section-heading"
              className="font-serif text-3xl font-medium tracking-[-0.02em] text-ink"
            >
              Kalender Kegiatan &amp; Agenda
            </h2>
            <p className="mt-3 max-w-[60ch] text-base leading-[1.65] text-ink-muted">
              Agenda terdekat ditampilkan di bagian atas berdasarkan tanggal
              pelaksanaan WIB, diikuti arsip kegiatan yang telah selesai.
            </p>
          </div>
          <AgendaList items={agenda} />
        </Container>
      </section>
    </>
  );
}
