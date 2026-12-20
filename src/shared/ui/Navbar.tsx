"use client";

import { List, X } from "@phosphor-icons/react";
import { AnimatePresence, motion, useReducedMotion } from "motion/react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useState } from "react";
import {
  DURATION_CLOSE,
  DURATION_OPEN,
  EASE_EDITORIAL,
} from "@/shared/motion/tokens";
import { useZone1 } from "@/shared/motion/Zone1Context";
import { ButtonLink } from "./Button";
import { Container } from "./Container";

const NAV_ITEMS = [
  { label: "Profil", href: "/profil" },
  { label: "Pendidikan", href: "/pendidikan" },
  { label: "Prestasi", href: "/prestasi" },
  { label: "Warta", href: "/warta" },
  { label: "Galeri", href: "/galeri" },
  { label: "Kontak", href: "/kontak" },
] as const;

export function Navbar() {
  const pathname = usePathname();
  const [openPath, setOpenPath] = useState<string | null>(null);
  const mobileOpen = openPath === pathname;
  const prefersReducedMotion = useReducedMotion();
  const { isCinematicHome, inZone1 } = useZone1();

  // Close mobile drawer on Escape
  useEffect(() => {
    if (!mobileOpen) return;
    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") {
        setOpenPath(null);
      }
    };
    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [mobileOpen]);

  const isActivePath = (href: string) => {
    if (href === "/") return pathname === "/";
    return pathname === href || pathname.startsWith(`${href}/`);
  };

  return (
    <header
      data-zone1={inZone1 ? "true" : "false"}
      className={`sticky top-0 z-40 h-[72px] border-b transition-[background-color,border-color,color] duration-200 ${
        isCinematicHome ? "-mb-[72px]" : ""
      } ${
        inZone1
          ? "border-white/15 bg-brand-deep/35 text-white backdrop-blur-[8px]"
          : "border-border bg-canvas text-ink"
      }`}
    >
      <Container className="flex h-full items-center justify-between gap-4">
        <Link
          href="/"
          className="flex shrink-0 items-center gap-3 rounded-[6px] py-1"
        >
          <span
            title="BRAND-01: Logo Pondok Pesantren Al-Muflihin"
            aria-hidden="true"
            className={`flex h-9 w-9 shrink-0 items-center justify-center rounded-[6px] border font-serif text-sm font-semibold tracking-tight transition-colors ${
              inZone1
                ? "border-white/25 bg-white/15 text-white"
                : "border-brand/20 bg-brand text-white"
            }`}
          >
            AM
          </span>
          <span className="flex flex-col leading-tight">
            <span
              className={`whitespace-nowrap font-serif text-lg font-semibold tracking-[-0.02em] transition-colors ${
                inZone1 ? "text-white" : "text-ink"
              }`}
            >
              Al-Muflihin
            </span>
            <span
              className={`hidden whitespace-nowrap text-[11px] transition-colors sm:block ${
                inZone1 ? "text-white/75" : "text-ink-subtle"
              }`}
            >
              Cirebon
            </span>
          </span>
        </Link>

        <nav
          aria-label="Navigasi utama"
          className="hidden items-center gap-1 lg:flex"
        >
          {NAV_ITEMS.map((item) => {
            const active = isActivePath(item.href);
            return (
              <Link
                key={item.href}
                href={item.href}
                aria-current={active ? "page" : undefined}
                className={`whitespace-nowrap rounded-[6px] px-3.5 py-2 text-sm font-medium transition-colors ${
                  inZone1
                    ? active
                      ? "bg-white/20 text-white"
                      : "text-white/85 hover:bg-white/12 hover:text-white"
                    : active
                      ? "bg-brand-soft text-brand"
                      : "text-ink-muted hover:bg-surface-subtle hover:text-ink"
                }`}
              >
                {item.label}
              </Link>
            );
          })}
        </nav>

        <div className="hidden shrink-0 items-center lg:flex">
          <ButtonLink
            href="/psb"
            size="sm"
            variant={inZone1 ? "inverse" : "primary"}
          >
            Daftar PSB
          </ButtonLink>
        </div>

        <button
          type="button"
          onClick={() =>
            setOpenPath((prev) => (prev === pathname ? null : pathname))
          }
          aria-expanded={mobileOpen}
          aria-controls="mobile-nav-drawer"
          aria-label={mobileOpen ? "Tutup menu navigasi" : "Buka menu navigasi"}
          className={`inline-flex h-10 w-10 items-center justify-center rounded-[6px] border transition-colors active:scale-[0.98] lg:hidden ${
            inZone1
              ? "border-white/25 bg-white/12 text-white hover:bg-white/20"
              : "border-border bg-surface text-ink hover:border-border-strong hover:bg-surface-subtle"
          }`}
        >
          {mobileOpen ? (
            <X size={20} weight="regular" aria-hidden="true" />
          ) : (
            <List size={20} weight="regular" aria-hidden="true" />
          )}
        </button>
      </Container>

      <AnimatePresence>
        {mobileOpen ? (
          <motion.nav
            id="mobile-nav-drawer"
            aria-label="Navigasi seluler"
            initial={prefersReducedMotion ? false : { opacity: 0, y: -6 }}
            animate={{ opacity: 1, y: 0 }}
            exit={
              prefersReducedMotion
                ? { opacity: 0 }
                : {
                    opacity: 0,
                    y: -6,
                    transition: { duration: DURATION_CLOSE, ease: "easeIn" },
                  }
            }
            transition={{
              duration: prefersReducedMotion ? 0 : DURATION_OPEN,
              ease: EASE_EDITORIAL,
            }}
            className="absolute inset-x-0 top-full border-b border-border bg-canvas lg:hidden"
          >
            <Container className="flex flex-col gap-1 py-4">
              {NAV_ITEMS.map((item) => {
                const active = isActivePath(item.href);
                return (
                  <Link
                    key={item.href}
                    href={item.href}
                    aria-current={active ? "page" : undefined}
                    onClick={() => setOpenPath(null)}
                    className={`rounded-[6px] px-3.5 py-2.5 text-sm font-medium transition-colors ${
                      active
                        ? "bg-brand-soft text-brand"
                        : "text-ink-muted hover:bg-surface-subtle hover:text-ink"
                    }`}
                  >
                    {item.label}
                  </Link>
                );
              })}

              <div className="mt-3 border-t border-border pt-3">
                <ButtonLink
                  href="/psb"
                  size="md"
                  variant="primary"
                  className="w-full"
                  onClick={() => setOpenPath(null)}
                >
                  Daftar PSB
                </ButtonLink>
              </div>
            </Container>
          </motion.nav>
        ) : null}
      </AnimatePresence>
    </header>
  );
}
