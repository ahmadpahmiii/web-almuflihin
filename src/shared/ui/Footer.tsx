import {
  FacebookLogo,
  InstagramLogo,
  MapPin,
  Phone,
  TiktokLogo,
  WhatsappLogo,
  YoutubeLogo,
} from "@phosphor-icons/react/dist/ssr";
import Link from "next/link";
import { ButtonLink } from "./Button";
import { Container } from "./Container";

export interface FooterSocialItem {
  platform: "instagram" | "youtube" | "tiktok" | "facebook" | "whatsapp";
  label: string;
  handle: string;
  url: string;
}

export interface FooterProps {
  institutionName: string;
  arabicName: string;
  address: string;
  phoneDisplay: string;
  socialLinks: readonly FooterSocialItem[];
}

const FOOTER_NAV = [
  { label: "Profil", href: "/profil" },
  { label: "Pendidikan", href: "/pendidikan" },
  { label: "Prestasi", href: "/prestasi" },
  { label: "Warta", href: "/warta" },
  { label: "Galeri", href: "/galeri" },
  { label: "Kontak", href: "/kontak" },
] as const;

function SocialIcon({ platform }: { platform: FooterSocialItem["platform"] }) {
  switch (platform) {
    case "instagram":
      return <InstagramLogo size={18} weight="regular" aria-hidden="true" />;
    case "youtube":
      return <YoutubeLogo size={18} weight="regular" aria-hidden="true" />;
    case "tiktok":
      return <TiktokLogo size={18} weight="regular" aria-hidden="true" />;
    case "facebook":
      return <FacebookLogo size={18} weight="regular" aria-hidden="true" />;
    case "whatsapp":
      return <WhatsappLogo size={18} weight="regular" aria-hidden="true" />;
  }
}

export function Footer({
  institutionName,
  arabicName,
  address,
  phoneDisplay,
  socialLinks,
}: FooterProps) {
  return (
    <footer className="border-t border-white/15 bg-brand text-white">
      <Container className="py-16 lg:py-20">
        <div className="grid grid-cols-1 gap-12 lg:grid-cols-12">
          {/* Brand & Identity */}
          <div className="lg:col-span-5">
            <div className="flex items-center gap-3.5">
              <span
                title="BRAND-01: Logo Pondok Pesantren Al-Muflihin"
                aria-hidden="true"
                className="flex h-10 w-10 shrink-0 items-center justify-center rounded-[6px] border border-white/25 bg-white/10 font-serif text-base font-semibold text-white"
              >
                AM
              </span>
              <div>
                <p className="font-serif text-xl font-medium tracking-[-0.015em] text-white">
                  {institutionName}
                </p>
                <p
                  dir="rtl"
                  lang="ar"
                  className="text-left font-arabic text-base text-white/85"
                >
                  {arabicName}
                </p>
              </div>
            </div>

            <div className="mt-6 space-y-3 text-sm leading-relaxed text-white/80">
              <p className="flex items-start gap-2.5">
                <MapPin
                  size={18}
                  weight="regular"
                  className="mt-0.5 shrink-0 text-white/75"
                  aria-hidden="true"
                />
                <span>{address}</span>
              </p>
              <p className="flex items-center gap-2.5 tabular-nums">
                <Phone
                  size={18}
                  weight="regular"
                  className="shrink-0 text-white/75"
                  aria-hidden="true"
                />
                <span>Sekretariat PSB: {phoneDisplay}</span>
              </p>
            </div>
          </div>

          {/* Navigation */}
          <div className="lg:col-span-3">
            <h2 className="text-sm font-semibold text-white">Navigasi</h2>
            <ul className="mt-4 grid grid-cols-2 gap-x-6 gap-y-2.5 text-sm">
              {FOOTER_NAV.map((item) => (
                <li key={item.href}>
                  <Link
                    href={item.href}
                    className="text-white/80 transition-colors hover:text-white hover:underline"
                  >
                    {item.label}
                  </Link>
                </li>
              ))}
            </ul>
          </div>

          {/* PSB & Official Channels */}
          <div className="lg:col-span-4">
            <h2 className="text-sm font-semibold text-white">
              Pendaftaran & Kanal Resmi
            </h2>
            <p className="mt-3 max-w-[36ch] text-sm leading-relaxed text-white/80">
              Informasi gelombang pendaftaran, rincian biaya, dan formulir resmi
              santri baru tersedia pada laman PSB.
            </p>
            <div className="mt-5">
              <ButtonLink href="/psb" variant="inverse" size="sm">
                Info &amp; Formulir PSB
              </ButtonLink>
            </div>

            <ul className="mt-6 flex flex-wrap items-center gap-2">
              {socialLinks.map((social) => (
                <li key={social.platform}>
                  <a
                    href={social.url}
                    target="_blank"
                    rel="noopener noreferrer"
                    aria-label={`${social.label} ${institutionName}`}
                    className="inline-flex h-9 w-9 items-center justify-center rounded-[6px] border border-white/20 bg-white/5 text-white transition-colors hover:bg-white/15 active:scale-[0.98]"
                  >
                    <SocialIcon platform={social.platform} />
                  </a>
                </li>
              ))}
            </ul>
          </div>
        </div>

        <div className="mt-12 flex flex-col gap-2 border-t border-white/15 pt-6 text-xs text-white/75 sm:flex-row sm:items-center sm:justify-between">
          <p>© 2026 {institutionName} Cirebon. Seluruh hak cipta dilindungi.</p>
          <p className="font-mono text-white/75">almuflihin.ponpes.id</p>
        </div>
      </Container>
    </footer>
  );
}
