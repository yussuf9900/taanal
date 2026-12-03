"use client";

import React, { useRef } from "react";
import Link from "next/link";
import gsap from "gsap";
import { useGSAP } from "@gsap/react";
import {
  ArrowRightLeft,
  MessageSquare,
  PlusCircle,
  Settings,
  TrendingUp,
} from "lucide-react";
import { useTaanal } from "@/context/TaanalContext";
import type { UserRole } from "@/types/taanal";

interface CreatorStudioViewProps {
  onOpenPublish: () => void;
  onOpenSettings: () => void;
  onRoleSwitched: (role: UserRole) => void;
}

export function CreatorStudioView({
  onOpenPublish,
  onOpenSettings,
  onRoleSwitched,
}: CreatorStudioViewProps) {
  const { creators, messages, switchRole } = useTaanal();
  const profile = creators[0]; // Awa Ndiaye comme profil Studio de référence (Charte p. 23)
  const chartRef = useRef<HTMLDivElement>(null);

  useGSAP(
    () => {
      const mm = gsap.matchMedia();
      mm.add("(prefers-reduced-motion: no-preference)", () => {
        const bars = chartRef.current?.querySelectorAll(".studio-bar");
        if (!bars || bars.length === 0) return;
        gsap.from(bars, {
          scaleY: 0,
          transformOrigin: "bottom",
          duration: 0.4,
          stagger: 0.05,
          ease: "power2.out",
        });
      });
    },
    { scope: chartRef }
  );

  if (!profile) return null;
  const maxTrend = Math.max(...profile.weeklyTrend, 1);

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between gap-2">
        <div>
          <p className="text-xs font-bold uppercase tracking-wider text-[var(--color-info)]">
            Studio Créateur · {profile.name}
          </p>
          <h1 className="font-heading text-2xl font-semibold text-[var(--color-text)]">
            Ta progression
          </h1>
        </div>
        <button
          type="button"
          onClick={onOpenSettings}
          aria-label="Ouvrir les paramètres"
          className="inline-flex h-11 w-11 cursor-pointer items-center justify-center rounded-[12px] border border-[var(--color-border)] bg-[var(--color-surface)] text-[var(--color-text)]"
        >
          <Settings className="h-5 w-5" aria-hidden="true" />
        </button>
      </div>

      {/* Module principal Nuit (Charte p. 23) */}
      <div
        ref={chartRef}
        className="rounded-[20px] bg-[#0F172A] p-5 text-white"
      >
        <div className="grid grid-cols-2 gap-4 tabular-nums">
          <div>
            <p className="font-heading text-3xl font-bold">
              {profile.impactScore.toLocaleString("fr-FR")}
            </p>
            <p className="text-xs text-slate-400">Impact Score*</p>
          </div>
          <div>
            <p className="font-heading text-3xl font-bold text-[#06B6D4]">
              +{profile.votesLast7Days}
            </p>
            <p className="text-xs text-slate-400">Votes reçus / 7 j</p>
          </div>
        </div>

        {/* Séparation obligatoire Charte p. 23 */}
        <div className="mt-4 grid grid-cols-3 gap-2 rounded-[12px] bg-white/8 p-3 text-xs tabular-nums">
          <div>
            <span className="block text-slate-400">Votes départ</span>
            <strong className="text-white">{profile.startingVotes}</strong>
          </div>
          <div>
            <span className="block text-slate-400">Votes reçus</span>
            <strong className="text-white">
              {profile.receivedVotes.toLocaleString("fr-FR")}
            </strong>
          </div>
          <div>
            <span className="block text-slate-400">Rang</span>
            <strong className="text-[#FF9933]">#{profile.rankCountry} SN</strong>
          </div>
        </div>

        {/* Courbe/barres 7 jours avec lecture textuelle accessible */}
        <div className="mt-5" role="img" aria-label={`Progression quotidienne des votes : ${profile.weeklyTrend.join(", ")}`}>
          <div className="flex h-28 items-end gap-2">
            {profile.weeklyTrend.map((val, idx) => (
              <div
                key={idx}
                className="flex flex-1 flex-col items-center gap-1.5"
              >
                <span className="text-[10px] tabular-nums text-slate-400">
                  {val}
                </span>
                <div
                  className="studio-bar w-full rounded-t-md bg-[#06B6D4]"
                  style={{ height: `${Math.max(14, (val / maxTrend) * 80)}px` }}
                />
                <span className="text-[10px] text-slate-400">
                  {["Lun", "Mar", "Mer", "Jeu", "Ven", "Sam", "Dim"][idx]}
                </span>
              </div>
            ))}
          </div>
        </div>

        <p className="mt-3 flex items-center gap-1.5 text-[11px] text-slate-400">
          <TrendingUp className="h-3.5 w-3.5 text-[#06B6D4]" aria-hidden="true" />
          Évolution sur 30 jours : +{profile.scoreEvolutionPct} % · Périmètre :{" "}
          {profile.rankScope}
        </p>
      </div>

      {/* Action dominante : publier un Zap (US05) */}
      <button
        type="button"
        onClick={onOpenPublish}
        className="flex min-h-[52px] w-full cursor-pointer items-center justify-center gap-2 rounded-[12px] bg-[#4F46E5] px-4 text-sm font-bold text-white hover:bg-[#4338CA]"
      >
        <PlusCircle className="h-5 w-5" aria-hidden="true" />
        Publier un nouveau Zap (10–15 s)
      </button>

      {/* Dernier Zap & statut modération */}
      <div className="rounded-[16px] border border-[var(--color-border)] bg-[var(--color-surface)] p-4">
        <div className="flex items-center justify-between gap-2">
          <h2 className="font-heading text-base font-semibold text-[var(--color-text)]">
            Dernier Zap publié
          </h2>
          <span
            className={`rounded-full px-2.5 py-0.5 text-[11px] font-bold ${
              profile.zap.status === "moderation"
                ? "bg-[var(--color-warning-bg)] text-[var(--color-warning)]"
                : "bg-[var(--color-success-bg)] text-[var(--color-success)]"
            }`}
          >
            {profile.zap.status === "moderation" ? "En modération" : "Publié"}
          </span>
        </div>
        <p className="mt-1.5 text-sm font-medium text-[var(--color-text)]">
          « {profile.zap.title} »
        </p>
        <p className="mt-1 text-xs text-[var(--color-text-muted)]">
          Durée : {profile.zap.durationSec} s · {profile.zap.publishedAt}
        </p>
      </div>

      {/* Messages Business (Charte p. 17 & 23 : ne pas convertir les demandes en accords confirmés) */}
      <div className="rounded-[16px] border border-[var(--color-border)] bg-[var(--color-surface)] p-4">
        <div className="flex items-center justify-between gap-2">
          <h2 className="flex items-center gap-2 font-heading text-base font-semibold text-[var(--color-text)]">
            <MessageSquare className="h-4 w-4 text-[var(--color-link)]" aria-hidden="true" />
            Propositions marques ({messages.length})
          </h2>
          <Link
            href="/b2b?tab=messages"
            className="text-xs font-bold text-[var(--color-link)] hover:underline"
          >
            Ouvrir →
          </Link>
        </div>
        <p className="mt-1 text-xs text-[var(--color-text-muted)]">
          Une proposition reçue reste distincte d&apos;une collaboration
          confirmée.
        </p>
      </div>

      {/* Retour rôle Personnel */}
      <button
        type="button"
        onClick={() => {
          switchRole("personnel");
          onRoleSwitched("personnel");
        }}
        className="flex min-h-[44px] w-full cursor-pointer items-center justify-center gap-2 rounded-[12px] border border-[var(--color-border)] bg-[var(--color-surface)] text-xs font-bold text-[var(--color-text)]"
      >
        <ArrowRightLeft className="h-4 w-4 text-[var(--color-link)]" aria-hidden="true" />
        Revenir en mode Personnel (Fan)
      </button>
    </div>
  );
}
