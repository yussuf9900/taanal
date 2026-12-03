"use client";

import React, { useState } from "react";
import { AlertCircle, ArrowLeft, Film, ShieldCheck, Upload } from "lucide-react";
import { NICHES } from "@/data/mockData";
import { useTaanal } from "@/context/TaanalContext";
import type { CreatorNiche } from "@/types/taanal";

interface PublishZapViewProps {
  onBack: () => void;
  onPublished: () => void;
}

export function PublishZapView({ onBack, onPublished }: PublishZapViewProps) {
  const { publishCreatorZap, isOffline } = useTaanal();

  const [title, setTitle] = useState("");
  const [caption, setCaption] = useState("");
  const [subtitle, setSubtitle] = useState("");
  const [niche, setNiche] = useState<CreatorNiche>("Lifestyle");
  const [durationSec, setDurationSec] = useState<number>(12);
  const [rightsConfirmed, setRightsConfirmed] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (isOffline) {
      setError(
        "Hors connexion : ton brouillon reste conservé localement. Reconnecte-toi pour publier (US05)."
      );
      return;
    }
    if (title.trim().length < 4) {
      setError("Indique un titre court (4 caractères minimum).");
      return;
    }
    if (durationSec < 10 || durationSec > 15) {
      setError(
        "La durée d'un Zap doit être comprise entre 10 et 15 secondes (F03 / US05)."
      );
      return;
    }
    if (!rightsConfirmed) {
      setError("Confirme que tu détiens les droits de diffusion du média.");
      return;
    }

    setError(null);
    publishCreatorZap({
      title: title.trim(),
      caption:
        caption.trim() || "Nouvelle capsule courte partagée depuis le Studio.",
      subtitle: subtitle.trim() || title.trim(),
      niche,
      durationSec,
    });
    onPublished();
  };

  return (
    <div className="space-y-4">
      <div className="flex items-center gap-3">
        <button
          type="button"
          onClick={onBack}
          className="inline-flex min-h-[44px] cursor-pointer items-center gap-1.5 rounded-[12px] border border-[var(--color-border)] bg-[var(--color-surface)] px-3.5 text-sm font-bold text-[var(--color-text)]"
        >
          <ArrowLeft className="h-4 w-4" aria-hidden="true" />
          Studio
        </button>
        <div>
          <h1 className="font-heading text-xl font-semibold text-[var(--color-text)]">
            Publier un Zap
          </h1>
          <p className="text-xs text-[var(--color-text-muted)]">
            Format vertical 9:16 · 10 à 15 secondes (US05)
          </p>
        </div>
      </div>

      <form
        onSubmit={handleSubmit}
        className="space-y-4 rounded-[20px] border border-[var(--color-border)] bg-[var(--color-surface)] p-5"
      >
        {error && (
          <div
            role="alert"
            className="flex items-start gap-2 rounded-[12px] bg-[var(--color-error-bg)] p-3 text-xs font-medium text-[var(--color-error)]"
          >
            <AlertCircle className="mt-0.5 h-4 w-4 shrink-0" aria-hidden="true" />
            <span>{error}</span>
          </div>
        )}

        {/* Aperçu 9:16 */}
        <div className="flex items-center gap-4 rounded-[16px] border border-dashed border-[var(--color-input-border)] bg-[var(--color-bg)] p-4">
          <div className="flex h-20 w-14 shrink-0 items-center justify-center rounded-[12px] bg-[#0F172A] text-[#06B6D4]">
            <Film className="h-6 w-6" aria-hidden="true" />
          </div>
          <div className="min-w-0 flex-1">
            <p className="text-sm font-bold text-[var(--color-text)]">
              Aperçu vidéo 9:16 (démo locale)
            </p>
            <p className="mt-0.5 text-xs text-[var(--color-text-muted)]">
              En production : contrôle serveur du format MP4/WebM, durée 10–15 s
              et transcodage adaptatif.
            </p>
          </div>
        </div>

        <div>
          <label
            htmlFor="pub-title"
            className="mb-1 block text-xs font-bold uppercase tracking-wider text-[var(--color-link)]"
          >
            Accroche / Titre <span className="text-[var(--color-error)]">*</span>
          </label>
          <input
            id="pub-title"
            type="text"
            value={title}
            onChange={(e) => setTitle(e.target.value)}
            placeholder="Ex. 3 réglages lumière naturelle à Dakar"
            className="min-h-[48px] w-full rounded-[12px] border border-[var(--color-input-border)] bg-[var(--color-surface)] px-3.5 text-base text-[var(--color-text)]"
          />
        </div>

        <div className="grid grid-cols-2 gap-3">
          <div>
            <label
              htmlFor="pub-duration"
              className="mb-1 block text-xs font-bold uppercase tracking-wider text-[var(--color-link)]"
            >
              Durée (sec) · 10–15s
            </label>
            <input
              id="pub-duration"
              type="number"
              min={5}
              max={30}
              value={durationSec}
              onChange={(e) => setDurationSec(Number(e.target.value))}
              className="min-h-[48px] w-full rounded-[12px] border border-[var(--color-input-border)] bg-[var(--color-surface)] px-3.5 text-base tabular-nums text-[var(--color-text)]"
            />
          </div>

          <div>
            <label
              htmlFor="pub-niche"
              className="mb-1 block text-xs font-bold uppercase tracking-wider text-[var(--color-link)]"
            >
              Niche
            </label>
            <select
              id="pub-niche"
              value={niche}
              onChange={(e) => setNiche(e.target.value as CreatorNiche)}
              className="min-h-[48px] w-full rounded-[12px] border border-[var(--color-input-border)] bg-[var(--color-surface)] px-3 text-sm text-[var(--color-text)]"
            >
              {NICHES.map((n) => (
                <option key={n} value={n}>
                  {n}
                </option>
              ))}
            </select>
          </div>
        </div>

        <div>
          <label
            htmlFor="pub-sub"
            className="mb-1 block text-xs font-bold uppercase tracking-wider text-[var(--color-link)]"
          >
            Sous-titre accessible (recommandé — Charte p. 13)
          </label>
          <input
            id="pub-sub"
            type="text"
            value={subtitle}
            onChange={(e) => setSubtitle(e.target.value)}
            placeholder="Texte affiché sur cartouche sombre en lecture muette"
            className="min-h-[48px] w-full rounded-[12px] border border-[var(--color-input-border)] bg-[var(--color-surface)] px-3.5 text-sm text-[var(--color-text)]"
          />
        </div>

        <div>
          <label
            htmlFor="pub-caption"
            className="mb-1 block text-xs font-bold uppercase tracking-wider text-[var(--color-link)]"
          >
            Description courte
          </label>
          <textarea
            id="pub-caption"
            rows={2}
            value={caption}
            onChange={(e) => setCaption(e.target.value)}
            placeholder="Contexte du tournage ou question à la communauté…"
            className="w-full rounded-[12px] border border-[var(--color-input-border)] bg-[var(--color-surface)] p-3 text-sm text-[var(--color-text)]"
          />
        </div>

        <label className="flex min-h-[44px] cursor-pointer items-start gap-2.5 text-xs text-[var(--color-text)]">
          <input
            type="checkbox"
            checked={rightsConfirmed}
            onChange={(e) => setRightsConfirmed(e.target.checked)}
            className="mt-0.5 h-5 w-5 accent-[#4F46E5]"
          />
          <span>
            Je confirme détenir les droits de diffusion image et son de cette
            capsule et j&apos;accepte son passage en modération avant mise en
            ligne publique. <span className="text-[var(--color-error)]">*</span>
          </span>
        </label>

        <div className="flex items-start gap-2 rounded-[12px] bg-[var(--color-info-bg)] p-3 text-xs text-[var(--color-info)]">
          <ShieldCheck className="mt-0.5 h-4 w-4 shrink-0" aria-hidden="true" />
          <span>
            Si tu saisis une durée hors 10–15 s (ex. 25 s), le formulaire
            bloque la publication conformément à US05.
          </span>
        </div>

        <button
          type="submit"
          className="flex min-h-[50px] w-full cursor-pointer items-center justify-center gap-2 rounded-[12px] bg-[#4F46E5] px-4 text-sm font-bold text-white hover:bg-[#4338CA]"
        >
          <Upload className="h-4 w-4" aria-hidden="true" />
          Soumettre à la validation
        </button>
      </form>
    </div>
  );
}
