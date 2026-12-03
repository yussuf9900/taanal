"use client";

import React, { useEffect, useRef } from "react";
import gsap from "gsap";
import { X } from "lucide-react";

interface BottomSheetProps {
  open: boolean;
  onClose: () => void;
  title: string;
  subtitle?: string;
  children: React.ReactNode;
}

/**
 * Panneau contextuel accessible (UI UX Pro Max Modal Dialog Focus + Charte p. 27)
 * - Animation GSAP 240ms power2.out (désactivée si prefers-reduced-motion)
 * - Focus-trap Tab/Shift+Tab, fermeture Escape, restauration du focus à l'opener
 */
export function BottomSheet({
  open,
  onClose,
  title,
  subtitle,
  children,
}: BottomSheetProps) {
  const backdropRef = useRef<HTMLDivElement>(null);
  const panelRef = useRef<HTMLDivElement>(null);
  const openerRef = useRef<HTMLElement | null>(null);

  useEffect(() => {
    if (!open) return;
    openerRef.current = document.activeElement as HTMLElement | null;

    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";

    const panel = panelRef.current;
    const backdrop = backdropRef.current;

    const mm = gsap.matchMedia();
    mm.add("(prefers-reduced-motion: no-preference)", () => {
      if (backdrop) {
        gsap.fromTo(
          backdrop,
          { opacity: 0 },
          { opacity: 1, duration: 0.2, ease: "power1.out" }
        );
      }
      if (panel) {
        gsap.fromTo(
          panel,
          { opacity: 0, y: 28 },
          { opacity: 1, y: 0, duration: 0.25, ease: "power2.out" }
        );
      }
    });

    const focusTimer = window.setTimeout(() => {
      const focusables = panel?.querySelectorAll<HTMLElement>(
        'button, [href], input, select, textarea, [tabindex]:not([tabindex="-1"])'
      );
      focusables?.[0]?.focus();
    }, 30);

    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        e.preventDefault();
        onClose();
        return;
      }
      if (e.key === "Tab" && panel) {
        const focusables = Array.from(
          panel.querySelectorAll<HTMLElement>(
            'button:not([disabled]), [href], input:not([disabled]), select:not([disabled]), textarea:not([disabled]), [tabindex]:not([tabindex="-1"])'
          )
        );
        if (focusables.length === 0) return;
        const first = focusables[0];
        const last = focusables[focusables.length - 1];
        if (e.shiftKey && document.activeElement === first) {
          e.preventDefault();
          last.focus();
        } else if (!e.shiftKey && document.activeElement === last) {
          e.preventDefault();
          first.focus();
        }
      }
    };

    window.addEventListener("keydown", onKeyDown);

    return () => {
      window.clearTimeout(focusTimer);
      window.removeEventListener("keydown", onKeyDown);
      document.body.style.overflow = prevOverflow;
      mm.revert();
      openerRef.current?.focus();
    };
  }, [open, onClose]);

  if (!open) return null;

  return (
    <div
      ref={backdropRef}
      role="dialog"
      aria-modal="true"
      aria-labelledby="taanal-sheet-title"
      className="fixed inset-0 z-50 flex items-end justify-center bg-slate-950/65 p-0 backdrop-blur-[2px] sm:items-center sm:p-4"
      onMouseDown={(e) => {
        if (e.target === backdropRef.current) onClose();
      }}
    >
      <div
        ref={panelRef}
        className="w-full max-w-lg rounded-t-[24px] border border-[var(--color-border)] bg-[var(--color-surface)] p-5 pb-safe shadow-2xl sm:rounded-[24px] sm:p-6"
      >
        <div className="mx-auto mb-4 h-1.5 w-11 rounded-full bg-[var(--color-border)] sm:hidden" />
        <div className="mb-4 flex items-start justify-between gap-3">
          <div>
            <h2
              id="taanal-sheet-title"
              className="font-heading text-xl font-semibold text-[var(--color-text)]"
            >
              {title}
            </h2>
            {subtitle && (
              <p className="mt-1 text-sm text-[var(--color-text-muted)]">
                {subtitle}
              </p>
            )}
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Fermer le panneau"
            className="inline-flex h-11 w-11 shrink-0 cursor-pointer items-center justify-center rounded-[12px] border border-[var(--color-border)] bg-[var(--color-bg)] text-[var(--color-text)] transition-colors duration-150 hover:border-[var(--color-brand)]"
          >
            <X className="h-5 w-5" aria-hidden="true" />
          </button>
        </div>
        <div className="max-h-[74vh] overflow-y-auto pr-0.5">{children}</div>
      </div>
    </div>
  );
}
