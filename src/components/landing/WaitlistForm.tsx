"use client";

import React, { useRef, useState } from "react";
import Link from "next/link";
import {
  AlertCircle,
  ArrowRight,
  Building2,
  Check,
  CheckCircle2,
  Copy,
  Loader2,
  Sparkles,
  Star,
  User,
} from "lucide-react";
import { COUNTRIES, NICHES } from "@/data/mockData";
import { useTaanal } from "@/context/TaanalContext";
import type { UserRole } from "@/types/taanal";

const ROLE_OPTIONS: {
  id: UserRole;
  label: string;
  desc: string;
  accent: string;
  icon: React.ReactNode;
}[] = [
  {
    id: "personnel",
    label: "Personnel",
    desc: "Découvrir & voter",
    accent: "#6366F1",
    icon: <User className="h-4 w-4" aria-hidden="true" />,
  },
  {
    id: "createur",
    label: "Créateur",
    desc: "Publier & grandir",
    accent: "#06B6D4",
    icon: <Sparkles className="h-4 w-4" aria-hidden="true" />,
  },
  {
    id: "business",
    label: "Marque / Business",
    desc: "Versus & briefs",
    accent: "#FF9933",
    icon: <Building2 className="h-4 w-4" aria-hidden="true" />,
  },
];

