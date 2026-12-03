import React, { Suspense } from "react";
import type { Metadata } from "next";
import { PwaAppShell } from "@/components/pwa/PwaAppShell";

export const metadata: Metadata = {
  title: "Application Mobile PWA",
  description:
    "Découvrez les créateurs en formats Zap 10–15s, soutenez avec des votes transparents et suivez les classements sur Taanal PWA.",
};

export default function AppPage() {
  return (
    <Suspense
      fallback={
        <div className="flex min-h-screen items-center justify-center bg-[var(--color-bg)] text-sm font-bold text-[var(--color-text-muted)]">
          Chargement de Taanal PWA…
        </div>
      }
    >
      <PwaAppShell />
    </Suspense>
  );
}
