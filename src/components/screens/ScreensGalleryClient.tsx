"use client";

import React, { useMemo, useRef, useState } from "react";
import Link from "next/link";
import gsap from "gsap";
import { useGSAP } from "@gsap/react";
import {
  ArrowUpRight,
  Eye,
  Monitor,
  Smartphone,
  X,
} from "lucide-react";
import { BrandLogo } from "@/components/ui/BrandLogo";
import { ThemeToggle } from "@/components/ui/ThemeToggle";

type ScreenCategory =
  | "Tous"
  | "Acquisition"
  | "Accès"
  | "App Fan PWA"
  | "Studio Créateur"
  | "Suite B2B";

interface ScreenSpec {
  id: string;
  num: string;
  title: string;
  category: Exclude<ScreenCategory, "Tous">;
  role: string;
  refs: string;
  summary: string;
  href: string;
  defaultDevice: "mobile" | "desktop";
}

const SCREENS: ScreenSpec[] = [
  {
    id: "landing",
    num: "01",
    title: "Landing Page Pré-inscription",
    category: "Acquisition",
    role: "Public",
    refs: "Charte p. 1–4, 28 · Waitlist",
    summary:
      "Hero éditorial Nuit + simulateur mobile interactif, 3 usages, storytelling GSAP et Pass Early Adopter.",
    href: "/",
    defaultDevice: "desktop",
  },
  {
    id: "gallery",
    num: "02",
    title: "Galerie / Storyboard des 19 Écrans",
    category: "Acquisition",
    role: "Présentation",
    refs: "Revue Design & Investisseurs",
    summary:
      "Vue consolidée filtrable avec prévisualisation live Mobile 390 px / Desktop et accès direct à chaque écran.",
    href: "/screens",
    defaultDevice: "desktop",
  },
  {
    id: "auth",
    num: "03",
    title: "Authentification complète",
    category: "Accès",
    role: "Tous",
    refs: "F01 · US01–US02",
    summary:
      "Connexion, inscription (CGU séparées du marketing), vérification e-mail avec renvoi limité et récupération.",
    href: "/app?view=auth",
    defaultDevice: "mobile",
  },
  {
    id: "onboarding",
    num: "04",
    title: "Onboarding Multi-étapes (4 étapes)",
    category: "Accès",
    role: "Tous",
    refs: "F02 · US03 · Charte p. 15",
    summary:
      "Choix du rôle → Identité & pays déclaré → Niches → Aperçu final, conservation des saisies au retour.",
    href: "/app?view=onboarding",
    defaultDevice: "mobile",
  },
  {
    id: "zap",
    num: "05",
    title: "Taanal Zap — Flux Vertical 10–15 s",
    category: "App Fan PWA",
    role: "Personnel · Créateur",
    refs: "F03 · US06 · Charte p. 13, 19",
    summary:
      "Lecture 12–15 s, son coupé au départ, sous-titres contrastés, boutons précédent/suivant + clavier + mode éco data.",
    href: "/app?tab=zap",
    defaultDevice: "mobile",
  },
  {
    id: "explore",
    num: "06",
    title: "Explorer & Recherche Multicritère",
    category: "App Fan PWA",
    role: "Tous",
    refs: "F03, F10 · Charte p. 18",
    summary:
      "Recherche nom/niche/ville, filtres avancés pays & score, cartes créateurs et état Zéro résultat explicite.",
    href: "/app?tab=explore",
    defaultDevice: "mobile",
  },
  {
    id: "ranking",
    num: "07",
    title: "Classement (Podium & Transparence)",
    category: "App Fan PWA",
    role: "Personnel · Créateur",
    refs: "F07 · US12 · Charte p. 18",
    summary:
      "Podium Top 3 identifié par rang, sélecteur 7 j / Mensuel, périmètre, heure de calcul et méthode publiée.",
    href: "/app?tab=ranking",
    defaultDevice: "mobile",
  },
  {
    id: "profile",
    num: "08",
    title: "Vitrine Créateur & Contenu Réservé",
    category: "App Fan PWA",
    role: "Tous",
    refs: "F04, F08 · US15 · Charte p. 20",
    summary:
      "Identité avant les chiffres, badge vérifié expliqué, séparation capital/votes/score, Gated Content verrouillé/débloqué.",
    href: "/app?creator=awa-ndiaye",
    defaultDevice: "mobile",
  },
  {
    id: "vote",
    num: "09",
    title: "Panneau de Vote Transactionnel (« Tannal »)",
    category: "App Fan PWA",
    role: "Personnel · Créateur",
    refs: "F05 · US09–US11 · Charte p. 21",
    summary:
      "Machine 6 états : Disponible, Envoi idempotent, Confirmé (74→73), Cooldown 168 h live, Solde 0, Hors-ligne.",
    href: "/app?tab=zap",
    defaultDevice: "mobile",
  },
  {
    id: "voice",
    num: "10",
    title: "Panneau Avis Vocal (Web Audio + GSAP)",
    category: "App Fan PWA",
    role: "Personnel · Créateur",
    refs: "F09 · US16 · Charte p. 25",
    summary:
      "Permission micro au clic, onde audio GSAP, réécoute, transcription accessible, refus micro récupérable + démo.",
    href: "/app?creator=awa-ndiaye",
    defaultDevice: "mobile",
  },
  {
    id: "report",
    num: "11",
    title: "Signalement Confidentiel & Blocage",
    category: "App Fan PWA",
    role: "Tous",
    refs: "F04 · US07 · Charte p. 25",
    summary:
      "Modale de signalement par motif avec anonymat du signalant garanti et option de blocage immédiat du profil.",
    href: "/app?creator=awa-ndiaye",
    defaultDevice: "mobile",
  },
  {
    id: "space",
    num: "12",
    title: "Mon Espace Personnel & Régularité",
    category: "App Fan PWA",
    role: "Personnel",
    refs: "F06 · US14 · Charte p. 22–23",
    summary:
      "Solde mensuel, historique des votes & favoris, série hebdomadaire (étoile safran Super-Vote) et switch de rôle.",
    href: "/app?role=personnel&tab=space",
    defaultDevice: "mobile",
  },
  {
    id: "settings",
    num: "13",
    title: "Paramètres PWA, Thème & Simulateur QA",
    category: "Accès",
    role: "Tous",
    refs: "F15–F18 · US26, US31–US33",
    summary:
      "Clair/Sombre/Système, mode éco data, guide installation iOS/Android, simulateur hors-ligne / solde 0 / update SW.",
    href: "/app?view=settings",
    defaultDevice: "mobile",
  },
  {
    id: "notifications",
    num: "14",
    title: "Centre de Notifications",
    category: "App Fan PWA",
    role: "Tous",
    refs: "F14 · US25",
    summary:
      "Alertes intégrées filtrables (Toutes / Non lues), marquer tout lu et redirection sécurisée vers la cible.",
    href: "/app?view=notifications",
    defaultDevice: "mobile",
  },
  {
    id: "studio",
    num: "15",
    title: "Studio Créateur (Progression & Courbe)",
    category: "Studio Créateur",
    role: "Créateur",
    refs: "F04 · Charte p. 17, 23",
    summary:
      "Impact Score, +86 votes/7 j, courbe animée GSAP, séparation votes de départ/reçus et accès messages marques.",
    href: "/app?role=createur&tab=studio",
    defaultDevice: "mobile",
  },
  {
    id: "publish",
    num: "16",
    title: "Publication d'un Zap Créateur (10–15 s)",
    category: "Studio Créateur",
    role: "Créateur",
    refs: "F03 · US05 · Charte p. 13",
    summary:
      "Aperçu 9:16, validation stricte de durée 10–15 s, sous-titres accessibles, droits de diffusion et file modération.",
    href: "/app?role=createur&view=publish",
    defaultDevice: "mobile",
  },
  {
    id: "b2b-dashboard",
    num: "17",
    title: "Dashboard Business & Shortlist Isolée",
    category: "Suite B2B",
    role: "Marque / Business",
    refs: "F10 · US18–US19",
    summary:
      "Espace cloisonné par organisation, KPIs datés avec source, recherche multicritère et shortlist persistante.",
    href: "/b2b?tab=dashboard",
    defaultDevice: "desktop",
  },
  {
    id: "b2b-versus",
    num: "18",
    title: "Comparateur Versus & Export CSV / PDF",
    category: "Suite B2B",
    role: "Marque / Business",
    refs: "F11, F13 · US20, US23–24 · p. 24",
    summary:
      "Comparatif 2 créateurs (empilé sur mobile), N/D et Non mesurée explicites, téléchargement CSV réel + job PDF.",
    href: "/b2b?tab=versus",
    defaultDevice: "desktop",
  },
  {
    id: "b2b-campaigns",
    num: "19",
    title: "Campagnes FCFA & Boîte Business",
    category: "Suite B2B",
    role: "Marque · Créateur",
    refs: "F09, F12 · US17, US21–22 · p. 25",
    summary:
      "Éditeur de brouillons de campagnes (budget FCFA, validation dates, livrables) et messagerie propositions marques.",
    href: "/b2b?tab=campaigns",
    defaultDevice: "desktop",
  },
];

