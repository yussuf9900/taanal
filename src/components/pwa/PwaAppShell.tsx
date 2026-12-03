"use client";

import React, { useEffect, useRef, useState } from "react";
import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import gsap from "gsap";
import {
  BarChart3,
  Bell,
  Briefcase,
  Compass,
  Download,
  LayoutGrid,
  Play,
  RefreshCw,
  Sparkles,
  UserRound,
  WifiOff,
  X,
} from "lucide-react";
import { BrandLogo } from "@/components/ui/BrandLogo";
import { ThemeToggle } from "@/components/ui/ThemeToggle";
import { useTaanal } from "@/context/TaanalContext";
import { ZapFeedView } from "@/components/pwa/ZapFeedView";
import { ExploreView } from "@/components/pwa/ExploreView";
import { RankingView } from "@/components/pwa/RankingView";
import { CreatorProfileView } from "@/components/pwa/CreatorProfileView";
import { PersonalSpaceView } from "@/components/pwa/PersonalSpaceView";
import { CreatorStudioView } from "@/components/pwa/CreatorStudioView";
import { PublishZapView } from "@/components/pwa/PublishZapView";
import { NotificationsView } from "@/components/pwa/NotificationsView";
import { SettingsPwaView } from "@/components/pwa/SettingsPwaView";
import { AuthView } from "@/components/pwa/AuthView";
import { OnboardingView } from "@/components/pwa/OnboardingView";
import { VoteSheet } from "@/components/pwa/VoteSheet";
import { VoiceNoteSheet } from "@/components/pwa/VoiceNoteSheet";
import { ReportModal } from "@/components/pwa/ReportModal";
import type { Creator, UserRole } from "@/types/taanal";

type MainTab = "zap" | "explore" | "ranking" | "space" | "studio";
type SubView =
  | "main"
  | "creator"
  | "notifications"
  | "settings"
  | "auth"
  | "onboarding"
  | "publish";

