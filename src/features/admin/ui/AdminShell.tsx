"use client";

import {
  AddressBook,
  ArrowSquareOut,
  BookOpen,
  Buildings,
  CalendarBlank,
  GraduationCap,
  Images,
  List,
  Medal,
  Megaphone,
  Newspaper,
  SignOut,
  SquaresFour,
  X,
} from "@phosphor-icons/react";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { type ReactNode, useEffect, useState } from "react";
import {
  ADMIN_NAV_ITEMS,
  type AdminNavGroup,
} from "@/features/admin/domain/types";
import { Button } from "@/shared/ui/Button";

export interface AdminShellProps {
  adminEmail: string;
  title: string;
  description?: string;
  actions?: ReactNode;
  children: ReactNode;
}

const GROUP_ORDER: readonly AdminNavGroup[] = [
  "Utama",
  "Koleksi",
  "Pengaturan Situs",
] as const;

function NavIcon({ href }: { href: string }) {
  switch (href) {
    case "/admin":
      return <SquaresFour size={18} weight="regular" aria-hidden="true" />;
    case "/admin/warta":
      return <Newspaper size={18} weight="regular" aria-hidden="true" />;
    case "/admin/agenda":
      return <CalendarBlank size={18} weight="regular" aria-hidden="true" />;
    case "/admin/prestasi":
      return <Medal size={18} weight="regular" aria-hidden="true" />;
    case "/admin/galeri":
      return <Images size={18} weight="regular" aria-hidden="true" />;
    case "/admin/psb":
      return <GraduationCap size={18} weight="regular" aria-hidden="true" />;
    case "/admin/pengumuman":
      return <Megaphone size={18} weight="regular" aria-hidden="true" />;
    case "/admin/profil":
      return <Buildings size={18} weight="regular" aria-hidden="true" />;
    case "/admin/pendidikan":
      return <BookOpen size={18} weight="regular" aria-hidden="true" />;
    case "/admin/kontak":
      return <AddressBook size={18} weight="regular" aria-hidden="true" />;
    default:
      return <SquaresFour size={18} weight="regular" aria-hidden="true" />;
  }
}

