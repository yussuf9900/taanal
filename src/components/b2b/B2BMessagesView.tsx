"use client";

import React, { useState } from "react";
import { Inbox, Send } from "lucide-react";
import { useTaanal } from "@/context/TaanalContext";
import type { MessageStatus } from "@/types/taanal";

interface B2BMessagesViewProps {
  defaultCreatorId?: string | null;
}

export function B2BMessagesView({ defaultCreatorId }: B2BMessagesViewProps) {
  const { creators, messages, sendBusinessMessage } = useTaanal();

  const [creatorId, setCreatorId] = useState(
    defaultCreatorId || creators[0]?.id || "awa-ndiaye"
  );
  const [subject, setSubject] = useState("Collaboration vidéo · décembre");
  const [body, setBody] = useState(
    "Bonjour, nous souhaitons te présenter notre projet de campagne autour de créateurs locaux…"
  );
  const [statusFilter, setStatusFilter] = useState<"tous" | MessageStatus>(
    "tous"
  );

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const target = creators.find((c) => c.id === creatorId);
    if (!target || !subject.trim() || !body.trim()) return;
    sendBusinessMessage({
      creatorId: target.id,
      creatorName: target.name,
      subject: subject.trim(),
      body: body.trim(),
    });
    setSubject("");
    setBody("");
  };

  const visibleMessages = messages.filter((m) =>
    statusFilter === "tous" ? true : m.status === statusFilter
  );

  return (
    <div className="space-y-6">
      <div>
        <p className="text-xs font-bold uppercase tracking-wider text-[var(--color-link)]">
          Conversations Business · Charte p. 25
        </p>
        <h1 className="mt-1 font-heading text-2xl font-semibold text-[var(--color-text)] sm:text-3xl">
          Une relation professionnelle, une voix humaine.
        </h1>
      </div>

      <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
        {/* Formulaire Proposition Business (Charte p. 25) */}
        <form
          onSubmit={handleSubmit}
          className="space-y-4 rounded-[20px] border border-[var(--color-border)] bg-[var(--color-surface)] p-5 lg:col-span-5"
        >
          <p className="text-xs font-bold uppercase tracking-wider text-[var(--color-link)]">
            Proposition Business
          </p>

          <div>
            <label
              htmlFor="msg-creator"
              className="mb-1 block text-xs font-bold uppercase tracking-wider text-[var(--color-text-muted)]"
            >
              Créateur destinataire
            </label>
            <select
              id="msg-creator"
              value={creatorId}
              onChange={(e) => setCreatorId(e.target.value)}
              className="min-h-[48px] w-full rounded-[12px] border border-[var(--color-input-border)] bg-[var(--color-bg)] px-3 text-sm font-bold text-[var(--color-text)]"
            >
              {creators.map((c) => (
                <option key={c.id} value={c.id}>
                  {c.name} ({c.niche} · {c.country})
                </option>
              ))}
            </select>
          </div>

          <div>
            <label
              htmlFor="msg-subject"
              className="mb-1 block text-xs font-bold uppercase tracking-wider text-[var(--color-text-muted)]"
            >
              Objet
            </label>
            <input
              id="msg-subject"
              type="text"
              required
              value={subject}
              onChange={(e) => setSubject(e.target.value)}
              placeholder="Ex. Collaboration vidéo · décembre"
              className="min-h-[48px] w-full rounded-[12px] border border-[var(--color-input-border)] bg-[var(--color-bg)] px-3.5 text-sm text-[var(--color-text)]"
            />
          </div>

          <div>
            <label
              htmlFor="msg-body"
              className="mb-1 block text-xs font-bold uppercase tracking-wider text-[var(--color-text-muted)]"
            >
              Message
            </label>
            <textarea
              id="msg-body"
              rows={4}
              required
              value={body}
              onChange={(e) => setBody(e.target.value)}
              className="w-full rounded-[12px] border border-[var(--color-input-border)] bg-[var(--color-bg)] p-3 text-sm text-[var(--color-text)]"
            />
          </div>

          <button
            type="submit"
            className="flex min-h-[48px] w-full cursor-pointer items-center justify-center gap-2 rounded-[12px] bg-[#4F46E5] px-4 text-sm font-bold text-white hover:bg-[#4338CA]"
          >
            <Send className="h-4 w-4" aria-hidden="true" />
            Envoyer la proposition
          </button>

          <p className="text-[11px] text-[var(--color-text-muted)]">
            Une proposition envoyée reste distincte d&apos;un accord confirmé
            (Charte p. 25).
          </p>
        </form>

        {/* Boîte de réception (Nouveau · Envoyé · Répondu · Archivé) */}
        <div className="space-y-4 lg:col-span-7">
          <div className="rounded-[20px] bg-[#0F172A] p-5 text-white">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <p className="flex items-center gap-2 text-xs font-bold uppercase tracking-wider text-[#06B6D4]">
                <Inbox className="h-4 w-4" aria-hidden="true" />
                Boîte de réception · Organisation isolée
              </p>
              <span className="text-xs text-slate-400">
                {visibleMessages.length} fil{visibleMessages.length > 1 ? "s" : ""}
              </span>
            </div>
            <p className="mt-2 text-sm text-slate-200">
              Nouveau · Envoyé · Répondu · Archivé — Seuls les membres autorisés
              de l&apos;organisation consultent ces échanges (US17).
            </p>

            <div className="mt-3 flex flex-wrap gap-1.5">
              {(["tous", "nouveau", "envoye", "repondu", "archive"] as const).map(
                (st) => (
                  <button
                    key={st}
                    type="button"
                    onClick={() => setStatusFilter(st)}
                    className={`min-h-[36px] cursor-pointer rounded-full px-3 text-xs font-bold capitalize ${
                      statusFilter === st
                        ? "bg-[#06B6D4] text-[#0F172A]"
                        : "bg-white/10 text-slate-200 hover:bg-white/20"
                    }`}
                  >
                    {st}
                  </button>
                )
              )}
            </div>
          </div>

          <div className="space-y-3">
            {visibleMessages.length === 0 ? (
              <div className="rounded-[16px] border border-[var(--color-border)] bg-[var(--color-surface)] p-6 text-center text-sm text-[var(--color-text-muted)]">
                Aucun échange dans ce filtre.
              </div>
            ) : (
              visibleMessages.map((msg) => (
                <article
                  key={msg.id}
                  className="rounded-[16px] border border-[var(--color-border)] bg-[var(--color-surface)] p-4"
                >
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <p className="font-heading text-base font-semibold text-[var(--color-text)]">
                      {msg.subject}
                    </p>
                    <span className="rounded-full bg-[var(--color-surface-soft)] px-2.5 py-0.5 text-xs font-bold capitalize text-[var(--color-link)]">
                      {msg.status}
                    </span>
                  </div>
                  <p className="mt-1 text-xs text-[var(--color-text-muted)]">
                    À <strong className="text-[var(--color-text)]">{msg.creatorName}</strong> ·{" "}
                    {msg.createdAt}
                  </p>
                  <p className="mt-2.5 text-sm leading-relaxed text-[var(--color-text)]">
                    {msg.body}
                  </p>
                </article>
              ))
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
