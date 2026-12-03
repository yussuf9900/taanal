"use client";

import React, { useEffect, useMemo, useRef, useState } from "react";
import gsap from "gsap";
import {
  Check,
  ChevronDown,
  ChevronUp,
  Flag,
  Heart,
  Mic,
  Pause,
  Play,
  ShieldCheck,
  Subtitles,
  UserRound,
  Volume2,
  VolumeX,
  Wifi,
} from "lucide-react";
import { NICHES } from "@/data/mockData";
import { useTaanal } from "@/context/TaanalContext";
import type { Creator, CreatorNiche } from "@/types/taanal";

interface ZapFeedViewProps {
  onOpenCreator: (creatorId: string) => void;
  onOpenVote: (creator: Creator) => void;
  onOpenVoiceNote: (creator: Creator) => void;
  onOpenReport: (creator: Creator) => void;
}

export function ZapFeedView({
  onOpenCreator,
  onOpenVote,
  onOpenVoiceNote,
  onOpenReport,
}: ZapFeedViewProps) {
  const {
    creators,
    favorites,
    toggleFavorite,
    getCreatorVote,
    voteBalance,
    lowDataMode,
  } = useTaanal();

  const [feedMode, setFeedMode] = useState<"pour-toi" | "favoris">("pour-toi");
  const [nicheFilter, setNicheFilter] = useState<"Tout" | CreatorNiche>("Tout");
  const [currentIdx, setCurrentIdx] = useState(0);

  // Contrôles média Zap (Charte p. 19 : son désactivé au lancement, sous-titres actifs)
  const [userPaused, setUserPaused] = useState(false);
  const [isMuted, setIsMuted] = useState(true);
  const [showSubtitles, setShowSubtitles] = useState(true);
  const [elapsedSec, setElapsedSec] = useState(0);

  const isPlaying = !lowDataMode && !userPaused;

  const stageRef = useRef<HTMLDivElement>(null);
  const touchStartYRef = useRef<number | null>(null);

  const filtered = useMemo(() => {
    return creators.filter((c) => {
      if (feedMode === "favoris" && !favorites.includes(c.id)) return false;
      if (nicheFilter !== "Tout" && c.niche !== nicheFilter) return false;
      return true;
    });
  }, [creators, feedMode, favorites, nicheFilter]);

  const safeIdx =
    filtered.length > 0 ? Math.min(currentIdx, filtered.length - 1) : 0;
  const activeCreator = filtered[safeIdx];

  // Lecture 10–15s simulée fluide avec sous-titres synchronisés
  useEffect(() => {
    if (!activeCreator || !isPlaying) return;
    const duration = activeCreator.zap.durationSec;
    const interval = window.setInterval(() => {
      setElapsedSec((prev) => {
        if (prev + 0.25 >= duration) return 0;
        return prev + 0.25;
      });
    }, 250);
    return () => window.clearInterval(interval);
  }, [activeCreator, isPlaying]);

  const goTo = (next: number) => {
    if (filtered.length <= 1) return;
    const wrapped = (next + filtered.length) % filtered.length;
    setCurrentIdx(wrapped);
    setElapsedSec(0);
    setUserPaused(false);
    const mm = gsap.matchMedia();
    mm.add("(prefers-reduced-motion: no-preference)", () => {
      if (stageRef.current) {
        gsap.fromTo(
          stageRef.current,
          { opacity: 0.45, y: 12 },
          { opacity: 1, y: 0, duration: 0.22, ease: "power2.out" }
        );
      }
    });
  };

  // Accessibilité clavier : flèches haut/bas pour naviguer sans swipe (Charte p. 19)
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (
        document.activeElement?.tagName === "INPUT" ||
        document.activeElement?.tagName === "TEXTAREA"
      ) {
        return;
      }
      if (e.key === "ArrowDown") {
        e.preventDefault();
        goTo(safeIdx + 1);
      } else if (e.key === "ArrowUp") {
        e.preventDefault();
        goTo(safeIdx - 1);
      }
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  });

  const subtitleIdx = activeCreator
    ? Math.min(
        activeCreator.zap.subtitles.length - 1,
        Math.floor(
          (elapsedSec / activeCreator.zap.durationSec) *
            activeCreator.zap.subtitles.length
        )
      )
    : 0;

  return (
    <div className="space-y-3">
      {/* Onglets Pour toi / Favoris */}
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div
          role="tablist"
          aria-label="Source du flux Zap"
          className="inline-flex gap-1 rounded-[12px] border border-[var(--color-border)] bg-[var(--color-surface)] p-1"
        >
          {[
            { id: "pour-toi" as const, label: "Pour toi" },
            { id: "favoris" as const, label: `Favoris (${favorites.length})` },
          ].map((tab) => (
            <button
              key={tab.id}
              type="button"
              role="tab"
              aria-selected={feedMode === tab.id}
              onClick={() => {
                setFeedMode(tab.id);
                setCurrentIdx(0);
                setElapsedSec(0);
              }}
              className={`min-h-[36px] cursor-pointer rounded-[8px] px-2.5 text-xs font-bold transition-colors sm:px-3 ${
                feedMode === tab.id
                  ? "bg-[#4F46E5] text-white"
                  : "text-[var(--color-text-muted)]"
              }`}
            >
              {tab.label}
            </button>
          ))}
        </div>

        <span className="shrink-0 rounded-full bg-[var(--color-surface)] px-2.5 py-1 text-xs font-bold tabular-nums text-[var(--color-text)] ring-1 ring-[var(--color-border)]">
          {voteBalance} votes
        </span>
      </div>

      {/* Chips de niches */}
      <div className="no-scrollbar flex gap-2 overflow-x-auto pb-1">
        {(["Tout", ...NICHES] as const).map((chip) => {
          const active = nicheFilter === chip;
          return (
            <button
              key={chip}
              type="button"
              onClick={() => {
                setNicheFilter(chip);
                setCurrentIdx(0);
                setElapsedSec(0);
              }}
              aria-pressed={active}
              className={`min-h-[40px] shrink-0 cursor-pointer rounded-full border px-4 text-xs font-bold transition-colors ${
                active
                  ? "border-[#0F172A] bg-[#0F172A] text-white dark:border-white dark:bg-white dark:text-[#0F172A]"
                  : "border-[var(--color-border)] bg-[var(--color-surface)] text-[var(--color-text)]"
              }`}
            >
              {chip}
            </button>
          );
        })}
      </div>

      {/* État vide avec action utile (UI UX Pro Max) */}
      {!activeCreator ? (
        <div className="rounded-[20px] border border-[var(--color-border)] bg-[var(--color-surface)] p-8 text-center">
          <p className="font-heading text-lg font-semibold text-[var(--color-text)]">
            Aucun Zap dans cette sélection
          </p>
          <p className="mt-1.5 text-sm text-[var(--color-text-muted)]">
            {feedMode === "favoris"
              ? "Ajoute des créateurs en favoris pour retrouver leurs Zaps ici."
              : "Essaie une autre catégorie pour découvrir d'autres talents."}
          </p>
          <button
            type="button"
            onClick={() => {
              setFeedMode("pour-toi");
              setNicheFilter("Tout");
            }}
            className="mt-4 inline-flex min-h-[44px] cursor-pointer items-center justify-center rounded-[12px] bg-[#4F46E5] px-5 text-sm font-bold text-white"
          >
            Réinitialiser les filtres
          </button>
        </div>
      ) : (
        <div className="space-y-3">
          {/* Carte Zap verticale plein cadre (Charte p. 13 & 19) */}
          <div
            ref={stageRef}
            onTouchStart={(e) => {
              touchStartYRef.current = e.touches[0].clientY;
            }}
            onTouchEnd={(e) => {
              if (touchStartYRef.current === null) return;
              const delta =
                touchStartYRef.current - e.changedTouches[0].clientY;
              if (Math.abs(delta) > 48) {
                goTo(delta > 0 ? safeIdx + 1 : safeIdx - 1);
              }
              touchStartYRef.current = null;
            }}
            className="relative overflow-hidden rounded-[24px] bg-[#0F172A] shadow-lg"
          >
            {/* Barre de progression 10–15s */}
            <div
              aria-hidden="true"
              className="absolute inset-x-3 top-2.5 z-20 h-1 overflow-hidden rounded-full bg-white/25"
            >
              <div
                className="h-full rounded-full bg-[#06B6D4] transition-[width] duration-200"
                style={{
                  width: `${
                    (elapsedSec / activeCreator.zap.durationSec) * 100
                  }%`,
                }}
              />
            </div>

            <div className="relative aspect-[4/5] w-full overflow-hidden">
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img
                src={activeCreator.cover}
                alt={`Zap de ${activeCreator.name} : ${activeCreator.zap.title}`}
                className={`h-full w-full object-cover transition-transform duration-700 ${
                  isPlaying && !lowDataMode ? "scale-[1.03]" : "scale-100"
                }`}
              />
              <div className="absolute inset-0 bg-gradient-to-t from-[#0F172A] via-[#0F172A]/20 to-[#0F172A]/55" />

              {/* Barre supérieure : métadonnées + contrôles distincts */}
              <div className="absolute inset-x-3 top-5 z-10 flex items-center justify-between gap-2">
                <div className="flex flex-wrap items-center gap-1.5">
                  <span className="rounded-full bg-[#0F172A]/80 px-2.5 py-1 text-xs font-bold text-white backdrop-blur-sm">
                    {activeCreator.niche} · {activeCreator.city}
                  </span>
                  <span className="rounded-full bg-[#0F172A]/80 px-2.5 py-1 text-xs font-medium tabular-nums text-[#06B6D4] backdrop-blur-sm">
                    {activeCreator.zap.durationSec}s
                  </span>
                  {lowDataMode && (
                    <span className="inline-flex items-center gap-1 rounded-full bg-[#FF9933] px-2.5 py-1 text-[11px] font-bold text-[#0F172A]">
                      <Wifi className="h-3 w-3" aria-hidden="true" />
                      Éco data
                    </span>
                  )}
                </div>

                <div className="flex items-center gap-1.5">
                  <button
                    type="button"
                    onClick={() => setUserPaused((p) => !p)}
                    aria-label={isPlaying ? "Mettre le Zap en pause" : "Lire le Zap"}
                    className="inline-flex h-11 w-11 cursor-pointer items-center justify-center rounded-full bg-[#0F172A]/80 text-white backdrop-blur-sm"
                  >
                    {isPlaying ? (
                      <Pause className="h-4 w-4" aria-hidden="true" />
                    ) : (
                      <Play className="h-4 w-4 translate-x-0.5 fill-current text-[#06B6D4]" aria-hidden="true" />
                    )}
                  </button>
                  <button
                    type="button"
                    onClick={() => setShowSubtitles((s) => !s)}
                    aria-label={
                      showSubtitles
                        ? "Masquer les sous-titres"
                        : "Afficher les sous-titres"
                    }
                    aria-pressed={showSubtitles}
                    className={`inline-flex h-11 w-11 cursor-pointer items-center justify-center rounded-full backdrop-blur-sm ${
                      showSubtitles
                        ? "bg-[#06B6D4] text-[#0F172A]"
                        : "bg-[#0F172A]/80 text-white"
                    }`}
                  >
                    <Subtitles className="h-5 w-5" aria-hidden="true" />
                  </button>
                  <button
                    type="button"
                    onClick={() => setIsMuted((m) => !m)}
                    aria-label={isMuted ? "Activer le son" : "Couper le son"}
                    aria-pressed={!isMuted}
                    className="inline-flex h-11 w-11 cursor-pointer items-center justify-center rounded-full bg-[#0F172A]/80 text-white backdrop-blur-sm"
                  >
                    {isMuted ? (
                      <VolumeX className="h-5 w-5" aria-hidden="true" />
                    ) : (
                      <Volume2 className="h-5 w-5 text-[#06B6D4]" aria-hidden="true" />
                    )}
                  </button>
                </div>
              </div>

              {/* Bouton Lecture central visible uniquement en pause (visage 100% libre en lecture — Charte p. 13) */}
              {!isPlaying && (
                <button
                  type="button"
                  onClick={() => setUserPaused(false)}
                  aria-label="Reprendre la lecture du Zap"
                  className="absolute top-1/2 left-1/2 z-10 inline-flex h-14 w-14 -translate-x-1/2 -translate-y-1/2 cursor-pointer items-center justify-center rounded-full border border-white/30 bg-[#0F172A]/75 text-white backdrop-blur-sm transition-transform hover:scale-105"
                >
                  <Play className="h-6 w-6 translate-x-0.5 fill-current" aria-hidden="true" />
                </button>
              )}

              {/* Actions latérales droites (cibles 44×44px, espacement 8px+) */}
              <div className="absolute right-3 bottom-28 z-10 flex flex-col gap-2">
                <button
                  type="button"
                  onClick={() => toggleFavorite(activeCreator.id)}
                  aria-label={
                    favorites.includes(activeCreator.id)
                      ? "Retirer des favoris"
                      : "Ajouter aux favoris"
                  }
                  aria-pressed={favorites.includes(activeCreator.id)}
                  className="inline-flex h-11 w-11 cursor-pointer items-center justify-center rounded-full bg-[#0F172A]/82 text-white backdrop-blur-sm"
                >
                  <Heart
                    className={`h-5 w-5 ${
                      favorites.includes(activeCreator.id)
                        ? "fill-[#FF9933] text-[#FF9933]"
                        : "text-white"
                    }`}
                    aria-hidden="true"
                  />
                </button>
                <button
                  type="button"
                  onClick={() => onOpenVoiceNote(activeCreator)}
                  aria-label={`Laisser un avis vocal à ${activeCreator.name}`}
                  className="inline-flex h-11 w-11 cursor-pointer items-center justify-center rounded-full bg-[#0F172A]/82 text-white backdrop-blur-sm"
                >
                  <Mic className="h-5 w-5" aria-hidden="true" />
                </button>
                <button
                  type="button"
                  onClick={() => onOpenCreator(activeCreator.id)}
                  aria-label={`Ouvrir la vitrine de ${activeCreator.name}`}
                  className="inline-flex h-11 w-11 cursor-pointer items-center justify-center rounded-full bg-[#0F172A]/82 text-white backdrop-blur-sm"
                >
                  <UserRound className="h-5 w-5" aria-hidden="true" />
                </button>
                <button
                  type="button"
                  onClick={() => onOpenReport(activeCreator)}
                  aria-label={`Signaler ${activeCreator.name}`}
                  className="inline-flex h-11 w-11 cursor-pointer items-center justify-center rounded-full bg-[#0F172A]/82 text-slate-300 backdrop-blur-sm"
                >
                  <Flag className="h-4 w-4" aria-hidden="true" />
                </button>
              </div>

              {/* Sous-titres + identité créateur (jamais superposés au bouton de vote) */}
              <div className="absolute inset-x-3 bottom-3 z-10 pr-14">
                {showSubtitles && (
                  <p className="mb-2 inline-block rounded-[10px] bg-[#0F172A]/90 px-3 py-1.5 text-xs leading-snug font-medium text-slate-100 backdrop-blur-sm">
                    {activeCreator.zap.subtitles[subtitleIdx]}
                  </p>
                )}

                <button
                  type="button"
                  onClick={() => onOpenCreator(activeCreator.id)}
                  className="flex cursor-pointer items-center gap-2.5 text-left"
                >
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img
                    src={activeCreator.avatar}
                    alt=""
                    className="h-10 w-10 rounded-full object-cover ring-2 ring-white/40"
                  />
                  <div>
                    <div className="flex items-center gap-1.5">
                      <span className="font-heading text-base font-semibold text-white">
                        {activeCreator.name}
                      </span>
                      {activeCreator.verified && (
                        <ShieldCheck
                          className="h-4 w-4 text-[#06B6D4]"
                          aria-label="Compte vérifié"
                        />
                      )}
                    </div>
                    <p className="text-xs text-slate-300">
                      {activeCreator.handle} · Impact{" "}
                      <strong className="tabular-nums text-white">
                        {activeCreator.impactScore.toLocaleString("fr-FR")}
                      </strong>
                    </p>
                  </div>
                </button>
              </div>
            </div>

            {/* Zone d'action fixe sous le média (Charte p. 4 & 19) */}
            <div className="flex items-center gap-2 border-t border-white/10 bg-[#0F172A] p-3">
              {(() => {
                const alreadyVoted = Boolean(getCreatorVote(activeCreator.id));
                return (
                  <button
                    type="button"
                    onClick={() => onOpenVote(activeCreator)}
                    className={`flex min-h-[48px] min-w-0 flex-1 cursor-pointer items-center justify-center gap-1.5 whitespace-nowrap rounded-[12px] px-3 text-sm font-bold transition-colors ${
                      alreadyVoted
                        ? "bg-[#047857] text-white"
                        : "bg-[#4F46E5] text-white hover:bg-[#4338CA] active:bg-[#3730A3]"
                    }`}
                  >
                    <Check className="h-4 w-4 shrink-0" aria-hidden="true" />
                    <span className="truncate">
                      {alreadyVoted ? "Vote enregistré" : "Tannal · 1 vote"}
                    </span>
                  </button>
                );
              })()}

              {/* Boutons Précédent / Suivant obligatoires en complément du swipe (Charte p. 19) */}
              <div className="flex items-center gap-1">
                <button
                  type="button"
                  onClick={() => goTo(safeIdx - 1)}
                  disabled={filtered.length <= 1}
                  aria-label="Zap précédent"
                  className="inline-flex h-12 w-11 cursor-pointer items-center justify-center rounded-[12px] border border-white/15 bg-white/5 text-white hover:bg-white/15 disabled:opacity-40"
                >
                  <ChevronUp className="h-5 w-5" aria-hidden="true" />
                </button>
                <button
                  type="button"
                  onClick={() => goTo(safeIdx + 1)}
                  disabled={filtered.length <= 1}
                  aria-label="Zap suivant"
                  className="inline-flex h-12 w-11 cursor-pointer items-center justify-center rounded-[12px] border border-white/15 bg-white/5 text-white hover:bg-white/15 disabled:opacity-40"
                >
                  <ChevronDown className="h-5 w-5" aria-hidden="true" />
                </button>
              </div>
            </div>
          </div>

          <div className="flex items-center justify-between px-1 text-xs text-[var(--color-text-muted)]">
            <span>
              Zap {safeIdx + 1} sur {filtered.length} · Flèches ↑/↓ ou swipe
            </span>
            <button
              type="button"
              onClick={() => onOpenCreator(activeCreator.id)}
              className="cursor-pointer font-bold text-[var(--color-link)] hover:underline"
            >
              Ouvrir la vitrine →
            </button>
          </div>
        </div>
      )}
    </div>
  );
}
