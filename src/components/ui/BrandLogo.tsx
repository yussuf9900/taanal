"use client";

import React from "react";

interface BrandLogoProps {
  size?: "sm" | "md" | "lg";
  showWordmark?: boolean;
  onDarkSurface?: boolean;
  className?: string;
}

/**
 * Logo officiel Taanal — Charte Graphique v1.0 (p. 5, 6, 7)
 * - Conserve le monogramme fourni sans déformation, inclinaison, ombre ni inversion.
 * - Sur fond sombre : présenté dans un cartouche blanc arrondi avec zone de protection.
 */
export function BrandLogo({
  size = "md",
  showWordmark = true,
  onDarkSurface = false,
  className = "",
}: BrandLogoProps) {
  const boxSize =
    size === "sm" ? "h-9 w-9" : size === "lg" ? "h-14 w-14" : "h-10 w-10";
  const textSize =
    size === "sm"
      ? "text-lg"
      : size === "lg"
      ? "text-2xl"
      : "text-xl";

  return (
    <span className={`inline-flex items-center gap-2.5 select-none ${className}`}>
      <span
        className={`${boxSize} inline-flex shrink-0 items-center justify-center overflow-hidden rounded-[12px] bg-white p-1 ring-1 ${
          onDarkSurface ? "ring-white/20" : "ring-slate-200 dark:ring-white/15"
        }`}
      >
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img
          src="/brand/logo-taanal-clean.png"
          alt="Monogramme officiel Taanal"
          className="h-full w-full object-contain"
        />
      </span>
      {showWordmark && (
        <span
          className={`font-heading font-bold tracking-tight ${textSize} ${
            onDarkSurface ? "text-white" : "text-[var(--color-text)]"
          }`}
        >
          Taanal
        </span>
      )}
    </span>
  );
}
