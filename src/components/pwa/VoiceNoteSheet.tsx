"use client";

import React, { useEffect, useRef, useState } from "react";
import gsap from "gsap";
import {
  AlertTriangle,
  Mic,
  Pause,
  Play,
  Send,
  Square,
  Trash2,
} from "lucide-react";
import { BottomSheet } from "@/components/ui/BottomSheet";
import { useTaanal } from "@/context/TaanalContext";
import type { Creator } from "@/types/taanal";

interface VoiceNoteSheetProps {
  creator: Creator | null;
  onClose: () => void;
}

const BAR_HEIGHTS = [14, 24, 34, 20, 40, 28, 36, 18, 32, 26, 38, 16, 28, 22];

export function VoiceNoteSheet({ creator, onClose }: VoiceNoteSheetProps) {
  const { user, voiceNotes, addVoiceNote } = useTaanal();

  const [step, setStep] = useState<
    "ready" | "recording" | "preview" | "denied"
  >("ready");
  const [elapsedSec, setElapsedSec] = useState(0);
  const [isDemoSim, setIsDemoSim] = useState(false);
  const [audioUrl, setAudioUrl] = useState<string | undefined>(undefined);
  const [isPlayingPreview, setIsPlayingPreview] = useState(false);
  const [transcript, setTranscript] = useState("");
  const [expandedTranscriptId, setExpandedTranscriptId] = useState<
    string | null
  >(null);

  const mediaRecorderRef = useRef<MediaRecorder | null>(null);
  const chunksRef = useRef<Blob[]>([]);
  const timerRef = useRef<number | null>(null);
  const audioElRef = useRef<HTMLAudioElement | null>(null);
  const barsRef = useRef<HTMLDivElement>(null);

  // Animation onde audio GSAP pendant l'enregistrement (respecte reduced-motion)
  useEffect(() => {
    if (step !== "recording" || !barsRef.current) return;
    const bars = barsRef.current.querySelectorAll(".wave-bar");
    const mm = gsap.matchMedia();
    mm.add("(prefers-reduced-motion: no-preference)", () => {
      gsap.to(bars, {
        scaleY: () => 0.35 + Math.random() * 0.9,
        duration: 0.22,
        repeat: -1,
        yoyo: true,
        stagger: { each: 0.04, from: "center" },
        ease: "sine.inOut",
      });
    });
    return () => mm.revert();
  }, [step]);

  useEffect(() => {
    return () => {
      if (timerRef.current) window.clearInterval(timerRef.current);
      if (audioUrl) URL.revokeObjectURL(audioUrl);
    };
  }, [audioUrl]);

  if (!creator) return null;

  const creatorNotes = voiceNotes.filter((n) => n.creatorId === creator.id);

  const startTimer = () => {
    setElapsedSec(0);
    timerRef.current = window.setInterval(() => {
      setElapsedSec((prev) => {
        if (prev >= 30) {
          stopRecording();
          return 30;
        }
        return prev + 1;
      });
    }, 1000);
  };

  const startRecording = async () => {
    if (
      typeof navigator !== "undefined" &&
      navigator.mediaDevices &&
      navigator.mediaDevices.getUserMedia
    ) {
      try {
        const stream = await navigator.mediaDevices.getUserMedia({
          audio: true,
        });
        const recorder = new MediaRecorder(stream);
        chunksRef.current = [];
        recorder.ondataavailable = (e) => {
          if (e.data.size > 0) chunksRef.current.push(e.data);
        };
        recorder.onstop = () => {
          stream.getTracks().forEach((t) => t.stop());
          const blob = new Blob(chunksRef.current, { type: "audio/webm" });
          const url = URL.createObjectURL(blob);
          setAudioUrl(url);
        };
        mediaRecorderRef.current = recorder;
        recorder.start();
        setIsDemoSim(false);
        setStep("recording");
        startTimer();
        return;
      } catch {
        setStep("denied");
        return;
      }
    }
    setStep("denied");
  };

  const startDemoSimulation = () => {
    setIsDemoSim(true);
    setStep("recording");
    startTimer();
  };

  const stopRecording = () => {
    if (timerRef.current) {
      window.clearInterval(timerRef.current);
      timerRef.current = null;
    }
    if (
      mediaRecorderRef.current &&
      mediaRecorderRef.current.state !== "inactive"
    ) {
      mediaRecorderRef.current.stop();
    }
    setElapsedSec((prev) => Math.max(3, prev));
    setStep("preview");
  };

  const discardRecording = () => {
    if (audioUrl) URL.revokeObjectURL(audioUrl);
    setAudioUrl(undefined);
    setElapsedSec(0);
    setTranscript("");
    setIsPlayingPreview(false);
    setStep("ready");
  };

  const togglePlayPreview = () => {
    if (audioElRef.current) {
      if (isPlayingPreview) {
        audioElRef.current.pause();
        setIsPlayingPreview(false);
      } else {
        audioElRef.current.play().catch(() => undefined);
        setIsPlayingPreview(true);
      }
      return;
    }
    setIsPlayingPreview((prev) => !prev);
  };

  const handleSend = () => {
    addVoiceNote({
      creatorId: creator.id,
      creatorName: creator.name,
      authorName: user.fullName,
      authorInitials: user.initials,
      durationSec: Math.max(3, elapsedSec),
      transcript:
        transcript.trim() ||
        `Super travail ${creator.name}, continue comme ça ! (Note vocale ${
          isDemoSim ? "simulée" : "enregistrée"
        })`,
      audioUrl,
      isDemoSimulated: isDemoSim,
    });
    discardRecording();
  };

  return (
    <BottomSheet
      open={Boolean(creator)}
      onClose={onClose}
      title={`Avis vocal pour ${creator.name}`}
      subtitle="Permission micro demandée uniquement au clic · Réécoute avant envoi (F09)"
    >
      {/* Zone d'enregistrement */}
      <div className="rounded-[16px] border border-[var(--color-border)] bg-[var(--color-bg)] p-4">
        {step === "ready" && (
          <div className="text-center">
            <p className="text-sm text-[var(--color-text-muted)]">
              Enregistre un encouragement court (30 s max). Rien n&apos;est
              envoyé sans ta confirmation explicite.
            </p>
            <div className="mt-4 flex flex-col gap-2 sm:flex-row">
              <button
                type="button"
                onClick={startRecording}
                className="flex min-h-[48px] flex-1 cursor-pointer items-center justify-center gap-2 rounded-[12px] bg-[#4F46E5] px-4 text-sm font-bold text-white hover:bg-[#4338CA]"
              >
                <Mic className="h-4 w-4" aria-hidden="true" />
                Enregistrer au micro
              </button>
              <button
                type="button"
                onClick={startDemoSimulation}
                className="flex min-h-[48px] cursor-pointer items-center justify-center gap-2 rounded-[12px] border border-[var(--color-border)] bg-[var(--color-surface)] px-4 text-sm font-bold text-[var(--color-text)] hover:border-[var(--color-brand)]"
              >
                Simuler (démo)
              </button>
            </div>
          </div>
        )}

        {step === "denied" && (
          <div className="space-y-3">
            <div className="flex items-start gap-2.5 rounded-[12px] bg-[var(--color-warning-bg)] p-3 text-sm text-[var(--color-warning)]">
              <AlertTriangle className="mt-0.5 h-5 w-5 shrink-0" aria-hidden="true" />
              <div>
                <p className="font-bold">Accès micro refusé ou indisponible</p>
                <p className="mt-0.5 text-xs">
                  Tu peux autoriser le micro dans les réglages du navigateur, ou
                  tester le parcours complet en mode simulation démo sans perdre
                  ta navigation.
                </p>
              </div>
            </div>
            <div className="flex flex-col gap-2 sm:flex-row">
              <button
                type="button"
                onClick={startDemoSimulation}
                className="flex min-h-[48px] flex-1 cursor-pointer items-center justify-center gap-2 rounded-[12px] bg-[#4F46E5] px-4 text-sm font-bold text-white hover:bg-[#4338CA]"
              >
                Tester en simulation démo
              </button>
              <button
                type="button"
                onClick={() => setStep("ready")}
                className="flex min-h-[48px] cursor-pointer items-center justify-center rounded-[12px] border border-[var(--color-border)] px-4 text-sm font-bold text-[var(--color-text)]"
              >
                Retour
              </button>
            </div>
          </div>
        )}

        {step === "recording" && (
          <div className="text-center">
            <div className="inline-flex items-center gap-2 rounded-full bg-[var(--color-error-bg)] px-3 py-1 text-xs font-bold text-[var(--color-error)]">
              <span className="h-2 w-2 animate-pulse rounded-full bg-[var(--color-error)]" />
              Enregistrement {isDemoSim ? "(démo)" : "micro"} · 00:
              {String(elapsedSec).padStart(2, "0")}
            </div>

            <div
              ref={barsRef}
              aria-hidden="true"
              className="mx-auto my-5 flex h-12 items-center justify-center gap-1.5"
            >
              {BAR_HEIGHTS.map((h, i) => (
                <span
                  key={i}
                  className="wave-bar w-1.5 rounded-full bg-[#4F46E5]"
                  style={{ height: `${h}px` }}
                />
              ))}
            </div>

            <button
              type="button"
              onClick={stopRecording}
              className="inline-flex min-h-[48px] cursor-pointer items-center justify-center gap-2 rounded-[12px] bg-[#0F172A] px-6 text-sm font-bold text-white hover:opacity-90"
            >
              <Square className="h-4 w-4 fill-current" aria-hidden="true" />
              Arrêter et réécouter
            </button>
          </div>
        )}

        {step === "preview" && (
          <div className="space-y-3">
            <div className="flex items-center justify-between gap-3 rounded-[12px] border border-[var(--color-border)] bg-[var(--color-surface)] p-3">
              <button
                type="button"
                onClick={togglePlayPreview}
                aria-label={
                  isPlayingPreview ? "Mettre en pause" : "Réécouter l'avis vocal"
                }
                className="inline-flex h-11 w-11 shrink-0 cursor-pointer items-center justify-center rounded-full bg-[#4F46E5] text-white"
              >
                {isPlayingPreview ? (
                  <Pause className="h-4 w-4" aria-hidden="true" />
                ) : (
                  <Play className="h-4 w-4 fill-current" aria-hidden="true" />
                )}
              </button>
              <div className="min-w-0 flex-1">
                <p className="text-sm font-bold text-[var(--color-text)]">
                  Aperçu prêt · 00:{String(elapsedSec).padStart(2, "0")}
                </p>
                <p className="text-xs text-[var(--color-text-muted)]">
                  {isDemoSim
                    ? "Enregistrement simulé localement (démo)"
                    : "Audio local prêt à l'envoi"}
                </p>
              </div>
              <button
                type="button"
                onClick={discardRecording}
                aria-label="Supprimer l'enregistrement"
                className="inline-flex h-11 w-11 shrink-0 cursor-pointer items-center justify-center rounded-[12px] text-[var(--color-error)] hover:bg-[var(--color-error-bg)]"
              >
                <Trash2 className="h-5 w-5" aria-hidden="true" />
              </button>
            </div>

            {audioUrl && (
              <audio
                ref={audioElRef}
                src={audioUrl}
                onEnded={() => setIsPlayingPreview(false)}
                className="hidden"
              />
            )}

            <div>
              <label
                htmlFor="vn-transcript"
                className="mb-1 block text-xs font-bold uppercase tracking-wider text-[var(--color-link)]"
              >
                Résumé texte accessible (optionnel)
              </label>
              <input
                id="vn-transcript"
                type="text"
                value={transcript}
                onChange={(e) => setTranscript(e.target.value)}
                placeholder="Ex. Bravo pour ce format court lumineux !"
                className="min-h-[44px] w-full rounded-[12px] border border-[var(--color-input-border)] bg-[var(--color-surface)] px-3 text-sm text-[var(--color-text)]"
              />
            </div>

            <button
              type="button"
              onClick={handleSend}
              className="flex min-h-[48px] w-full cursor-pointer items-center justify-center gap-2 rounded-[12px] bg-[#4F46E5] px-4 text-sm font-bold text-white hover:bg-[#4338CA]"
            >
              <Send className="h-4 w-4" aria-hidden="true" />
              Envoyer l&apos;avis vocal
            </button>
          </div>
        )}
      </div>

      {/* Avis vocaux récents de la communauté (Charte p. 25) */}
      <div className="mt-5">
        <h3 className="text-xs font-bold uppercase tracking-wider text-[var(--color-text-muted)]">
          Avis vocaux récents ({creatorNotes.length})
        </h3>
        {creatorNotes.length === 0 ? (
          <p className="mt-2 text-sm text-[var(--color-text-muted)]">
            Sois le premier à laisser un encouragement vocal à {creator.name}.
          </p>
        ) : (
          <div className="mt-2.5 space-y-2.5">
            {creatorNotes.map((note) => {
              const showText = expandedTranscriptId === note.id;
              return (
                <div
                  key={note.id}
                  className="rounded-[14px] border border-[var(--color-border)] bg-[var(--color-surface-soft)] p-3.5"
                >
                  <div className="flex items-center justify-between gap-2">
                    <div className="flex items-center gap-2.5">
                      <span className="inline-flex h-8 w-8 items-center justify-center rounded-full bg-[#4F46E5]/15 text-xs font-bold text-[var(--color-link)]">
                        {note.authorInitials}
                      </span>
                      <div>
                        <p className="text-sm font-bold text-[var(--color-text)]">
                          {note.authorName}
                        </p>
                        <p className="text-[11px] text-[var(--color-text-muted)]">
                          {note.createdAt}
                        </p>
                      </div>
                    </div>
                    <span className="text-xs font-bold tabular-nums text-[var(--color-text-muted)]">
                      0:{String(note.durationSec).padStart(2, "0")}
                    </span>
                  </div>

                  <div className="mt-2.5 flex items-center gap-2">
                    <span className="inline-flex h-8 w-8 items-center justify-center rounded-full bg-[#4F46E5] text-white">
                      <Play className="h-3.5 w-3.5 fill-current" aria-hidden="true" />
                    </span>
                    <div className="flex flex-1 items-center gap-1" aria-hidden="true">
                      {[10, 18, 12, 22, 14, 24, 16, 20, 12, 18, 14, 10].map(
                        (h, idx) => (
                          <span
                            key={idx}
                            className="w-1 rounded-full bg-[#4F46E5]/70"
                            style={{ height: `${h}px` }}
                          />
                        )
                      )}
                    </div>
                  </div>

                  <button
                    type="button"
                    onClick={() =>
                      setExpandedTranscriptId(showText ? null : note.id)
                    }
                    className="mt-2 cursor-pointer text-xs font-bold text-[var(--color-link)] hover:underline"
                  >
                    {showText ? "Masquer la transcription" : "Lire la transcription"}
                  </button>

                  {showText && (
                    <p className="mt-1.5 rounded-[10px] bg-[var(--color-surface)] p-2.5 text-xs leading-relaxed text-[var(--color-text)]">
                      « {note.transcript} »
                    </p>
                  )}
                </div>
              );
            })}
          </div>
        )}
      </div>
    </BottomSheet>
  );
}
