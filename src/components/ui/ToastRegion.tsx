"use client";

import React from "react";
import {
  AlertTriangle,
  CheckCircle2,
  Info,
  X,
  XCircle,
} from "lucide-react";
import { useTaanal } from "@/context/TaanalContext";

export function ToastRegion() {
  const { toasts, dismissToast } = useTaanal();

  if (toasts.length === 0) return null;

  return (
    <div
      aria-live="polite"
      aria-atomic="true"
      className="pointer-events-none fixed inset-x-0 bottom-20 z-[60] mx-auto flex w-full max-w-md flex-col gap-2 px-4 sm:bottom-6 sm:right-6 sm:left-auto sm:mx-0"
    >
      {toasts.map((toast) => {
        const iconMap = {
          success: <CheckCircle2 className="h-5 w-5 shrink-0 text-[var(--color-success)]" aria-hidden="true" />,
          info: <Info className="h-5 w-5 shrink-0 text-[var(--color-info)]" aria-hidden="true" />,
          warning: <AlertTriangle className="h-5 w-5 shrink-0 text-[var(--color-warning)]" aria-hidden="true" />,
          error: <XCircle className="h-5 w-5 shrink-0 text-[var(--color-error)]" aria-hidden="true" />,
        };
        return (
          <div
            key={toast.id}
            role="status"
            className="pointer-events-auto flex items-start gap-3 rounded-[16px] border border-[var(--color-border)] bg-[var(--color-surface)] p-3.5 shadow-xl"
          >
            <div className="mt-0.5">{iconMap[toast.tone]}</div>
            <div className="min-w-0 flex-1">
              <p className="text-sm font-bold text-[var(--color-text)]">
                {toast.title}
              </p>
              {toast.detail && (
                <p className="mt-0.5 text-xs text-[var(--color-text-muted)]">
                  {toast.detail}
                </p>
              )}
            </div>
            <button
              type="button"
              onClick={() => dismissToast(toast.id)}
              aria-label="Fermer la notification"
              className="inline-flex h-8 w-8 shrink-0 cursor-pointer items-center justify-center rounded-lg text-[var(--color-text-muted)] hover:bg-[var(--color-bg)] hover:text-[var(--color-text)]"
            >
              <X className="h-4 w-4" aria-hidden="true" />
            </button>
          </div>
        );
      })}
    </div>
  );
}
