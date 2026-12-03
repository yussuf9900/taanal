"use client";

import React, { useEffect, useRef, useState } from "react";
import gsap from "gsap";
import {
  AlertCircle,
  Check,
  CheckCircle2,
  Clock,
  Loader2,
  LockOpen,
  RefreshCw,
  WifiOff,
} from "lucide-react";
import { BottomSheet } from "@/components/ui/BottomSheet";
import { useTaanal } from "@/context/TaanalContext";
import type { Creator } from "@/types/taanal";

interface VoteSheetProps {
  creator: Creator | null;
  onClose: () => void;
}

export function VoteSheet({ creator, onClose }: VoteSheetProps) {
  const { voteBalance, isOffline, getCreatorVote, submitVote } = useTaanal();
  const [status, setStatus] = useState<
    "idle" | "loading" | "confirmed" | "error"
  >("idle");
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const balanceRef = useRef<HTMLSpanElement>(null);
  const existingVote = creator ? getCreatorVote(creator.id) : undefined;
  const [nowTick, setNowTick] = useState<number>(() => Date.now());

  useEffect(() => {
    if (!existingVote) return;
    const id = window.setInterval(() => setNowTick(Date.now()), 1000);
    return () => window.clearInterval(id);
  }, [existingVote]);

  const countdown = existingVote
    ? (() => {
        const diff = Math.max(
          0,
          new Date(existingVote.nextAllowedAt).getTime() - nowTick
        );
        const totalSec = Math.floor(diff / 1000);
        const hours = Math.floor(totalSec / 3600);
        const mins = Math.floor((totalSec % 3600) / 60);
        const secs = totalSec % 60;
        return `${String(hours).padStart(2, "0")}:${String(mins).padStart(
          2,
          "0"
        )}:${String(secs).padStart(2, "0")}`;
      })()
    : "";

  if (!creator) return null;

  const isExhausted = voteBalance <= 0;
  const isBlocked = Boolean(existingVote) || isOffline || isExhausted;

  const handleConfirmVote = async () => {
    if (status === "loading" || isBlocked) return;
    setStatus("loading");
    setErrorMsg(null);

    const res = await submitVote(creator.id);
    if (!res.ok) {
      setStatus("error");
      setErrorMsg(res.message);
      return;
    }

    setStatus("confirmed");
    const mm = gsap.matchMedia();
    mm.add("(prefers-reduced-motion: no-preference)", () => {
      if (balanceRef.current) {
        gsap.fromTo(
          balanceRef.current,
          { scale: 1.25, color: "#047857" },
          { scale: 1, color: "var(--color-text)", duration: 0.3, ease: "power2.out" }
        );
      }
    });
  };

  return (
    <BottomSheet
      open={Boolean(creator)}
      onClose={onClose}
      title={`Soutenir ${creator.name}`}
      subtitle="1 vote standard (poids 1) · Règle individuelle de 168 heures par créateur"
    >
      {/* En-tête créateur */}
      <div className="flex items-center gap-3 rounded-[16px] border border-[var(--color-border)] bg-[var(--color-bg)] p-3.5">
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img
          src={creator.avatar}
          alt={creator.name}
          className="h-12 w-12 rounded-full object-cover"
        />
        <div className="min-w-0 flex-1">
          <p className="truncate font-heading text-base font-semibold text-[var(--color-text)]">
            {creator.name}
          </p>
          <p className="text-xs text-[var(--color-text-muted)]">
            {creator.niche} · {creator.city}, {creator.country}
          </p>
        </div>
        <div className="text-right tabular-nums">
          <p className="font-heading text-base font-bold text-[var(--color-link)]">
            {creator.impactScore.toLocaleString("fr-FR")}
          </p>
          <p className="text-[11px] text-[var(--color-text-muted)]">
            Impact Score
          </p>
        </div>
      </div>

      {/* Transparence du solde unique (F05 & Charte p. 16) */}
      <div className="mt-4 grid grid-cols-2 gap-3">
        <div className="rounded-[16px] border border-[var(--color-border)] bg-[var(--color-surface)] p-3.5">
          <p className="text-xs font-medium text-[var(--color-text-muted)]">
            Ton solde mensuel
          </p>
          <p className="mt-1 font-heading text-2xl font-bold tabular-nums text-[var(--color-text)]">
            <span ref={balanceRef}>{voteBalance}</span>
            <span className="text-sm font-normal text-[var(--color-text-muted)]">
              {" "}
              / 100
            </span>
          </p>
          <p className="mt-0.5 text-[11px] text-[var(--color-text-muted)]">
            {status === "confirmed" || existingVote
              ? "Solde mis à jour"
              : `Après vote : ${Math.max(0, voteBalance - 1)} / 100`}
          </p>
        </div>

        <div className="rounded-[16px] border border-[var(--color-border)] bg-[var(--color-surface)] p-3.5">
          <p className="text-xs font-medium text-[var(--color-text-muted)]">
            Prochaine éligibilité
          </p>
          <p className="mt-1 font-heading text-lg font-bold tabular-nums text-[var(--color-text)]">
            {existingVote ? countdown || "168:00:00" : "Dans 168 h"}
          </p>
          <p className="mt-0.5 text-[11px] text-[var(--color-text-muted)]">
            Horloge serveur · Africa/Dakar
          </p>
        </div>
      </div>

      {/* États contextuels explicites (Charte p. 21) */}
      {isOffline && (
        <div
          role="alert"
          className="mt-4 flex items-start gap-2.5 rounded-[12px] border border-[var(--color-warning)] bg-[var(--color-warning-bg)] p-3.5 text-sm text-[var(--color-warning)]"
        >
          <WifiOff className="mt-0.5 h-5 w-5 shrink-0" aria-hidden="true" />
          <div>
            <p className="font-bold">Vote non enregistré · Hors connexion</p>
            <p className="mt-0.5 text-xs">
              Reconnecte-toi pour confirmer ton vote auprès du serveur. Aucun
              vote n&apos;est mis en file silencieusement (F17).
            </p>
          </div>
        </div>
      )}

      {!isOffline && isExhausted && !existingVote && (
        <div
          role="alert"
          className="mt-4 flex items-start gap-2.5 rounded-[12px] border border-[var(--color-error)] bg-[var(--color-error-bg)] p-3.5 text-sm text-[var(--color-error)]"
        >
          <AlertCircle className="mt-0.5 h-5 w-5 shrink-0" aria-hidden="true" />
          <div>
            <p className="font-bold">Solde mensuel épuisé (0 / 100)</p>
            <p className="mt-0.5 text-xs">
              Tes 100 votes mensuels ont été utilisés. La prochaine attribution
              aura lieu au début de la prochaine période mensuelle.
            </p>
          </div>
        </div>
      )}

      {status === "error" && errorMsg && (
        <div
          role="alert"
          className="mt-4 flex items-start gap-2.5 rounded-[12px] border border-[var(--color-error)] bg-[var(--color-error-bg)] p-3.5 text-sm text-[var(--color-error)]"
        >
          <AlertCircle className="mt-0.5 h-5 w-5 shrink-0" aria-hidden="true" />
          <div className="flex-1">
            <p className="font-bold">Vote non enregistré</p>
            <p className="mt-0.5 text-xs">{errorMsg}</p>
          </div>
        </div>
      )}

      {(status === "confirmed" || existingVote) && (
        <div
          role="status"
          className="mt-4 space-y-2 rounded-[14px] border border-[var(--color-success)] bg-[var(--color-success-bg)] p-4 text-sm text-[var(--color-success)]"
        >
          <div className="flex items-center gap-2 font-bold">
            <CheckCircle2 className="h-5 w-5 shrink-0" aria-hidden="true" />
            <span>
              {status === "confirmed"
                ? "Vote enregistré et confirmé"
                : `Déjà soutenu · Prochain vote dans ${countdown}`}
            </span>
          </div>
          <p className="flex items-center gap-1.5 text-xs">
            <LockOpen className="h-4 w-4 shrink-0" aria-hidden="true" />
            Contenu réservé « {creator.gated.title} » débloqué sur sa vitrine
            pour la période active (démo).
          </p>
        </div>
      )}

      {/* Actions */}
      <div className="mt-5 flex flex-col gap-2.5">
        {existingVote || status === "confirmed" ? (
          <button
            type="button"
            disabled
            className="flex min-h-[48px] w-full cursor-not-allowed items-center justify-center gap-2 rounded-[12px] bg-[var(--color-bg)] px-4 text-sm font-bold text-[var(--color-text-muted)]"
          >
            <Clock className="h-4 w-4" aria-hidden="true" />
            Prochain vote dans {countdown || "168:00:00"}
          </button>
        ) : status === "error" ? (
          <button
            type="button"
            onClick={handleConfirmVote}
            className="flex min-h-[48px] w-full cursor-pointer items-center justify-center gap-2 rounded-[12px] bg-[#4F46E5] px-4 text-sm font-bold text-white hover:bg-[#4338CA]"
          >
            <RefreshCw className="h-4 w-4" aria-hidden="true" />
            Réessayer le vote
          </button>
        ) : (
          <button
            type="button"
            onClick={handleConfirmVote}
            disabled={isBlocked || status === "loading"}
            className="flex min-h-[52px] w-full cursor-pointer items-center justify-center gap-2 rounded-[12px] bg-[#4F46E5] px-5 text-sm font-bold text-white transition-colors duration-150 hover:bg-[#4338CA] active:bg-[#3730A3] disabled:cursor-not-allowed disabled:bg-[var(--color-bg)] disabled:text-[var(--color-text-muted)]"
          >
            {status === "loading" ? (
              <>
                <Loader2 className="h-4 w-4 animate-spin" aria-hidden="true" />
                Envoi…
              </>
            ) : (
              <>
                <Check className="h-4 w-4" aria-hidden="true" />
                Tannal · Confirmer 1 vote
              </>
            )}
          </button>
        )}

        <p className="text-center text-xs text-[var(--color-text-muted)]">
          Protection anti-double débit par clé d&apos;idempotence · Tu peux
          continuer à soutenir d&apos;autres créateurs immédiatement.
        </p>
      </div>
    </BottomSheet>
  );
}
