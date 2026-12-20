"use client";

import { CaretLeft, CaretRight, X } from "@phosphor-icons/react";
import { AnimatePresence, motion, useReducedMotion } from "motion/react";
import { type ReactNode, useEffect, useRef } from "react";
import {
  DURATION_CLOSE,
  DURATION_OPEN,
  EASE_EDITORIAL,
} from "@/shared/motion/tokens";

export interface LightboxModalProps {
  isOpen: boolean;
  onClose: () => void;
  title: string;
  children: ReactNode;
  footer?: ReactNode;
  onPrev?: () => void;
  onNext?: () => void;
  hasPrev?: boolean;
  hasNext?: boolean;
}

export function LightboxModal({
  isOpen,
  onClose,
  title,
  children,
  footer,
  onPrev,
  onNext,
  hasPrev = false,
  hasNext = false,
}: LightboxModalProps) {
  const prefersReducedMotion = useReducedMotion();
  const dialogRef = useRef<HTMLDivElement>(null);
  const closeButtonRef = useRef<HTMLButtonElement>(null);
  const previousFocusRef = useRef<HTMLElement | null>(null);

  useEffect(() => {
    if (!isOpen) return;

    previousFocusRef.current = document.activeElement as HTMLElement | null;
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";

    const focusTimer = window.setTimeout(() => {
      closeButtonRef.current?.focus();
    }, 10);

    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") {
        event.preventDefault();
        onClose();
      } else if (event.key === "ArrowLeft" && onPrev && hasPrev) {
        event.preventDefault();
        onPrev();
      } else if (event.key === "ArrowRight" && onNext && hasNext) {
        event.preventDefault();
        onNext();
      } else if (event.key === "Tab" && dialogRef.current) {
        const focusable = Array.from(
          dialogRef.current.querySelectorAll<HTMLElement>(
            'a[href], button:not([disabled]), input:not([disabled]), select:not([disabled]), textarea:not([disabled]), [tabindex]:not([tabindex="-1"])',
          ),
        );
        if (focusable.length === 0) return;
        const first = focusable[0];
        const last = focusable[focusable.length - 1];
        const active = document.activeElement;

        if (event.shiftKey) {
          if (active === first || !dialogRef.current.contains(active)) {
            event.preventDefault();
            last.focus();
          }
        } else if (active === last || !dialogRef.current.contains(active)) {
          event.preventDefault();
          first.focus();
        }
      }
    };

    window.addEventListener("keydown", handleKeyDown);
    return () => {
      window.clearTimeout(focusTimer);
      document.body.style.overflow = prevOverflow;
      window.removeEventListener("keydown", handleKeyDown);
      previousFocusRef.current?.focus();
    };
  }, [isOpen, onClose, onPrev, onNext, hasPrev, hasNext]);

  return (
    <AnimatePresence>
      {isOpen ? (
        <motion.div
          role="dialog"
          aria-modal="true"
          aria-label={title}
          initial={prefersReducedMotion ? false : { opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={
            prefersReducedMotion
              ? { opacity: 0 }
              : { opacity: 0, transition: { duration: DURATION_CLOSE } }
          }
          transition={{
            duration: prefersReducedMotion ? 0 : DURATION_OPEN,
            ease: EASE_EDITORIAL,
          }}
          className="fixed inset-0 z-50 flex items-center justify-center bg-ink/80 p-4 sm:p-6"
          onClick={onClose}
        >
          <motion.div
            ref={dialogRef}
            initial={
              prefersReducedMotion ? false : { opacity: 0, scale: 0.97, y: 8 }
            }
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={
              prefersReducedMotion
                ? { opacity: 0 }
                : {
                    opacity: 0,
                    scale: 0.98,
                    y: 4,
                    transition: { duration: DURATION_CLOSE, ease: "easeIn" },
                  }
            }
            transition={{
              duration: prefersReducedMotion ? 0 : DURATION_OPEN,
              ease: EASE_EDITORIAL,
            }}
            onClick={(event) => event.stopPropagation()}
            className="relative flex max-h-[90dvh] w-full max-w-4xl flex-col overflow-hidden rounded-[8px] border border-border bg-surface"
          >
            <div className="flex items-center justify-between gap-4 border-b border-border px-5 py-3.5">
              <h2 className="truncate font-serif text-lg font-medium text-ink sm:text-xl">
                {title}
              </h2>
              <div className="flex shrink-0 items-center gap-1.5">
                {onPrev && onNext ? (
                  <>
                    <button
                      type="button"
                      onClick={onPrev}
                      disabled={!hasPrev}
                      aria-label="Sebelumnya"
                      className="inline-flex h-9 w-9 items-center justify-center rounded-[6px] border border-border bg-surface text-ink transition-colors hover:border-border-strong hover:bg-surface-subtle active:scale-[0.98] disabled:cursor-not-allowed disabled:opacity-40"
                    >
                      <CaretLeft
                        size={18}
                        weight="regular"
                        aria-hidden="true"
                      />
                    </button>
                    <button
                      type="button"
                      onClick={onNext}
                      disabled={!hasNext}
                      aria-label="Berikutnya"
                      className="inline-flex h-9 w-9 items-center justify-center rounded-[6px] border border-border bg-surface text-ink transition-colors hover:border-border-strong hover:bg-surface-subtle active:scale-[0.98] disabled:cursor-not-allowed disabled:opacity-40"
                    >
                      <CaretRight
                        size={18}
                        weight="regular"
                        aria-hidden="true"
                      />
                    </button>
                  </>
                ) : null}
                <button
                  ref={closeButtonRef}
                  type="button"
                  onClick={onClose}
                  aria-label="Tutup pratinjau"
                  className="inline-flex h-9 w-9 items-center justify-center rounded-[6px] border border-border bg-surface text-ink transition-colors hover:border-border-strong hover:bg-surface-subtle active:scale-[0.98]"
                >
                  <X size={18} weight="regular" aria-hidden="true" />
                </button>
              </div>
            </div>

            <div className="overflow-y-auto p-5 sm:p-6">{children}</div>

            {footer ? (
              <div className="border-t border-border bg-canvas px-5 py-4 sm:px-6">
                {footer}
              </div>
            ) : null}
          </motion.div>
        </motion.div>
      ) : null}
    </AnimatePresence>
  );
}
