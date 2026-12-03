"use client";

import React, { useState } from "react";
import {
  CheckCircle2,
  Download,
  FileSpreadsheet,
  FileText,
  Info,
  Loader2,
  ShieldCheck,
} from "lucide-react";
import { useTaanal } from "@/context/TaanalContext";

export function B2BVersusView() {
  const { creators, versusPair, setVersusPair, pushToast } = useTaanal();
  const [pdfJobState, setPdfJobState] = useState<
    "idle" | "running" | "ready" | "expired"
  >("idle");

  const left = creators.find((c) => c.id === versusPair[0]) || creators[0];
  const right =
    creators.find((c) => c.id === versusPair[1]) || creators[1] || creators[0];

  if (!left || !right) return null;

  const rows: {
    label: string;
    leftVal: string;
    rightVal: string;
    highlight?: "brand" | "success" | "muted";
  }[] = [
    {
      label: "Niche / pays (déclaré)",
      leftVal: `${left.niche} · ${left.country}`,
      rightVal: `${right.niche} · ${right.country}`,
    },
    {
      label: "Identité vérifiée",
      leftVal: left.verified ? "Vérifié (pilote)" : "Non vérifié",
      rightVal: right.verified ? "Vérifié (pilote)" : "Non vérifié",
    },
    {
      label: "Impact Score* (expérimental)",
      leftVal: left.impactScore.toLocaleString("fr-FR"),
      rightVal: right.impactScore.toLocaleString("fr-FR"),
      highlight: "brand",
    },
    {
      label: "Votes reçus (hors capital départ 100)",
      leftVal: left.receivedVotes.toLocaleString("fr-FR"),
      rightVal: right.receivedVotes.toLocaleString("fr-FR"),
    },
    {
      label: "Votes reçus / 7 derniers jours",
      leftVal: `+${left.votesLast7Days}`,
      rightVal: `+${right.votesLast7Days}`,
    },
    {
      label: "Évolution du score (30 j)",
      leftVal: `+${left.scoreEvolutionPct} %`,
      rightVal: `+${right.scoreEvolutionPct} %`,
      highlight: "success",
    },
    {
      label: "Régularité hebdomadaire",
      leftVal: left.weeklyRegularity ?? "N/D",
      rightVal: right.weeklyRegularity ?? "N/D",
      highlight: "muted",
    },
    {
      label: "Engagement audio",
      leftVal: left.audioEngagement ?? "N/D",
      rightVal: right.audioEngagement ?? "N/D",
      highlight: "muted",
    },
    {
      label: "Conversion / ROI attribué",
      leftVal: left.conversionMetric,
      rightVal: right.conversionMetric,
      highlight: "muted",
    },
  ];

  // Vrai export CSV documenté (US23 : période, source, méthode, N/D distinct de 0)
  const handleExportCsv = () => {
    const headerLines = [
      `# Rapport Versus Taanal Business (Organisation : Atelier Teranga - Pilote)`,
      `# Periode : 30 derniers jours | Calcul : Aujourd'hui 18:00 Africa/Dakar`,
      `# Methode : v1.0-descriptive | Note : N/D = donnee absente (jamais convertie en 0) ; un vote n'est pas une vente.`,
      `"Indicateur","${left.name}","${right.name}"`,
    ];
    const dataLines = rows.map(
      (r) =>
        `"${r.label.replace(/"/g, '""')}","${r.leftVal.replace(
          /"/g,
          '""'
        )}","${r.rightVal.replace(/"/g, '""')}"`
    );
    const csvContent = "\uFEFF" + [...headerLines, ...dataLines].join("\n");
    const blob = new Blob([csvContent], { type: "text/csv;charset=utf-8;" });
    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");
    link.href = url;
    link.download = `taanal-versus-${left.id}-vs-${right.id}.csv`;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    URL.revokeObjectURL(url);

    pushToast({
      tone: "success",
      title: "Rapport CSV téléchargé",
      detail:
        "Inclut période, méthode, définitions et valeurs N/D explicites (US23).",
    });
  };

  // Job PDF asynchrone simulé (US24 : en cours → prêt → expiré)
  const handleGeneratePdf = () => {
    setPdfJobState("running");
    window.setTimeout(() => {
      setPdfJobState("ready");
      pushToast({
        tone: "success",
        title: "Rapport PDF prêt",
        detail:
          "Lien expirant généré sur le même jeu figé que le CSV (US24).",
      });
    }, 1100);
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
        <div>
          <p className="text-xs font-bold uppercase tracking-wider text-[var(--color-link)]">
            Versus · 30 derniers jours · Aucun cooldown B2B (D02)
          </p>
          <h1 className="mt-1 font-heading text-2xl font-semibold text-[var(--color-text)] sm:text-3xl">
            Comparer des critères, éclairer une décision.
          </h1>
        </div>

        <div className="flex flex-wrap gap-2">
          <button
            type="button"
            onClick={handleExportCsv}
            className="inline-flex min-h-[46px] cursor-pointer items-center gap-2 rounded-[12px] bg-[#4F46E5] px-4 text-xs font-bold text-white hover:bg-[#4338CA]"
          >
            <FileSpreadsheet className="h-4 w-4" aria-hidden="true" />
            Exporter CSV documenté
          </button>

          <button
            type="button"
            onClick={handleGeneratePdf}
            disabled={pdfJobState === "running"}
            className="inline-flex min-h-[46px] cursor-pointer items-center gap-2 rounded-[12px] border border-[var(--color-border)] bg-[var(--color-surface)] px-4 text-xs font-bold text-[var(--color-text)] hover:border-[var(--color-brand)] disabled:opacity-60"
          >
            {pdfJobState === "running" ? (
              <>
                <Loader2 className="h-4 w-4 animate-spin" aria-hidden="true" />
                Génération PDF…
              </>
            ) : (
              <>
                <FileText className="h-4 w-4 text-[var(--color-link)]" aria-hidden="true" />
                Rapport PDF asynchrone
              </>
            )}
          </button>
        </div>
      </div>

      {/* Statut du job PDF asynchrone (US24) */}
      {pdfJobState === "ready" && (
        <div
          role="status"
          className="flex flex-wrap items-center justify-between gap-3 rounded-[14px] border border-[var(--color-success)] bg-[var(--color-success-bg)] p-3.5 text-xs text-[var(--color-success)]"
        >
          <span className="flex items-center gap-2 font-bold">
            <CheckCircle2 className="h-4 w-4 shrink-0" aria-hidden="true" />
            PDF prêt · Jeu de données figé identique au CSV · Lien valide 15 min
          </span>
          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={handleExportCsv}
              className="inline-flex min-h-[36px] cursor-pointer items-center gap-1 rounded-[10px] bg-[#047857] px-3 font-bold text-white"
            >
              <Download className="h-3.5 w-3.5" aria-hidden="true" />
              Télécharger
            </button>
            <button
              type="button"
              onClick={() => setPdfJobState("expired")}
              className="cursor-pointer font-bold underline"
            >
              Simuler expiration
            </button>
          </div>
        </div>
      )}

      {pdfJobState === "expired" && (
        <div
          role="alert"
          className="flex items-center justify-between gap-3 rounded-[14px] border border-[var(--color-warning)] bg-[var(--color-warning-bg)] p-3.5 text-xs text-[var(--color-warning)]"
        >
          <span className="font-bold">
            Ce lien de rapport PDF a expiré par sécurité d&apos;organisation.
          </span>
          <button
            type="button"
            onClick={handleGeneratePdf}
            className="cursor-pointer font-bold underline"
          >
            Regénérer
          </button>
        </div>
      )}

      {/* Sélecteurs des 2 créateurs comparés */}
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
        {[
          { idx: 0 as const, current: left, label: "Créateur A" },
          { idx: 1 as const, current: right, label: "Créateur B" },
        ].map((slot) => (
          <div
            key={slot.label}
            className="rounded-[16px] border border-[var(--color-border)] bg-[var(--color-surface)] p-4"
          >
            <label
              htmlFor={`versus-select-${slot.idx}`}
              className="mb-1.5 block text-xs font-bold uppercase tracking-wider text-[var(--color-link)]"
            >
              {slot.label}
            </label>
            <select
              id={`versus-select-${slot.idx}`}
              value={slot.current.id}
              onChange={(e) => {
                const next: [string, string] =
                  slot.idx === 0
                    ? [e.target.value, right.id]
                    : [left.id, e.target.value];
                setVersusPair(next);
              }}
              className="min-h-[46px] w-full rounded-[12px] border border-[var(--color-input-border)] bg-[var(--color-bg)] px-3 text-sm font-bold text-[var(--color-text)]"
            >
              {creators.map((c) => (
                <option key={c.id} value={c.id}>
                  {c.name} ({c.niche} · {c.country})
                </option>
              ))}
            </select>
          </div>
        ))}
      </div>

      {/* Tableau Desktop (md+) — Charte p. 24 */}
      <div className="hidden overflow-hidden rounded-[20px] border border-[var(--color-border)] bg-[var(--color-surface)] md:block">
        <table className="w-full text-left text-sm">
          <thead>
            <tr className="border-b border-[var(--color-border)] bg-[var(--color-bg)]">
              <th className="px-5 py-4 text-xs font-bold uppercase tracking-wider text-[var(--color-text-muted)]">
                Indicateur
              </th>
              {[left, right].map((c) => (
                <th key={c.id} className="px-5 py-4">
                  <div className="flex items-center gap-2.5">
                    {/* eslint-disable-next-line @next/next/no-img-element */}
                    <img
                      src={c.avatar}
                      alt=""
                      className="h-9 w-9 rounded-full object-cover"
                    />
                    <div>
                      <span className="flex items-center gap-1 font-heading text-base font-semibold text-[var(--color-text)]">
                        {c.name}
                        {c.verified && (
                          <ShieldCheck
                            className="h-4 w-4 text-[#06B6D4]"
                            aria-hidden="true"
                          />
                        )}
                      </span>
                      <span className="text-xs font-normal text-[var(--color-text-muted)]">
                        {c.handle}
                      </span>
                    </div>
                  </div>
                </th>
              ))}
            </tr>
          </thead>
          <tbody className="divide-y divide-[var(--color-border)] tabular-nums">
            {rows.map((row) => (
              <tr key={row.label}>
                <td className="px-5 py-3.5 font-medium text-[var(--color-text-muted)]">
                  {row.label}
                </td>
                {[row.leftVal, row.rightVal].map((val, i) => (
                  <td
                    key={i}
                    className={`px-5 py-3.5 font-bold ${
                      row.highlight === "brand"
                        ? "text-[var(--color-link)]"
                        : row.highlight === "success"
                        ? "text-[var(--color-success)]"
                        : row.highlight === "muted"
                        ? "font-medium text-[var(--color-text-muted)]"
                        : "text-[var(--color-text)]"
                    }`}
                  >
                    {val}
                  </td>
                ))}
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      {/* Comparaison empilée Mobile (< md) avec les mêmes étiquettes (Design UX §Responsive) */}
      <div className="space-y-3 md:hidden">
        {rows.map((row) => (
          <div
            key={row.label}
            className="rounded-[16px] border border-[var(--color-border)] bg-[var(--color-surface)] p-4"
          >
            <p className="text-xs font-bold uppercase tracking-wider text-[var(--color-text-muted)]">
              {row.label}
            </p>
            <div className="mt-2.5 grid grid-cols-2 gap-3 tabular-nums">
              <div className="rounded-[12px] bg-[var(--color-bg)] p-2.5">
                <span className="block text-[11px] text-[var(--color-text-muted)]">
                  {left.name}
                </span>
                <span className="mt-0.5 block text-sm font-bold text-[var(--color-text)]">
                  {row.leftVal}
                </span>
              </div>
              <div className="rounded-[12px] bg-[var(--color-bg)] p-2.5">
                <span className="block text-[11px] text-[var(--color-text-muted)]">
                  {right.name}
                </span>
                <span className="mt-0.5 block text-sm font-bold text-[var(--color-text)]">
                  {row.rightVal}
                </span>
              </div>
            </div>
          </div>
        ))}
      </div>

      {/* Note méthodologique obligatoire (Charte p. 24 & US20) */}
      <div className="flex items-start gap-2.5 rounded-[16px] border border-[var(--color-border)] bg-[var(--color-surface)] p-4 text-xs text-[var(--color-text-muted)]">
        <Info className="mt-0.5 h-4 w-4 shrink-0 text-[var(--color-info)]" aria-hidden="true" />
        <div className="space-y-1">
          <p className="font-bold text-[var(--color-text)]">
            Lecture méthodologique · Mêmes dates, niches et périmètres
          </p>
          <p>
            * Formule d&apos;Impact Score en version expérimentale (D05). Une
            valeur absente apparaît en <strong>N/D</strong> ou{" "}
            <strong>Non mesurée</strong> sans renormalisation implicite. Ces
            chiffres ne démontrent ni adéquation de marque ni performance
            commerciale (ROI).
          </p>
        </div>
      </div>
    </div>
  );
}