export function WaitlistForm() {
  const { waitlistPass, setWaitlistPass, pushToast } = useTaanal();

  const [role, setRole] = useState<UserRole>("personnel");
  const [fullName, setFullName] = useState("");
  const [email, setEmail] = useState("");
  const [country, setCountry] = useState("Sénégal");
  const [nicheOrBrand, setNicheOrBrand] = useState("");
  const [socialUrl, setSocialUrl] = useState("");
  const [acceptedTerms, setAcceptedTerms] = useState(false);
  const [marketingOptIn, setMarketingOptIn] = useState(false);

  const [submitting, setSubmitting] = useState(false);
  const [fieldErrors, setFieldErrors] = useState<Record<string, string>>({});
  const [formError, setFormError] = useState<string | null>(null);
  const [copied, setCopied] = useState(false);

  const errorSummaryRef = useRef<HTMLDivElement>(null);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setFormError(null);

    const localErrors: Record<string, string> = {};
    if (fullName.trim().length < 2) {
      localErrors.fullName =
        "Indique ton prénom ou nom (2 caractères minimum).";
    }
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/i.test(email.trim())) {
      localErrors.email =
        "Saisis une adresse e-mail valide (ex. contact@exemple.com).";
    }
    if (socialUrl.trim() && !/^https?:\/\/.+/i.test(socialUrl.trim())) {
      localErrors.socialUrl = "Ajoute un lien complet, par exemple https://…";
    }
    if (!acceptedTerms) {
      localErrors.acceptedTerms =
        "Accepte les conditions de pré-inscription pour recevoir ton accès.";
    }

    if (Object.keys(localErrors).length > 0) {
      setFieldErrors(localErrors);
      setFormError("Corrige les champs signalés ci-dessous.");
      window.setTimeout(() => errorSummaryRef.current?.focus(), 20);
      return;
    }

    setFieldErrors({});
    setSubmitting(true);

    try {
      const res = await fetch("/api/waitlist", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          fullName: fullName.trim(),
          email: email.trim(),
          role,
          country,
          nicheOrBrand: nicheOrBrand.trim(),
          socialUrl: socialUrl.trim(),
          acceptedTerms,
          marketingOptIn,
        }),
      });
      const data = await res.json();

      if (!res.ok) {
        setFieldErrors(data.fields || {});
        setFormError(data.error || "Impossible d'enregistrer la pré-inscription.");
        window.setTimeout(() => errorSummaryRef.current?.focus(), 20);
        return;
      }

      setWaitlistPass(data.pass);
      pushToast({
        tone: "success",
        title: "Pré-inscription enregistrée",
        detail: `Ton Pass Early Adopter ${data.pass.code} est prêt.`,
      });
    } catch {
      setFormError(
        "Connexion momentanément indisponible. Vérifie ton réseau et réessaie."
      );
    } finally {
      setSubmitting(false);
    }
  };

  const handleCopyCode = async () => {
    if (!waitlistPass) return;
    try {
      await navigator.clipboard.writeText(waitlistPass.code);
      setCopied(true);
      window.setTimeout(() => setCopied(false), 2000);
    } catch {
      // ignore
    }
  };

  if (waitlistPass) {
    const roleLabel =
      waitlistPass.role === "createur"
        ? "Créateur"
        : waitlistPass.role === "business"
        ? "Marque / Business"
        : "Personnel";

    return (
      <div className="rounded-[24px] border border-[var(--color-border)] bg-[var(--color-surface)] p-6 shadow-xl sm:p-8">
        <div className="inline-flex items-center gap-2 rounded-full bg-[var(--color-success-bg)] px-3 py-1 text-xs font-bold text-[var(--color-success)]">
          <CheckCircle2 className="h-4 w-4" aria-hidden="true" />
          Pré-inscription confirmée
        </div>

        <h3 className="mt-4 font-heading text-2xl font-semibold text-[var(--color-text)]">
          Bienvenue dans le pilote, {waitlistPass.fullName}.
        </h3>
        <p className="mt-1.5 text-sm text-[var(--color-text-muted)]">
          Ton accès prioritaire est associé à{" "}
          <strong className="text-[var(--color-text)]">{waitlistPass.email}</strong>.
        </p>

        {/* Carte Pass Early Adopter fidèle à la Charte Nuit + Safran */}
        <div className="mt-5 rounded-[20px] bg-[#0F172A] p-5 text-white">
          <div className="flex items-center justify-between gap-3">
            <span className="text-xs font-bold uppercase tracking-wider text-[#06B6D4]">
              Pass Early Adopter · Pilote 2026
            </span>
            <Star
              className="h-5 w-5 fill-[#FF9933] text-[#FF9933]"
              aria-hidden="true"
            />
          </div>

          <div className="mt-4 flex flex-wrap items-center justify-between gap-3">
            <div>
              <p className="text-xs text-slate-300">Code d&apos;accès</p>
              <p className="font-heading text-2xl font-bold tracking-wider tabular-nums text-white">
                {waitlistPass.code}
              </p>
            </div>
            <button
              type="button"
              onClick={handleCopyCode}
              className="inline-flex min-h-[44px] cursor-pointer items-center gap-2 rounded-[12px] border border-white/20 bg-white/10 px-3.5 text-xs font-bold text-white transition-colors hover:bg-white/20"
            >
              {copied ? (
                <>
                  <Check className="h-4 w-4 text-[#34D399]" aria-hidden="true" />
                  Copié
                </>
              ) : (
                <>
                  <Copy className="h-4 w-4" aria-hidden="true" />
                  Copier
                </>
              )}
            </button>
          </div>

          <div className="mt-4 grid grid-cols-2 gap-3 border-t border-white/10 pt-3 text-xs">
            <div>
              <span className="block text-slate-400">Profil choisi</span>
              <span className="font-bold text-white">{roleLabel}</span>
            </div>
            <div>
              <span className="block text-slate-400">Pays déclaré</span>
              <span className="font-bold text-white">{waitlistPass.country}</span>
            </div>
          </div>
        </div>

        <div className="mt-6 flex flex-col gap-3 sm:flex-row">
          <Link
            href={waitlistPass.role === "business" ? "/b2b" : "/app"}
            className="inline-flex min-h-[48px] flex-1 cursor-pointer items-center justify-center gap-2 rounded-[12px] bg-[#4F46E5] px-5 text-sm font-bold text-white transition-colors hover:bg-[#4338CA]"
          >
            Ouvrir mon espace MVP
            <ArrowRight className="h-4 w-4" aria-hidden="true" />
          </Link>
          <button
            type="button"
            onClick={() => setWaitlistPass(null)}
            className="inline-flex min-h-[48px] cursor-pointer items-center justify-center rounded-[12px] border border-[var(--color-border)] px-4 text-sm font-bold text-[var(--color-text)] transition-colors hover:border-[var(--color-brand)]"
          >
            Nouvelle inscription
          </button>
        </div>
      </div>
    );
  }

  return (
    <form
      onSubmit={handleSubmit}
      noValidate
      className="rounded-[24px] border border-[var(--color-border)] bg-[var(--color-surface)] p-6 shadow-xl sm:p-8"
    >
      <div className="mb-5">
        <p className="text-xs font-bold uppercase tracking-wider text-[var(--color-link)]">
          Liste d&apos;attente ouverte · Pilote PWA
        </p>
        <h3 className="mt-1 font-heading text-2xl font-semibold text-[var(--color-text)]">
          Réserve ton accès prioritaire
        </h3>
        <p className="mt-1 text-sm text-[var(--color-text-muted)]">
          Aucun paiement requis. Tu seras invité dès l&apos;ouverture de la
          cohorte correspondant à ton rôle.
        </p>
      </div>

      {/* Résumé d'erreurs accessible (UI UX Pro Max) */}
      {formError && (
        <div
          ref={errorSummaryRef}
          tabIndex={-1}
          role="alert"
          className="mb-5 flex items-start gap-2.5 rounded-[12px] border border-[var(--color-error)] bg-[var(--color-error-bg)] p-3.5 text-sm text-[var(--color-error)]"
        >
          <AlertCircle className="mt-0.5 h-5 w-5 shrink-0" aria-hidden="true" />
          <div>
            <p className="font-bold">{formError}</p>
            {Object.keys(fieldErrors).length > 0 && (
              <ul className="mt-1 list-disc pl-4 text-xs">
                {Object.entries(fieldErrors).map(([key, msg]) => (
                  <li key={key}>{msg}</li>
                ))}
              </ul>
            )}
          </div>
        </div>
      )}

      {/* Étape 1 : Choix du rôle (Charte p. 15 & 17) */}
      <fieldset className="mb-5">
        <legend className="mb-2 text-xs font-bold uppercase tracking-wider text-[var(--color-text-muted)]">
          1. Choisis ton profil <span className="text-[var(--color-error)]">*</span>
        </legend>
        <div className="grid grid-cols-1 gap-2 sm:grid-cols-3">
          {ROLE_OPTIONS.map((item) => {
            const active = role === item.id;
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => setRole(item.id)}
                aria-pressed={active}
                className={`flex min-h-[56px] cursor-pointer flex-col items-start justify-center rounded-[12px] border p-3 text-left transition-colors duration-150 ${
                  active
                    ? "border-[#4F46E5] bg-[var(--color-surface-soft)]"
                    : "border-[var(--color-border)] bg-[var(--color-bg)] hover:border-[var(--color-brand)]"
                }`}
              >
                <span className="flex items-center gap-1.5 text-sm font-bold text-[var(--color-text)]">
                  <span
                    className="h-2.5 w-2.5 rounded-full"
                    style={{ backgroundColor: item.accent }}
                    aria-hidden="true"
                  />
                  {item.label}
                </span>
                <span className="mt-0.5 text-xs text-[var(--color-text-muted)]">
                  {item.desc}
                </span>
              </button>
            );
          })}
        </div>
      </fieldset>

      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
        <div>
          <label
            htmlFor="wl-fullname"
            className="mb-1.5 block text-xs font-bold uppercase tracking-wider text-[var(--color-link)]"
          >
            Prénom et nom <span className="text-[var(--color-error)]">*</span>
          </label>
          <input
            id="wl-fullname"
            type="text"
            autoComplete="name"
            value={fullName}
            onChange={(e) => setFullName(e.target.value)}
            placeholder="Ex. Awa Ndiaye"
            aria-invalid={Boolean(fieldErrors.fullName)}
            aria-describedby={fieldErrors.fullName ? "wl-fullname-err" : undefined}
            className={`min-h-[48px] w-full rounded-[12px] border bg-[var(--color-surface)] px-3.5 text-base text-[var(--color-text)] placeholder:text-[var(--color-text-muted)]/70 ${
              fieldErrors.fullName
                ? "border-[var(--color-error)] bg-[var(--color-error-bg)]"
                : "border-[var(--color-input-border)]"
            }`}
          />
          {fieldErrors.fullName && (
            <p
              id="wl-fullname-err"
              className="mt-1 text-xs font-medium text-[var(--color-error)]"
            >
              {fieldErrors.fullName}
            </p>
          )}
        </div>

        <div>
          <label
            htmlFor="wl-email"
            className="mb-1.5 block text-xs font-bold uppercase tracking-wider text-[var(--color-link)]"
          >
            {role === "business" ? "E-mail professionnel" : "Adresse e-mail"}{" "}
            <span className="text-[var(--color-error)]">*</span>
          </label>
          <input
            id="wl-email"
            type="email"
            autoComplete="email"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            placeholder="contact@exemple.com"
            aria-invalid={Boolean(fieldErrors.email)}
            aria-describedby={fieldErrors.email ? "wl-email-err" : undefined}
            className={`min-h-[48px] w-full rounded-[12px] border bg-[var(--color-surface)] px-3.5 text-base text-[var(--color-text)] placeholder:text-[var(--color-text-muted)]/70 ${
              fieldErrors.email
                ? "border-[var(--color-error)] bg-[var(--color-error-bg)]"
                : "border-[var(--color-input-border)]"
            }`}
          />
          {fieldErrors.email && (
            <p
              id="wl-email-err"
              className="mt-1 text-xs font-medium text-[var(--color-error)]"
            >
              {fieldErrors.email}
            </p>
          )}
        </div>

        <div>
          <label
            htmlFor="wl-country"
            className="mb-1.5 block text-xs font-bold uppercase tracking-wider text-[var(--color-link)]"
          >
            Pays (déclaré)
          </label>
          <select
            id="wl-country"
            value={country}
            onChange={(e) => setCountry(e.target.value)}
            className="min-h-[48px] w-full rounded-[12px] border border-[var(--color-input-border)] bg-[var(--color-surface)] px-3.5 text-base text-[var(--color-text)]"
          >
            {COUNTRIES.map((c) => (
              <option key={c} value={c}>
                {c}
              </option>
            ))}
          </select>
        </div>

        <div>
          <label
            htmlFor="wl-extra"
            className="mb-1.5 block text-xs font-bold uppercase tracking-wider text-[var(--color-link)]"
          >
            {role === "business"
              ? "Marque ou agence (optionnel)"
              : role === "createur"
              ? "Niche principale (optionnel)"
              : "Centre d'intérêt favori (optionnel)"}
          </label>
          {role === "business" ? (
            <input
              id="wl-extra"
              type="text"
              value={nicheOrBrand}
              onChange={(e) => setNicheOrBrand(e.target.value)}
              placeholder="Ex. Atelier Teranga"
              className="min-h-[48px] w-full rounded-[12px] border border-[var(--color-input-border)] bg-[var(--color-surface)] px-3.5 text-base text-[var(--color-text)] placeholder:text-[var(--color-text-muted)]/70"
            />
          ) : (
            <select
              id="wl-extra"
              value={nicheOrBrand}
              onChange={(e) => setNicheOrBrand(e.target.value)}
              className="min-h-[48px] w-full rounded-[12px] border border-[var(--color-input-border)] bg-[var(--color-surface)] px-3.5 text-base text-[var(--color-text)]"
            >
              <option value="">Choisir plus tard</option>
              {NICHES.map((n) => (
                <option key={n} value={n}>
                  {n}
                </option>
              ))}
            </select>
          )}
        </div>
      </div>

      {/* Lien social optionnel (règle validation exacte Charte p. 15) */}
      <div className="mt-4">
        <label
          htmlFor="wl-social"
          className="mb-1.5 block text-xs font-bold uppercase tracking-wider text-[var(--color-link)]"
        >
          Lien social ou site web (optionnel)
        </label>
        <input
          id="wl-social"
          type="url"
          value={socialUrl}
          onChange={(e) => setSocialUrl(e.target.value)}
          placeholder="https://instagram.com/moncompte"
          aria-invalid={Boolean(fieldErrors.socialUrl)}
          aria-describedby={fieldErrors.socialUrl ? "wl-social-err" : undefined}
          className={`min-h-[48px] w-full rounded-[12px] border bg-[var(--color-surface)] px-3.5 text-base text-[var(--color-text)] placeholder:text-[var(--color-text-muted)]/70 ${
            fieldErrors.socialUrl
              ? "border-[var(--color-error)] bg-[var(--color-error-bg)]"
              : "border-[var(--color-input-border)]"
          }`}
        />
        {fieldErrors.socialUrl && (
          <p
            id="wl-social-err"
            className="mt-1 text-xs font-medium text-[var(--color-error)]"
          >
            {fieldErrors.socialUrl}
          </p>
        )}
      </div>

      {/* Consentements strictement séparés et non précochés (PRD F01) */}
      <div className="mt-5 space-y-3">
        <label className="flex min-h-[44px] cursor-pointer items-start gap-3">
          <input
            type="checkbox"
            checked={acceptedTerms}
            onChange={(e) => setAcceptedTerms(e.target.checked)}
            className="mt-1 h-5 w-5 shrink-0 accent-[#4F46E5]"
          />
          <span className="text-sm text-[var(--color-text)]">
            J&apos;accepte d&apos;être contacté pour l&apos;ouverture du pilote
            Taanal et j&apos;approuve la politique de confidentialité.{" "}
            <span className="text-[var(--color-error)]">*</span>
          </span>
        </label>
        {fieldErrors.acceptedTerms && (
          <p className="text-xs font-medium text-[var(--color-error)]">
            {fieldErrors.acceptedTerms}
          </p>
        )}

        <label className="flex min-h-[44px] cursor-pointer items-start gap-3">
          <input
            type="checkbox"
            checked={marketingOptIn}
            onChange={(e) => setMarketingOptIn(e.target.checked)}
            className="mt-1 h-5 w-5 shrink-0 accent-[#4F46E5]"
          />
          <span className="text-sm text-[var(--color-text-muted)]">
            Recevoir ponctuellement les actualités produit et les invitations
            aux tests utilisateurs (facultatif).
          </span>
        </label>
      </div>

      <button
        type="submit"
        disabled={submitting}
        className="mt-6 flex min-h-[52px] w-full cursor-pointer items-center justify-center gap-2 rounded-[12px] bg-[#4F46E5] px-6 text-sm font-bold text-white transition-colors duration-150 hover:bg-[#4338CA] active:bg-[#3730A3] disabled:cursor-not-allowed disabled:opacity-70"
      >
        {submitting ? (
          <>
            <Loader2 className="h-4 w-4 animate-spin" aria-hidden="true" />
            Envoi…
          </>
        ) : (
          <>
            Rejoindre la pré-inscription Taanal
            <ArrowRight className="h-4 w-4" aria-hidden="true" />
          </>
        )}
      </button>

      <p className="mt-3 text-center text-xs text-[var(--color-text-muted)]">
        L&apos;inscription à la liste d&apos;attente n&apos;attribue aucun badge
        vérifié automatique.
      </p>
    </form>
  );
}