export function PwaAppShell() {
  const searchParams = useSearchParams();
  const router = useRouter();
  const {
    creators,
    user,
    switchRole,
    unreadNotificationsCount,
    isOffline,
    canInstallPwa,
    isStandalonePwa,
    installBannerDismissed,
    dismissInstallBanner,
    promptInstallPwa,
    swUpdateReady,
    applySwUpdate,
  } = useTaanal();

  const initialCreator = searchParams.get("creator");
  const initialViewParam = searchParams.get("view") as SubView | null;
  const initialTabParam = searchParams.get("tab") as MainTab | null;

  const [tab, setTab] = useState<MainTab>(() =>
    initialTabParam &&
    ["zap", "explore", "ranking", "space", "studio"].includes(initialTabParam)
      ? initialTabParam
      : "zap"
  );
  const [subView, setSubView] = useState<SubView>(() => {
    if (initialCreator) return "creator";
    if (
      initialViewParam &&
      ["auth", "onboarding", "notifications", "settings", "publish"].includes(
        initialViewParam
      )
    ) {
      return initialViewParam;
    }
    return "main";
  });
  const [selectedCreatorId, setSelectedCreatorId] = useState<string | null>(
    initialCreator
  );

  // Panneaux contextuels
  const [voteTarget, setVoteTarget] = useState<Creator | null>(null);
  const [voiceTarget, setVoiceTarget] = useState<Creator | null>(null);
  const [reportTarget, setReportTarget] = useState<Creator | null>(null);

  const mainRef = useRef<HTMLDivElement>(null);

  // Synchronise uniquement le rôle si passé en paramètre d'URL
  useEffect(() => {
    const roleParam = searchParams.get("role") as UserRole | null;
    if (roleParam && ["personnel", "createur", "business"].includes(roleParam)) {
      if (roleParam !== user.role) {
        switchRole(roleParam);
      }
    }
  }, [searchParams, switchRole, user.role]);

  // Micro-transition GSAP à l'entrée des vues (220ms — Charte p. 27)
  useEffect(() => {
    const mm = gsap.matchMedia();
    mm.add("(prefers-reduced-motion: no-preference)", () => {
      if (mainRef.current) {
        gsap.fromTo(
          mainRef.current,
          { opacity: 0.35, y: 10 },
          { opacity: 1, y: 0, duration: 0.22, ease: "power2.out" }
        );
      }
    });
    return () => mm.revert();
  }, [tab, subView, selectedCreatorId]);

  const activeCreator =
    creators.find((c) => c.id === selectedCreatorId) || creators[0];

  const openCreator = (id: string) => {
    setSelectedCreatorId(id);
    setSubView("creator");
  };

  const handleRoleSwitched = (nextRole: UserRole) => {
    if (nextRole === "createur") {
      setTab("studio");
      setSubView("main");
    } else if (nextRole === "personnel") {
      setTab("space");
      setSubView("main");
    }
  };

  // Navigation basse : strictement 4 destinations selon le rôle (Charte p. 17)
  const navItems: {
    id: MainTab;
    label: string;
    icon: React.ReactNode;
  }[] =
    user.role === "createur"
      ? [
          { id: "zap", label: "Zap", icon: <Play className="h-5 w-5" aria-hidden="true" /> },
          { id: "explore", label: "Explorer", icon: <Compass className="h-5 w-5" aria-hidden="true" /> },
          { id: "ranking", label: "Classement", icon: <BarChart3 className="h-5 w-5" aria-hidden="true" /> },
          { id: "studio", label: "Studio", icon: <Sparkles className="h-5 w-5" aria-hidden="true" /> },
        ]
      : [
          { id: "zap", label: "Zap", icon: <Play className="h-5 w-5" aria-hidden="true" /> },
          { id: "explore", label: "Explorer", icon: <Compass className="h-5 w-5" aria-hidden="true" /> },
          { id: "ranking", label: "Classement", icon: <BarChart3 className="h-5 w-5" aria-hidden="true" /> },
          { id: "space", label: "Espace", icon: <UserRound className="h-5 w-5" aria-hidden="true" /> },
        ];

  return (
    <div className="min-h-screen bg-[var(--color-bg)]">
      {/* Barre supérieure PWA sticky avec safe-area */}
      <header className="sticky top-0 z-30 border-b border-[var(--color-border)] bg-[var(--color-surface)]/95 pt-safe backdrop-blur-md">
        <div className="mx-auto flex h-16 max-w-md items-center justify-between gap-2 px-3 sm:max-w-lg sm:px-4">
          <Link href="/" aria-label="Retour à la Landing Page Taanal" className="min-w-0 shrink-0">
            <BrandLogo size="sm" />
          </Link>

          <div className="flex shrink-0 items-center gap-1 sm:gap-1.5">
            <Link
              href="/screens"
              aria-label="Galerie des 19 écrans"
              title="Galerie des 19 écrans"
              className="hidden h-11 w-11 items-center justify-center rounded-[12px] border border-[var(--color-border)] bg-[var(--color-bg)] text-[var(--color-text)] min-[360px]:inline-flex"
            >
              <LayoutGrid className="h-4 w-4 text-[var(--color-link)]" aria-hidden="true" />
            </Link>

            <Link
              href="/b2b"
              aria-label="Ouvrir l'espace Business"
              title="Taanal Business"
              className="inline-flex h-11 w-11 items-center justify-center rounded-[12px] border border-[var(--color-border)] bg-[var(--color-bg)] text-[var(--color-text)]"
            >
              <Briefcase className="h-4 w-4 text-[#FF9933]" aria-hidden="true" />
            </Link>

            <ThemeToggle compact />

            <button
              type="button"
              onClick={() => setSubView("notifications")}
              aria-label={`Notifications (${unreadNotificationsCount} non lues)`}
              className="relative inline-flex h-11 w-11 cursor-pointer items-center justify-center rounded-[12px] border border-[var(--color-border)] bg-[var(--color-bg)] text-[var(--color-text)]"
            >
              <Bell className="h-5 w-5" aria-hidden="true" />
              {unreadNotificationsCount > 0 && (
                <span className="absolute top-2 right-2 h-2.5 w-2.5 rounded-full bg-[#FF9933] ring-2 ring-[var(--color-surface)]" />
              )}
            </button>
          </div>
        </div>
      </header>

      {/* Conteneur mobile-first centré */}
      <div className="mx-auto max-w-md px-4 pt-3 pb-28 sm:max-w-lg">
        {/* Bandeau Hors-ligne explicite (F17) */}
        {isOffline && (
          <div
            role="status"
            className="mb-3 flex items-center gap-2.5 rounded-[14px] border border-[var(--color-warning)] bg-[var(--color-warning-bg)] px-3.5 py-2.5 text-xs font-bold text-[var(--color-warning)]"
          >
            <WifiOff className="h-4 w-4 shrink-0" aria-hidden="true" />
            <span>
              Mode hors connexion · Contenus publics datés. Les votes sont
              temporairement désactivés.
            </span>
          </div>
        )}

        {/* Bandeau Mise à jour PWA non-disruptive (F18) */}
        {swUpdateReady && (
          <div
            role="status"
            className="mb-3 flex items-center justify-between gap-2 rounded-[14px] border border-[#06B6D4] bg-[var(--color-info-bg)] px-3.5 py-2.5 text-xs text-[var(--color-info)]"
          >
            <span className="font-bold">
              Nouvelle version PWA prête (brouillons conservés).
            </span>
            <button
              type="button"
              onClick={applySwUpdate}
              className="inline-flex min-h-[36px] shrink-0 cursor-pointer items-center gap-1 rounded-[10px] bg-[#0F172A] px-3 font-bold text-white"
            >
              <RefreshCw className="h-3.5 w-3.5" aria-hidden="true" />
              Activer
            </button>
          </div>
        )}

        {/* Invitation d'installation PWA facultative et non bloquante (F16) */}
        {canInstallPwa && !isStandalonePwa && !installBannerDismissed && (
          <div className="mb-3 flex items-center justify-between gap-2 rounded-[14px] border border-[var(--color-border)] bg-[var(--color-surface)] px-3.5 py-2.5 text-xs">
            <div className="flex items-center gap-2">
              <Download className="h-4 w-4 shrink-0 text-[var(--color-link)]" aria-hidden="true" />
              <span className="font-medium text-[var(--color-text)]">
                Installer Taanal sur ton écran d&apos;accueil
              </span>
            </div>
            <div className="flex items-center gap-1">
              <button
                type="button"
                onClick={() => void promptInstallPwa()}
                className="min-h-[36px] cursor-pointer rounded-[10px] bg-[#4F46E5] px-3 font-bold text-white"
              >
                Installer
              </button>
              <button
                type="button"
                onClick={dismissInstallBanner}
                aria-label="Ignorer l'invitation d'installation"
                className="inline-flex h-9 w-9 cursor-pointer items-center justify-center rounded-[10px] text-[var(--color-text-muted)]"
              >
                <X className="h-4 w-4" aria-hidden="true" />
              </button>
            </div>
          </div>
        )}

        {/* Zone principale des vues */}
        <main ref={mainRef}>
          {subView === "auth" && (
            <AuthView
              onSuccess={(goToOnboarding) => {
                setSubView(goToOnboarding ? "onboarding" : "main");
              }}
            />
          )}

          {subView === "onboarding" && (
            <OnboardingView onComplete={() => setSubView("main")} />
          )}

          {subView === "notifications" && (
            <NotificationsView
              onBack={() => setSubView("main")}
              onNavigateTarget={(route) => {
                if (route.startsWith("/b2b")) {
                  router.push(route);
                  return;
                }
                if (route.includes("creator=")) {
                  const id = route.split("creator=")[1];
                  openCreator(id);
                  return;
                }
                if (route.includes("tab=ranking")) {
                  setTab("ranking");
                  setSubView("main");
                  return;
                }
                setSubView("main");
              }}
            />
          )}

          {subView === "settings" && (
            <SettingsPwaView
              onBack={() => setSubView("main")}
              onOpenAuth={() => setSubView("auth")}
              onOpenOnboarding={() => setSubView("onboarding")}
            />
          )}

          {subView === "publish" && (
            <PublishZapView
              onBack={() => {
                setTab("studio");
                setSubView("main");
              }}
              onPublished={() => {
                setTab("studio");
                setSubView("main");
              }}
            />
          )}

          {subView === "creator" && activeCreator && (
            <CreatorProfileView
              creator={activeCreator}
              onBack={() => setSubView("main")}
              onOpenVote={(c) => setVoteTarget(c)}
              onOpenVoiceNote={(c) => setVoiceTarget(c)}
              onOpenReport={(c) => setReportTarget(c)}
            />
          )}

          {subView === "main" && tab === "zap" && (
            <ZapFeedView
              onOpenCreator={openCreator}
              onOpenVote={(c) => setVoteTarget(c)}
              onOpenVoiceNote={(c) => setVoiceTarget(c)}
              onOpenReport={(c) => setReportTarget(c)}
            />
          )}

          {subView === "main" && tab === "explore" && (
            <ExploreView
              onOpenCreator={openCreator}
              onOpenVote={(c) => setVoteTarget(c)}
            />
          )}

          {subView === "main" && tab === "ranking" && (
            <RankingView onOpenCreator={openCreator} />
          )}

          {subView === "main" && tab === "space" && (
            <PersonalSpaceView
              onOpenCreator={openCreator}
              onOpenSettings={() => setSubView("settings")}
              onRoleSwitched={handleRoleSwitched}
            />
          )}

          {subView === "main" && tab === "studio" && (
            <CreatorStudioView
              onOpenPublish={() => setSubView("publish")}
              onOpenSettings={() => setSubView("settings")}
              onRoleSwitched={handleRoleSwitched}
            />
          )}
        </main>

        <p className="mt-6 text-center text-[11px] text-[var(--color-text-muted)]">
          MVP interactif Taanal PWA · Données fictives de démonstration
        </p>
      </div>

      {/* Navigation basse fixe — 4 entrées max (Charte p. 17, safe-area) */}
      <nav
        aria-label="Navigation principale de l'application"
        className="fixed inset-x-0 bottom-0 z-30 border-t border-[var(--color-border)] bg-[var(--color-surface)]/95 pb-safe backdrop-blur-md"
      >
        <div className="mx-auto grid max-w-md grid-cols-4 px-2 pt-1.5 sm:max-w-lg">
          {navItems.map((item) => {
            const active = subView === "main" && tab === item.id;
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => {
                  setTab(item.id);
                  setSubView("main");
                }}
                aria-current={active ? "page" : undefined}
                className={`flex min-h-[52px] cursor-pointer flex-col items-center justify-center gap-1 rounded-[12px] text-[11px] font-bold transition-colors ${
                  active
                    ? "text-[var(--color-link)]"
                    : "text-[var(--color-text-muted)] hover:text-[var(--color-text)]"
                }`}
              >
                {item.icon}
                <span>{item.label}</span>
              </button>
            );
          })}
        </div>
      </nav>

      {/* Panneaux contextuels accessibles */}
      <VoteSheet
        key={voteTarget?.id ?? "vote-closed"}
        creator={voteTarget}
        onClose={() => setVoteTarget(null)}
      />
      <VoiceNoteSheet
        key={voiceTarget?.id ?? "voice-closed"}
        creator={voiceTarget}
        onClose={() => setVoiceTarget(null)}
      />
      <ReportModal
        key={reportTarget?.id ?? "report-closed"}
        creator={reportTarget}
        onClose={() => setReportTarget(null)}
      />
    </div>
  );
}
