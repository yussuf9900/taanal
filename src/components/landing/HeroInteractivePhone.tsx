"use client";

import React, { useRef, useState } from "react";
import Link from "next/link";
import gsap from "gsap";
import {
  Check,
  ChevronLeft,
  ChevronRight,
  ExternalLink,
  Heart,
  Mic,
  Play,
  ShieldCheck,
  VolumeX,
} from "lucide-react";
import { INITIAL_CREATORS } from "@/data/mockData";

export function HeroInteractivePhone() {
  const featured = INITIAL_CREATORS.slice(0, 3);
  const [index, setIndex] = useState(0);
  const [votedIds, setVotedIds] = useState<string[]>([]);
  const [likes, setLikes] = useState<string[]>(["awa-ndiaye"]);
  const cardRef = useRef<HTMLDivElement>(null);
  const scoreRef = useRef<HTMLSpanElement>(null);

  const creator = featured[index];
  const hasVoted = votedIds.includes(creator.id);
  const isLiked = likes.includes(creator.id);
  const displayScore = creator.impactScore + (hasVoted ? 1 : 0);

  const animateSwitch = (nextIdx: number) => {
    setIndex(nextIdx);
    const mm = gsap.matchMedia();
    mm.add("(prefers-reduced-motion: no-preference)", () => {
      if (cardRef.current) {
        gsap.fromTo(
          cardRef.current,
          { opacity: 0.45, scale: 0.985 },
          { opacity: 1, scale: 1, duration: 0.24, ease: "power2.out" }
        );
      }
    });
  };

  const handleQuickVote = () => {
    if (hasVoted) return;
    setVotedIds((prev) => [...prev, creator.id]);
    const mm = gsap.matchMedia();
    mm.add("(prefers-reduced-motion: no-preference)", () => {
      if (scoreRef.current) {
        gsap.fromTo(
          scoreRef.current,
          { scale: 1.18, color: "#FF9933" },
          { scale: 1, color: "#FFFFFF", duration: 0.35, ease: "power2.out" }
        );
      }
    });
  };

  return (
    <div className="relative mx-auto w-full max-w-[336px]">
      {/* Aura subtile mesurée (pas de néon agressif, Charte p. 4) */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute -inset-4 rounded-[44px] bg-gradient-to-tr from-[#6366F1]/25 via-[#06B6D4]/15 to-[#FF9933]/15 blur-2xl"
      />

      <div className="relative overflow-hidden rounded-[36px] border border-white/15 bg-[#0B1222] p-3 shadow-2xl">
        {/* Barre supérieure du téléphone démo */}
        <div className="mb-2.5 flex items-center justify-between px-2 pt-1 text-xs text-slate-300">
          <span className="font-heading font-semibold text-white">Taanal Zap</span>
          <span className="inline-flex items-center gap-1 rounded-full bg-[#06B6D4] px-2.5 py-0.5 text-[11px] font-bold text-[#0F172A]">
            Aperçu interactif
          </span>
        </div>

        {/* Zone média 9:16 contrôlée */}
        <div
          ref={cardRef}
          className="relative aspect-[4/5] w-full overflow-hidden rounded-[24px] bg-slate-900"
        >
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img
            src={creator.cover}
            alt={`Portrait de ${creator.name}, créateur ${creator.niche}`}
            className="h-full w-full object-cover"
          />

          {/* Scrim mesuré garantissant le contraste ≥ 4.5:1 */}
          <div className="absolute inset-0 bg-gradient-to-t from-[#0F172A] via-[#0F172A]/25 to-[#0F172A]/45" />

          {/* Badges supérieurs */}
          <div className="absolute inset-x-3 top-3 flex items-center justify-between gap-2">
            <span className="inline-flex items-center gap-1.5 rounded-full bg-[#0F172A]/80 px-2.5 py-1 text-xs font-medium text-white backdrop-blur-sm">
              <Play className="h-3 w-3 fill-current text-[#06B6D4]" aria-hidden="true" />
              {creator.zap.durationSec}s · {creator.niche}
            </span>
            <span
              className="inline-flex h-8 w-8 items-center justify-center rounded-full bg-[#0F172A]/80 text-white backdrop-blur-sm"
              title="Son désactivé au lancement (Charte p. 19)"
            >
              <VolumeX className="h-4 w-4" aria-hidden="true" />
            </span>
          </div>

          {/* Actions latérales droites */}
          <div className="absolute right-3 bottom-24 flex flex-col gap-2">
            <button
              type="button"
              onClick={() =>
                setLikes((prev) =>
                  prev.includes(creator.id)
                    ? prev.filter((id) => id !== creator.id)
                    : [...prev, creator.id]
                )
              }
              aria-label={
                isLiked ? "Retirer des favoris" : "Ajouter aux favoris"
              }
              aria-pressed={isLiked}
              className="inline-flex h-11 w-11 cursor-pointer items-center justify-center rounded-full bg-[#0F172A]/80 text-white backdrop-blur-sm transition-colors hover:bg-[#0F172A]"
            >
              <Heart
                className={`h-5 w-5 ${
                  isLiked ? "fill-[#FF9933] text-[#FF9933]" : "text-white"
                }`}
                aria-hidden="true"
              />
            </button>
            <Link
              href={`/app?creator=${creator.id}`}
              aria-label={`Envoyer un avis vocal à ${creator.name}`}
              className="inline-flex h-11 w-11 items-center justify-center rounded-full bg-[#0F172A]/80 text-white backdrop-blur-sm transition-colors hover:bg-[#0F172A]"
            >
              <Mic className="h-5 w-5" aria-hidden="true" />
            </Link>
          </div>

          {/* Sous-titre stable sur cartouche sombre (Charte p. 13 & 19) */}
          <div className="absolute inset-x-3 bottom-3">
            <div className="mb-2.5 inline-block rounded-[10px] bg-[#0F172A]/88 px-3 py-1.5 text-xs font-medium text-slate-100 backdrop-blur-sm">
              « {creator.zap.title} »
            </div>

            <div className="flex items-end justify-between gap-2">
              <div className="min-w-0">
                <div className="flex items-center gap-1.5">
                  <p className="truncate font-heading text-base font-semibold text-white">
                    {creator.name}
                  </p>
                  {creator.verified && (
                    <ShieldCheck
                      className="h-4 w-4 shrink-0 text-[#06B6D4]"
                      aria-label="Compte vérifié pilote"
                    />
                  )}
                </div>
                <p className="text-xs text-slate-300">
                  {creator.niche} · {creator.country}
                </p>
              </div>
              <div className="text-right">
                <span
                  ref={scoreRef}
                  className="block font-heading text-base font-bold tabular-nums text-white"
                >
                  {displayScore.toLocaleString("fr-FR")}
                </span>
                <span className="text-[11px] text-slate-300">Impact Score</span>
              </div>
            </div>
          </div>
        </div>

        {/* Barre d'action principale : 1 bouton dominant par zone (Charte p. 4 & 14) */}
        <div className="mt-3 space-y-2 px-1">
          <button
            type="button"
            onClick={handleQuickVote}
            disabled={hasVoted}
            className={`flex min-h-[48px] w-full cursor-pointer items-center justify-center gap-2 rounded-[12px] px-4 text-sm font-bold transition-colors duration-150 ${
              hasVoted
                ? "cursor-default bg-[#047857] text-white"
                : "bg-[#4F46E5] text-white hover:bg-[#4338CA] active:bg-[#3730A3]"
            }`}
          >
            <Check className="h-4 w-4" aria-hidden="true" />
            {hasVoted ? "Vote enregistré · +1 soutien" : "Tannal · Soutenir avec 1 vote"}
          </button>

          <div className="flex items-center justify-between gap-2">
            <div className="flex items-center gap-1.5">
              <button
                type="button"
                onClick={() =>
                  animateSwitch((index - 1 + featured.length) % featured.length)
                }
                aria-label="Créateur précédent"
                className="inline-flex h-11 w-11 cursor-pointer items-center justify-center rounded-[12px] border border-white/15 bg-white/5 text-white transition-colors hover:bg-white/15"
              >
                <ChevronLeft className="h-5 w-5" aria-hidden="true" />
              </button>
              <button
                type="button"
                onClick={() => animateSwitch((index + 1) % featured.length)}
                aria-label="Créateur suivant"
                className="inline-flex h-11 w-11 cursor-pointer items-center justify-center rounded-[12px] border border-white/15 bg-white/5 text-white transition-colors hover:bg-white/15"
              >
                <ChevronRight className="h-5 w-5" aria-hidden="true" />
              </button>
              <span className="ml-1 text-xs tabular-nums text-slate-300">
                {index + 1} / {featured.length}
              </span>
            </div>

            <Link
              href="/app"
              className="inline-flex min-h-[44px] items-center gap-1.5 rounded-[12px] px-3 text-xs font-bold text-[#A5B4FC] transition-colors hover:bg-white/10 hover:text-white"
            >
              Ouvrir l&apos;app
              <ExternalLink className="h-3.5 w-3.5" aria-hidden="true" />
            </Link>
          </div>
        </div>
      </div>
    </div>
  );
}
