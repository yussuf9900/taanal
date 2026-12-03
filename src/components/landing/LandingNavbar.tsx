"use client";

import React, { useState } from "react";
import Link from "next/link";
import { ArrowRight, LayoutGrid, Menu, Smartphone, X } from "lucide-react";
import { BrandLogo } from "@/components/ui/BrandLogo";
import { ThemeToggle } from "@/components/ui/ThemeToggle";

export function LandingNavbar() {
  const [mobileOpen, setMobileOpen] = useState(false);

  return (
    <header className="sticky top-0 z-40 border-b border-white/10 bg-[#0F172A]/92 backdrop-blur-md">
      <div className="mx-auto flex h-16 max-w-6xl items-center justify-between gap-4 px-4 sm:px-6 lg:px-8">
        <Link
          href="/"
          aria-label="Accueil Taanal"
          className="inline-flex min-h-[44px] items-center"
        >
          <BrandLogo size="sm" onDarkSurface />
        </Link>

        <nav
          aria-label="Navigation principale du site"
          className="hidden items-center gap-6 md:flex"
        >
          <a
            href="#roles"
            className="text-sm font-medium text-slate-300 transition-colors duration-150 hover:text-white"
          >
            3 usages
          </a>
          <a
            href="#signal"
            className="text-sm font-medium text-slate-300 transition-colors duration-150 hover:text-white"
          >
            Le signal
          </a>
          <a
            href="#apercu"
            className="text-sm font-medium text-slate-300 transition-colors duration-150 hover:text-white"
          >
            Aperçu produit
          </a>
          <Link
            href="/screens"
            className="inline-flex items-center gap-1.5 text-sm font-medium text-slate-300 transition-colors duration-150 hover:text-white"
          >
            <LayoutGrid className="h-4 w-4 text-[#06B6D4]" aria-hidden="true" />
            19 écrans
          </Link>
        </nav>

        <div className="hidden items-center gap-2.5 md:flex">
          <ThemeToggle compact onDarkSurface />
          <Link
            href="/app"
            className="inline-flex min-h-[44px] cursor-pointer items-center gap-2 rounded-[12px] border border-white/20 bg-white/10 px-4 text-sm font-bold text-white transition-colors duration-150 hover:bg-white/20"
          >
            <Smartphone className="h-4 w-4 text-[#06B6D4]" aria-hidden="true" />
            Tester le MVP
          </Link>
          <a
            href="#preinscription"
            className="inline-flex min-h-[44px] cursor-pointer items-center gap-2 rounded-[12px] bg-[#4F46E5] px-4 text-sm font-bold text-white transition-colors duration-150 hover:bg-[#4338CA] active:bg-[#3730A3]"
          >
            Pré-inscription
            <ArrowRight className="h-4 w-4" aria-hidden="true" />
          </a>
        </div>

        <div className="flex items-center gap-2 md:hidden">
          <ThemeToggle compact onDarkSurface />
          <button
            type="button"
            onClick={() => setMobileOpen((prev) => !prev)}
            aria-expanded={mobileOpen}
            aria-label={mobileOpen ? "Fermer le menu" : "Ouvrir le menu"}
            className="inline-flex h-11 w-11 cursor-pointer items-center justify-center rounded-[12px] border border-white/20 bg-white/10 text-white"
          >
            {mobileOpen ? (
              <X className="h-5 w-5" aria-hidden="true" />
            ) : (
              <Menu className="h-5 w-5" aria-hidden="true" />
            )}
          </button>
        </div>
      </div>

      {mobileOpen && (
        <div className="border-t border-white/10 bg-[#0F172A] px-4 py-4 md:hidden">
          <div className="flex flex-col gap-2">
            <a
              href="#roles"
              onClick={() => setMobileOpen(false)}
              className="flex min-h-[44px] items-center rounded-[12px] px-3 text-sm font-medium text-slate-200 hover:bg-white/10"
            >
              3 usages
            </a>
            <a
              href="#signal"
              onClick={() => setMobileOpen(false)}
              className="flex min-h-[44px] items-center rounded-[12px] px-3 text-sm font-medium text-slate-200 hover:bg-white/10"
            >
              Comment fonctionne le signal
            </a>
            <Link
              href="/screens"
              onClick={() => setMobileOpen(false)}
              className="flex min-h-[44px] items-center gap-2 rounded-[12px] px-3 text-sm font-medium text-slate-200 hover:bg-white/10"
            >
              <LayoutGrid className="h-4 w-4 text-[#06B6D4]" aria-hidden="true" />
              Galerie des 19 écrans
            </Link>
            <div className="mt-2 grid grid-cols-1 gap-2 sm:grid-cols-2">
              <Link
                href="/app"
                onClick={() => setMobileOpen(false)}
                className="flex min-h-[48px] items-center justify-center gap-2 rounded-[12px] border border-white/20 bg-white/10 px-4 text-sm font-bold text-white"
              >
                <Smartphone className="h-4 w-4 text-[#06B6D4]" aria-hidden="true" />
                Tester le MVP PWA
              </Link>
              <a
                href="#preinscription"
                onClick={() => setMobileOpen(false)}
                className="flex min-h-[48px] items-center justify-center gap-2 rounded-[12px] bg-[#4F46E5] px-4 text-sm font-bold text-white"
              >
                Pré-inscription
                <ArrowRight className="h-4 w-4" aria-hidden="true" />
              </a>
            </div>
          </div>
        </div>
      )}
    </header>
  );
}
