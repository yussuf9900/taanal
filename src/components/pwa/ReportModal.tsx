"use client";

import React, { useState } from "react";
import { Ban, Flag, Shield } from "lucide-react";
import { BottomSheet } from "@/components/ui/BottomSheet";
import { useTaanal } from "@/context/TaanalContext";
import type { Creator } from "@/types/taanal";

interface ReportModalProps {
  creator: Creator | null;
  onClose: () => void;
}

const REASONS = [
  "Contenu inapproprié ou non conforme",
  "Usurpation d'identité ou faux profil",
  "Atteinte aux droits d'auteur / média",
  "Spam ou comportement abusif",
];

export function ReportModal({ creator, onClose }: ReportModalProps) {
  const { reportContent, blockCreator } = useTaanal();
  const [reason, setReason] = useState(REASONS[0]);
  const [details, setDetails] = useState("");

  if (!creator) return null;

  const handleReport = (e: React.FormEvent) => {
    e.preventDefault();
    reportContent(creator.id, creator.name, reason);
    setDetails("");
    onClose();
  };

  const handleBlock = () => {
    blockCreator(creator.id, creator.name);
    onClose();
  };

  return (
    <BottomSheet
      open={Boolean(creator)}
      onClose={onClose}
      title={`Signaler ou bloquer ${creator.name}`}
      subtitle="Votre identité reste strictement confidentielle vis-à-vis du créateur (US07)."
    >
      <form onSubmit={handleReport} className="space-y-4">
        <fieldset className="space-y-2">
          <legend className="text-xs font-bold uppercase tracking-wider text-[var(--color-text-muted)]">
            Motif du signalement
          </legend>
          {REASONS.map((r) => (
            <label
              key={r}
              className={`flex min-h-[46px] cursor-pointer items-center gap-3 rounded-[12px] border p-3 text-sm ${
                reason === r
                  ? "border-[#4F46E5] bg-[var(--color-surface-soft)] font-bold"
                  : "border-[var(--color-border)] bg-[var(--color-bg)]"
              }`}
            >
              <input
                type="radio"
                name="report-reason"
                checked={reason === r}
                onChange={() => setReason(r)}
                className="h-4 w-4 accent-[#4F46E5]"
              />
              <span className="text-[var(--color-text)]">{r}</span>
            </label>
          ))}
        </fieldset>

        <div>
          <label
            htmlFor="report-details"
            className="mb-1 block text-xs font-bold uppercase tracking-wider text-[var(--color-link)]"
          >
            Précisions (optionnel)
          </label>
          <textarea
            id="report-details"
            rows={2}
            value={details}
            onChange={(e) => setDetails(e.target.value)}
            placeholder="Décris brièvement le problème constaté…"
            className="w-full rounded-[12px] border border-[var(--color-input-border)] bg-[var(--color-surface)] p-3 text-sm text-[var(--color-text)]"
          />
        </div>

        <div className="flex items-start gap-2 rounded-[12px] bg-[var(--color-info-bg)] p-3 text-xs text-[var(--color-info)]">
          <Shield className="mt-0.5 h-4 w-4 shrink-0" aria-hidden="true" />
          <span>
            Seule l&apos;équipe de modération habilitée traite le dossier avec
            piste d&apos;audit. Le signalant n&apos;est jamais exposé.
          </span>
        </div>

        <div className="flex flex-col gap-2">
          <button
            type="submit"
            className="flex min-h-[48px] w-full cursor-pointer items-center justify-center gap-2 rounded-[12px] bg-[#4F46E5] px-4 text-sm font-bold text-white hover:bg-[#4338CA]"
          >
            <Flag className="h-4 w-4" aria-hidden="true" />
            Envoyer le signalement
          </button>
          <button
            type="button"
            onClick={handleBlock}
            className="flex min-h-[48px] w-full cursor-pointer items-center justify-center gap-2 rounded-[12px] border border-[var(--color-error)] bg-[var(--color-error-bg)] px-4 text-sm font-bold text-[var(--color-error)]"
          >
            <Ban className="h-4 w-4" aria-hidden="true" />
            Bloquer et masquer ce profil
          </button>
        </div>
      </form>
    </BottomSheet>
  );
}
