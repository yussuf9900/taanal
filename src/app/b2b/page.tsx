import React, { Suspense } from "react";
import type { Metadata } from "next";
import { B2BShell } from "@/components/b2b/B2BShell";

export const metadata: Metadata = {
  title: "Taanal Business — SaaS Marques & Versus",
  description:
    "Sourcing créateurs, comparateur Versus transparent, gestion de campagnes en FCFA et export CSV documenté.",
};

export default function B2BPage() {
  return (
    <Suspense
      fallback={
        <div className="flex min-h-screen items-center justify-center bg-[var(--color-bg)] text-sm font-bold text-[var(--color-text-muted)]">
          Chargement de Taanal Business…
        </div>
      }
    >
      <B2BShell />
    </Suspense>
  );
}
