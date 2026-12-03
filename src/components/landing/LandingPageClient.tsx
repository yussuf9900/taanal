"use client";

import React, { useRef, useState } from "react";
import Link from "next/link";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { useGSAP } from "@gsap/react";
import {
  ArrowRight,
  BarChart3,
  Briefcase,
  CheckCircle2,
  Compass,
  Download,
  Flame,
  LayoutGrid,
  Lock,
  Mic,
  Play,
  ShieldCheck,
  Smartphone,
  Sparkles,
  Star,
  TrendingUp,
  WifiOff,
} from "lucide-react";
import { LandingNavbar } from "@/components/landing/LandingNavbar";
import { HeroInteractivePhone } from "@/components/landing/HeroInteractivePhone";
import { WaitlistForm } from "@/components/landing/WaitlistForm";
import { BrandLogo } from "@/components/ui/BrandLogo";

gsap.registerPlugin(ScrollTrigger);

type PreviewTab = "fan" | "creator" | "business";

export function LandingPageClient() {
  const pageRef = useRef<HTMLDivElement>(null);
  const [activeTab, setActiveTab] = useState<PreviewTab>("fan");

  useGSAP(
    () => {
      const mm = gsap.matchMedia();
      mm.add("(prefers-reduced-motion: no-preference)", () => {
        gsap.from(".hero-stagger", {
          opacity: 0,
          y: 20,
          duration: 0.45,
          stagger: 0.08,
          ease: "power2.out",
          clearProps: "transform",
        });

        gsap.utils.toArray<HTMLElement>(".reveal-group").forEach((group) => {
          const children = group.querySelectorAll(".reveal-item");
          if (children.length === 0) return;
          gsap.from(children, {
            opacity: 0,
            y: 22,
            duration: 0.42,
            stagger: 0.08,
            ease: "power2.out",
            clearProps: "transform",
            scrollTrigger: {
              trigger: group,
              start: "top 85%",
              toggleActions: "play none none none",
            },
          });
        });
      });
    },
    { scope: pageRef }
  );

  return (
    <div ref={pageRef} className="min-h-screen bg-[var(--color-bg)]">
      <LandingNavbar />

      {/* ====================================================================
          HERO — Charte Graphique p. 1 (Nuit #0F172A + Cyan + Safran)
         ==================================================================== */}
      <section className="relative overflow-hidden bg-[#0F172A] text-white">
        <div
          aria-hidden="true"
          className="taanal-star-pattern pointer-events-none absolute inset-0 opacity-60"
        />
        <div className="relative mx-auto grid max-w-6xl grid-cols-1 items-center gap-12 px-4 py-14 sm:px-6 sm:py-20 lg:grid-cols-12 lg:px-8 lg:py-24">
          <div className="lg:col-span-7">
            <div className="hero-stagger inline-flex items-center gap-2 rounded-full border border-[#06B6D4]/30 bg-[#06B6D4]/12 px-3.5 py-1.5 text-xs font-bold uppercase tracking-wider text-[#06B6D4]">
              <Smartphone className="h-3.5 w-3.5" aria-hidden="true" />
              Pilote B2B2C · Mobile PWA &amp; SaaS Marques
            </div>

            <h1 className="hero-stagger mt-6 font-heading text-4xl font-bold leading-[1.12] tracking-tight text-white sm:text-5xl lg:text-[56px]">
              Choisis.
              <br />
              Soutiens.
              <br />
              <span className="text-[#6366F1]">Fais émerger.</span>
            </h1>

            <p className="hero-stagger mt-6 max-w-xl text-base leading-relaxed text-slate-300 sm:text-lg">
              Une identité vive pour révéler les créateurs. Un langage clair pour
              éclairer les marques. Découvre les talents en formats courts de
              10 à 15 secondes et transforme chaque soutien en signal lisible.
            </p>

            {/* Double CTA principal + lien galerie écrans */}
            <div className="hero-stagger mt-8 flex flex-col gap-3 sm:flex-row sm:flex-wrap sm:items-center">
              <a
                href="#preinscription"
                className="inline-flex min-h-[52px] cursor-pointer items-center justify-center gap-2 rounded-[12px] bg-[#4F46E5] px-6 text-sm font-bold text-white transition-colors duration-150 hover:bg-[#4338CA] active:bg-[#3730A3]"
              >
                Rejoindre la pré-inscription
                <ArrowRight className="h-4 w-4" aria-hidden="true" />
              </a>
              <Link
                href="/app"
                className="inline-flex min-h-[52px] cursor-pointer items-center justify-center gap-2 rounded-[12px] bg-[#06B6D4] px-6 text-sm font-bold text-[#0F172A] transition-opacity duration-150 hover:opacity-90"
              >
                <Play className="h-4 w-4 fill-current" aria-hidden="true" />
                Tester le MVP PWA
              </Link>
              <Link
                href="/screens"
                className="inline-flex min-h-[52px] cursor-pointer items-center justify-center gap-2 rounded-[12px] border border-white/20 bg-white/5 px-5 text-sm font-bold text-white transition-colors duration-150 hover:bg-white/15"
              >
                <LayoutGrid className="h-4 w-4 text-[#FF9933]" aria-hidden="true" />
                Voir les 19 écrans
              </Link>
            </div>

            {/* Repères factuels honnêtes (zéro statistique inventée — Charte p. 2 & D12) */}
            <div className="hero-stagger mt-10 grid max-w-xl grid-cols-3 gap-4 border-t border-white/10 pt-6">
              <div>
                <p className="font-heading text-xl font-bold tabular-nums text-white sm:text-2xl">
                  10–15 s
                </p>
                <p className="mt-0.5 text-xs text-slate-400">
                  Formats Zap verticaux
                </p>
              </div>
              <div>
                <p className="font-heading text-xl font-bold tabular-nums text-white sm:text-2xl">
                  100 / mois
                </p>
                <p className="mt-0.5 text-xs text-slate-400">
                  Votes transparents · 168 h
                </p>
              </div>
              <div>
                <p className="font-heading text-xl font-bold tabular-nums text-[#FF9933] sm:text-2xl">
                  PWA
                </p>
                <p className="mt-0.5 text-xs text-slate-400">
                  Installable sans store
                </p>
              </div>
            </div>
          </div>

          <div className="hero-stagger lg:col-span-5">
            <HeroInteractivePhone />
          </div>
        </div>
      </section>

      {/* ====================================================================
          SECTION 1 — "Le choix devient une relation" (Charte p. 3)
         ==================================================================== */}
      <section
        id="roles"
        className="reveal-group mx-auto max-w-6xl px-4 py-16 sm:px-6 sm:py-24 lg:px-8"
      >
        <div className="reveal-item max-w-2xl">
          <p className="text-xs font-bold uppercase tracking-wider text-[var(--color-link)]">
            Une marque, trois usages
          </p>
          <h2 className="mt-2 font-heading text-3xl font-semibold text-[var(--color-text)] sm:text-4xl">
            Le choix devient une relation.
          </h2>
          <p className="mt-3 text-base text-[var(--color-text-muted)]">
            Taanal relie la découverte communautaire, la progression des
            créateurs et la décision éclairée des marques sur un même socle
            transparent.
          </p>
        </div>

        <div className="mt-10 grid grid-cols-1 gap-6 md:grid-cols-3">
          {/* Carte Personnel */}
          <div className="reveal-item flex flex-col justify-between rounded-[20px] border border-[var(--color-border)] bg-[var(--color-surface)] p-6 shadow-sm transition-transform duration-200 hover:-translate-y-0.5">
            <div>
              <div className="h-1.5 w-10 rounded-full bg-[#6366F1]" />
              <div className="mt-5 inline-flex h-11 w-11 items-center justify-center rounded-[12px] bg-[#6366F1]/12 text-[#4F46E5] dark:text-[#A5B4FC]">
                <Compass className="h-5 w-5" aria-hidden="true" />
              </div>
              <h3 className="mt-4 font-heading text-xl font-semibold text-[var(--color-text)]">
                Personnel (Fan)
              </h3>
              <p className="mt-2 text-sm leading-relaxed text-[var(--color-text-muted)]">
                Découvrir vite en format Zap, voter simplement avec un solde
                clair, envoyer des avis vocaux et retrouver tes créateurs
                favoris même en mode économie de données.
              </p>
            </div>
            <Link
              href="/app?role=personnel"
              className="mt-6 inline-flex min-h-[44px] items-center gap-2 text-sm font-bold text-[var(--color-link)] hover:underline"
            >
              Ouvrir l&apos;espace Personnel
              <ArrowRight className="h-4 w-4" aria-hidden="true" />
            </Link>
          </div>

          {/* Carte Créateur */}
          <div className="reveal-item flex flex-col justify-between rounded-[20px] border border-[var(--color-border)] bg-[var(--color-surface)] p-6 shadow-sm transition-transform duration-200 hover:-translate-y-0.5">
            <div>
              <div className="h-1.5 w-10 rounded-full bg-[#06B6D4]" />
              <div className="mt-5 inline-flex h-11 w-11 items-center justify-center rounded-[12px] bg-[#06B6D4]/15 text-[#0E7490] dark:text-[#22D3EE]">
                <Sparkles className="h-5 w-5" aria-hidden="true" />
              </div>
              <h3 className="mt-4 font-heading text-xl font-semibold text-[var(--color-text)]">
                Créateur · Studio
              </h3>
              <p className="mt-2 text-sm leading-relaxed text-[var(--color-text-muted)]">
                Publier des Zaps de 10 à 15 secondes, suivre tes votes reçus
                séparément du capital initial, récompenser tes soutiens avec des
                contenus réservés et recevoir des briefs qualifiés.
              </p>
            </div>
            <Link
              href="/app?role=createur&tab=studio"
              className="mt-6 inline-flex min-h-[44px] items-center gap-2 text-sm font-bold text-[var(--color-link)] hover:underline"
            >
              Explorer le Studio Créateur
              <ArrowRight className="h-4 w-4" aria-hidden="true" />
            </Link>
          </div>

          {/* Carte Business */}
          <div className="reveal-item flex flex-col justify-between rounded-[20px] border border-[var(--color-border)] bg-[var(--color-surface)] p-6 shadow-sm transition-transform duration-200 hover:-translate-y-0.5">
            <div>
              <div className="h-1.5 w-10 rounded-full bg-[#FF9933]" />
              <div className="mt-5 inline-flex h-11 w-11 items-center justify-center rounded-[12px] bg-[#FF9933]/18 text-[#92400E] dark:text-[#FF9933]">
                <Briefcase className="h-5 w-5" aria-hidden="true" />
              </div>
              <h3 className="mt-4 font-heading text-xl font-semibold text-[var(--color-text)]">
                Marque / Business
              </h3>
              <p className="mt-2 text-sm leading-relaxed text-[var(--color-text-muted)]">
                Repérer des affinités réelles, comparer deux profils dans
                Versus avec des métriques datées et transparentes, structurer
                tes briefs en FCFA et exporter tes rapports CSV.
              </p>
            </div>
            <Link
              href="/b2b"
              className="mt-6 inline-flex min-h-[44px] items-center gap-2 text-sm font-bold text-[var(--color-link)] hover:underline"
            >
              Ouvrir Taanal Business
              <ArrowRight className="h-4 w-4" aria-hidden="true" />
            </Link>
          </div>
        </div>
      </section>

      {/* ====================================================================
          SECTION 2 — Comment fonctionne le signal (4 étapes)
         ==================================================================== */}
      <section
        id="signal"
        className="reveal-group border-y border-[var(--color-border)] bg-[var(--color-surface)] py-16 sm:py-24"
      >
        <div className="mx-auto max-w-6xl px-4 sm:px-6 lg:px-8">
          <div className="reveal-item max-w-2xl">
            <p className="text-xs font-bold uppercase tracking-wider text-[var(--color-info)]">
              Règles claires &amp; vérifiables
            </p>
            <h2 className="mt-2 font-heading text-3xl font-semibold text-[var(--color-text)] sm:text-4xl">
              Chaque signal porte un sens distinct.
            </h2>
            <p className="mt-3 text-base text-[var(--color-text-muted)]">
              Pas de boîtes noires ni de faux chiffres. Un vote Taanal mesure
              un soutien explicite enregistré selon des règles visibles avant
              chaque clic.
            </p>
          </div>

          <div className="mt-10 grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-4">
            {[
              {
                step: "01",
                title: "Regarder en 10–15 s",
                desc: "Flux vertical Zap fluide, son coupé par défaut, sous-titres sur cartouche contrasté et navigation au clavier ou boutons.",
                icon: <Play className="h-5 w-5" aria-hidden="true" />,
                tone: "bg-[#6366F1]/12 text-[#4F46E5] dark:text-[#A5B4FC]",
              },
              {
                step: "02",
                title: "Voter sans ambiguïté",
                desc: "100 votes mensuels, 1 vote par créateur toutes les 168 heures, idempotence anti-double débit et confirmation serveur.",
                icon: <CheckCircle2 className="h-5 w-5" aria-hidden="true" />,
                tone: "bg-[#06B6D4]/15 text-[#0E7490] dark:text-[#22D3EE]",
              },
              {
                step: "03",
                title: "Encourager la régularité",
                desc: "Séries hebdomadaires neutres, avis vocaux communautaires et contenus réservés aux soutiens actifs.",
                icon: <Flame className="h-5 w-5" aria-hidden="true" />,
                tone: "bg-[#FF9933]/18 text-[#92400E] dark:text-[#FF9933]",
              },
              {
                step: "04",
                title: "Éclairer les marques",
                desc: "Comparateur Versus côte à côte sur même période et même niche. Toute valeur absente s'affiche en N/D.",
                icon: <BarChart3 className="h-5 w-5" aria-hidden="true" />,
                tone: "bg-[#047857]/12 text-[#047857] dark:text-[#34D399]",
              },
            ].map((item) => (
              <div
                key={item.step}
                className="reveal-item rounded-[20px] border border-[var(--color-border)] bg-[var(--color-bg)] p-5"
              >
                <div className="flex items-center justify-between">
                  <span
                    className={`inline-flex h-11 w-11 items-center justify-center rounded-[12px] ${item.tone}`}
                  >
                    {item.icon}
                  </span>
                  <span className="font-heading text-xs font-bold tabular-nums text-[var(--color-text-muted)]">
                    {item.step}
                  </span>
                </div>
                <h3 className="mt-4 font-heading text-lg font-semibold text-[var(--color-text)]">
                  {item.title}
                </h3>
                <p className="mt-2 text-sm leading-relaxed text-[var(--color-text-muted)]">
                  {item.desc}
                </p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* ====================================================================
          SECTION 3 — Aperçu interactif des 3 espaces (Tabs)
         ==================================================================== */}
      <section
        id="apercu"
        className="reveal-group mx-auto max-w-6xl px-4 py-16 sm:px-6 sm:py-24 lg:px-8"
      >
        <div className="reveal-item flex flex-col justify-between gap-6 md:flex-row md:items-end">
          <div className="max-w-xl">
            <p className="text-xs font-bold uppercase tracking-wider text-[var(--color-link)]">
              Aperçu du MVP déployé
            </p>
            <h2 className="mt-2 font-heading text-3xl font-semibold text-[var(--color-text)] sm:text-4xl">
              Explore les interfaces avant même l&apos;ouverture.
            </h2>
          </div>

          <div
            role="tablist"
            aria-label="Choisir un espace produit à prévisualiser"
            className="inline-flex flex-wrap gap-2 rounded-[16px] border border-[var(--color-border)] bg-[var(--color-surface)] p-1.5"
          >
            {[
              { id: "fan" as const, label: "App Fan PWA" },
              { id: "creator" as const, label: "Studio Créateur" },
              { id: "business" as const, label: "Suite Versus B2B" },
            ].map((tab) => {
              const selected = activeTab === tab.id;
              return (
                <button
                  key={tab.id}
                  type="button"
                  role="tab"
                  aria-selected={selected}
                  onClick={() => setActiveTab(tab.id)}
                  className={`min-h-[44px] cursor-pointer rounded-[12px] px-4 text-sm font-bold transition-colors duration-150 ${
                    selected
                      ? "bg-[#4F46E5] text-white"
                      : "text-[var(--color-text-muted)] hover:text-[var(--color-text)]"
                  }`}
                >
                  {tab.label}
                </button>
              );
            })}
          </div>
        </div>

        <div className="reveal-item mt-8 rounded-[24px] border border-[var(--color-border)] bg-[var(--color-surface)] p-6 shadow-sm sm:p-8">
          {activeTab === "fan" && (
            <div className="grid grid-cols-1 items-center gap-8 lg:grid-cols-12">
              <div className="lg:col-span-6">
                <span className="inline-flex items-center gap-1.5 rounded-full bg-[#6366F1]/12 px-3 py-1 text-xs font-bold text-[#4F46E5] dark:text-[#A5B4FC]">
                  Mobile PWA · 4 destinations
                </span>
                <h3 className="mt-3 font-heading text-2xl font-semibold text-[var(--color-text)]">
                  Découvrir, voter et encourager à la voix en quelques gestes.
                </h3>
                <ul className="mt-4 space-y-3 text-sm text-[var(--color-text-muted)]">
                  <li className="flex items-start gap-2.5">
                    <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-[var(--color-success)]" aria-hidden="true" />
                    <span>
                      Panneau de vote transactionnel avec solde mensuel unique
                      et compte à rebours individuel 168 h.
                    </span>
                  </li>
                  <li className="flex items-start gap-2.5">
                    <Mic className="mt-0.5 h-4 w-4 shrink-0 text-[#4F46E5] dark:text-[#A5B4FC]" aria-hidden="true" />
                    <span>
                      Avis vocaux communautaires avec permission micro à la
                      demande, réécoute et transcription accessible.
                    </span>
                  </li>
                  <li className="flex items-start gap-2.5">
                    <Lock className="mt-0.5 h-4 w-4 shrink-0 text-[#06B6D4]" aria-hidden="true" />
                    <span>
                      Contenus réservés aux soutiens avec état verrouillé,
                      condition lisible et aperçu débloqué.
                    </span>
                  </li>
                </ul>
                <Link
                  href="/app"
                  className="mt-6 inline-flex min-h-[48px] items-center gap-2 rounded-[12px] bg-[#4F46E5] px-5 text-sm font-bold text-white transition-colors hover:bg-[#4338CA]"
                >
                  Lancer le MVP Mobile PWA
                  <ArrowRight className="h-4 w-4" aria-hidden="true" />
                </Link>
              </div>
              <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:col-span-6">
                <div className="rounded-[20px] bg-[#0F172A] p-5 text-white">
                  <p className="text-xs font-bold uppercase tracking-wider text-[#06B6D4]">
                    Ta régularité
                  </p>
                  <p className="mt-2 font-heading text-3xl font-bold">
                    3 semaines
                  </p>
                  <p className="text-sm text-slate-300">consécutives</p>
                  <div className="mt-4 flex gap-2">
                    {[1, 2, 3].map((w) => (
                      <span
                        key={w}
                        className="inline-flex h-10 w-10 items-center justify-center rounded-[10px] bg-[#FF9933] text-[#0F172A]"
                      >
                        <CheckCircle2 className="h-5 w-5" aria-hidden="true" />
                      </span>
                    ))}
                    {["S4", "S5"].map((w) => (
                      <span
                        key={w}
                        className="inline-flex h-10 w-10 items-center justify-center rounded-[10px] bg-slate-800 text-xs font-bold text-slate-400"
                      >
                        {w}
                      </span>
                    ))}
                  </div>
                  <div className="mt-4 flex items-center gap-2 text-xs text-slate-300">
                    <Star className="h-4 w-4 fill-[#FF9933] text-[#FF9933]" aria-hidden="true" />
                    Super-Vote · règles en cours d&apos;arbitrage
                  </div>
                </div>

                <div className="rounded-[20px] border border-[var(--color-border)] bg-[var(--color-bg)] p-5">
                  <p className="text-xs font-bold uppercase tracking-wider text-[var(--color-link)]">
                    Affichage transparent
                  </p>
                  <p className="mt-2 font-heading text-3xl font-bold tabular-nums text-[var(--color-text)]">
                    100
                  </p>
                  <p className="text-sm font-bold text-[var(--color-text)]">
                    votes de départ
                  </p>
                  <p className="mt-2 text-xs leading-relaxed text-[var(--color-text-muted)]">
                    Toujours séparés des votes réellement reçus et de
                    l&apos;Impact Score pour garantir une lecture honnête.
                  </p>
                </div>
              </div>
            </div>
          )}

          {activeTab === "creator" && (
            <div className="grid grid-cols-1 items-center gap-8 lg:grid-cols-12">
              <div className="lg:col-span-6">
                <span className="inline-flex items-center gap-1.5 rounded-full bg-[#06B6D4]/15 px-3 py-1 text-xs font-bold text-[#0E7490] dark:text-[#22D3EE]">
                  Studio Créateur · Publication &amp; Progression
                </span>
                <h3 className="mt-3 font-heading text-2xl font-semibold text-[var(--color-text)]">
                  Publie tes Zaps 10–15s et pilote ta dynamique communautaire.
                </h3>
                <p className="mt-3 text-sm leading-relaxed text-[var(--color-text-muted)]">
                  Le Studio réunit tes votes reçus sur 7 jours, l&apos;évolution
                  de ton Impact Score, la mise en ligne encadrée de tes Zaps
                  (validation durée &amp; sous-titres) et tes messages marques.
                </p>
                <Link
                  href="/app?role=createur&tab=studio"
                  className="mt-6 inline-flex min-h-[48px] items-center gap-2 rounded-[12px] bg-[#4F46E5] px-5 text-sm font-bold text-white transition-colors hover:bg-[#4338CA]"
                >
                  Ouvrir le Studio Créateur
                  <ArrowRight className="h-4 w-4" aria-hidden="true" />
                </Link>
              </div>
              <div className="rounded-[20px] bg-[#0F172A] p-6 text-white lg:col-span-6">
                <p className="text-xs font-bold uppercase tracking-wider text-[#06B6D4]">
                  Studio Créateur · Exemple fictif
                </p>
                <div className="mt-4 grid grid-cols-2 gap-4">
                  <div>
                    <p className="font-heading text-3xl font-bold tabular-nums">
                      1 280
                    </p>
                    <p className="text-xs text-slate-400">Impact Score*</p>
                  </div>
                  <div>
                    <p className="font-heading text-3xl font-bold tabular-nums text-[#06B6D4]">
                      +86
                    </p>
                    <p className="text-xs text-slate-400">Votes reçus / 7 j</p>
                  </div>
                </div>
                <div className="mt-5 flex items-end gap-2 pt-2">
                  {[28, 38, 34, 52, 48, 72, 92].map((h, i) => (
                    <div key={i} className="flex flex-1 flex-col items-center gap-1.5">
                      <div
                        className="w-full rounded-t-md bg-[#06B6D4]"
                        style={{ height: `${h}px` }}
                      />
                      <span className="text-[10px] text-slate-400">
                        {["L", "M", "M", "J", "V", "S", "D"][i]}
                      </span>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          )}

          {activeTab === "business" && (
            <div className="grid grid-cols-1 items-center gap-8 lg:grid-cols-12">
              <div className="lg:col-span-5">
                <span className="inline-flex items-center gap-1.5 rounded-full bg-[#FF9933]/20 px-3 py-1 text-xs font-bold text-[#92400E] dark:text-[#FF9933]">
                  Taanal Business · SaaS Responsive
                </span>
                <h3 className="mt-3 font-heading text-2xl font-semibold text-[var(--color-text)]">
                  Comparer des critères, éclairer une décision.
                </h3>
                <p className="mt-3 text-sm leading-relaxed text-[var(--color-text-muted)]">
                  Shortlist multi-critères, tableau Versus 2 créateurs, briefs
                  de campagne en FCFA et export CSV documenté — sans jamais
                  confondre un vote avec une vente.
                </p>
                <Link
                  href="/b2b"
                  className="mt-6 inline-flex min-h-[48px] items-center gap-2 rounded-[12px] bg-[#4F46E5] px-5 text-sm font-bold text-white transition-colors hover:bg-[#4338CA]"
                >
                  Ouvrir la Suite Business
                  <ArrowRight className="h-4 w-4" aria-hidden="true" />
                </Link>
              </div>
              <div className="overflow-x-auto rounded-[16px] border border-[var(--color-border)] bg-[var(--color-bg)] p-4 lg:col-span-7">
                <p className="mb-3 text-xs font-bold uppercase tracking-wider text-[var(--color-link)]">
                  Versus / 30 derniers jours · Exemple fictif
                </p>
                <table className="w-full text-left text-sm">
                  <thead>
                    <tr className="border-b border-[var(--color-border)] text-xs text-[var(--color-text-muted)]">
                      <th className="py-2 pr-3">Indicateur</th>
                      <th className="py-2 pr-3 font-bold text-[var(--color-text)]">
                        Awa Ndiaye
                      </th>
                      <th className="py-2 font-bold text-[var(--color-text)]">
                        Moussa Diop
                      </th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-[var(--color-border)] tabular-nums">
                    <tr>
                      <td className="py-2.5 pr-3 text-[var(--color-text-muted)]">
                        Impact Score*
                      </td>
                      <td className="py-2.5 pr-3 font-bold text-[var(--color-link)]">
                        1 280
                      </td>
                      <td className="py-2.5 font-bold text-[var(--color-link)]">
                        1 165
                      </td>
                    </tr>
                    <tr>
                      <td className="py-2.5 pr-3 text-[var(--color-text-muted)]">
                        Évolution
                      </td>
                      <td className="py-2.5 pr-3 font-bold text-[var(--color-success)]">
                        +12 %
                      </td>
                      <td className="py-2.5 font-bold text-[var(--color-success)]">
                        +8 %
                      </td>
                    </tr>
                    <tr>
                      <td className="py-2.5 pr-3 text-[var(--color-text-muted)]">
                        Régularité hebdo
                      </td>
                      <td className="py-2.5 pr-3 text-[var(--color-text-muted)]">
                        N/D
                      </td>
                      <td className="py-2.5 text-[var(--color-text-muted)]">
                        N/D
                      </td>
                    </tr>
                    <tr>
                      <td className="py-2.5 pr-3 text-[var(--color-text-muted)]">
                        Conversion
                      </td>
                      <td className="py-2.5 pr-3 text-[var(--color-text-muted)]">
                        Non mesurée
                      </td>
                      <td className="py-2.5 text-[var(--color-text-muted)]">
                        Non mesurée
                      </td>
                    </tr>
                  </tbody>
                </table>
              </div>
            </div>
          )}
        </div>
      </section>

      {/* ====================================================================
          SECTION 4 — Confiance, Accessibilité & PWA Mobile
         ==================================================================== */}
      <section className="reveal-group border-y border-[var(--color-border)] bg-[var(--color-surface)] py-14">
        <div className="mx-auto grid max-w-6xl grid-cols-1 gap-6 px-4 sm:grid-cols-2 sm:px-6 lg:grid-cols-4 lg:px-8">
          {[
            {
              icon: <Download className="h-5 w-5 text-[#4F46E5] dark:text-[#A5B4FC]" aria-hidden="true" />,
              title: "PWA sans friction store",
              body: "Accessible immédiatement par navigateur HTTPS et installable sur écran d'accueil Android & iOS.",
            },
            {
              icon: <WifiOff className="h-5 w-5 text-[#06B6D4]" aria-hidden="true" />,
              title: "Réseau maîtrisé",
              body: "Mode économie de données réel et comportement hors-ligne explicite (zéro vote fantôme).",
            },
            {
              icon: <ShieldCheck className="h-5 w-5 text-[#047857] dark:text-[#34D399]" aria-hidden="true" />,
              title: "Accessibilité WCAG 2.2 AA",
              body: "Contrastes ≥ 4.5:1 vérifiés en clair et sombre, cibles tactiles ≥ 44 px et support clavier.",
            },
            {
              icon: <TrendingUp className="h-5 w-5 text-[#FF9933]" aria-hidden="true" />,
              title: "Données honnêtes",
              body: "Méthode publiée, date de fraîcheur visible et distinction stricte entre 0, N/D et Non mesurée.",
            },
          ].map((card) => (
            <div key={card.title} className="reveal-item flex items-start gap-3.5">
              <div className="inline-flex h-11 w-11 shrink-0 items-center justify-center rounded-[12px] border border-[var(--color-border)] bg-[var(--color-bg)]">
                {card.icon}
              </div>
              <div>
                <h3 className="font-heading text-base font-semibold text-[var(--color-text)]">
                  {card.title}
                </h3>
                <p className="mt-1 text-xs leading-relaxed text-[var(--color-text-muted)]">
                  {card.body}
                </p>
              </div>
            </div>
          ))}
        </div>
      </section>

      {/* ====================================================================
          SECTION 5 — PRÉ-INSCRIPTION (Waitlist)
         ==================================================================== */}
      <section
        id="preinscription"
        className="reveal-group mx-auto max-w-6xl px-4 py-16 sm:px-6 sm:py-24 lg:px-8"
      >
        <div className="grid grid-cols-1 items-start gap-10 lg:grid-cols-12">
          <div className="reveal-item lg:col-span-5">
            <span className="inline-flex items-center gap-1.5 rounded-full bg-[#FF9933] px-3 py-1 text-xs font-bold text-[#0F172A]">
              <Star className="h-3.5 w-3.5 fill-current" aria-hidden="true" />
              Cohorte Pilote 2026
            </span>
            <h2 className="mt-4 font-heading text-3xl font-semibold text-[var(--color-text)] sm:text-4xl">
              Ton choix fait émerger.
            </h2>
            <p className="mt-3 text-base leading-relaxed text-[var(--color-text-muted)]">
              Rejoins la pré-inscription pour faire partie des premiers fans,
              créateurs ou marques partenaires à tester Taanal en conditions
              réelles.
            </p>

            <div className="mt-6 space-y-4 rounded-[20px] border border-[var(--color-border)] bg-[var(--color-surface)] p-5">
              <h3 className="font-heading text-base font-semibold text-[var(--color-text)]">
                Ce que t&apos;apporte le Pass Early Adopter
              </h3>
              <ul className="space-y-2.5 text-sm text-[var(--color-text-muted)]">
                <li className="flex items-start gap-2.5">
                  <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-[var(--color-success)]" aria-hidden="true" />
                  <span>
                    Accès prioritaire dès l&apos;ouverture de la PWA pilote sur
                    mobile et desktop.
                  </span>
                </li>
                <li className="flex items-start gap-2.5">
                  <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-[var(--color-success)]" aria-hidden="true" />
                  <span>
                    Accompagnement dédié pour la création de ton profil
                    Créateur ou organisation Marque.
                  </span>
                </li>
                <li className="flex items-start gap-2.5">
                  <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-[var(--color-success)]" aria-hidden="true" />
                  <span>
                    Droit de participer aux ateliers UX pour affiner les règles
                    du Super-Vote et du Gated Content.
                  </span>
                </li>
              </ul>
            </div>
          </div>

          <div className="reveal-item lg:col-span-7">
            <WaitlistForm />
          </div>
        </div>
      </section>

      {/* ====================================================================
          FOOTER
         ==================================================================== */}
      <footer className="border-t border-white/10 bg-[#0F172A] py-12 text-slate-300">
        <div className="mx-auto flex max-w-6xl flex-col justify-between gap-8 px-4 sm:px-6 md:flex-row md:items-center lg:px-8">
          <div>
            <BrandLogo size="sm" onDarkSurface />
            <p className="mt-3 max-w-sm text-sm text-slate-400">
              Révéler les talents par le choix des publics. MVP interactif PWA
              — données de démonstration et profils fictifs.
            </p>
          </div>
          <div className="flex flex-wrap items-center gap-5 text-sm font-medium">
            <Link href="/app" className="hover:text-white">
              MVP Mobile PWA
            </Link>
            <Link href="/b2b" className="hover:text-white">
              Suite Business
            </Link>
            <Link href="/screens" className="hover:text-white">
              Galerie des 19 écrans
            </Link>
            <a href="#preinscription" className="text-[#A5B4FC] hover:text-white">
              Pré-inscription
            </a>
          </div>
        </div>
        <div className="mx-auto mt-8 max-w-6xl border-t border-white/10 px-4 pt-6 text-xs text-slate-500 sm:px-6 lg:px-8">
          © 2026 Taanal · Charte Graphique v1.0 · Ton choix fait émerger.
        </div>
      </footer>
    </div>
  );
}
