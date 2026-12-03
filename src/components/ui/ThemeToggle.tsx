"use client";

import React from "react";
import { Moon, Sun } from "lucide-react";
import { useTaanal } from "@/context/TaanalContext";

interface ThemeToggleProps {
  compact?: boolean;
  onDarkSurface?: boolean;
}

export function ThemeToggle({
  compact = false,
  onDarkSurface = false,
}: ThemeToggleProps) {
  const { resolvedTheme, toggleTheme } = useTaanal();
  const isDark = resolvedTheme === "dark";

  return (
    <button
      type="button"
      onClick={toggleTheme}
      aria-label={isDark ? "Activer le thème clair" : "Activer le thème sombre"}
      className={`inline-flex min-h-[44px] min-w-[44px] cursor-pointer items-center justify-center gap-2 rounded-[12px] border px-3 text-sm font-bold transition-colors duration-150 ${
        onDarkSurface
          ? "border-white/20 bg-white/10 text-white hover:bg-white/20"
          : "border-[var(--color-border)] bg-[var(--color-surface)] text-[var(--color-text)] hover:border-[var(--color-brand)]"
      }`}
    >
      {isDark ? (
        <Sun className="h-5 w-5 text-[#FF9933]" aria-hidden="true" />
      ) : (
        <Moon className="h-5 w-5 text-[var(--color-action)]" aria-hidden="true" />
      )}
      {!compact && <span>{isDark ? "Clair" : "Sombre"}</span>}
    </button>
  );
}
