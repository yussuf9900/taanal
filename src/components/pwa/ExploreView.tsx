"use client";

import React, { useMemo, useRef, useState } from "react";
import gsap from "gsap";
import { useGSAP } from "@gsap/react";
import {
  Check,
  FilterX,
  Search,
  ShieldCheck,
  SlidersHorizontal,
} from "lucide-react";
import { COUNTRIES, NICHES } from "@/data/mockData";
import { useTaanal } from "@/context/TaanalContext";
import type { Creator, CreatorNiche } from "@/types/taanal";

interface ExploreViewProps {
  onOpenCreator: (creatorId: string) => void;
  onOpenVote: (creator: Creator) => void;
}

export function ExploreView({ onOpenCreator, onOpenVote }: ExploreViewProps) {
  const { creators, getCreatorVote } = useTaanal();
  const [query, setQuery] = useState("");
  const [country, setCountry] = useState<string>("Tous");
  const [niche, setNiche] = useState<"Toutes" | CreatorNiche>("Toutes");
  const [minScore, setMinScore] = useState<number>(0);
  const [showAdvanced, setShowAdvanced] = useState(false);

  const listRef = useRef<HTMLDivElement>(null);

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    return creators.filter((c) => {
      if (
        q &&
        !(
          c.name.toLowerCase().includes(q) ||
          c.niche.toLowerCase().includes(q) ||
          c.city.toLowerCase().includes(q) ||
          c.bio.toLowerCase().includes(q)
        )
      ) {
        return false;
      }
      if (country !== "Tous" && c.country !== country) return false;
      if (niche !== "Toutes" && c.niche !== niche) return false;
      if (c.impactScore < minScore) return false;
      return true;
    });
  }, [creators, query, country, niche, minScore]);

  useGSAP(
    () => {
      const mm = gsap.matchMedia();
      mm.add("(prefers-reduced-motion: no-preference)", () => {
        const items = listRef.current?.querySelectorAll(".explore-card");
        if (!items || items.length === 0) return;
        gsap.from(items, {
          opacity: 0,
          y: 10,
          duration: 0.28,
          stagger: 0.04,
          ease: "power2.out",
          clearProps: "transform",
        });
      });
    },
    { scope: listRef, dependencies: [query, country, niche, minScore] }
  );

  const hasFilters =
    Boolean(query.trim()) ||
    country !== "Tous" ||
    niche !== "Toutes" ||
    minScore > 0;

  const clearFilters = () => {
    setQuery("");
    setCountry("Tous");
    setNiche("Toutes");
    setMinScore(0);
  };

  return (
    <div className="space-y-4">
      <div>
        <h1 className="font-heading text-2xl font-semibold text-[var(--color-text)]">
          Explorer
        </h1>
        <p className="text-xs text-[var(--color-text-muted)]">
          Recherche par nom, niche, pays déclaré ou plage d&apos;Impact Score.
        </p>
      </div>

      {/* Barre de recherche accessible (label masqué + icône) */}
      <div className="flex gap-2">
        <div className="relative flex-1">
          <label htmlFor="explore-search" className="sr-only">
            Rechercher un créateur par nom ou niche
          </label>
          <Search
            className="pointer-events-none absolute top-1/2 left-3.5 h-5 w-5 -translate-y-1/2 text-[var(--color-text-muted)]"
            aria-hidden="true"
          />
          <input
            id="explore-search"
            type="search"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Un nom, une niche, une ville…"
            className="min-h-[48px] w-full rounded-[12px] border border-[var(--color-input-border)] bg-[var(--color-surface)] pr-4 pl-11 text-base text-[var(--color-text)] placeholder:text-[var(--color-text-muted)]"
          />
        </div>
        <button
          type="button"
          onClick={() => setShowAdvanced((s) => !s)}
          aria-expanded={showAdvanced}
          aria-label="Afficher les filtres avancés"
          className={`inline-flex h-12 w-12 shrink-0 cursor-pointer items-center justify-center rounded-[12px] border transition-colors ${
            showAdvanced || hasFilters
              ? "border-[#4F46E5] bg-[var(--color-surface-soft)] text-[var(--color-link)]"
              : "border-[var(--color-border)] bg-[var(--color-surface)] text-[var(--color-text)]"
          }`}
        >
          <SlidersHorizontal className="h-5 w-5" aria-hidden="true" />
        </button>
      </div>

      {/* Filtres rapides (Charte p. 15 & 18) */}
      <div className="no-scrollbar flex items-center gap-2 overflow-x-auto pb-1">
        {(["Toutes", ...NICHES] as const).map((item) => {
          const active = niche === item;
          return (
            <button
              key={item}
              type="button"
              onClick={() => setNiche(item)}
              aria-pressed={active}
              className={`min-h-[40px] shrink-0 cursor-pointer rounded-full border px-4 text-xs font-bold transition-colors ${
                active
                  ? "border-[#4F46E5] bg-[var(--color-surface-soft)] text-[var(--color-link)]"
                  : "border-[var(--color-border)] bg-[var(--color-surface)] text-[var(--color-text)]"
              }`}
            >
              {item}
            </button>
          );
        })}
      </div>

      {showAdvanced && (
        <div className="grid grid-cols-1 gap-3 rounded-[16px] border border-[var(--color-border)] bg-[var(--color-surface)] p-4 sm:grid-cols-2">
          <div>
            <label
              htmlFor="exp-country"
              className="mb-1 block text-xs font-bold uppercase tracking-wider text-[var(--color-link)]"
            >
              Pays déclaré
            </label>
            <select
              id="exp-country"
              value={country}
              onChange={(e) => setCountry(e.target.value)}
              className="min-h-[44px] w-full rounded-[12px] border border-[var(--color-input-border)] bg-[var(--color-bg)] px-3 text-sm text-[var(--color-text)]"
            >
              <option value="Tous">Tous les pays</option>
              {COUNTRIES.map((c) => (
                <option key={c} value={c}>
                  {c}
                </option>
              ))}
            </select>
          </div>

          <div>
            <label
              htmlFor="exp-score"
              className="mb-1 block text-xs font-bold uppercase tracking-wider text-[var(--color-link)]"
            >
              Impact Score minimum ({minScore})
            </label>
            <select
              id="exp-score"
              value={minScore}
              onChange={(e) => setMinScore(Number(e.target.value))}
              className="min-h-[44px] w-full rounded-[12px] border border-[var(--color-input-border)] bg-[var(--color-bg)] px-3 text-sm text-[var(--color-text)]"
            >
              <option value={0}>Tous les scores</option>
              <option value={950}>≥ 950</option>
              <option value={1100}>≥ 1 100</option>
              <option value={1200}>≥ 1 200</option>
            </select>
          </div>
        </div>
      )}

      {/* Compteur de résultats + puces actives */}
      <div className="flex flex-wrap items-center justify-between gap-2 text-xs">
        <span className="font-bold text-[var(--color-text-muted)] tabular-nums">
          {filtered.length} créateur{filtered.length > 1 ? "s" : ""} trouvé
          {filtered.length > 1 ? "s" : ""}
        </span>
        {hasFilters && (
          <button
            type="button"
            onClick={clearFilters}
            className="inline-flex min-h-[36px] cursor-pointer items-center gap-1.5 rounded-full bg-[var(--color-surface)] px-3 font-bold text-[var(--color-link)] ring-1 ring-[var(--color-border)] hover:underline"
          >
            <FilterX className="h-3.5 w-3.5" aria-hidden="true" />
            Effacer les filtres
          </button>
        )}
      </div>

      {/* Liste cartes créateurs ou Zéro résultat explicite (Charte p. 18) */}
      <div ref={listRef} className="space-y-3">
        {filtered.length === 0 ? (
          <div className="rounded-[20px] border border-[var(--color-border)] bg-[var(--color-surface)] p-7 text-center">
            <p className="font-heading text-lg font-semibold text-[var(--color-text)]">
              Aucun créateur ne correspond à ces critères
            </p>
            <p className="mt-1.5 text-sm text-[var(--color-text-muted)]">
              Filtres actifs :{" "}
              {[
                query.trim() ? `« ${query.trim()} »` : null,
                niche !== "Toutes" ? niche : null,
                country !== "Tous" ? country : null,
                minScore > 0 ? `Score ≥ ${minScore}` : null,
              ]
                .filter(Boolean)
                .join(" · ")}
            </p>
            <button
              type="button"
              onClick={clearFilters}
              className="mt-4 inline-flex min-h-[48px] cursor-pointer items-center justify-center gap-2 rounded-[12px] bg-[#4F46E5] px-5 text-sm font-bold text-white hover:bg-[#4338CA]"
            >
              <FilterX className="h-4 w-4" aria-hidden="true" />
              Effacer les filtres
            </button>
          </div>
        ) : (
          filtered.map((creator) => {
            const voted = Boolean(getCreatorVote(creator.id));
            return (
              <article
                key={creator.id}
                className="explore-card rounded-[16px] border border-[var(--color-border)] bg-[var(--color-surface)] p-4 shadow-sm"
              >
                <div className="flex items-start gap-3">
                  <button
                    type="button"
                    onClick={() => onOpenCreator(creator.id)}
                    className="shrink-0 cursor-pointer"
                    aria-label={`Ouvrir la vitrine de ${creator.name}`}
                  >
                    {/* eslint-disable-next-line @next/next/no-img-element */}
                    <img
                      src={creator.avatar}
                      alt={creator.name}
                      className="h-14 w-14 rounded-full object-cover"
                    />
                  </button>

                  <div className="min-w-0 flex-1">
                    <div className="flex items-center justify-between gap-2">
                      <button
                        type="button"
                        onClick={() => onOpenCreator(creator.id)}
                        className="flex min-w-0 cursor-pointer items-center gap-1.5 text-left"
                      >
                        <h2 className="truncate font-heading text-base font-semibold text-[var(--color-text)] hover:text-[var(--color-link)]">
                          {creator.name}
                        </h2>
                        {creator.verified && (
                          <ShieldCheck
                            className="h-4 w-4 shrink-0 text-[#06B6D4]"
                            aria-label="Compte vérifié"
                          />
                        )}
                      </button>
                      <span className="shrink-0 rounded-full bg-[var(--color-surface-soft)] px-2.5 py-0.5 text-xs font-bold tabular-nums text-[var(--color-link)]">
                        #{creator.rankCountry}
                      </span>
                    </div>

                    <p className="text-xs text-[var(--color-text-muted)]">
                      {creator.niche} · {creator.city}, {creator.country}
                    </p>

                    <div className="mt-2.5 flex items-baseline gap-2">
                      <span className="font-heading text-xl font-bold tabular-nums text-[var(--color-text)]">
                        {creator.impactScore.toLocaleString("fr-FR")}
                      </span>
                      <span className="text-xs text-[var(--color-text-muted)]">
                        Impact Score
                      </span>
                    </div>
                  </div>
                </div>

                <div className="mt-3.5 flex items-center gap-2">
                  <button
                    type="button"
                    onClick={() => onOpenVote(creator)}
                    className={`flex min-h-[46px] flex-1 cursor-pointer items-center justify-center gap-2 rounded-[12px] px-4 text-sm font-bold transition-colors ${
                      voted
                        ? "bg-[#047857] text-white"
                        : "bg-[#4F46E5] text-white hover:bg-[#4338CA]"
                    }`}
                  >
                    <Check className="h-4 w-4" aria-hidden="true" />
                    {voted ? "Vote enregistré" : "Tannal"}
                  </button>
                  <button
                    type="button"
                    onClick={() => onOpenCreator(creator.id)}
                    className="inline-flex min-h-[46px] cursor-pointer items-center justify-center rounded-[12px] border border-[var(--color-border)] px-4 text-sm font-bold text-[var(--color-text)] hover:border-[var(--color-brand)]"
                  >
                    Voir le profil
                  </button>
                </div>
              </article>
            );
          })
        )}
      </div>
    </div>
  );
}
