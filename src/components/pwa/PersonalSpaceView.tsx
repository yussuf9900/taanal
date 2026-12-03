"use client";

import React from "react";
import Link from "next/link";
import {
  ArrowRightLeft,
  Check,
  Clock,
  Heart,
  Mic,
  Settings,
  Star,
} from "lucide-react";
import { useTaanal } from "@/context/TaanalContext";
import type { UserRole } from "@/types/taanal";

interface PersonalSpaceViewProps {
  onOpenCreator: (creatorId: string) => void;
  onOpenSettings: () => void;
  onRoleSwitched: (role: UserRole) => void;
}

export function PersonalSpaceView({
  onOpenCreator,
  onOpenSettings,
  onRoleSwitched,
}: PersonalSpaceViewProps) {
  const {
    user,
    voteBalance,
    streakWeeks,
    votes,
    favorites,
    creators,
    voiceNotes,
    switchRole,
  } = useTaanal();

  const favoriteCreators = creators.filter((c) => favorites.includes(c.id));
  const myVoiceNotes = voiceNotes.filter(
    (v) => v.authorName === user.fullName || v.authorInitials === user.initials
  );

  const handleRoleChange = (nextRole: UserRole) => {
    switchRole(nextRole);
    onRoleSwitched(nextRole);
  };

  return (
    <div className="space-y-4">
      {/* Carte identité active + bouton paramètres */}
      <div className="flex items-center justify-between gap-3 rounded-[20px] border border-[var(--color-border)] bg-[var(--color-surface)] p-4">
        <div className="flex min-w-0 items-center gap-3">
          <span className="inline-flex h-12 w-12 shrink-0 items-center justify-center rounded-full bg-[#4F46E5] font-heading text-base font-bold text-white">
            {user.initials}
          </span>
          <div className="min-w-0">
            <h1 className="truncate font-heading text-lg font-semibold text-[var(--color-text)]">
              {user.fullName}
            </h1>
            <p className="text-xs text-[var(--color-text-muted)]">
              Espace Personnel · {user.country} · Aucun classement personnel
            </p>
          </div>
        </div>
        <button
          type="button"
          onClick={onOpenSettings}
          aria-label="Ouvrir les paramètres et contrôles PWA"
          className="inline-flex h-11 w-11 shrink-0 cursor-pointer items-center justify-center rounded-[12px] border border-[var(--color-border)] bg-[var(--color-bg)] text-[var(--color-text)]"
        >
          <Settings className="h-5 w-5" aria-hidden="true" />
        </button>
      </div>

      {/* Commutateur de rôle explicite (Charte p. 17) */}
      <div className="rounded-[16px] border border-[var(--color-border)] bg-[var(--color-surface)] p-4">
        <div className="mb-2.5 flex items-center gap-1.5 text-xs font-bold uppercase tracking-wider text-[var(--color-text-muted)]">
          <ArrowRightLeft className="h-3.5 w-3.5 text-[var(--color-link)]" aria-hidden="true" />
          Basculer d&apos;espace rôle
        </div>
        <div className="grid grid-cols-3 gap-2">
          {(
            [
              { id: "personnel", label: "Personnel" },
              { id: "createur", label: "Créateur" },
              { id: "business", label: "Business" },
            ] as const
          ).map((r) => {
            const active = user.role === r.id;
            return (
              <button
                key={r.id}
                type="button"
                onClick={() => handleRoleChange(r.id)}
                aria-pressed={active}
                className={`min-h-[44px] cursor-pointer rounded-[12px] text-xs font-bold transition-colors ${
                  active
                    ? "bg-[#4F46E5] text-white"
                    : "border border-[var(--color-border)] bg-[var(--color-bg)] text-[var(--color-text)]"
                }`}
              >
                {r.label}
              </button>
            );
          })}
        </div>
        {user.role === "business" && (
          <Link
            href="/b2b"
            className="mt-3 flex min-h-[44px] items-center justify-center rounded-[12px] bg-[#FF9933] text-xs font-bold text-[#0F172A]"
          >
            Ouvrir la Suite SaaS Taanal Business →
          </Link>
        )}
      </div>

      {/* Carte Solde + Régularité Hebdomadaire (Charte p. 22) */}
      <div className="rounded-[20px] bg-[#0F172A] p-5 text-white">
        <div className="flex items-start justify-between gap-3">
          <div>
            <p className="text-xs font-bold uppercase tracking-wider text-[#06B6D4]">
              Ta régularité
            </p>
            <p className="mt-1 font-heading text-3xl font-bold">
              {streakWeeks} semaines
            </p>
            <p className="text-xs text-slate-300">
              consécutives · Historique de soutien (démo)
            </p>
          </div>
          <div className="rounded-[12px] bg-white/10 px-3 py-2 text-right tabular-nums">
            <span className="block font-heading text-xl font-bold text-white">
              {voteBalance}
            </span>
            <span className="text-[11px] text-slate-300">/ 100 votes</span>
          </div>
        </div>

        <div className="mt-4 flex gap-2">
          {[1, 2, 3, 4, 5].map((w) => {
            const done = w <= streakWeeks;
            return (
              <span
                key={w}
                aria-label={done ? `Semaine ${w} validée` : `Semaine ${w}`}
                className={`inline-flex h-10 w-10 items-center justify-center rounded-[10px] text-xs font-bold ${
                  done
                    ? "bg-[#FF9933] text-[#0F172A]"
                    : "bg-slate-800 text-slate-400"
                }`}
              >
                {done ? <Check className="h-5 w-5" aria-hidden="true" /> : `S${w}`}
              </span>
            );
          })}
        </div>

        <div className="mt-4 flex items-start gap-2 rounded-[12px] bg-white/8 p-3 text-xs text-slate-200">
          <Star
            className="mt-0.5 h-4 w-4 shrink-0 fill-[#FF9933] text-[#FF9933]"
            aria-hidden="true"
          />
          <span>
            <strong className="text-white">Super-Vote :</strong> seuil et poids
            en cours d&apos;arbitrage produit (D03). Aucune pénalité si ta série
            s&apos;interrompt.
          </span>
        </div>
      </div>

      {/* Tes choix, au même endroit (Charte p. 23) */}
      <section className="space-y-2.5">
        <h2 className="font-heading text-lg font-semibold text-[var(--color-text)]">
          Tes choix, au même endroit
        </h2>

        {votes.length === 0 && favoriteCreators.length === 0 ? (
          <p className="rounded-[16px] border border-[var(--color-border)] bg-[var(--color-surface)] p-4 text-sm text-[var(--color-text-muted)]">
            Tes votes enregistrés, favoris et avis vocaux apparaîtront ici.
          </p>
        ) : (
          <div className="space-y-2">
            {votes.map((v) => (
              <button
                key={v.voteId}
                type="button"
                onClick={() => onOpenCreator(v.creatorId)}
                className="flex min-h-[60px] w-full cursor-pointer items-center justify-between gap-3 rounded-[14px] border border-[var(--color-border)] bg-[var(--color-surface)] px-4 py-3 text-left"
              >
                <div>
                  <p className="font-heading text-sm font-semibold text-[var(--color-text)]">
                    {v.creatorName}
                  </p>
                  <p className="text-xs text-[var(--color-success)]">
                    Vote enregistré · période active (168 h)
                  </p>
                </div>
                <span className="inline-flex items-center gap-1 rounded-full bg-[var(--color-surface-soft)] px-2.5 py-1 text-xs font-bold text-[var(--color-link)]">
                  <Clock className="h-3.5 w-3.5" aria-hidden="true" />
                  Actif
                </span>
              </button>
            ))}

            {favoriteCreators.map((c) => (
              <button
                key={c.id}
                type="button"
                onClick={() => onOpenCreator(c.id)}
                className="flex min-h-[60px] w-full cursor-pointer items-center justify-between gap-3 rounded-[14px] border border-[var(--color-border)] bg-[var(--color-surface)] px-4 py-3 text-left"
              >
                <div className="flex items-center gap-3">
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img
                    src={c.avatar}
                    alt=""
                    className="h-10 w-10 rounded-full object-cover"
                  />
                  <div>
                    <p className="font-heading text-sm font-semibold text-[var(--color-text)]">
                      {c.name}
                    </p>
                    <p className="flex items-center gap-1 text-xs text-[var(--color-text-muted)]">
                      <Heart className="h-3 w-3 fill-[#FF9933] text-[#FF9933]" aria-hidden="true" />
                      Favori · {c.niche}
                    </p>
                  </div>
                </div>
                <span className="rounded-full bg-[var(--color-bg)] px-3 py-1 text-xs font-bold text-[var(--color-link)]">
                  Profil
                </span>
              </button>
            ))}

            {myVoiceNotes.map((vn) => (
              <div
                key={vn.id}
                className="flex items-center justify-between gap-3 rounded-[14px] border border-[var(--color-border)] bg-[var(--color-surface)] px-4 py-3"
              >
                <div>
                  <p className="font-heading text-sm font-semibold text-[var(--color-text)]">
                    {vn.creatorName}
                  </p>
                  <p className="flex items-center gap-1 text-xs text-[var(--color-text-muted)]">
                    <Mic className="h-3 w-3 text-[var(--color-link)]" aria-hidden="true" />
                    Avis vocal envoyé · 0:{String(vn.durationSec).padStart(2, "0")}
                  </p>
                </div>
                <button
                  type="button"
                  onClick={() => onOpenCreator(vn.creatorId)}
                  className="cursor-pointer rounded-full bg-[var(--color-bg)] px-3 py-1 text-xs font-bold text-[var(--color-link)]"
                >
                  Voir
                </button>
              </div>
            ))}
          </div>
        )}
      </section>
    </div>
  );
}
