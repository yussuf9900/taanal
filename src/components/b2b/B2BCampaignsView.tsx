"use client";

import React, { useState } from "react";
import { AlertCircle, Calendar, CheckCircle2, PlusCircle } from "lucide-react";
import { useTaanal } from "@/context/TaanalContext";
import type { CampaignStatus } from "@/types/taanal";

export function B2BCampaignsView() {
  const { creators, campaigns, saveCampaign, updateCampaignStatus } =
    useTaanal();

  const [showForm, setShowForm] = useState(false);
  const [title, setTitle] = useState("");
  const [objective, setObjective] = useState("");
  const [startDate, setStartDate] = useState("2026-12-15");
  const [endDate, setEndDate] = useState("2026-12-30");
  const [budgetFcfa, setBudgetFcfa] = useState("1200000");
  const [selectedCreators, setSelectedCreators] = useState<string[]>([
    "awa-ndiaye",
  ]);
  const [deliverableText, setDeliverableText] = useState(
    "2 Zaps verticaux 12–15s sous-titrés\n1 capsule coulisses"
  );
  const [dateError, setDateError] = useState<string | null>(null);
  const [formError, setFormError] = useState<string | null>(null);

  const handleSave = (e: React.FormEvent) => {
    e.preventDefault();
    setDateError(null);
    setFormError(null);

    if (title.trim().length < 3) {
      setFormError("Indique un titre de campagne (3 caractères min).");
      return;
    }
    // Règle US21 : date de fin avant début bloque la validation avec erreur liée au champ
    if (endDate < startDate) {
      setDateError(
        "La date de fin doit être postérieure ou égale à la date de début (US21)."
      );
      return;
    }

    saveCampaign({
      title: title.trim(),
      objective:
        objective.trim() || "Notoriété organique et découverte communautaire.",
      startDate,
      endDate,
      budgetFcfa: Math.max(0, Number(budgetFcfa) || 0),
      creatorIds: selectedCreators,
      deliverables: deliverableText
        .split("\n")
        .map((s) => s.trim())
        .filter(Boolean),
      status: "brouillon",
    });

    setTitle("");
    setObjective("");
    setShowForm(false);
  };

  const statusBadge: Record<CampaignStatus, string> = {
    brouillon:
      "bg-[var(--color-surface-soft)] text-[var(--color-link)] border border-[var(--color-brand)]/30",
    active:
      "bg-[var(--color-success-bg)] text-[var(--color-success)] border border-[var(--color-success)]/30",
    terminee:
      "bg-[var(--color-bg)] text-[var(--color-text-muted)] border border-[var(--color-border)]",
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col justify-between gap-3 sm:flex-row sm:items-center">
        <div>
          <p className="text-xs font-bold uppercase tracking-wider text-[var(--color-link)]">
            Gestion de campagnes · F12 / US21–US22
          </p>
          <h1 className="mt-1 font-heading text-2xl font-semibold text-[var(--color-text)] sm:text-3xl">
            Briefs &amp; livrables (FCFA)
          </h1>
        </div>

        <button
          type="button"
          onClick={() => setShowForm((s) => !s)}
          className="inline-flex min-h-[48px] cursor-pointer items-center justify-center gap-2 rounded-[12px] bg-[#4F46E5] px-4 text-sm font-bold text-white hover:bg-[#4338CA]"
        >
          <PlusCircle className="h-4 w-4" aria-hidden="true" />
          {showForm ? "Fermer l'éditeur" : "Nouveau brouillon"}
        </button>
      </div>

      {/* Formulaire de brouillon de campagne */}
      {showForm && (
        <form
          onSubmit={handleSave}
          className="space-y-4 rounded-[20px] border border-[var(--color-border)] bg-[var(--color-surface)] p-5 shadow-sm"
        >
          <h2 className="font-heading text-lg font-semibold text-[var(--color-text)]">
            Créer un brouillon de campagne
          </h2>

          {formError && (
            <div
              role="alert"
              className="flex items-center gap-2 rounded-[12px] bg-[var(--color-error-bg)] p-3 text-xs font-bold text-[var(--color-error)]"
            >
              <AlertCircle className="h-4 w-4 shrink-0" aria-hidden="true" />
              {formError}
            </div>
          )}

          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <div className="sm:col-span-2">
              <label
                htmlFor="camp-title"
                className="mb-1 block text-xs font-bold uppercase tracking-wider text-[var(--color-link)]"
              >
                Nom de la campagne <span className="text-[var(--color-error)]">*</span>
              </label>
              <input
                id="camp-title"
                type="text"
                value={title}
                onChange={(e) => setTitle(e.target.value)}
                placeholder="Ex. Campagne Rentrée Dakar 2026"
                className="min-h-[48px] w-full rounded-[12px] border border-[var(--color-input-border)] bg-[var(--color-bg)] px-3.5 text-sm text-[var(--color-text)]"
              />
            </div>

            <div>
              <label
                htmlFor="camp-start"
                className="mb-1 block text-xs font-bold uppercase tracking-wider text-[var(--color-link)]"
              >
                Date de début
              </label>
              <input
                id="camp-start"
                type="date"
                value={startDate}
                onChange={(e) => setStartDate(e.target.value)}
                className="min-h-[48px] w-full rounded-[12px] border border-[var(--color-input-border)] bg-[var(--color-bg)] px-3.5 text-sm text-[var(--color-text)]"
              />
            </div>

            <div>
              <label
                htmlFor="camp-end"
                className="mb-1 block text-xs font-bold uppercase tracking-wider text-[var(--color-link)]"
              >
                Date de fin
              </label>
              <input
                id="camp-end"
                type="date"
                value={endDate}
                onChange={(e) => setEndDate(e.target.value)}
                aria-invalid={Boolean(dateError)}
                aria-describedby={dateError ? "camp-end-err" : undefined}
                className={`min-h-[48px] w-full rounded-[12px] border px-3.5 text-sm text-[var(--color-text)] ${
                  dateError
                    ? "border-[var(--color-error)] bg-[var(--color-error-bg)]"
                    : "border-[var(--color-input-border)] bg-[var(--color-bg)]"
                }`}
              />
              {dateError && (
                <p
                  id="camp-end-err"
                  className="mt-1 text-xs font-medium text-[var(--color-error)]"
                >
                  {dateError}
                </p>
              )}
            </div>

            <div>
              <label
                htmlFor="camp-budget"
                className="mb-1 block text-xs font-bold uppercase tracking-wider text-[var(--color-link)]"
              >
                Budget déclaré (FCFA)
              </label>
              <input
                id="camp-budget"
                type="number"
                min={0}
                step={50000}
                value={budgetFcfa}
                onChange={(e) => setBudgetFcfa(e.target.value)}
                className="min-h-[48px] w-full rounded-[12px] border border-[var(--color-input-border)] bg-[var(--color-bg)] px-3.5 text-sm tabular-nums text-[var(--color-text)]"
              />
            </div>

            <div>
              <label
                htmlFor="camp-obj"
                className="mb-1 block text-xs font-bold uppercase tracking-wider text-[var(--color-link)]"
              >
                Objectif principal
              </label>
              <input
                id="camp-obj"
                type="text"
                value={objective}
                onChange={(e) => setObjective(e.target.value)}
                placeholder="Ex. Découverte locale + avis vocaux"
                className="min-h-[48px] w-full rounded-[12px] border border-[var(--color-input-border)] bg-[var(--color-bg)] px-3.5 text-sm text-[var(--color-text)]"
              />
            </div>
          </div>

          <fieldset>
            <legend className="mb-2 text-xs font-bold uppercase tracking-wider text-[var(--color-link)]">
              Créateurs associés au brief
            </legend>
            <div className="flex flex-wrap gap-2">
              {creators.map((c) => {
                const active = selectedCreators.includes(c.id);
                return (
                  <button
                    key={c.id}
                    type="button"
                    onClick={() =>
                      setSelectedCreators((prev) =>
                        prev.includes(c.id)
                          ? prev.filter((id) => id !== c.id)
                          : [...prev, c.id]
                      )
                    }
                    className={`min-h-[40px] cursor-pointer rounded-full border px-3.5 text-xs font-bold ${
                      active
                        ? "border-[#4F46E5] bg-[#4F46E5] text-white"
                        : "border-[var(--color-border)] bg-[var(--color-bg)] text-[var(--color-text)]"
                    }`}
                  >
                    {c.name}
                  </button>
                );
              })}
            </div>
          </fieldset>

          <div>
            <label
              htmlFor="camp-deliv"
              className="mb-1 block text-xs font-bold uppercase tracking-wider text-[var(--color-link)]"
            >
              Livrables attendus (1 par ligne)
            </label>
            <textarea
              id="camp-deliv"
              rows={3}
              value={deliverableText}
              onChange={(e) => setDeliverableText(e.target.value)}
              className="w-full rounded-[12px] border border-[var(--color-input-border)] bg-[var(--color-bg)] p-3 text-sm text-[var(--color-text)]"
            />
          </div>

          <div className="flex flex-wrap items-center justify-between gap-3 pt-1">
            <p className="text-xs text-[var(--color-text-muted)]">
              Enregistrer un brouillon ne vaut ni paiement ni signature
              contractuelle (F12).
            </p>
            <button
              type="submit"
              className="min-h-[48px] cursor-pointer rounded-[12px] bg-[#4F46E5] px-5 text-sm font-bold text-white hover:bg-[#4338CA]"
            >
              Enregistrer le brouillon
            </button>
          </div>
        </form>
      )}

      {/* Liste des campagnes */}
      <div className="space-y-4">
        {campaigns.map((camp) => {
          const linked = creators.filter((c) => camp.creatorIds.includes(c.id));
          return (
            <article
              key={camp.id}
              className="rounded-[20px] border border-[var(--color-border)] bg-[var(--color-surface)] p-5 shadow-sm"
            >
              <div className="flex flex-wrap items-start justify-between gap-3">
                <div>
                  <span
                    className={`inline-block rounded-full px-3 py-0.5 text-xs font-bold capitalize ${
                      statusBadge[camp.status]
                    }`}
                  >
                    {camp.status}
                  </span>
                  <h2 className="mt-2 font-heading text-lg font-semibold text-[var(--color-text)]">
                    {camp.title}
                  </h2>
                  <p className="mt-1 text-sm text-[var(--color-text-muted)]">
                    {camp.objective}
                  </p>
                </div>

                <div className="rounded-[14px] bg-[var(--color-bg)] px-4 py-2.5 text-right tabular-nums">
                  <span className="block text-[11px] text-[var(--color-text-muted)]">
                    Budget déclaré
                  </span>
                  <span className="font-heading text-lg font-bold text-[var(--color-text)]">
                    {camp.budgetFcfa.toLocaleString("fr-FR")} FCFA
                  </span>
                </div>
              </div>

              <div className="mt-4 flex flex-wrap items-center gap-4 text-xs text-[var(--color-text-muted)]">
                <span className="inline-flex items-center gap-1.5">
                  <Calendar className="h-4 w-4" aria-hidden="true" />
                  Du {camp.startDate} au {camp.endDate}
                </span>
                <span>
                  Mis à jour : {camp.updatedAt} ({camp.updatedBy})
                </span>
              </div>

              <div className="mt-4 grid grid-cols-1 gap-4 border-t border-[var(--color-border)] pt-4 md:grid-cols-2">
                <div>
                  <p className="text-xs font-bold uppercase tracking-wider text-[var(--color-text-muted)]">
                    Livrables ({camp.deliverables.length})
                  </p>
                  <ul className="mt-2 space-y-1.5 text-xs text-[var(--color-text)]">
                    {camp.deliverables.map((d, i) => (
                      <li key={i} className="flex items-start gap-1.5">
                        <CheckCircle2
                          className="mt-0.5 h-3.5 w-3.5 shrink-0 text-[var(--color-success)]"
                          aria-hidden="true"
                        />
                        <span>{d}</span>
                      </li>
                    ))}
                  </ul>
                </div>

                <div>
                  <p className="text-xs font-bold uppercase tracking-wider text-[var(--color-text-muted)]">
                    Créateurs sélectionnés ({linked.length})
                  </p>
                  <div className="mt-2 flex flex-wrap gap-2">
                    {linked.map((c) => (
                      <span
                        key={c.id}
                        className="inline-flex items-center gap-1.5 rounded-full border border-[var(--color-border)] bg-[var(--color-bg)] px-2.5 py-1 text-xs font-bold text-[var(--color-text)]"
                      >
                        {/* eslint-disable-next-line @next/next/no-img-element */}
                        <img
                          src={c.avatar}
                          alt=""
                          className="h-5 w-5 rounded-full object-cover"
                        />
                        {c.name}
                      </span>
                    ))}
                  </div>
                </div>
              </div>

              {/* Transitions de statut encadrées (US22) */}
              <div className="mt-4 flex flex-wrap items-center gap-2 border-t border-[var(--color-border)] pt-4">
                <span className="text-xs font-bold text-[var(--color-text-muted)]">
                  Changer le statut :
                </span>
                {(["brouillon", "active", "terminee"] as const).map((st) => (
                  <button
                    key={st}
                    type="button"
                    onClick={() => updateCampaignStatus(camp.id, st)}
                    disabled={camp.status === st}
                    className={`min-h-[38px] cursor-pointer rounded-[10px] border px-3 text-xs font-bold capitalize transition-colors disabled:cursor-default ${
                      camp.status === st
                        ? "border-[#4F46E5] bg-[#4F46E5] text-white"
                        : "border-[var(--color-border)] bg-[var(--color-bg)] text-[var(--color-text)] hover:border-[var(--color-brand)]"
                    }`}
                  >
                    {st}
                  </button>
                ))}
              </div>
            </article>
          );
        })}
      </div>
    </div>
  );
}
