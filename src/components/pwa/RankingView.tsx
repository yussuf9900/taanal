"use client";

import React, { useMemo, useState } from "react";
import { Award, Info, ShieldCheck } from "lucide-react";
import { NICHES } from "@/data/mockData";
import { useTaanal } from "@/context/TaanalContext";
import type { CreatorNiche } from "@/types/taanal";

interface RankingViewProps {
  onOpenCreator: (creatorId: string) => void;
}

export function RankingView({ onOpenCreator }: RankingViewProps) {
  const { creators } = useTaanal();
  const [period, setPeriod] = useState<"hebdo" | "mensuel">("hebdo");
  const [niche, setNiche] = useState<"Toutes" | CreatorNiche>("Toutes");

  const ranked = useMemo(() => {
    const list = creators.filter((c) => niche === "Toutes" || c.niche === niche);
    return [...list].sort((a, b) =>
      period === "hebdo"
        ? b.votesLast7Days - a.votesLast7Days
        : b.impactScore - a.impactScore
    );
  }, [creators, period, niche]);

  const top3 = ranked.slice(0, 3);
  const rest = ranked.slice(3);

  return (
    <div className="space-y-4">
      <div className="flex items-start justify-between gap-2">
        <div>
          <h1 className="font-heading text-2xl font-semibold text-[var(--color-text)]">
            Classement
          </h1>
          <p className="text-xs text-[var(--color-text-muted)]">
            Sénégal · {niche === "Toutes" ? "Toutes niches" : niche}
          </p>
        </div>

        <div
          role="tablist"
          aria-label="Période du classement"
          className="inline-flex rounded-[12px] border border-[var(--color-border)] bg-[var(--color-surface)] p-1"
        >
          {[
            { id: "hebdo" as const, label: "7 jours" },
            { id: "mensuel" as const, label: "Mensuel" },
          ].map((p) => (
            <button
              key={p.id}
              type="button"
              role="tab"
              aria-selected={period === p.id}
              onClick={() => setPeriod(p.id)}
              className={`min-h-[36px] cursor-pointer rounded-[8px] px-3 text-xs font-bold transition-colors ${
                period === p.id
                  ? "bg-[#4F46E5] text-white"
                  : "text-[var(--color-text-muted)]"
              }`}
            >
              {p.label}
            </button>
          ))}
        </div>
      </div>

      {/* Filtre niche */}
      <div className="no-scrollbar flex gap-2 overflow-x-auto pb-1">
        {(["Toutes", ...NICHES] as const).map((item) => (
          <button
            key={item}
            type="button"
            onClick={() => setNiche(item)}
            aria-pressed={niche === item}
            className={`min-h-[38px] shrink-0 cursor-pointer rounded-full border px-3.5 text-xs font-bold ${
              niche === item
                ? "border-[#4F46E5] bg-[var(--color-surface-soft)] text-[var(--color-link)]"
                : "border-[var(--color-border)] bg-[var(--color-surface)] text-[var(--color-text)]"
            }`}
          >
            {item}
          </button>
        ))}
      </div>

      {/* Podium Top 3 (Charte p. 18 : rang explicite, pas seulement une couleur) */}
      {top3.length > 0 && (
        <div className="rounded-[20px] border border-[var(--color-border)] bg-[var(--color-surface)] p-5">
          <div className="grid grid-cols-3 items-end gap-3 text-center">
            {[top3[1], top3[0], top3[2]].map((creator, slotIdx) => {
              if (!creator) return <div key={slotIdx} />;
              const rank = slotIdx === 1 ? 1 : slotIdx === 0 ? 2 : 3;
              const isFirst = rank === 1;
              const metricValue =
                period === "hebdo"
                  ? `+${creator.votesLast7Days}`
                  : creator.impactScore.toLocaleString("fr-FR");

              return (
                <button
                  key={creator.id}
                  type="button"
                  onClick={() => onOpenCreator(creator.id)}
                  className={`flex cursor-pointer flex-col items-center rounded-[16px] p-2 transition-colors hover:bg-[var(--color-bg)] ${
                    isFirst ? "-mt-3" : ""
                  }`}
                >
                  <div className="relative">
                    {/* eslint-disable-next-line @next/next/no-img-element */}
                    <img
                      src={creator.avatar}
                      alt={creator.name}
                      className={`rounded-full object-cover ring-2 ${
                        isFirst
                          ? "h-16 w-16 ring-[#FF9933]"
                          : "h-13 w-13 ring-[var(--color-border)]"
                      }`}
                    />
                    <span
                      className={`absolute -bottom-1.5 left-1/2 -translate-x-1/2 rounded-full px-2 py-0.5 text-[11px] font-bold tabular-nums ${
                        isFirst
                          ? "bg-[#FF9933] text-[#0F172A]"
                          : "bg-[#0F172A] text-white"
                      }`}
                    >
                      #{rank}
                    </span>
                  </div>
                  <p className="mt-3 line-clamp-1 font-heading text-xs font-semibold text-[var(--color-text)]">
                    {creator.name}
                  </p>
                  <p className="mt-0.5 text-xs font-bold tabular-nums text-[var(--color-link)]">
                    {metricValue}
                  </p>
                  <p className="text-[10px] text-[var(--color-text-muted)]">
                    {period === "hebdo" ? "votes / 7 j" : "Impact Score"}
                  </p>
                </button>
              );
            })}
          </div>
        </div>
      )}

      {/* Liste rang 4+ */}
      {rest.length > 0 && (
        <div className="divide-y divide-[var(--color-border)] overflow-hidden rounded-[16px] border border-[var(--color-border)] bg-[var(--color-surface)]">
          {rest.map((creator, idx) => {
            const rank = idx + 4;
            const value =
              period === "hebdo"
                ? `+${creator.votesLast7Days} votes`
                : creator.impactScore.toLocaleString("fr-FR");
            return (
              <button
                key={creator.id}
                type="button"
                onClick={() => onOpenCreator(creator.id)}
                className="flex min-h-[60px] w-full cursor-pointer items-center justify-between gap-3 px-4 py-3 text-left transition-colors hover:bg-[var(--color-bg)]"
              >
                <div className="flex min-w-0 items-center gap-3">
                  <span className="w-6 text-center text-sm font-bold tabular-nums text-[var(--color-text-muted)]">
                    {rank}
                  </span>
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img
                    src={creator.avatar}
                    alt=""
                    className="h-10 w-10 rounded-full object-cover"
                  />
                  <div className="min-w-0">
                    <div className="flex items-center gap-1">
                      <span className="truncate font-heading text-sm font-semibold text-[var(--color-text)]">
                        {creator.name}
                      </span>
                      {creator.verified && (
                        <ShieldCheck
                          className="h-3.5 w-3.5 shrink-0 text-[#06B6D4]"
                          aria-hidden="true"
                        />
                      )}
                    </div>
                    <p className="text-xs text-[var(--color-text-muted)]">
                      {creator.niche} · {creator.city}
                    </p>
                  </div>
                </div>
                <span className="shrink-0 text-sm font-bold tabular-nums text-[var(--color-link)]">
                  {value}
                </span>
              </button>
            );
          })}
        </div>
      )}

      {/* Encart transparence méthode & fraîcheur (F07 / US12 / Charte p. 18) */}
      <div className="flex items-start gap-2.5 rounded-[16px] border border-[var(--color-border)] bg-[var(--color-surface)] p-4 text-xs text-[var(--color-text-muted)]">
        <Info className="mt-0.5 h-4 w-4 shrink-0 text-[var(--color-info)]" aria-hidden="true" />
        <div className="space-y-1">
          <p className="font-bold text-[var(--color-text)]">
            Méthode v1.0-pilote · Calculé aujourd&apos;hui à 18:00 (Africa/Dakar)
          </p>
          <p>
            Classement descriptif sur données de démonstration ({ranked.length}{" "}
            profils). Un rang n&apos;est pas une certification. Le calcul
            asynchrone peut présenter un léger décalage après un vote.
          </p>
          <p className="inline-flex items-center gap-1 text-[var(--color-link)]">
            <Award className="h-3.5 w-3.5" aria-hidden="true" />
            Votes pondérés Super-Vote différés jusqu&apos;à l&apos;arbitrage D03.
          </p>
        </div>
      </div>
    </div>
  );
}
