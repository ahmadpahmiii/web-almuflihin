import type { ReactNode } from "react";
import { getKontakData } from "@/features/kontak/data/kontakRepository";
import {
  getAnnouncement,
  getProfilPesantren,
} from "@/features/profil/data/profilRepository";
import { LenisProvider } from "@/shared/motion/LenisProvider";
import { AnnouncementBar } from "@/shared/ui/AnnouncementBar";
import { Footer } from "@/shared/ui/Footer";
import { Navbar } from "@/shared/ui/Navbar";

export default async function SiteLayout({
  children,
}: Readonly<{
  children: ReactNode;
}>) {
  const [profil, announcement, kontak] = await Promise.all([
    getProfilPesantren(),
    getAnnouncement(),
    getKontakData(),
  ]);

  return (
    <LenisProvider>
      <a
        href="#main-content"
        className="sr-only focus:not-sr-only focus:fixed focus:top-3 focus:left-3 focus:z-50 focus:rounded-[6px] focus:bg-brand focus:px-4 focus:py-2 focus:text-sm focus:font-medium focus:text-white"
      >
        Langsung ke konten utama
      </a>

      <AnnouncementBar
        isActive={announcement.isActive}
        message={announcement.message}
        ctaLabel={announcement.ctaLabel}
        ctaHref={announcement.ctaHref}
        expiresAt={announcement.expiresAt}
      />

      <Navbar />

      <main id="main-content" className="min-h-[calc(100dvh-72px)]">
        {children}
      </main>

      <Footer
        institutionName={profil.institutionName}
        arabicName={profil.arabicName}
        address={kontak.address}
        phoneDisplay={kontak.phoneDisplay}
        socialLinks={kontak.socialLinks}
      />
    </LenisProvider>
  );
}