const CATEGORIES: ScreenCategory[] = [
  "Tous",
  "Acquisition",
  "Accès",
  "App Fan PWA",
  "Studio Créateur",
  "Suite B2B",
];

export function ScreensGalleryClient() {
  const [category, setCategory] = useState<ScreenCategory>("Tous");
  const [preview, setPreview] = useState<ScreenSpec | null>(null);
  const [previewDevice, setPreviewDevice] = useState<"mobile" | "desktop">(
    "mobile"
  );
  const gridRef = useRef<HTMLDivElement>(null);

  const visible = useMemo(
    () =>
      category === "Tous"
        ? SCREENS
        : SCREENS.filter((s) => s.category === category),
    [category]
  );

  useGSAP(
    () => {
      const mm = gsap.matchMedia();
      mm.add("(prefers-reduced-motion: no-preference)", () => {
        const cards = gridRef.current?.querySelectorAll(".screen-card");
        if (!cards || cards.length === 0) return;
        gsap.from(cards, {
          opacity: 0,
          y: 14,
          duration: 0.3,
          stagger: 0.03,
          ease: "power2.out",
          clearProps: "transform",
        });
      });
    },
    { scope: gridRef, dependencies: [category] }
  );

  const openPreview = (screen: ScreenSpec) => {
    setPreview(screen);
    setPreviewDevice(screen.defaultDevice);
  };

  return (
    <div className="min-h-screen bg-[var(--color-bg)]">
      {/* Header */}
      <header className="sticky top-0 z-30 border-b border-[var(--color-border)] bg-[var(--color-surface)]/95 backdrop-blur-md">
        <div className="mx-auto flex h-16 max-w-6xl items-center justify-between gap-4 px-4 sm:px-6 lg:px-8">
          <Link href="/" aria-label="Retour Landing Page">
            <BrandLogo size="sm" />
          </Link>

          <div className="flex items-center gap-2">
            <Link
              href="/app"
              className="inline-flex min-h-[44px] items-center rounded-[12px] bg-[#4F46E5] px-4 text-xs font-bold text-white hover:bg-[#4338CA]"
            >
              Ouvrir le MVP PWA
            </Link>
            <Link
              href="/b2b"
              className="hidden min-h-[44px] items-center rounded-[12px] border border-[var(--color-border)] bg-[var(--color-bg)] px-4 text-xs font-bold text-[var(--color-text)] sm:inline-flex"
            >
              Suite Business
            </Link>
            <ThemeToggle compact />
          </div>
        </div>
      </header>

      <main className="mx-auto max-w-6xl px-4 py-10 sm:px-6 lg:px-8">
        <div className="max-w-2xl">
          <p className="text-xs font-bold uppercase tracking-wider text-[var(--color-link)]">
            Storyboard interactif · Charte v1.0 &amp; PRD F01–F18
          </p>
          <h1 className="mt-2 font-heading text-3xl font-semibold text-[var(--color-text)] sm:text-4xl">
            Les 19 écrans du projet Taanal.
          </h1>
          <p className="mt-2 text-base text-[var(--color-text-muted)]">
            Filtre par parcours, inspecte chaque écran en aperçu live Mobile
            (390 px) ou Desktop, ou ouvre-le directement en plein écran.
          </p>
        </div>

        {/* Filtres catégories */}
        <div className="no-scrollbar mt-6 flex gap-2 overflow-x-auto pb-2">
          {CATEGORIES.map((cat) => {
            const active = category === cat;
            const count =
              cat === "Tous"
                ? SCREENS.length
                : SCREENS.filter((s) => s.category === cat).length;
            return (
              <button
                key={cat}
                type="button"
                onClick={() => setCategory(cat)}
                aria-pressed={active}
                className={`min-h-[42px] shrink-0 cursor-pointer rounded-full border px-4 text-xs font-bold transition-colors ${
                  active
                    ? "border-[#4F46E5] bg-[#4F46E5] text-white"
                    : "border-[var(--color-border)] bg-[var(--color-surface)] text-[var(--color-text)]"
                }`}
              >
                {cat} ({count})
              </button>
            );
          })}
        </div>

        {/* Grille des 19 écrans */}
        <div
          ref={gridRef}
          className="mt-6 grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3"
        >
          {visible.map((screen) => (
            <article
              key={screen.id}
              className="screen-card flex flex-col justify-between rounded-[18px] border border-[var(--color-border)] bg-[var(--color-surface)] p-5 shadow-sm transition-colors hover:border-[var(--color-brand)]"
            >
              <div>
                <div className="flex items-center justify-between gap-2">
                  <span className="inline-flex h-8 min-w-[36px] items-center justify-center rounded-[10px] bg-[#0F172A] px-2 font-heading text-xs font-bold tabular-nums text-white">
                    {screen.num}
                  </span>
                  <span className="rounded-full bg-[var(--color-surface-soft)] px-2.5 py-0.5 text-[11px] font-bold text-[var(--color-link)]">
                    {screen.category}
                  </span>
                </div>

                <h2 className="mt-3 font-heading text-lg font-semibold text-[var(--color-text)]">
                  {screen.title}
                </h2>
                <p className="mt-1 text-xs font-medium text-[var(--color-info)]">
                  {screen.role} · {screen.refs}
                </p>
                <p className="mt-2.5 text-sm leading-relaxed text-[var(--color-text-muted)]">
                  {screen.summary}
                </p>
              </div>

              <div className="mt-5 flex items-center gap-2 border-t border-[var(--color-border)] pt-3.5">
                <button
                  type="button"
                  onClick={() => openPreview(screen)}
                  className="inline-flex min-h-[42px] flex-1 cursor-pointer items-center justify-center gap-1.5 rounded-[10px] border border-[var(--color-border)] bg-[var(--color-bg)] px-3 text-xs font-bold text-[var(--color-text)] hover:border-[var(--color-brand)]"
                >
                  <Eye className="h-4 w-4 text-[var(--color-link)]" aria-hidden="true" />
                  Aperçu live
                </button>
                <Link
                  href={screen.href}
                  className="inline-flex min-h-[42px] flex-1 items-center justify-center gap-1.5 rounded-[10px] bg-[#4F46E5] px-3 text-xs font-bold text-white hover:bg-[#4338CA]"
                >
                  Ouvrir
                  <ArrowUpRight className="h-4 w-4" aria-hidden="true" />
                </Link>
              </div>
            </article>
          ))}
        </div>
      </main>

      {/* Modale d'aperçu live (390px Mobile / 1024px Desktop) */}
      {preview && (
        <div
          role="dialog"
          aria-modal="true"
          aria-label={`Aperçu live : ${preview.title}`}
          className="fixed inset-0 z-50 flex flex-col bg-slate-950/85 p-3 backdrop-blur-sm sm:p-6"
        >
          <div className="mx-auto flex w-full max-w-6xl items-center justify-between gap-3 rounded-t-[18px] border border-white/15 bg-[#0F172A] px-4 py-3 text-white">
            <div className="min-w-0">
              <p className="truncate font-heading text-sm font-semibold">
                {preview.num} · {preview.title}
              </p>
              <p className="text-xs text-slate-400">{preview.refs}</p>
            </div>

            <div className="flex items-center gap-2">
              <div className="hidden rounded-[10px] border border-white/15 bg-white/5 p-1 sm:inline-flex">
                <button
                  type="button"
                  onClick={() => setPreviewDevice("mobile")}
                  className={`inline-flex min-h-[34px] cursor-pointer items-center gap-1.5 rounded-[8px] px-2.5 text-xs font-bold ${
                    previewDevice === "mobile"
                      ? "bg-[#4F46E5] text-white"
                      : "text-slate-300"
                  }`}
                >
                  <Smartphone className="h-3.5 w-3.5" aria-hidden="true" />
                  390 px
                </button>
                <button
                  type="button"
                  onClick={() => setPreviewDevice("desktop")}
                  className={`inline-flex min-h-[34px] cursor-pointer items-center gap-1.5 rounded-[8px] px-2.5 text-xs font-bold ${
                    previewDevice === "desktop"
                      ? "bg-[#4F46E5] text-white"
                      : "text-slate-300"
                  }`}
                >
                  <Monitor className="h-3.5 w-3.5" aria-hidden="true" />
                  Desktop
                </button>
              </div>

              <Link
                href={preview.href}
                className="inline-flex min-h-[40px] items-center gap-1 rounded-[10px] bg-[#06B6D4] px-3 text-xs font-bold text-[#0F172A]"
              >
                Plein écran
                <ArrowUpRight className="h-3.5 w-3.5" aria-hidden="true" />
              </Link>

              <button
                type="button"
                onClick={() => setPreview(null)}
                aria-label="Fermer l'aperçu"
                className="inline-flex h-10 w-10 cursor-pointer items-center justify-center rounded-[10px] border border-white/20 bg-white/10 text-white"
              >
                <X className="h-5 w-5" aria-hidden="true" />
              </button>
            </div>
          </div>

          <div className="mx-auto flex w-full max-w-6xl flex-1 items-center justify-center overflow-hidden rounded-b-[18px] border-x border-b border-white/15 bg-slate-900 p-3">
            <iframe
              src={preview.href}
              title={`Prévisualisation interactive de ${preview.title}`}
              className={`h-full rounded-[16px] border border-white/15 bg-[var(--color-bg)] shadow-2xl transition-all duration-200 ${
                previewDevice === "mobile" ? "w-full max-w-[390px]" : "w-full"
              }`}
            />
          </div>
        </div>
      )}
    </div>
  );
}
