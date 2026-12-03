"use client";

import React, { useMemo, useState } from "react";
import Link from "next/link";
import { useSearchParams } from "next/navigation";
import {
  ArrowRight,
  Bookmark,
  Briefcase,
  GitCompare,
  LayoutDashboard,
  LayoutGrid,
  Menu,
  MessageSquare,
  Search,
  Shield,
  ShieldCheck,
  Smartphone,
  X,
} from "lucide-react";
import { NICHES } from "@/data/mockData";
import { BrandLogo } from "@/components/ui/BrandLogo";
import { ThemeToggle } from "@/components/ui/ThemeToggle";
import { useTaanal } from "@/context/TaanalContext";
import { B2BVersusView } from "@/components/b2b/B2BVersusView";
import { B2BCampaignsView } from "@/components/b2b/B2BCampaignsView";
import { B2BMessagesView } from "@/components/b2b/B2BMessagesView";
import type { CreatorNiche } from "@/types/taanal";

type B2BTab = "dashboard" | "versus" | "campaigns" | "messages";

export function B2BShell() {
  const searchParams = useSearchParams();
  const {
    creators,
    shortlist,
    toggleShortlist,
    setVersusPair,
    campaigns,
    messages,
  } = useTaanal();

  const initialTab = (() => {
    const t = searchParams.get("tab") as B2BTab | null;
    return t && ["dashboard", "versus", "campaigns", "messages"].includes(t)
      ? t
      : "dashboard";
  })();

  const [tab, setTab] = useState<B2BTab>(initialTab);
  const [drawerOpen, setDrawerOpen] = useState(false);
  const [search, setSearch] = useState("");
  const [niche, setNiche] = useState<"Toutes" | CreatorNiche>("Toutes");

  const filteredCreators = useMemo(() => {
    const q = search.trim().toLowerCase();
    return creators.filter((c) => {
      if (
        q &&
        !(
          c.name.toLowerCase().includes(q) ||
          c.niche.toLowerCase().includes(q) ||
          c.city.toLowerCase().includes(q)
        )
      ) {
        return false;
      }
      if (niche !== "Toutes" && c.niche !== niche) return false;
      return true;
    });
  }, [creators, search, niche]);

  const navLinks: { id: B2BTab; label: string; icon: React.ReactNode }[] = [
    {
      id: "dashboard",
      label: "Dashboard & Shortlist",
      icon: <LayoutDashboard className="h-4 w-4" aria-hidden="true" />,
    },
    {
      id: "versus",
      label: "Comparateur Versus",
      icon: <GitCompare className="h-4 w-4" aria-hidden="true" />,
    },
    {
      id: "campaigns",
      label: `Campagnes (${campaigns.length})`,
      icon: <Briefcase className="h-4 w-4" aria-hidden="true" />,
    },
    {
      id: "messages",
      label: `Messages (${messages.length})`,
      icon: <MessageSquare className="h-4 w-4" aria-hidden="true" />,
    },
  ];

  const openVersusWithShortlist = () => {
    if (shortlist.length >= 2) {
      setVersusPair([shortlist[0], shortlist[1]]);
    }
    setTab("versus");
  };

  return (
    <div className="min-h-screen bg-[var(--color-bg)] lg:flex">
      {/* Sidebar Desktop (lg+) */}
      <aside className="hidden w-72 shrink-0 flex-col justify-between border-r border-white/10 bg-[#0F172A] p-5 text-white lg:flex">
        <div>
          <Link href="/" aria-label="Accueil Taanal">
            <BrandLogo size="sm" onDarkSurface />
          </Link>

          <div className="mt-5 rounded-[14px] border border-white/10 bg-white/5 p-3">
            <p className="flex items-center gap-1.5 text-[11px] font-bold uppercase tracking-wider text-[#06B6D4]">
              <Shield className="h-3.5 w-3.5" aria-hidden="true" />
              Organisation isolée
            </p>
            <p className="mt-1 font-heading text-sm font-semibold text-white">
              Atelier Teranga (Démo)
            </p>
            <p className="text-[11px] text-slate-400">
              Données cloisonnées · Pilote B2B
            </p>
          </div>

          <nav aria-label="Navigation Taanal Business" className="mt-6 space-y-1.5">
            {navLinks.map((item) => {
              const active = tab === item.id;
              return (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => setTab(item.id)}
                  aria-current={active ? "page" : undefined}
                  className={`flex min-h-[46px] w-full cursor-pointer items-center gap-2.5 rounded-[12px] px-3.5 text-sm font-bold transition-colors ${
                    active
                      ? "bg-[#4F46E5] text-white"
                      : "text-slate-300 hover:bg-white/10 hover:text-white"
                  }`}
                >
                  {item.icon}
                  {item.label}
                </button>
              );
            })}
          </nav>
        </div>

        <div className="space-y-2 border-t border-white/10 pt-4">
          <Link
            href="/app"
            className="flex min-h-[44px] items-center gap-2 rounded-[12px] bg-white/8 px-3.5 text-xs font-bold text-slate-200 hover:bg-white/15"
          >
            <Smartphone className="h-4 w-4 text-[#06B6D4]" aria-hidden="true" />
            Basculer vers l&apos;app PWA
          </Link>
          <Link
            href="/screens"
            className="flex min-h-[44px] items-center gap-2 rounded-[12px] bg-white/8 px-3.5 text-xs font-bold text-slate-200 hover:bg-white/15"
          >
            <LayoutGrid className="h-4 w-4 text-[#FF9933]" aria-hidden="true" />
            Galerie des 19 écrans
          </Link>
        </div>
      </aside>

      {/* Colonne principale */}
      <div className="flex min-w-0 flex-1 flex-col">
        {/* Topbar responsive */}
        <header className="sticky top-0 z-30 flex h-16 items-center justify-between gap-3 border-b border-[var(--color-border)] bg-[var(--color-surface)]/95 px-4 backdrop-blur-md lg:px-8">
          <div className="flex items-center gap-2.5 lg:hidden">
            <button
              type="button"
              onClick={() => setDrawerOpen((o) => !o)}
              aria-label="Menu Business"
              className="inline-flex h-11 w-11 cursor-pointer items-center justify-center rounded-[12px] border border-[var(--color-border)] bg-[var(--color-bg)]"
            >
              {drawerOpen ? (
                <X className="h-5 w-5" aria-hidden="true" />
              ) : (
                <Menu className="h-5 w-5" aria-hidden="true" />
              )}
            </button>
            <BrandLogo size="sm" />
          </div>

          <div className="hidden lg:block">
            <p className="text-xs font-bold text-[var(--color-text-muted)]">
              Taanal Business · Agrégats datés (Aujourd&apos;hui 18:00 GMT)
            </p>
          </div>

          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={openVersusWithShortlist}
              className="inline-flex min-h-[44px] cursor-pointer items-center gap-1.5 rounded-[12px] bg-[#FF9933] px-3.5 text-xs font-bold text-[#0F172A]"
            >
              <GitCompare className="h-4 w-4" aria-hidden="true" />
              Shortlist ({shortlist.length}) → Versus
            </button>
            <ThemeToggle compact />
          </div>
        </header>

        {/* Tiroir mobile (Design UX §Responsive : navigation en tiroir sur SaaS mobile) */}
        {drawerOpen && (
          <div className="border-b border-[var(--color-border)] bg-[var(--color-surface)] p-4 lg:hidden">
            <div className="flex flex-col gap-1.5">
              {navLinks.map((item) => (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => {
                    setTab(item.id);
                    setDrawerOpen(false);
                  }}
                  className={`flex min-h-[46px] cursor-pointer items-center gap-2.5 rounded-[12px] px-3.5 text-sm font-bold ${
                    tab === item.id
                      ? "bg-[#4F46E5] text-white"
                      : "bg-[var(--color-bg)] text-[var(--color-text)]"
                  }`}
                >
                  {item.icon}
                  {item.label}
                </button>
              ))}
              <div className="mt-2 grid grid-cols-2 gap-2">
                <Link
                  href="/app"
                  className="flex min-h-[44px] items-center justify-center rounded-[12px] border border-[var(--color-border)] text-xs font-bold text-[var(--color-text)]"
                >
                  App PWA
                </Link>
                <Link
                  href="/screens"
                  className="flex min-h-[44px] items-center justify-center rounded-[12px] border border-[var(--color-border)] text-xs font-bold text-[var(--color-text)]"
                >
                  19 écrans
                </Link>
              </div>
            </div>
          </div>
        )}

        {/* Contenu principal */}
        <main className="mx-auto w-full max-w-6xl flex-1 px-4 py-6 sm:px-6 lg:px-8">
          {tab === "dashboard" && (
            <div className="space-y-6">
              <div>
                <p className="text-xs font-bold uppercase tracking-wider text-[var(--color-link)]">
                  Dashboard Marque · F10 / US18–US19
                </p>
                <h1 className="mt-1 font-heading text-2xl font-semibold text-[var(--color-text)] sm:text-3xl">
                  Sourcing créateurs &amp; shortlist
                </h1>
              </div>

              {/* KPIs documentés avec source, période et fraîcheur */}
              <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
                {[
                  {
                    label: "Créateurs suivis (pilote)",
                    value: String(creators.length),
                    meta: "Source : registre public · Fraîcheur 18:00 GMT",
                  },
                  {
                    label: "Shortlist active",
                    value: String(shortlist.length),
                    meta: "Organisation Atelier Teranga · Persistée",
                  },
                  {
                    label: "Campagnes en préparation",
                    value: String(campaigns.length),
                    meta: "Briefs déclaratifs en FCFA · Sans paiement",
                  },
                ].map((kpi) => (
                  <div
                    key={kpi.label}
                    className="rounded-[18px] border border-[var(--color-border)] bg-[var(--color-surface)] p-5"
                  >
                    <p className="text-xs font-bold text-[var(--color-text-muted)]">
                      {kpi.label}
                    </p>
                    <p className="mt-2 font-heading text-3xl font-bold tabular-nums text-[var(--color-text)]">
                      {kpi.value}
                    </p>
                    <p className="mt-1 text-[11px] text-[var(--color-text-muted)]">
                      {kpi.meta}
                    </p>
                  </div>
                ))}
              </div>

              {/* Recherche multicritère B2B */}
              <div className="flex flex-col gap-3 rounded-[18px] border border-[var(--color-border)] bg-[var(--color-surface)] p-4 sm:flex-row sm:items-center">
                <div className="relative flex-1">
                  <label htmlFor="b2b-search" className="sr-only">
                    Rechercher un créateur
                  </label>
                  <Search
                    className="pointer-events-none absolute top-1/2 left-3.5 h-4 w-4 -translate-y-1/2 text-[var(--color-text-muted)]"
                    aria-hidden="true"
                  />
                  <input
                    id="b2b-search"
                    type="search"
                    value={search}
                    onChange={(e) => setSearch(e.target.value)}
                    placeholder="Filtrer par nom, niche, ville déclarée…"
                    className="min-h-[46px] w-full rounded-[12px] border border-[var(--color-input-border)] bg-[var(--color-bg)] pr-4 pl-10 text-sm text-[var(--color-text)]"
                  />
                </div>
                <select
                  aria-label="Filtrer par niche"
                  value={niche}
                  onChange={(e) =>
                    setNiche(e.target.value as "Toutes" | CreatorNiche)
                  }
                  className="min-h-[46px] rounded-[12px] border border-[var(--color-input-border)] bg-[var(--color-bg)] px-3.5 text-sm font-bold text-[var(--color-text)]"
                >
                  <option value="Toutes">Toutes les niches</option>
                  {NICHES.map((n) => (
                    <option key={n} value={n}>
                      {n}
                    </option>
                  ))}
                </select>
              </div>

              {/* Grille créateurs avec action Shortlist + Compare */}
              <div className="grid grid-cols-1 gap-4 md:grid-cols-2 xl:grid-cols-3">
                {filteredCreators.map((creator) => {
                  const inShortlist = shortlist.includes(creator.id);
                  return (
                    <article
                      key={creator.id}
                      className="flex flex-col justify-between rounded-[18px] border border-[var(--color-border)] bg-[var(--color-surface)] p-4"
                    >
                      <div>
                        <div className="flex items-start justify-between gap-2">
                          <div className="flex items-center gap-3">
                            {/* eslint-disable-next-line @next/next/no-img-element */}
                            <img
                              src={creator.avatar}
                              alt={creator.name}
                              className="h-12 w-12 rounded-full object-cover"
                            />
                            <div>
                              <h2 className="flex items-center gap-1 font-heading text-base font-semibold text-[var(--color-text)]">
                                {creator.name}
                                {creator.verified && (
                                  <ShieldCheck
                                    className="h-4 w-4 text-[#06B6D4]"
                                    aria-hidden="true"
                                  />
                                )}
                              </h2>
                              <p className="text-xs text-[var(--color-text-muted)]">
                                {creator.niche} · {creator.city},{" "}
                                {creator.country}
                              </p>
                            </div>
                          </div>
                          <button
                            type="button"
                            onClick={() => toggleShortlist(creator.id)}
                            aria-pressed={inShortlist}
                            aria-label={
                              inShortlist
                                ? `Retirer ${creator.name} de la shortlist`
                                : `Ajouter ${creator.name} à la shortlist`
                            }
                            className={`inline-flex h-10 w-10 cursor-pointer items-center justify-center rounded-[10px] border ${
                              inShortlist
                                ? "border-[#FF9933] bg-[#FF9933] text-[#0F172A]"
                                : "border-[var(--color-border)] bg-[var(--color-bg)] text-[var(--color-text-muted)]"
                            }`}
                          >
                            <Bookmark
                              className={`h-4 w-4 ${
                                inShortlist ? "fill-current" : ""
                              }`}
                              aria-hidden="true"
                            />
                          </button>
                        </div>

                        <div className="mt-4 grid grid-cols-3 gap-2 rounded-[12px] bg-[var(--color-bg)] p-2.5 text-xs tabular-nums">
                          <div>
                            <span className="block text-[10px] text-[var(--color-text-muted)]">
                              Impact*
                            </span>
                            <strong className="text-[var(--color-link)]">
                              {creator.impactScore.toLocaleString("fr-FR")}
                            </strong>
                          </div>
                          <div>
                            <span className="block text-[10px] text-[var(--color-text-muted)]">
                              7 jours
                            </span>
                            <strong className="text-[var(--color-text)]">
                              +{creator.votesLast7Days}
                            </strong>
                          </div>
                          <div>
                            <span className="block text-[10px] text-[var(--color-text-muted)]">
                              Évolution
                            </span>
                            <strong className="text-[var(--color-success)]">
                              +{creator.scoreEvolutionPct} %
                            </strong>
                          </div>
                        </div>
                      </div>

                      <div className="mt-4 flex gap-2">
                        <button
                          type="button"
                          onClick={() => {
                            const other =
                              creators.find((c) => c.id !== creator.id)?.id ||
                              creator.id;
                            setVersusPair([creator.id, other]);
                            setTab("versus");
                          }}
                          className="flex min-h-[42px] flex-1 cursor-pointer items-center justify-center gap-1.5 rounded-[10px] bg-[#4F46E5] px-3 text-xs font-bold text-white hover:bg-[#4338CA]"
                        >
                          Versus
                          <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
                        </button>
                        <button
                          type="button"
                          onClick={() => setTab("messages")}
                          className="min-h-[42px] cursor-pointer rounded-[10px] border border-[var(--color-border)] px-3 text-xs font-bold text-[var(--color-text)]"
                        >
                          Contacter
                        </button>
                      </div>
                    </article>
                  );
                })}
              </div>
            </div>
          )}

          {tab === "versus" && <B2BVersusView />}
          {tab === "campaigns" && <B2BCampaignsView />}
          {tab === "messages" && (
            <B2BMessagesView defaultCreatorId={searchParams.get("creator")} />
          )}
        </main>
      </div>
    </div>
  );
}
