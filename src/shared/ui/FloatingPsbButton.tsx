"use client";

import {
  ArrowRight,
  CalendarBlank,
  ClipboardText,
  WhatsappLogo,
  X,
} from "@phosphor-icons/react";
import { AnimatePresence, motion, useReducedMotion } from "motion/react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useRef, useState } from "react";
import {
  DURATION_CLOSE,
  DURATION_OPEN,
  EASE_EDITORIAL,
} from "@/shared/motion/tokens";
import { useZone1 } from "@/shared/motion/Zone1Context";

export interface FloatingPsbButtonProps {
  whatsappNumber: string;
  displayPhone: string;
  academicYear: string;
  activeWaveSummary: string;
}

export function FloatingPsbButton({
  whatsappNumber,
  displayPhone,
  academicYear,
  activeWaveSummary,
}: FloatingPsbButtonProps) {
  const pathname = usePathname();
  const prefersReducedMotion = useReducedMotion();
  const [openPath, setOpenPath] = useState<string | null>(null);
  const open = openPath === pathname;
  const containerRef = useRef<HTMLDivElement>(null);
  const { isCinematicHome, inZone1 } = useZone1();

  const hideOnMobile = isCinematicHome && inZone1;

  // Close on Escape or outside pointer down
  useEffect(() => {
    if (!open) return;

    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") {
        setOpenPath(null);
      }
    };

    const handlePointerDown = (event: PointerEvent) => {
      if (
        containerRef.current &&
        !containerRef.current.contains(event.target as Node)
      ) {
        setOpenPath(null);
      }
    };

    window.addEventListener("keydown", handleKeyDown);
    window.addEventListener("pointerdown", handlePointerDown);
    return () => {
      window.removeEventListener("keydown", handleKeyDown);
      window.removeEventListener("pointerdown", handlePointerDown);
    };
  }, [open]);

  const sanitizedPhone = whatsappNumber.replace(/\D/g, "");
  const waHref = `https://wa.me/${sanitizedPhone}?text=${encodeURIComponent(
    `Assalamu'alaikum Panitia PSB Al-Muflihin, saya ingin menanyakan informasi pendaftaran santri baru Tahun Ajaran ${academicYear}.`,
  )}`;

  return (
    <div
      ref={containerRef}
      className={`fixed right-4 bottom-4 z-[45] flex flex-col items-end transition-[opacity,transform] duration-200 md:right-6 md:bottom-6 ${
        hideOnMobile
          ? "pointer-events-none translate-y-2 opacity-0 md:pointer-events-auto md:translate-y-0 md:opacity-100"
          : "translate-y-0 opacity-100"
      }`}
    >
      <AnimatePresence>
        {open ? (
          <motion.div
            id="psb-quick-popover"
            role="dialog"
            aria-label="Akses cepat Panitia PSB"
            initial={
              prefersReducedMotion ? false : { opacity: 0, y: 8, scale: 0.98 }
            }
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={
              prefersReducedMotion
                ? { opacity: 0 }
                : {
                    opacity: 0,
                    y: 6,
                    scale: 0.98,
                    transition: { duration: DURATION_CLOSE, ease: "easeIn" },
                  }
            }
            transition={{
              duration: prefersReducedMotion ? 0 : DURATION_OPEN,
              ease: EASE_EDITORIAL,
            }}
            className="mb-3 w-[min(320px,calc(100vw-32px))] rounded-[8px] border border-border-strong bg-surface p-4 text-ink"
          >
            <div className="flex items-start justify-between gap-3 border-b border-border pb-3">
              <div>
                <p className="font-mono text-[11px] font-medium tracking-[0.08em] text-brand uppercase">
                  Panitia PSB {academicYear}
                </p>
                <p className="mt-1 font-serif text-lg font-medium leading-snug text-ink">
                  Butuh Informasi Pendaftaran?
                </p>
                <p className="mt-1 text-xs leading-relaxed text-ink-muted">
                  {activeWaveSummary}
                </p>
              </div>
              <button
                type="button"
                onClick={() => setOpenPath(null)}
                aria-label="Tutup panel bantuan PSB"
                className="inline-flex h-7 w-7 shrink-0 items-center justify-center rounded-[6px] text-ink-muted transition-colors hover:bg-surface-subtle hover:text-ink active:scale-[0.98]"
              >
                <X size={15} weight="regular" aria-hidden="true" />
              </button>
            </div>

            <div className="mt-3 flex flex-col gap-2">
              <Link
                href="/psb#formulir-psb"
                onClick={() => setOpenPath(null)}
                className="flex items-center justify-between gap-2 rounded-[6px] bg-brand px-3.5 py-2.5 text-sm font-medium text-white transition-colors hover:bg-brand-hover active:scale-[0.98]"
              >
                <span className="inline-flex items-center gap-2">
                  <ClipboardText
                    size={16}
                    weight="regular"
                    aria-hidden="true"
                  />
                  <span>Isi Formulir PSB (6 Kolom)</span>
                </span>
                <ArrowRight size={15} weight="regular" aria-hidden="true" />
              </Link>

              <a
                href={waHref}
                target="_blank"
                rel="noopener noreferrer"
                onClick={() => setOpenPath(null)}
                className="flex items-center justify-between gap-2 rounded-[6px] border border-border-strong bg-canvas px-3.5 py-2.5 text-sm font-medium text-ink transition-colors hover:border-brand hover:text-brand active:scale-[0.98]"
              >
                <span className="inline-flex items-center gap-2">
                  <WhatsappLogo size={16} weight="regular" aria-hidden="true" />
                  <span>Chat Langsung WhatsApp</span>
                </span>
                <span className="font-mono text-[11px] text-ink-subtle tabular-nums">
                  {displayPhone}
                </span>
              </a>

              <Link
                href="/psb#gelombang"
                onClick={() => setOpenPath(null)}
                className="flex items-center justify-between gap-2 rounded-[6px] border border-border bg-surface px-3.5 py-2 text-xs font-medium text-ink-muted transition-colors hover:border-border-strong hover:text-ink active:scale-[0.98]"
              >
                <span className="inline-flex items-center gap-2">
                  <CalendarBlank
                    size={15}
                    weight="regular"
                    aria-hidden="true"
                  />
                  <span>Lihat Jadwal Gelombang</span>
                </span>
                <ArrowRight size={14} weight="regular" aria-hidden="true" />
              </Link>
            </div>
          </motion.div>
        ) : null}
      </AnimatePresence>

      <button
        type="button"
        onClick={() =>
          setOpenPath((prev) => (prev === pathname ? null : pathname))
        }
        aria-expanded={open}
        aria-controls="psb-quick-popover"
        aria-label={
          open
            ? "Tutup bantuan cepat Panitia PSB"
            : "Buka bantuan cepat Panitia PSB via WhatsApp"
        }
        className="inline-flex h-[50px] w-[50px] items-center justify-center rounded-full border-[1.5px] border-white/55 bg-brand text-white transition-[background-color,transform] duration-150 hover:bg-brand-hover active:scale-[0.96] md:h-[56px] md:w-[56px]"
      >
        {open ? (
          <X size={22} weight="regular" aria-hidden="true" />
        ) : (
          <WhatsappLogo size={26} weight="regular" aria-hidden="true" />
        )}
      </button>
    </div>
  );
}
