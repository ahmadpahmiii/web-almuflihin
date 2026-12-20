import Link from "next/link";
import { getPublicSanityEnv, isSanityConfigured } from "@/shared/config/env";
import { StudioClient } from "./StudioClient";

export { viewport } from "next-sanity/studio";

export const dynamic = "force-dynamic";

export default function StudioPage() {
  const publicEnv = getPublicSanityEnv();

  if (!isSanityConfigured(publicEnv)) {
    return (
      <main className="flex min-h-dvh items-center justify-center bg-canvas px-4 py-16 text-ink">
        <div className="w-full max-w-xl rounded-[8px] border border-border bg-surface p-8 sm:p-10">
          <p className="font-mono text-xs font-medium tracking-[0.08em] text-brand uppercase">
            Sanity CMS Belum Terhubung
          </p>
          <h1 className="mt-3 font-serif text-3xl font-medium tracking-[-0.02em] text-ink">
            Studio CMS Menunggu Konfigurasi
          </h1>
          <p className="mt-4 text-sm leading-[1.65] text-ink-muted sm:text-base">
            Variabel lingkungan{" "}
            <code className="rounded-[4px] border border-border bg-surface-subtle px-1.5 py-0.5 font-mono text-xs text-ink">
              NEXT_PUBLIC_SANITY_PROJECT_ID
            </code>{" "}
            belum diatur pada deployment ini. Selama belum terhubung, seluruh
            halaman publik tetap berjalan normal menggunakan data bawaan yang
            terstruktur.
          </p>

          <div className="mt-6 rounded-[6px] border border-border bg-canvas p-4">
            <p className="text-xs font-semibold text-ink">
              Langkah Aktivasi untuk Administrator:
            </p>
            <ol className="mt-2.5 list-decimal space-y-1.5 pl-4 text-xs leading-relaxed text-ink-muted">
              <li>
                Tambahkan{" "}
                <code className="font-mono text-ink">
                  NEXT_PUBLIC_SANITY_PROJECT_ID
                </code>{" "}
                dan{" "}
                <code className="font-mono text-ink">
                  NEXT_PUBLIC_SANITY_DATASET
                </code>{" "}
                (bawaan:{" "}
                <code className="font-mono text-ink">
                  {publicEnv.NEXT_PUBLIC_SANITY_DATASET}
                </code>
                ) pada Environment Variables Vercel atau{" "}
                <code className="font-mono text-ink">.env.local</code>.
              </li>
              <li>
                Tambahkan{" "}
                <code className="font-mono text-ink">
                  SANITY_REVALIDATE_SECRET
                </code>{" "}
                untuk mengaktifkan pembaruan otomatis On-Demand ISR.
              </li>
              <li>
                Muat ulang halaman ini setelah deploy selesai untuk membuka
                ruang kerja Studio CMS.
              </li>
            </ol>
          </div>

          <div className="mt-7">
            <Link
              href="/"
              className="inline-flex min-h-10 items-center justify-center rounded-[6px] bg-brand px-4 text-sm font-medium text-white transition-colors hover:bg-brand-hover active:scale-[0.98]"
            >
              Kembali ke Beranda
            </Link>
          </div>
        </div>
      </main>
    );
  }

  return <StudioClient />;
}
