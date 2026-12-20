import type { Metadata } from "next";
import {
  Amiri,
  JetBrains_Mono,
  Newsreader,
  Plus_Jakarta_Sans,
} from "next/font/google";
import type { ReactNode } from "react";
import { getSiteUrl } from "@/shared/config/site";
import "./globals.css";

const newsreader = Newsreader({
  subsets: ["latin"],
  weight: ["400", "500", "600"],
  style: ["normal", "italic"],
  variable: "--font-newsreader",
  display: "swap",
});

const plusJakartaSans = Plus_Jakarta_Sans({
  subsets: ["latin"],
  weight: ["400", "500", "600", "700"],
  variable: "--font-plus-jakarta",
  display: "swap",
});

const amiri = Amiri({
  subsets: ["arabic", "latin"],
  weight: ["400", "700"],
  variable: "--font-amiri",
  display: "swap",
});

const jetBrainsMono = JetBrains_Mono({
  subsets: ["latin"],
  weight: ["400", "500"],
  variable: "--font-jetbrains-mono",
  display: "swap",
});

export const metadata: Metadata = {
  metadataBase: new URL(getSiteUrl()),
  title: {
    default: "Pondok Pesantren Al-Muflihin Cirebon",
    template: "%s · Pondok Pesantren Al-Muflihin",
  },
  description:
    "Profil resmi Pondok Pesantren Al-Muflihin Gebang Ilir, Cirebon. Pendidikan TMI 6 tahun (SMP/MTs dan SMA/MA) bermanhaj Darunnajah dan Gontor.",
  openGraph: {
    type: "website",
    locale: "id_ID",
    siteName: "Pondok Pesantren Al-Muflihin Cirebon",
    title: "Pondok Pesantren Al-Muflihin Cirebon",
    description:
      "Profil resmi Pondok Pesantren Al-Muflihin Gebang Ilir, Cirebon. Pendidikan TMI 6 tahun (SMP/MTs dan SMA/MA) bermanhaj Darunnajah dan Gontor.",
  },
  twitter: {
    card: "summary_large_image",
    title: "Pondok Pesantren Al-Muflihin Cirebon",
    description:
      "Profil resmi Pondok Pesantren Al-Muflihin Gebang Ilir, Cirebon. Pendidikan TMI 6 tahun (SMP/MTs dan SMA/MA) bermanhaj Darunnajah dan Gontor.",
  },
};

export default function RootLayout({
  children,
}: Readonly<{
  children: ReactNode;
}>) {
  return (
    <html
      lang="id"
      className={`${newsreader.variable} ${plusJakartaSans.variable} ${amiri.variable} ${jetBrainsMono.variable}`}
    >
      <body className="min-h-dvh bg-canvas font-sans text-ink antialiased">
        {children}
      </body>
    </html>
  );
}
