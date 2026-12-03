"use client";

import React, { useState } from "react";
import {
  ArrowLeft,
  ArrowRight,
  Building2,
  Check,
  Globe,
  Sparkles,
  User,
} from "lucide-react";
import { COUNTRIES, NICHES } from "@/data/mockData";
import { useTaanal } from "@/context/TaanalContext";
import type { CreatorNiche, UserRole } from "@/types/taanal";

interface OnboardingViewProps {
  onComplete: () => void;
}

export function OnboardingView({ onComplete }: OnboardingViewProps) {
  const { user, updateUser, pushToast } = useTaanal();

  // Conservation stricte de l'état entre étapes (US03)
  const [step, setStep] = useState<1 | 2 | 3 | 4>(1);
  const [role, setRole] = useState<UserRole>(user.role);
  const [fullName, setFullName] = useState(user.fullName);
  const [country, setCountry] = useState(user.country);
  const [bio, setBio] = useState(user.bio);
  const [socialUrl, setSocialUrl] = useState(user.socialUrl);
  const [interests, setInterests] = useState<CreatorNiche[]>(user.interests);
  const [urlError, setUrlError] = useState<string | null>(null);

  const toggleInterest = (niche: CreatorNiche) => {
    setInterests((prev) =>
      prev.includes(niche) ? prev.filter((n) => n !== niche) : [...prev, niche]
    );
  };

  const handleNextFromStep2 = () => {
    if (socialUrl.trim() && !/^https?:\/\/.+/i.test(socialUrl.trim())) {
      setUrlError("Ajoute un lien complet, par exemple https://…");
      return;
    }
    setUrlError(null);
    setStep(3);
  };

  const handleFinish = () => {
    updateUser({
      role,
      fullName: fullName.trim() || user.fullName,
      country,
      bio: bio.trim(),
      socialUrl: socialUrl.trim(),
      interests: interests.length > 0 ? interests : ["Lifestyle"],
      onboardingCompleted: true,
      authenticated: true,
    });
    pushToast({
      tone: "success",
      title: "Profil configuré",
      detail: `Ton espace ${role} est prêt.`,
    });
    onComplete();
  };

  return (
    <div className="mx-auto max-w-md py-3">
      {/* Barre de progression claire (4 étapes — Charte p. 15) */}
      <div className="mb-4">
        <div className="flex items-center justify-between text-xs font-bold text-[var(--color-text-muted)]">
          <span>Étape {step} / 4</span>
          <span>
            {step === 1
              ? "Choisir le rôle"
              : step === 2
              ? "Identité & liens"
              : step === 3
              ? "Tes intérêts"
              : "Aperçu du profil"}
          </span>
        </div>
        <div className="mt-2 grid grid-cols-4 gap-1.5">
          {[1, 2, 3, 4].map((s) => (
            <div
              key={s}
              className={`h-1.5 rounded-full transition-colors ${
                s <= step ? "bg-[#4F46E5]" : "bg-[var(--color-border)]"
              }`}
            />
          ))}
        </div>
      </div>

      <div className="rounded-[20px] border border-[var(--color-border)] bg-[var(--color-surface)] p-5 shadow-sm">
        {step === 1 && (
          <div className="space-y-4">
            <div>
              <h2 className="font-heading text-2xl font-semibold text-[var(--color-text)]">
                Comment veux-tu utiliser Taanal ?
              </h2>
              <p className="mt-1 text-sm text-[var(--color-text-muted)]">
                Tu pourras basculer d&apos;un espace à l&apos;autre à tout
                moment sans perdre la marque.
              </p>
            </div>

            <div className="space-y-2.5">
              {[
                {
                  id: "personnel" as const,
                  title: "Personnel (Fan)",
                  desc: "Découvrir en Zap, soutenir avec 100 votes/mois, laisser des avis vocaux.",
                  bar: "#6366F1",
                  icon: <User className="h-5 w-5" aria-hidden="true" />,
                },
                {
                  id: "createur" as const,
                  title: "Créateur · Studio",
                  desc: "Publier des Zaps 10–15s, suivre tes votes reçus et collaborer.",
                  bar: "#06B6D4",
                  icon: <Sparkles className="h-5 w-5" aria-hidden="true" />,
                },
                {
                  id: "business" as const,
                  title: "Marque / Business",
                  desc: "Shortlist, comparateur Versus transparent et campagnes FCFA.",
                  bar: "#FF9933",
                  icon: <Building2 className="h-5 w-5" aria-hidden="true" />,
                },
              ].map((item) => {
                const active = role === item.id;
                return (
                  <button
                    key={item.id}
                    type="button"
                    onClick={() => setRole(item.id)}
                    aria-pressed={active}
                    className={`flex w-full cursor-pointer items-start gap-3 rounded-[16px] border p-4 text-left transition-colors ${
                      active
                        ? "border-[#4F46E5] bg-[var(--color-surface-soft)]"
                        : "border-[var(--color-border)] bg-[var(--color-bg)]"
                    }`}
                  >
                    <span
                      className="mt-0.5 inline-flex h-10 w-10 shrink-0 items-center justify-center rounded-[12px] text-white"
                      style={{ backgroundColor: item.bar }}
                    >
                      {item.icon}
                    </span>
                    <div className="flex-1">
                      <p className="font-heading text-base font-semibold text-[var(--color-text)]">
                        {item.title}
                      </p>
                      <p className="mt-0.5 text-xs text-[var(--color-text-muted)]">
                        {item.desc}
                      </p>
                    </div>
                  </button>
                );
              })}
            </div>

            <button
              type="button"
              onClick={() => setStep(2)}
              className="flex min-h-[48px] w-full cursor-pointer items-center justify-center gap-2 rounded-[12px] bg-[#4F46E5] px-4 text-sm font-bold text-white hover:bg-[#4338CA]"
            >
              Continuer
              <ArrowRight className="h-4 w-4" aria-hidden="true" />
            </button>
          </div>
        )}

        {step === 2 && (
          <div className="space-y-4">
            <h2 className="font-heading text-2xl font-semibold text-[var(--color-text)]">
              Identité &amp; localisation déclarée
            </h2>

            <div>
              <label
                htmlFor="ob-name"
                className="mb-1 block text-xs font-bold uppercase tracking-wider text-[var(--color-link)]"
              >
                Nom affiché <span className="text-[var(--color-error)]">*</span>
              </label>
              <input
                id="ob-name"
                type="text"
                value={fullName}
                onChange={(e) => setFullName(e.target.value)}
                className="min-h-[48px] w-full rounded-[12px] border border-[var(--color-input-border)] bg-[var(--color-surface)] px-3.5 text-base text-[var(--color-text)]"
              />
            </div>

            <div>
              <label
                htmlFor="ob-country"
                className="mb-1 block text-xs font-bold uppercase tracking-wider text-[var(--color-link)]"
              >
                Pays déclaré (facultatif)
              </label>
              <select
                id="ob-country"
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
                htmlFor="ob-social"
                className="mb-1 block text-xs font-bold uppercase tracking-wider text-[var(--color-link)]"
              >
                Lien social (optionnel)
              </label>
              <input
                id="ob-social"
                type="url"
                value={socialUrl}
                onChange={(e) => setSocialUrl(e.target.value)}
                placeholder="https://instagram.com/moncompte"
                className={`min-h-[48px] w-full rounded-[12px] border bg-[var(--color-surface)] px-3.5 text-base text-[var(--color-text)] ${
                  urlError
                    ? "border-[var(--color-error)] bg-[var(--color-error-bg)]"
                    : "border-[var(--color-input-border)]"
                }`}
              />
              {urlError && (
                <p className="mt-1 text-xs font-medium text-[var(--color-error)]">
                  {urlError}
                </p>
              )}
            </div>

            <div>
              <label
                htmlFor="ob-bio"
                className="mb-1 block text-xs font-bold uppercase tracking-wider text-[var(--color-link)]"
              >
                Bio courte (modifiable plus tard)
              </label>
              <textarea
                id="ob-bio"
                rows={2}
                value={bio}
                onChange={(e) => setBio(e.target.value)}
                className="w-full rounded-[12px] border border-[var(--color-input-border)] bg-[var(--color-surface)] p-3 text-sm text-[var(--color-text)]"
              />
            </div>

            {/* Langue transparente (F02 / US03) */}
            <div className="flex items-start gap-2.5 rounded-[12px] bg-[var(--color-bg)] p-3 text-xs text-[var(--color-text-muted)]">
              <Globe className="mt-0.5 h-4 w-4 shrink-0 text-[var(--color-info)]" aria-hidden="true" />
              <span>
                Langue active : <strong className="text-[var(--color-text)]">Français</strong>.
                La version Wolof sera activée uniquement après traduction et
                relecture éditoriale complète (F02).
              </span>
            </div>

            <div className="flex gap-2">
              <button
                type="button"
                onClick={() => setStep(1)}
                className="flex min-h-[48px] cursor-pointer items-center justify-center gap-1.5 rounded-[12px] border border-[var(--color-border)] px-4 text-sm font-bold text-[var(--color-text)]"
              >
                <ArrowLeft className="h-4 w-4" aria-hidden="true" />
                Retour
              </button>
              <button
                type="button"
                onClick={handleNextFromStep2}
                className="flex min-h-[48px] flex-1 cursor-pointer items-center justify-center gap-2 rounded-[12px] bg-[#4F46E5] px-4 text-sm font-bold text-white hover:bg-[#4338CA]"
              >
                Continuer
                <ArrowRight className="h-4 w-4" aria-hidden="true" />
              </button>
            </div>
          </div>
        )}

        {step === 3 && (
          <div className="space-y-4">
            <div>
              <h2 className="font-heading text-2xl font-semibold text-[var(--color-text)]">
                Quelles niches veux-tu explorer ?
              </h2>
              <p className="mt-1 text-sm text-[var(--color-text-muted)]">
                Sélection facultative · Tes choix restent conservés si tu
                reviens en arrière.
              </p>
            </div>

            <div className="flex flex-wrap gap-2">
              {NICHES.map((niche) => {
                const selected = interests.includes(niche);
                return (
                  <button
                    key={niche}
                    type="button"
                    onClick={() => toggleInterest(niche)}
                    aria-pressed={selected}
                    className={`inline-flex min-h-[44px] cursor-pointer items-center gap-2 rounded-full border px-4 text-sm font-bold transition-colors ${
                      selected
                        ? "border-[#4F46E5] bg-[#4F46E5] text-white"
                        : "border-[var(--color-border)] bg-[var(--color-bg)] text-[var(--color-text)]"
                    }`}
                  >
                    {selected && <Check className="h-4 w-4" aria-hidden="true" />}
                    {niche}
                  </button>
                );
              })}
            </div>

            <div className="flex gap-2 pt-2">
              <button
                type="button"
                onClick={() => setStep(2)}
                className="flex min-h-[48px] cursor-pointer items-center justify-center gap-1.5 rounded-[12px] border border-[var(--color-border)] px-4 text-sm font-bold text-[var(--color-text)]"
              >
                <ArrowLeft className="h-4 w-4" aria-hidden="true" />
                Retour
              </button>
              <button
                type="button"
                onClick={() => setStep(4)}
                className="flex min-h-[48px] flex-1 cursor-pointer items-center justify-center gap-2 rounded-[12px] bg-[#4F46E5] px-4 text-sm font-bold text-white hover:bg-[#4338CA]"
              >
                Voir l&apos;aperçu
                <ArrowRight className="h-4 w-4" aria-hidden="true" />
              </button>
            </div>
          </div>
        )}

        {step === 4 && (
          <div className="space-y-4">
            <h2 className="font-heading text-2xl font-semibold text-[var(--color-text)]">
              Aperçu de ton profil
            </h2>
            <div className="rounded-[16px] border border-[var(--color-border)] bg-[var(--color-bg)] p-4">
              <div className="flex items-center gap-3">
                <span className="inline-flex h-12 w-12 items-center justify-center rounded-full bg-[#4F46E5] font-heading text-base font-bold text-white">
                  {fullName
                    .split(/\s+/)
                    .slice(0, 2)
                    .map((p) => p[0]?.toUpperCase() || "")
                    .join("") || "TA"}
                </span>
                <div>
                  <p className="font-heading text-base font-semibold text-[var(--color-text)]">
                    {fullName}
                  </p>
                  <p className="text-xs text-[var(--color-text-muted)]">
                    Rôle : {role} · {country} (déclaré)
                  </p>
                </div>
              </div>
              {bio && (
                <p className="mt-3 text-sm text-[var(--color-text)]">{bio}</p>
              )}
              <div className="mt-3 flex flex-wrap gap-1.5">
                {(interests.length > 0 ? interests : ["Découverte libre"]).map(
                  (i) => (
                    <span
                      key={i}
                      className="rounded-full bg-[var(--color-surface-soft)] px-2.5 py-1 text-xs font-bold text-[var(--color-link)]"
                    >
                      {i}
                    </span>
                  )
                )}
              </div>
            </div>

            <div className="flex gap-2">
              <button
                type="button"
                onClick={() => setStep(3)}
                className="flex min-h-[48px] cursor-pointer items-center justify-center gap-1.5 rounded-[12px] border border-[var(--color-border)] px-4 text-sm font-bold text-[var(--color-text)]"
              >
                <ArrowLeft className="h-4 w-4" aria-hidden="true" />
                Modifier
              </button>
              <button
                type="button"
                onClick={handleFinish}
                className="flex min-h-[48px] flex-1 cursor-pointer items-center justify-center gap-2 rounded-[12px] bg-[#4F46E5] px-4 text-sm font-bold text-white hover:bg-[#4338CA]"
              >
                <Check className="h-4 w-4" aria-hidden="true" />
                Entrer dans Taanal
              </button>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
