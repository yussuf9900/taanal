"use client";

import React, { useState } from "react";
import {
  ArrowLeft,
  Download,
  FlaskConical,
  LogOut,
  Monitor,
  Moon,
  RefreshCw,
  Share,
  Shield,
  Smartphone,
  Sun,
  Wifi,
  WifiOff,
} from "lucide-react";
import { useTaanal } from "@/context/TaanalContext";
import type { ThemePreference } from "@/types/taanal";

interface SettingsPwaViewProps {
  onBack: () => void;
  onOpenAuth: () => void;
  onOpenOnboarding: () => void;
}

export function SettingsPwaView({
  onBack,
  onOpenAuth,
  onOpenOnboarding,
}: SettingsPwaViewProps) {
  const {
    theme,
    setTheme,
    lowDataMode,
    setLowDataMode,
    canInstallPwa,
    isIosSafari,
    isStandalonePwa,
    promptInstallPwa,
    simulatedOffline,
    setSimulatedOffline,
    swUpdateReady,
    setSimulatedSwUpdate,
    simulateZeroBalance,
    simulateCooldownReset,
    resetDemoState,
    signOut,
    pushToast,
  } = useTaanal();

  const [showIosGuide, setShowIosGuide] = useState(false);

  const handleInstallClick = async () => {
    const res = await promptInstallPwa();
    if (res === "ios-guide") {
      setShowIosGuide(true);
    }
  };

  return (
    <div className="space-y-4">
      <div className="flex items-center gap-3">
        <button
          type="button"
          onClick={onBack}
          className="inline-flex min-h-[44px] cursor-pointer items-center gap-1.5 rounded-[12px] border border-[var(--color-border)] bg-[var(--color-surface)] px-3.5 text-sm font-bold text-[var(--color-text)]"
        >
          <ArrowLeft className="h-4 w-4" aria-hidden="true" />
          Retour
        </button>
        <div>
          <h1 className="font-heading text-xl font-semibold text-[var(--color-text)]">
            Paramètres &amp; PWA
          </h1>
          <p className="text-xs text-[var(--color-text-muted)]">
            Thème, données réduites, installation et outils de test (F15–F18)
          </p>
        </div>
      </div>

      {/* Apparence : Clair / Sombre / Système (F15 & Charte p. 26) */}
      <section className="rounded-[18px] border border-[var(--color-border)] bg-[var(--color-surface)] p-4">
        <h2 className="font-heading text-sm font-semibold text-[var(--color-text)]">
          Apparence (Charte Clair / Sombre)
        </h2>
        <div className="mt-3 grid grid-cols-3 gap-2">
          {(
            [
              { id: "light", label: "Clair", icon: <Sun className="h-4 w-4" aria-hidden="true" /> },
              { id: "dark", label: "Sombre", icon: <Moon className="h-4 w-4" aria-hidden="true" /> },
              { id: "system", label: "Système", icon: <Monitor className="h-4 w-4" aria-hidden="true" /> },
            ] as { id: ThemePreference; label: string; icon: React.ReactNode }[]
          ).map((opt) => {
            const active = theme === opt.id;
            return (
              <button
                key={opt.id}
                type="button"
                onClick={() => setTheme(opt.id)}
                aria-pressed={active}
                className={`flex min-h-[46px] cursor-pointer items-center justify-center gap-1.5 rounded-[12px] border text-xs font-bold ${
                  active
                    ? "border-[#4F46E5] bg-[#4F46E5] text-white"
                    : "border-[var(--color-border)] bg-[var(--color-bg)] text-[var(--color-text)]"
                }`}
              >
                {opt.icon}
                {opt.label}
              </button>
            );
          })}
        </div>
      </section>

      {/* Mode économie de données & Installation PWA (F16) */}
      <section className="space-y-3 rounded-[18px] border border-[var(--color-border)] bg-[var(--color-surface)] p-4">
        <div className="flex items-center justify-between gap-3">
          <div>
            <p className="flex items-center gap-1.5 font-heading text-sm font-semibold text-[var(--color-text)]">
              <Wifi className="h-4 w-4 text-[#06B6D4]" aria-hidden="true" />
              Mode économie de données
            </p>
            <p className="text-xs text-[var(--color-text-muted)]">
              Limite le préchargement et coupe la lecture automatique sur le Zap
              Feed.
            </p>
          </div>
          <button
            type="button"
            role="switch"
            aria-checked={lowDataMode}
            onClick={() => setLowDataMode(!lowDataMode)}
            className={`relative inline-flex h-8 w-14 shrink-0 cursor-pointer items-center rounded-full transition-colors ${
              lowDataMode ? "bg-[#4F46E5]" : "bg-[var(--color-border)]"
            }`}
          >
            <span
              className={`inline-block h-6 w-6 transform rounded-full bg-white shadow transition-transform ${
                lowDataMode ? "translate-x-7" : "translate-x-1"
              }`}
            />
          </button>
        </div>

        <div className="border-t border-[var(--color-border)] pt-3">
          <div className="flex items-center justify-between gap-2">
            <div>
              <p className="flex items-center gap-1.5 font-heading text-sm font-semibold text-[var(--color-text)]">
                <Smartphone className="h-4 w-4 text-[var(--color-link)]" aria-hidden="true" />
                Application PWA mobile
              </p>
              <p className="text-xs text-[var(--color-text-muted)]">
                {isStandalonePwa
                  ? "Déjà installée en mode application autonome."
                  : canInstallPwa
                  ? "Installation directe disponible sur ce navigateur."
                  : isIosSafari
                  ? "Sur Safari iOS : ajout manuel à l'écran d'accueil."
                  : "Utilisable directement dans le navigateur ou via « Installer l'application »."}
              </p>
            </div>
          </div>

          {!isStandalonePwa && (
            <button
              type="button"
              onClick={handleInstallClick}
              className="mt-3 flex min-h-[46px] w-full cursor-pointer items-center justify-center gap-2 rounded-[12px] bg-[#4F46E5] px-4 text-xs font-bold text-white hover:bg-[#4338CA]"
            >
              <Download className="h-4 w-4" aria-hidden="true" />
              {canInstallPwa
                ? "Installer Taanal sur l'écran d'accueil"
                : "Voir le guide d'installation (iOS / Android)"}
            </button>
          )}

          {showIosGuide && (
            <div className="mt-3 space-y-1.5 rounded-[12px] bg-[var(--color-info-bg)] p-3 text-xs text-[var(--color-info)]">
              <p className="flex items-center gap-1.5 font-bold">
                <Share className="h-4 w-4" aria-hidden="true" />
                Installation manuelle (Safari iOS / Chrome Android)
              </p>
              <p>
                1. Appuie sur le bouton <strong>Partager</strong> (iOS) ou le
                menu <strong>⋮</strong> (Android).
              </p>
              <p>
                2. Sélectionne <strong>« Sur l&apos;écran d&apos;accueil »</strong>{" "}
                puis valide <strong>Ajouter</strong>.
              </p>
            </div>
          )}
        </div>
      </section>

      {/* Compte & droits personnels (F15 / US27) */}
      <section className="space-y-2 rounded-[18px] border border-[var(--color-border)] bg-[var(--color-surface)] p-4">
        <h2 className="flex items-center gap-1.5 font-heading text-sm font-semibold text-[var(--color-text)]">
          <Shield className="h-4 w-4 text-[var(--color-success)]" aria-hidden="true" />
          Compte, accès &amp; données personnelles
        </h2>
        <div className="grid grid-cols-1 gap-2 pt-1 sm:grid-cols-2">
          <button
            type="button"
            onClick={onOpenAuth}
            className="min-h-[44px] cursor-pointer rounded-[12px] border border-[var(--color-border)] bg-[var(--color-bg)] px-3 text-xs font-bold text-[var(--color-text)]"
          >
            Ouvrir l&apos;écran Connexion / Inscription
          </button>
          <button
            type="button"
            onClick={onOpenOnboarding}
            className="min-h-[44px] cursor-pointer rounded-[12px] border border-[var(--color-border)] bg-[var(--color-bg)] px-3 text-xs font-bold text-[var(--color-text)]"
          >
            Revoir l&apos;Onboarding (4 étapes)
          </button>
          <button
            type="button"
            onClick={() =>
              pushToast({
                tone: "info",
                title: "Demande d'export personnel enregistrée",
                detail:
                  "Traitement encadré selon les délais légaux CDP/RGPD (US27).",
              })
            }
            className="min-h-[44px] cursor-pointer rounded-[12px] border border-[var(--color-border)] bg-[var(--color-bg)] px-3 text-xs font-bold text-[var(--color-text)]"
          >
            Demander l&apos;export de mes données
          </button>
          <button
            type="button"
            onClick={() => {
              signOut();
              onOpenAuth();
            }}
            className="flex min-h-[44px] cursor-pointer items-center justify-center gap-1.5 rounded-[12px] border border-[var(--color-error)] bg-[var(--color-error-bg)] px-3 text-xs font-bold text-[var(--color-error)]"
          >
            <LogOut className="h-4 w-4" aria-hidden="true" />
            Déconnexion &amp; purge locale
          </button>
        </div>
      </section>

      {/* Simulateur QA / Démo (permet au porteur de démontrer tous les cas limites PRD) */}
      <section className="space-y-3 rounded-[18px] border border-dashed border-[var(--color-brand)] bg-[var(--color-surface-soft)] p-4">
        <div className="flex items-center gap-2">
          <FlaskConical className="h-4 w-4 text-[var(--color-link)]" aria-hidden="true" />
          <h2 className="font-heading text-sm font-semibold text-[var(--color-text)]">
            Simulateur de scénarios PRD (démo)
          </h2>
        </div>
        <p className="text-xs text-[var(--color-text-muted)]">
          Teste en 1 clic les états critiques de la spécification lors d&apos;une
          présentation.
        </p>

        <div className="grid grid-cols-1 gap-2 sm:grid-cols-2">
          <button
            type="button"
            onClick={() => setSimulatedOffline(!simulatedOffline)}
            className={`flex min-h-[44px] cursor-pointer items-center justify-center gap-1.5 rounded-[12px] border px-3 text-xs font-bold ${
              simulatedOffline
                ? "border-[var(--color-warning)] bg-[var(--color-warning-bg)] text-[var(--color-warning)]"
                : "border-[var(--color-border)] bg-[var(--color-surface)] text-[var(--color-text)]"
            }`}
          >
            <WifiOff className="h-4 w-4" aria-hidden="true" />
            {simulatedOffline ? "Quitter mode hors-ligne" : "Simuler hors-ligne (F17)"}
          </button>

          <button
            type="button"
            onClick={simulateZeroBalance}
            className="min-h-[44px] cursor-pointer rounded-[12px] border border-[var(--color-border)] bg-[var(--color-surface)] px-3 text-xs font-bold text-[var(--color-text)]"
          >
            Simuler solde 0 / 100 (US11)
          </button>

          <button
            type="button"
            onClick={() => setSimulatedSwUpdate(!swUpdateReady)}
            className="min-h-[44px] cursor-pointer rounded-[12px] border border-[var(--color-border)] bg-[var(--color-surface)] px-3 text-xs font-bold text-[var(--color-text)]"
          >
            Simuler mise à jour PWA (F18)
          </button>

          <button
            type="button"
            onClick={simulateCooldownReset}
            className="min-h-[44px] cursor-pointer rounded-[12px] border border-[var(--color-border)] bg-[var(--color-surface)] px-3 text-xs font-bold text-[var(--color-text)]"
          >
            Réinitialiser délais 168 h
          </button>
        </div>

        <button
          type="button"
          onClick={resetDemoState}
          className="flex min-h-[44px] w-full cursor-pointer items-center justify-center gap-1.5 rounded-[12px] bg-[#0F172A] px-4 text-xs font-bold text-white"
        >
          <RefreshCw className="h-4 w-4" aria-hidden="true" />
          Réinitialiser toute la démo (solde 74 / 100)
        </button>
      </section>
    </div>
  );
}