export function AdminShell({
  adminEmail,
  title,
  description,
  actions,
  children,
}: AdminShellProps) {
  const pathname = usePathname();
  const router = useRouter();
  const [drawerOpenPath, setDrawerOpenPath] = useState<string | null>(null);
  const [loggingOut, setLoggingOut] = useState(false);

  const mobileOpen = drawerOpenPath === pathname;

  useEffect(() => {
    if (!mobileOpen) {
      return;
    }
    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") {
        setDrawerOpenPath(null);
      }
    };
    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [mobileOpen]);

  function isActiveRoute(href: string): boolean {
    if (href === "/admin") {
      return pathname === "/admin";
    }
    return pathname === href || pathname.startsWith(`${href}/`);
  }

  async function handleLogout() {
    setLoggingOut(true);
    try {
      await fetch("/api/admin/logout", { method: "POST" });
    } finally {
      router.push("/admin/login");
      router.refresh();
    }
  }

  const navigationList = (onNavigate?: () => void) => (
    <div className="flex flex-1 flex-col gap-5 overflow-y-auto px-3 py-4">
      {GROUP_ORDER.map((group) => {
        const items = ADMIN_NAV_ITEMS.filter((item) => item.group === group);
        return (
          <div key={group} className="space-y-1">
            <p className="px-3 pb-1 text-[11px] font-medium uppercase tracking-wider text-ink-subtle">
              {group}
            </p>
            <ul className="space-y-1">
              {items.map((item) => {
                const active = isActiveRoute(item.href);
                return (
                  <li key={item.href}>
                    <Link
                      href={item.href}
                      aria-current={active ? "page" : undefined}
                      onClick={onNavigate}
                      className={`flex items-center gap-2.5 rounded-[6px] px-3 py-2 text-sm font-medium transition-colors ${
                        active
                          ? "bg-brand-soft text-brand"
                          : "text-ink-muted hover:bg-surface-subtle hover:text-ink"
                      }`}
                    >
                      <NavIcon href={item.href} />
                      <span className="truncate">{item.label}</span>
                    </Link>
                  </li>
                );
              })}
            </ul>
          </div>
        );
      })}
    </div>
  );

  const sidebarFooter = (
    <div className="border-t border-border p-3">
      <div className="rounded-[6px] bg-surface-subtle px-3 py-2">
        <p className="text-[11px] font-medium text-ink-subtle">Masuk sebagai</p>
        <p className="truncate font-mono text-xs text-ink">{adminEmail}</p>
      </div>

      <div className="mt-2.5 flex flex-col gap-2">
        <Link
          href="/"
          target="_blank"
          rel="noopener noreferrer"
          className="inline-flex h-9 items-center justify-between rounded-[6px] border border-border bg-surface px-3 text-xs font-medium text-ink transition-colors hover:border-border-strong hover:bg-surface-subtle"
        >
          <span>Lihat Situs Publik</span>
          <ArrowSquareOut size={15} weight="regular" aria-hidden="true" />
        </Link>

        <Button
          type="button"
          variant="secondary"
          size="sm"
          disabled={loggingOut}
          onClick={handleLogout}
          className="w-full justify-between"
        >
          <span>{loggingOut ? "Keluar..." : "Keluar"}</span>
          <SignOut size={15} weight="regular" aria-hidden="true" />
        </Button>
      </div>
    </div>
  );

  return (
    <div className="flex min-h-dvh flex-col bg-canvas lg:flex-row">
      {/* Sidebar Desktop */}
      <aside
        aria-label="Navigasi CMS Admin"
        className="hidden lg:sticky lg:top-0 lg:flex lg:h-dvh lg:w-64 lg:shrink-0 lg:flex-col lg:border-r lg:border-border lg:bg-surface"
      >
        <div className="flex h-16 shrink-0 items-center gap-3 border-b border-border px-4">
          <Link href="/admin" className="flex items-center gap-2.5">
            <span
              aria-hidden="true"
              className="flex h-9 w-9 shrink-0 items-center justify-center rounded-[6px] border border-brand/20 bg-brand font-serif text-sm font-semibold text-white"
            >
              AM
            </span>
            <span className="flex flex-col leading-tight">
              <span className="font-serif text-base font-semibold tracking-[-0.01em] text-ink">
                Al-Muflihin
              </span>
              <span className="text-[11px] text-ink-subtle">Panel CMS</span>
            </span>
          </Link>
        </div>

        {navigationList()}
        {sidebarFooter}
      </aside>

      {/* Mobile Header */}
      <header className="sticky top-0 z-30 flex h-16 items-center justify-between border-b border-border bg-surface px-4 lg:hidden">
        <Link href="/admin" className="flex items-center gap-2.5">
          <span
            aria-hidden="true"
            className="flex h-8 w-8 shrink-0 items-center justify-center rounded-[6px] border border-brand/20 bg-brand font-serif text-xs font-semibold text-white"
          >
            AM
          </span>
          <span className="font-serif text-base font-semibold text-ink">
            Panel CMS
          </span>
        </Link>

        <button
          type="button"
          onClick={() =>
            setDrawerOpenPath((prev) => (prev === pathname ? null : pathname))
          }
          aria-expanded={mobileOpen}
          aria-controls="admin-mobile-drawer"
          aria-label={
            mobileOpen
              ? "Tutup menu navigasi admin"
              : "Buka menu navigasi admin"
          }
          className="inline-flex h-10 w-10 items-center justify-center rounded-[6px] border border-border bg-surface text-ink transition-colors active:scale-[0.98] hover:bg-surface-subtle"
        >
          {mobileOpen ? (
            <X size={20} weight="regular" aria-hidden="true" />
          ) : (
            <List size={20} weight="regular" aria-hidden="true" />
          )}
        </button>
      </header>

      {/* Mobile Drawer */}
      {mobileOpen ? (
        <div className="fixed inset-0 z-40 flex lg:hidden">
          <button
            type="button"
            aria-label="Tutup menu navigasi"
            onClick={() => setDrawerOpenPath(null)}
            className="fixed inset-0 bg-ink/35"
          />
          <nav
            id="admin-mobile-drawer"
            aria-label="Navigasi seluler CMS Admin"
            className="relative z-10 flex h-full w-72 max-w-[85vw] flex-col border-r border-border bg-surface"
          >
            <div className="flex h-16 shrink-0 items-center justify-between border-b border-border px-4">
              <span className="font-serif text-base font-semibold text-ink">
                Navigasi CMS
              </span>
              <button
                type="button"
                onClick={() => setDrawerOpenPath(null)}
                aria-label="Tutup panel navigasi"
                className="inline-flex h-9 w-9 items-center justify-center rounded-[6px] border border-border text-ink hover:bg-surface-subtle"
              >
                <X size={18} weight="regular" aria-hidden="true" />
              </button>
            </div>

            {navigationList(() => setDrawerOpenPath(null))}
            {sidebarFooter}
          </nav>
        </div>
      ) : null}

      {/* Main Content */}
      <div className="flex min-w-0 flex-1 flex-col">
        <div className="border-b border-border bg-surface px-4 py-5 sm:px-6 lg:px-8">
          <div className="mx-auto flex max-w-6xl flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
            <div className="min-w-0">
              <h1 className="font-serif text-2xl font-medium tracking-[-0.02em] text-ink sm:text-3xl">
                {title}
              </h1>
              {description ? (
                <p className="mt-1.5 max-w-[68ch] text-sm leading-relaxed text-ink-muted">
                  {description}
                </p>
              ) : null}
            </div>
            {actions ? (
              <div className="flex shrink-0 flex-wrap items-center gap-2.5">
                {actions}
              </div>
            ) : null}
          </div>
        </div>

        <main className="mx-auto w-full max-w-6xl flex-1 px-4 py-6 sm:px-6 lg:px-8">
          {children}
        </main>
      </div>
    </div>
  );
}
