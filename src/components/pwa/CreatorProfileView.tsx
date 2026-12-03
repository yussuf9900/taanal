"use client";

import React, { useState } from "react";
import Link from "next/link";
import {
  ArrowLeft,
  Briefcase,
  Check,
  ExternalLink,
  Flag,
  Heart,
  Info,
  Lock,
  LockOpen,
  Mic,
  ShieldCheck,
} from "lucide-react";
import { useTaanal } from "@/context/TaanalContext";
import type { Creator } from "@/types/taanal";

interface CreatorProfileViewProps {
  creator: Creator;
  onBack: () => void;
  onOpenVote: (creator: Creator) => void;
  onOpenVoiceNote: (creator: Creator) => void;
  onOpenReport: (creator: Creator) => void;
}

export function CreatorProfileView({
  creator,
  onBack,
  onOpenVote,
  onOpenVoiceNote,
  onOpenReport,
}: CreatorProfileViewProps) {
  const { favorites, toggleFavorite, getCreatorVote } = useTaanal();
  const [showBadgeInfo, setShowBadgeInfo] = useState(false);
  const [simulateExpiredGated, setSimulateExpiredGated] = useState(false);

  const isFavorite = favorites.includes(creator.id);
  const activeVote = getCreatorVote(creator.id);
  const gatedUnlocked = Boolean(activeVote) && !simulateExpiredGated;

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between gap-2">
        <button
          type="button"
          onClick={onBack}
          className="inline-flex min-h-[44px] cursor-pointer items-center gap-1.5 rounded-[12px] border border-[var(--color-border)] bg-[var(--color-surface)] px-3.5 text-sm font-bold text-[var(--color-text)]"
        >
          <ArrowLeft className="h-4 w-4" aria-hidden="true" />
          Retour
        </button>

        <div className="flex items-center gap-1.5">
          <button
            type="button"
            onClick={() => toggleFavorite(creator.id)}
            aria-label={
              isFavorite ? "Retirer des favoris" : "Ajouter aux favoris"
            }
            aria-pressed={isFavorite}
            className="inline-flex h-11 w-11 cursor-pointer items-center justify-center rounded-[12px] border border-[var(--color-border)] bg-[var(--color-surface)]"
          >
            <Heart
              className={`h-5 w-5 ${
                isFavorite
                  ? "fill-[#FF9933] text-[#FF9933]"
                  : "text-[var(--color-text)]"
              }`}
              aria-hidden="true"
            />
          </button>
          <button
            type="button"
            onClick={() => onOpenReport(creator)}
            aria-label={`Signaler ou bloquer ${creator.name}`}
            className="inline-flex h-11 w-11 cursor-pointer items-center justify-center rounded-[12px] border border-[var(--color-border)] bg-[var(--color-surface)] text-[var(--color-text-muted)]"
          >
            <Flag className="h-4 w-4" aria-hidden="true" />
          </button>
        </div>
      </div>

      {/* Vitrine : la personne avant les chiffres (Charte p. 20) */}
      <section className="rounded-[20px] border border-[var(--color-border)] bg-[var(--color-surface)] p-5">
        <div className="flex items-center gap-3.5">
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img
            src={creator.avatar}
            alt={creator.name}
            className="h-16 w-16 rounded-full object-cover ring-2 ring-[var(--color-brand)]/30"
          />
          <div className="min-w-0 flex-1">
            <div className="flex flex-wrap items-center gap-1.5">
              <h1 className="font-heading text-xl font-semibold text-[var(--color-text)]">
                {creator.name}
              </h1>
              {creator.verified && (
                <button
                  type="button"
                  onClick={() => setShowBadgeInfo((v) => !v)}
                  className="inline-flex min-h-[28px] cursor-pointer items-center gap-1 rounded-full bg-[#06B6D4]/20 px-2.5 text-xs font-bold text-[#0E7490] dark:text-[#22D3EE]"
                >
                  <ShieldCheck className="h-3.5 w-3.5" aria-hidden="true" />
                  Vérifié
                </button>
              )}
            </div>
            <p className="text-xs text-[var(--color-text-muted)]">
              {creator.niche} · {creator.city}, {creator.country} (déclaré)
            </p>
          </div>
        </div>

        {showBadgeInfo && (
          <div className="mt-3 rounded-[12px] bg-[var(--color-info-bg)] p-3 text-xs text-[var(--color-info)]">
            {creator.verifiedReason}
          </div>
        )}

        <p className="mt-4 text-sm leading-relaxed text-[var(--color-text)]">
          {creator.bio}
        </p>

        {/* Indicateurs séparés strictement (Charte p. 16 & 20) */}
        <div className="mt-4 grid grid-cols-3 gap-2.5 rounded-[14px] bg-[var(--color-bg)] p-3 tabular-nums">
          <div>
            <p className="font-heading text-lg font-bold text-[var(--color-link)]">
              {creator.impactScore.toLocaleString("fr-FR")}
            </p>
            <p className="text-[11px] text-[var(--color-text-muted)]">
              Impact Score*
            </p>
          </div>
          <div>
            <p className="font-heading text-lg font-bold text-[var(--color-text)]">
              #{creator.rankCountry}
            </p>
            <p className="text-[11px] text-[var(--color-text-muted)]">
              Rang {creator.country}
            </p>
          </div>
          <div>
            <p className="font-heading text-lg font-bold text-[var(--color-text)]">
              {creator.receivedVotes.toLocaleString("fr-FR")}
            </p>
            <p className="text-[11px] text-[var(--color-text-muted)]">
              Votes reçus
            </p>
          </div>
        </div>
        <p className="mt-2 text-[11px] text-[var(--color-text-muted)]">
          Capital initial : {creator.startingVotes} votes de départ (affiché
          séparément des votes reçus).
        </p>

        {/* Bouton dominant unique + actions secondaires */}
        <div className="mt-4 space-y-2.5">
          <button
            type="button"
            onClick={() => onOpenVote(creator)}
            className={`flex min-h-[48px] w-full cursor-pointer items-center justify-center gap-2 rounded-[12px] px-4 text-sm font-bold transition-colors ${
              activeVote
                ? "bg-[#047857] text-white"
                : "bg-[#4F46E5] text-white hover:bg-[#4338CA]"
            }`}
          >
            <Check className="h-4 w-4" aria-hidden="true" />
            {activeVote
              ? "Vote enregistré sur cette période"
              : "Tannal · Soutenir avec 1 vote"}
          </button>

          <div className="grid grid-cols-2 gap-2">
            <button
              type="button"
              onClick={() => onOpenVoiceNote(creator)}
              className="flex min-h-[44px] cursor-pointer items-center justify-center gap-1.5 rounded-[12px] border border-[var(--color-border)] bg-[var(--color-bg)] px-3 text-xs font-bold text-[var(--color-text)]"
            >
              <Mic className="h-4 w-4 text-[var(--color-link)]" aria-hidden="true" />
              Avis vocaux
            </button>
            <Link
              href={`/b2b?tab=messages&creator=${creator.id}`}
              className="flex min-h-[44px] items-center justify-center gap-1.5 rounded-[12px] border border-[var(--color-border)] bg-[var(--color-bg)] px-3 text-xs font-bold text-[var(--color-text)]"
            >
              <Briefcase className="h-4 w-4 text-[#FF9933]" aria-hidden="true" />
              Contact pro
            </Link>
          </div>
        </div>
      </section>

      {/* Contenu Réservé / Gated Content (F08 / US15 / Charte p. 20) */}
      <section className="rounded-[20px] border border-[var(--color-border)] bg-[var(--color-surface)] p-5">
        <div className="flex items-center justify-between gap-2">
          <span className="inline-flex items-center gap-1.5 text-xs font-bold uppercase tracking-wider text-[var(--color-link)]">
            {gatedUnlocked ? (
              <LockOpen className="h-4 w-4 text-[var(--color-success)]" aria-hidden="true" />
            ) : (
              <Lock className="h-4 w-4" aria-hidden="true" />
            )}
            Contenu réservé (Gated)
          </span>
          {activeVote && (
            <button
              type="button"
              onClick={() => setSimulateExpiredGated((e) => !e)}
              className="cursor-pointer text-[11px] font-bold text-[var(--color-text-muted)] underline"
            >
              {simulateExpiredGated ? "Voir débloqué" : "Simuler accès expiré"}
            </button>
          )}
        </div>

        <h2 className="mt-2 font-heading text-base font-semibold text-[var(--color-text)]">
          {creator.gated.title}
        </h2>

        {gatedUnlocked ? (
          <div className="mt-3 space-y-2.5 rounded-[14px] border border-[var(--color-success)] bg-[var(--color-success-bg)] p-4">
            <p className="text-xs font-bold text-[var(--color-success)]">
              Accès accordé (démo) · {creator.gated.durationLabel}
            </p>
            <p className="text-sm leading-relaxed text-[var(--color-text)]">
              {creator.gated.unlockedContentText}
            </p>
            <p className="text-xs font-medium text-[var(--color-text-muted)]">
              {creator.gated.mediaLabel}
            </p>
          </div>
        ) : (
          <div className="mt-3 rounded-[14px] border border-dashed border-[var(--color-border)] bg-[var(--color-bg)] p-4">
            <p className="text-sm font-medium text-[var(--color-text)]">
              {simulateExpiredGated
                ? "Ton accès à ce contenu a expiré à la fin de la période."
                : creator.gated.conditionLabel}
            </p>
            <p className="mt-1.5 flex items-start gap-1.5 text-xs text-[var(--color-text-muted)]">
              <Info className="mt-0.5 h-3.5 w-3.5 shrink-0" aria-hidden="true" />
              <span>{creator.gated.previewNote}</span>
            </p>
            <button
              type="button"
              onClick={() => onOpenVote(creator)}
              className="mt-3 inline-flex min-h-[44px] cursor-pointer items-center justify-center rounded-[12px] bg-[#4F46E5] px-4 text-xs font-bold text-white hover:bg-[#4338CA]"
            >
              {simulateExpiredGated ? "Voter à nouveau" : "Soutenir pour débloquer"}
            </button>
          </div>
        )}
      </section>

      {/* Liens sociaux */}
      <section className="rounded-[16px] border border-[var(--color-border)] bg-[var(--color-surface)] p-4">
        <h2 className="text-xs font-bold uppercase tracking-wider text-[var(--color-text-muted)]">
          Réseaux externes déclarés
        </h2>
        <div className="mt-2.5 flex flex-wrap gap-2">
          {Object.entries(creator.socialLinks).map(([network, url]) => (
            <a
              key={network}
              href={url}
              target="_blank"
              rel="noreferrer"
              className="inline-flex min-h-[40px] items-center gap-1.5 rounded-[10px] border border-[var(--color-border)] bg-[var(--color-bg)] px-3 text-xs font-bold capitalize text-[var(--color-text)] hover:border-[var(--color-brand)]"
            >
              {network}
              <ExternalLink className="h-3.5 w-3.5" aria-hidden="true" />
            </a>
          ))}
        </div>
      </section>
    </div>
  );
}
