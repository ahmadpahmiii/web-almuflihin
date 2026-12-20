import type { Metadata } from "next";
import type { ReactNode } from "react";

export const metadata: Metadata = {
  title: {
    default: "Panel CMS Admin",
    template: "%s · Admin Al-Muflihin",
  },
  description:
    "Panel pengelolaan konten resmi Pondok Pesantren Al-Muflihin Cirebon.",
  robots: {
    index: false,
    follow: false,
  },
};

export default function AdminRootLayout({
  children,
}: Readonly<{
  children: ReactNode;
}>) {
  return <div className="min-h-dvh bg-canvas text-ink">{children}</div>;
}
