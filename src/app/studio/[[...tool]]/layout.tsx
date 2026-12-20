import type { Metadata } from "next";
import {
  NextStudioLayout,
  metadata as studioMetadata,
} from "next-sanity/studio";
import type { ReactNode } from "react";

export const metadata: Metadata = {
  ...studioMetadata,
  title: "Studio CMS · Pondok Pesantren Al-Muflihin",
  robots: {
    index: false,
    follow: false,
  },
};

export default function StudioLayout({
  children,
}: Readonly<{
  children: ReactNode;
}>) {
  return <NextStudioLayout>{children}</NextStudioLayout>;
}
