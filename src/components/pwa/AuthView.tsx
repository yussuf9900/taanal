"use client";

import React, { useState } from "react";
import {
  AlertCircle,
  ArrowRight,
  CheckCircle2,
  KeyRound,
  MailCheck,
} from "lucide-react";
import { BrandLogo } from "@/components/ui/BrandLogo";
import { useTaanal } from "@/context/TaanalContext";

interface AuthViewProps {
  onSuccess: (goToOnboarding: boolean) => void;
}

type AuthMode = "login" | "signup" | "verify" | "forgot";

export function AuthView({ onSuccess }: AuthViewProps) {
  const { updateUser, pushToast } = useTaanal();
  const [mode, setMode] = useState<AuthMode>("login");
  const [email, setEmail] = useState("amadou.diagne@exemple.sn");
  const [password, setPassword] = useState("TaanalPilote2026!");
  const [fullName, setFullName] = useState("Amadou Diagne");
  const [acceptedCgu, setAcceptedCgu] = useState(false);
  const [marketingOptIn, setMarketingOptIn] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [resendCooldown, setResendCooldown] = useState(0);

  const handleLogin = (e: React.FormEvent) => {
    e.preventDefault();
    if (!email.includes("@") || password.length < 6) {
      setError("Vérifie ton adresse e-mail et ton mot de passe (6 car. min).");
      return;
    }
    setError(null);
    updateUser({ authenticated: true, emailVerified: true, email });
    pushToast({
      tone: "success",
      title: "Connexion réussie (démo)",
      detail: "Bon retour sur Taanal.",
    });
    onSuccess(false);
  };

  const handleSignup = (e: React.FormEvent) => {
    e.preventDefault();
    if (fullName.trim().length < 2) {
      setError("Indique ton prénom et ton nom.");
      return;
    }
    if (!email.includes("@")) {
      setError("Saisis une adresse e-mail valide.");
      return;
    }
    if (password.length < 8) {
      setError("Choisis un mot de passe d'au moins 8 caractères.");
      return;
    }
    if (!acceptedCgu) {
      setError("Accepte les CGU pour créer un compte (F01).");
      return;
    }
    setError(null);
    updateUser({
      fullName: fullName.trim(),
      email: email.trim(),
      authenticated: false,
      emailVerified: false,
    });
    setMode("verify");
  };

  const handleVerifyComplete = () => {
    updateUser({
      authenticated: true,
      emailVerified: true,
      onboardingCompleted: false,
    });
    pushToast({
      tone: "success",
      title: "E-mail vérifié",
      detail: "Complète maintenant ton onboarding.",
    });
    onSuccess(true);
  };

  const handleResend = () => {
    if (resendCooldown > 0) return;
    setResendCooldown(30);
    pushToast({
      tone: "info",
      title: "Lien de vérification renvoyé",
      detail: "Renvoi limité pour protéger le compte (US02).",
    });
    const timer = window.setInterval(() => {
      setResendCooldown((prev) => {
        if (prev <= 1) {
          window.clearInterval(timer);
          return 0;
        }
        return prev - 1;
      });
    }, 1000);
  };

  return (
    <div className="mx-auto max-w-md py-4">
      <div className="mb-5 flex flex-col items-center text-center">
        <BrandLogo size="md" />
        <p className="mt-2 text-xs font-bold uppercase tracking-wider text-[var(--color-info)]">
          Accès sécurisé · F01 / US01–US02
        </p>
      </div>

      {/* Sélecteur Connexion / Inscription */}
      {(mode === "login" || mode === "signup") && (
        <div className="mb-4 grid grid-cols-2 gap-1.5 rounded-[14px] border border-[var(--color-border)] bg-[var(--color-surface)] p-1">
          <button
            type="button"
            onClick={() => {
              setMode("login");
              setError(null);
            }}
            className={`min-h-[44px] cursor-pointer rounded-[10px] text-sm font-bold transition-colors ${
              mode === "login"
                ? "bg-[#4F46E5] text-white"
                : "text-[var(--color-text-muted)]"
            }`}
          >
            Connexion
          </button>
          <button
            type="button"
            onClick={() => {
              setMode("signup");
              setError(null);
            }}
            className={`min-h-[44px] cursor-pointer rounded-[10px] text-sm font-bold transition-colors ${
              mode === "signup"
                ? "bg-[#4F46E5] text-white"
                : "text-[var(--color-text-muted)]"
            }`}
          >
            Inscription
          </button>
        </div>
      )}

      <div className="rounded-[20px] border border-[var(--color-border)] bg-[var(--color-surface)] p-5 shadow-sm">
        {error && (
          <div
            role="alert"
            className="mb-4 flex items-start gap-2 rounded-[12px] bg-[var(--color-error-bg)] p-3 text-xs font-medium text-[var(--color-error)]"
          >
            <AlertCircle className="mt-0.5 h-4 w-4 shrink-0" aria-hidden="true" />
            <span>{error}</span>
          </div>
        )}

        {mode === "login" && (
          <form onSubmit={handleLogin} className="space-y-4">
            <div>
              <label
                htmlFor="auth-email"
                className="mb-1 block text-xs font-bold uppercase tracking-wider text-[var(--color-link)]"
              >
                Adresse e-mail
              </label>
              <input
                id="auth-email"
                type="email"
                autoComplete="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                className="min-h-[48px] w-full rounded-[12px] border border-[var(--color-input-border)] bg-[var(--color-surface)] px-3.5 text-base text-[var(--color-text)]"
              />
            </div>

            <div>
              <label
                htmlFor="auth-password"
                className="mb-1 block text-xs font-bold uppercase tracking-wider text-[var(--color-link)]"
              >
                Mot de passe
              </label>
              <input
                id="auth-password"
                type="password"
                autoComplete="current-password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                className="min-h-[48px] w-full rounded-[12px] border border-[var(--color-input-border)] bg-[var(--color-surface)] px-3.5 text-base text-[var(--color-text)]"
              />
            </div>

            <button
              type="button"
              onClick={() => {
                setMode("forgot");
                setError(null);
              }}
              className="cursor-pointer text-xs font-bold text-[var(--color-link)] hover:underline"
            >
              Mot de passe oublié ?
            </button>

            <button
              type="submit"
              className="flex min-h-[48px] w-full cursor-pointer items-center justify-center gap-2 rounded-[12px] bg-[#4F46E5] px-4 text-sm font-bold text-white hover:bg-[#4338CA]"
            >
              Se connecter
              <ArrowRight className="h-4 w-4" aria-hidden="true" />
            </button>
          </form>
        )}

        {mode === "signup" && (
          <form onSubmit={handleSignup} className="space-y-4">
            <div>
              <label
                htmlFor="reg-name"
                className="mb-1 block text-xs font-bold uppercase tracking-wider text-[var(--color-link)]"
              >
                Prénom et nom <span className="text-[var(--color-error)]">*</span>
              </label>
              <input
                id="reg-name"
                type="text"
                autoComplete="name"
                value={fullName}
                onChange={(e) => setFullName(e.target.value)}
                className="min-h-[48px] w-full rounded-[12px] border border-[var(--color-input-border)] bg-[var(--color-surface)] px-3.5 text-base text-[var(--color-text)]"
              />
            </div>

            <div>
              <label
                htmlFor="reg-email"
                className="mb-1 block text-xs font-bold uppercase tracking-wider text-[var(--color-link)]"
              >
                Adresse e-mail <span className="text-[var(--color-error)]">*</span>
              </label>
              <input
                id="reg-email"
                type="email"
                autoComplete="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                className="min-h-[48px] w-full rounded-[12px] border border-[var(--color-input-border)] bg-[var(--color-surface)] px-3.5 text-base text-[var(--color-text)]"
              />
            </div>

            <div>
              <label
                htmlFor="reg-pwd"
                className="mb-1 block text-xs font-bold uppercase tracking-wider text-[var(--color-link)]"
              >
                Mot de passe (8 car. min){" "}
                <span className="text-[var(--color-error)]">*</span>
              </label>
              <input
                id="reg-pwd"
                type="password"
                autoComplete="new-password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                className="min-h-[48px] w-full rounded-[12px] border border-[var(--color-input-border)] bg-[var(--color-surface)] px-3.5 text-base text-[var(--color-text)]"
              />
            </div>

            {/* Consentements séparés et non précochés (F01) */}
            <label className="flex min-h-[44px] cursor-pointer items-start gap-2.5 text-xs text-[var(--color-text)]">
              <input
                type="checkbox"
                checked={acceptedCgu}
                onChange={(e) => setAcceptedCgu(e.target.checked)}
                className="mt-0.5 h-5 w-5 accent-[#4F46E5]"
              />
              <span>
                J&apos;accepte les Conditions Générales d&apos;Utilisation (CGU).{" "}
                <span className="text-[var(--color-error)]">*</span>
              </span>
            </label>

            <label className="flex min-h-[44px] cursor-pointer items-start gap-2.5 text-xs text-[var(--color-text-muted)]">
              <input
                type="checkbox"
                checked={marketingOptIn}
                onChange={(e) => setMarketingOptIn(e.target.checked)}
                className="mt-0.5 h-5 w-5 accent-[#4F46E5]"
              />
              <span>
                Recevoir les actualités produit Taanal (facultatif, distinct des
                CGU).
              </span>
            </label>

            <button
              type="submit"
              className="flex min-h-[48px] w-full cursor-pointer items-center justify-center gap-2 rounded-[12px] bg-[#4F46E5] px-4 text-sm font-bold text-white hover:bg-[#4338CA]"
            >
              Créer mon compte (vérification e-mail)
              <ArrowRight className="h-4 w-4" aria-hidden="true" />
            </button>

            <p className="text-center text-[11px] text-[var(--color-text-muted)]">
              L&apos;inscription choisit ensuite un rôle sans jamais attribuer
              de statut vérifié ni privilège d&apos;administration (F01).
            </p>
          </form>
        )}

        {mode === "verify" && (
          <div className="space-y-4 text-center">
            <div className="mx-auto inline-flex h-14 w-14 items-center justify-center rounded-2xl bg-[var(--color-info-bg)] text-[var(--color-info)]">
              <MailCheck className="h-7 w-7" aria-hidden="true" />
            </div>
            <h2 className="font-heading text-xl font-semibold text-[var(--color-text)]">
              Vérifie ton adresse e-mail
            </h2>
            <p className="text-sm text-[var(--color-text-muted)]">
              Un lien à usage unique a été préparé pour{" "}
              <strong className="text-[var(--color-text)]">{email}</strong>.
            </p>
            <button
              type="button"
              onClick={handleVerifyComplete}
              className="flex min-h-[48px] w-full cursor-pointer items-center justify-center gap-2 rounded-[12px] bg-[#047857] px-4 text-sm font-bold text-white"
            >
              <CheckCircle2 className="h-4 w-4" aria-hidden="true" />
              Simuler le clic sur le lien vérifié
            </button>
            <button
              type="button"
              onClick={handleResend}
              disabled={resendCooldown > 0}
              className="flex min-h-[44px] w-full cursor-pointer items-center justify-center rounded-[12px] border border-[var(--color-border)] text-xs font-bold text-[var(--color-text)] disabled:opacity-60"
            >
              {resendCooldown > 0
                ? `Renvoi possible dans ${resendCooldown} s`
                : "Renvoyer l'e-mail de vérification"}
            </button>
          </div>
        )}

        {mode === "forgot" && (
          <div className="space-y-4">
            <div className="inline-flex h-12 w-12 items-center justify-center rounded-2xl bg-[var(--color-surface-soft)] text-[var(--color-link)]">
              <KeyRound className="h-6 w-6" aria-hidden="true" />
            </div>
            <h2 className="font-heading text-xl font-semibold text-[var(--color-text)]">
              Récupération du compte
            </h2>
            <p className="text-xs text-[var(--color-text-muted)]">
              Si un compte correspond à cet e-mail, un lien à usage unique sera
              envoyé sans révéler l&apos;existence d&apos;autres comptes (US02).
            </p>
            <div>
              <label
                htmlFor="forgot-email"
                className="mb-1 block text-xs font-bold uppercase tracking-wider text-[var(--color-link)]"
              >
                Adresse e-mail
              </label>
              <input
                id="forgot-email"
                type="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                className="min-h-[48px] w-full rounded-[12px] border border-[var(--color-input-border)] bg-[var(--color-surface)] px-3.5 text-base text-[var(--color-text)]"
              />
            </div>
            <button
              type="button"
              onClick={() => {
                pushToast({
                  tone: "info",
                  title: "Demande traitée",
                  detail:
                    "Vérifie ta boîte de réception si cette adresse est associée à un compte.",
                });
                setMode("login");
              }}
              className="flex min-h-[48px] w-full cursor-pointer items-center justify-center rounded-[12px] bg-[#4F46E5] px-4 text-sm font-bold text-white"
            >
              Envoyer le lien de réinitialisation
            </button>
            <button
              type="button"
              onClick={() => setMode("login")}
              className="w-full cursor-pointer py-2 text-xs font-bold text-[var(--color-link)]"
            >
              Retour à la connexion
            </button>
          </div>
        )}
      </div>
    </div>
  );
}
