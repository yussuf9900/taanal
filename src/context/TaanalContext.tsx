"use client";

import React, {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
} from "react";
import {
  INITIAL_CAMPAIGNS,
  INITIAL_CREATORS,
  INITIAL_MESSAGES,
  INITIAL_NOTIFICATIONS,
  INITIAL_VOICE_NOTES,
} from "@/data/mockData";
import type {
  BusinessMessage,
  CampaignItem,
  CampaignStatus,
  Creator,
  CreatorNiche,
  NotificationItem,
  ThemePreference,
  UserProfile,
  UserRole,
  VoiceNoteItem,
  VoteRecord,
  WaitlistPass,
} from "@/types/taanal";

const STORAGE_KEY = "taanal_mvp_state_v1";

interface BeforeInstallPromptEvent extends Event {
  prompt: () => Promise<void>;
  userChoice: Promise<{ outcome: "accepted" | "dismissed"; platform: string }>;
}

export interface ToastMessage {
  id: string;
  tone: "success" | "info" | "warning" | "error";
  title: string;
  detail?: string;
}

interface PersistedState {
  theme: ThemePreference;
  lowDataMode: boolean;
  voteBalance: number;
  streakWeeks: number;
  superVoteAvailable: boolean;
  votes: VoteRecord[];
  favorites: string[];
  blockedCreators: string[];
  reportedIds: string[];
  shortlist: string[];
  versusPair: [string, string];
  voiceNotes: VoiceNoteItem[];
  notifications: NotificationItem[];
  campaigns: CampaignItem[];
  messages: BusinessMessage[];
  creators: Creator[];
  waitlistPass: WaitlistPass | null;
  user: UserProfile;
}

const DEFAULT_USER: UserProfile = {
  authenticated: true,
  emailVerified: true,
  onboardingCompleted: true,
  fullName: "Amadou Diagne",
  initials: "AD",
  email: "amadou.diagne@exemple.sn",
  role: "personnel",
  country: "Sénégal",
  interests: ["Lifestyle", "Musique", "Tech"],
  bio: "Curieux de la scène créative ouest-africaine et amateur de sessions acoustiques.",
  socialUrl: "https://instagram.com/amadou.dkr",
};

const DEFAULT_STATE: PersistedState = {
  theme: "light",
  lowDataMode: false,
  voteBalance: 74,
  streakWeeks: 3,
  superVoteAvailable: false,
  votes: [],
  favorites: ["awa-ndiaye", "moussa-diop"],
  blockedCreators: [],
  reportedIds: [],
  shortlist: ["awa-ndiaye", "moussa-diop", "fatou-diop"],
  versusPair: ["awa-ndiaye", "moussa-diop"],
  voiceNotes: INITIAL_VOICE_NOTES,
  notifications: INITIAL_NOTIFICATIONS,
  campaigns: INITIAL_CAMPAIGNS,
  messages: INITIAL_MESSAGES,
  creators: INITIAL_CREATORS,
  waitlistPass: null,
  user: DEFAULT_USER,
};

interface TaanalContextValue {
  hydrated: boolean;
  theme: ThemePreference;
  resolvedTheme: "light" | "dark";
  setTheme: (theme: ThemePreference) => void;
  toggleTheme: () => void;

  lowDataMode: boolean;
  setLowDataMode: (val: boolean) => void;

  // États réseau & PWA
  isOffline: boolean;
  simulatedOffline: boolean;
  setSimulatedOffline: (val: boolean) => void;
  canInstallPwa: boolean;
  isIosSafari: boolean;
  isStandalonePwa: boolean;
  installBannerDismissed: boolean;
  dismissInstallBanner: () => void;
  promptInstallPwa: () => Promise<"accepted" | "dismissed" | "ios-guide">;
  swUpdateReady: boolean;
  setSimulatedSwUpdate: (val: boolean) => void;
  applySwUpdate: () => void;

  // Utilisateur & rôle
  user: UserProfile;
  updateUser: (patch: Partial<UserProfile>) => void;
  switchRole: (role: UserRole) => void;
  signOut: () => void;

  // Créateurs & votes
  creators: Creator[];
  voteBalance: number;
  streakWeeks: number;
  superVoteAvailable: boolean;
  votes: VoteRecord[];
  getCreatorVote: (creatorId: string) => VoteRecord | undefined;
  submitVote: (
    creatorId: string
  ) => Promise<
    | { ok: true; record: VoteRecord }
    | { ok: false; code: string; message: string }
  >;

  // Interactions sociales & confiance
  favorites: string[];
  toggleFavorite: (creatorId: string) => void;
  blockedCreators: string[];
  blockCreator: (creatorId: string, creatorName: string) => void;
  reportedIds: string[];
  reportContent: (targetId: string, targetName: string, reason: string) => void;

  // Avis vocaux
  voiceNotes: VoiceNoteItem[];
  addVoiceNote: (note: Omit<VoiceNoteItem, "id" | "createdAt">) => void;

  // Publication Zap créateur
  publishCreatorZap: (input: {
    title: string;
    caption: string;
    niche: CreatorNiche;
    durationSec: number;
    subtitle: string;
  }) => void;

  // Notifications
  notifications: NotificationItem[];
  unreadNotificationsCount: number;
  markNotificationRead: (id: string) => void;
  markAllNotificationsRead: () => void;

  // B2B SaaS
  shortlist: string[];
  toggleShortlist: (creatorId: string) => void;
  versusPair: [string, string];
  setVersusPair: (pair: [string, string]) => void;
  campaigns: CampaignItem[];
  saveCampaign: (
    campaign: Omit<CampaignItem, "id" | "updatedAt" | "updatedBy"> & {
      id?: string;
    }
  ) => void;
  updateCampaignStatus: (id: string, status: CampaignStatus) => void;
  messages: BusinessMessage[];
  sendBusinessMessage: (input: {
    creatorId: string;
    creatorName: string;
    subject: string;
    body: string;
  }) => void;

  // Waitlist Pass
  waitlistPass: WaitlistPass | null;
  setWaitlistPass: (pass: WaitlistPass | null) => void;

  // Outils QA / Démo (pour démonstration complète des règles PRD)
  simulateZeroBalance: () => void;
  simulateCooldownReset: () => void;
  resetDemoState: () => void;

  // Toasts accessibles
  toasts: ToastMessage[];
  pushToast: (toast: Omit<ToastMessage, "id">) => void;
  dismissToast: (id: string) => void;
}

const TaanalContext = createContext<TaanalContextValue | null>(null);

export function TaanalProvider({ children }: { children: React.ReactNode }) {
  const [state, setState] = useState<PersistedState>(DEFAULT_STATE);
  const [hydrated, setHydrated] = useState(false);
  const [resolvedTheme, setResolvedTheme] = useState<"light" | "dark">("light");

  // États PWA & réseau
  const [browserOffline, setBrowserOffline] = useState(false);
  const [simulatedOffline, setSimulatedOffline] = useState(false);
  const [deferredPrompt, setDeferredPrompt] =
    useState<BeforeInstallPromptEvent | null>(null);
  const [isIosSafari, setIsIosSafari] = useState(false);
  const [isStandalonePwa, setIsStandalonePwa] = useState(false);
  const [installBannerDismissed, setInstallBannerDismissed] = useState(false);
  const [swRegistration, setSwRegistration] =
    useState<ServiceWorkerRegistration | null>(null);
  const [swUpdateReady, setSwUpdateReady] = useState(false);
  const [toasts, setToasts] = useState<ToastMessage[]>([]);

  const pushToast = useCallback((toast: Omit<ToastMessage, "id">) => {
    const id = `toast_${Date.now()}_${Math.random().toString(36).slice(2, 6)}`;
    setToasts((prev) => [...prev.slice(-2), { ...toast, id }]);
    window.setTimeout(() => {
      setToasts((prev) => prev.filter((item) => item.id !== id));
    }, 4400);
  }, []);

  const dismissToast = useCallback((id: string) => {
    setToasts((prev) => prev.filter((item) => item.id !== id));
  }, []);

  // Hydratation initiale depuis localStorage (asynchrone via microtask)
  useEffect(() => {
    queueMicrotask(() => {
      try {
        const raw = window.localStorage.getItem(STORAGE_KEY);
        if (raw) {
          const parsed = JSON.parse(raw) as Partial<PersistedState>;
          setState((prev) => ({
            ...prev,
            ...parsed,
            user: { ...prev.user, ...(parsed.user || {}) },
            creators:
              parsed.creators && parsed.creators.length > 0
                ? parsed.creators
                : prev.creators,
          }));
        }
      } catch {
        // Ignore storage errors gracefully
      }
      setHydrated(true);
    });
  }, []);

  // Persistance localStorage
  useEffect(() => {
    if (!hydrated) return;
    try {
      window.localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
    } catch {
      // Ignore quota errors gracefully
    }
  }, [state, hydrated]);

  // Synchronisation du thème DOM (`[data-theme="dark"]` conformément à la charte p. 29)
  useEffect(() => {
    const mq = window.matchMedia("(prefers-color-scheme: dark)");
    const compute = () => {
      const next: "light" | "dark" =
        state.theme === "system"
          ? mq.matches
            ? "dark"
            : "light"
          : state.theme;
      setResolvedTheme(next);
      document.documentElement.setAttribute("data-theme", next);
      document.documentElement.style.colorScheme = next;
    };
    compute();
    mq.addEventListener("change", compute);
    return () => mq.removeEventListener("change", compute);
  }, [state.theme]);

  // Enregistrement Service Worker & détection capacités PWA (F16, F17, F18)
  useEffect(() => {
    const onOnline = () => setBrowserOffline(false);
    const onOffline = () => setBrowserOffline(true);
    window.addEventListener("online", onOnline);
    window.addEventListener("offline", onOffline);

    queueMicrotask(() => {
      setBrowserOffline(!navigator.onLine);
      const ua = window.navigator.userAgent;
      const isIos = /iPad|iPhone|iPod/.test(ua);
      const isSafari = /Safari/.test(ua) && !/CriOS|FxiOS|EdgiOS/.test(ua);
      setIsIosSafari(isIos && isSafari);

      const standalone =
        window.matchMedia("(display-mode: standalone)").matches ||
        (window.navigator as Navigator & { standalone?: boolean }).standalone ===
          true;
      setIsStandalonePwa(standalone);
    });

    const onInstallPrompt = (e: Event) => {
      e.preventDefault();
      setDeferredPrompt(e as BeforeInstallPromptEvent);
    };
    window.addEventListener("beforeinstallprompt", onInstallPrompt);

    if ("serviceWorker" in navigator) {
      navigator.serviceWorker
        .register("/sw.js", { scope: "/" })
        .then((reg) => {
          setSwRegistration(reg);
          if (reg.waiting) setSwUpdateReady(true);
          reg.addEventListener("updatefound", () => {
            const installing = reg.installing;
            if (!installing) return;
            installing.addEventListener("statechange", () => {
              if (
                installing.state === "installed" &&
                navigator.serviceWorker.controller
              ) {
                setSwUpdateReady(true);
              }
            });
          });
        })
        .catch(() => undefined);
    }

    return () => {
      window.removeEventListener("online", onOnline);
      window.removeEventListener("offline", onOffline);
      window.removeEventListener("beforeinstallprompt", onInstallPrompt);
    };
  }, []);

  const isOffline = browserOffline || simulatedOffline;

  const setTheme = useCallback((theme: ThemePreference) => {
    setState((prev) => ({ ...prev, theme }));
  }, []);

  const toggleTheme = useCallback(() => {
    setState((prev) => {
      const next = resolvedTheme === "dark" ? "light" : "dark";
      return { ...prev, theme: next };
    });
  }, [resolvedTheme]);

  const setLowDataMode = useCallback(
    (lowDataMode: boolean) => {
      setState((prev) => ({ ...prev, lowDataMode }));
      pushToast({
        tone: "info",
        title: lowDataMode
          ? "Mode économie de données activé"
          : "Mode média standard rétabli",
        detail: lowDataMode
          ? "Prévisualisations allégées et lecture auto désactivée."
          : "Aperçus visuels complets actifs.",
      });
    },
    [pushToast]
  );

  const promptInstallPwa = useCallback(async () => {
    if (deferredPrompt) {
      await deferredPrompt.prompt();
      const choice = await deferredPrompt.userChoice;
      setDeferredPrompt(null);
      if (choice.outcome === "accepted") {
        setIsStandalonePwa(true);
        pushToast({
          tone: "success",
          title: "Installation lancée",
          detail: "Taanal s'ajoute à votre écran d'accueil.",
        });
      }
      return choice.outcome;
    }
    return "ios-guide";
  }, [deferredPrompt, pushToast]);

  const applySwUpdate = useCallback(() => {
    if (swRegistration?.waiting) {
      swRegistration.waiting.postMessage({ type: "SKIP_WAITING" });
    }
    setSwUpdateReady(false);
    pushToast({
      tone: "success",
      title: "Application mise à jour",
      detail: "Version PWA cohérente activée sans perte de brouillon.",
    });
  }, [swRegistration, pushToast]);

  const updateUser = useCallback((patch: Partial<UserProfile>) => {
    setState((prev) => {
      const nextUser = { ...prev.user, ...patch };
      if (patch.fullName) {
        const parts = patch.fullName.trim().split(/\s+/);
        nextUser.initials = parts
          .slice(0, 2)
          .map((p) => p[0]?.toUpperCase() || "")
          .join("");
      }
      return { ...prev, user: nextUser };
    });
  }, []);

  const switchRole = useCallback(
    (role: UserRole) => {
      setState((prev) => ({
        ...prev,
        user: { ...prev.user, role },
      }));
      const labels: Record<UserRole, string> = {
        personnel: "Espace Personnel (Fan)",
        createur: "Studio Créateur",
        business: "Espace Marque / Business",
      };
      pushToast({
        tone: "info",
        title: `Profil actif : ${labels[role]}`,
        detail: "Les outils et la navigation se sont adaptés à ce rôle.",
      });
    },
    [pushToast]
  );

  const signOut = useCallback(() => {
    if (navigator.serviceWorker?.controller) {
      navigator.serviceWorker.controller.postMessage({
        type: "PURGE_PRIVATE_CACHE",
      });
    }
    setState((prev) => ({
      ...prev,
      user: { ...prev.user, authenticated: false },
    }));
    pushToast({
      tone: "info",
      title: "Session fermée",
      detail: "Les données privées locales ont été purgées (F17).",
    });
  }, [pushToast]);

  const getCreatorVote = useCallback(
    (creatorId: string) => {
      const now = Date.now();
      return state.votes.find(
        (v) =>
          v.creatorId === creatorId && new Date(v.nextAllowedAt).getTime() > now
      );
    },
    [state.votes]
  );

  const submitVote = useCallback(
    async (creatorId: string) => {
      if (isOffline) {
        return {
          ok: false as const,
          code: "OFFLINE",
          message:
            "Vote non enregistré : vous êtes hors connexion. Aucune file silencieuse n'est créée (F17).",
        };
      }

      const activeCooldown = getCreatorVote(creatorId);
      if (activeCooldown) {
        return {
          ok: false as const,
          code: "COOLDOWN_ACTIVE",
          message:
            "Vous avez déjà soutenu ce créateur sur la période de 168 heures.",
        };
      }

      if (state.voteBalance <= 0) {
        return {
          ok: false as const,
          code: "QUOTA_EXHAUSTED",
          message:
            "Solde mensuel épuisé (0 / 100 votes). Prochaine attribution au 1er du mois (Africa/Dakar).",
        };
      }

      const creator = state.creators.find((c) => c.id === creatorId);
      if (!creator) {
        return {
          ok: false as const,
          code: "NOT_FOUND",
          message: "Créateur introuvable.",
        };
      }

      const idempotencyKey = `tnl_${creatorId}_${Date.now()}_${Math.random()
        .toString(36)
        .slice(2, 8)}`;

      try {
        const res = await fetch("/api/votes", {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
            "Idempotency-Key": idempotencyKey,
          },
          body: JSON.stringify({
            creatorId,
            currentBalance: state.voteBalance,
          }),
        });
        const data = await res.json();
        if (!res.ok) {
          return {
            ok: false as const,
            code: data.code || "SERVER_ERROR",
            message: data.error || "Vote non enregistré. Réessayez.",
          };
        }

        const record: VoteRecord = {
          voteId: data.voteId,
          creatorId,
          creatorName: creator.name,
          createdAt: data.recordedAt,
          nextAllowedAt: data.nextAllowedAt,
          idempotencyKey,
          weight: 1,
        };

        setState((prev) => {
          const updatedCreators = prev.creators.map((c) =>
            c.id === creatorId
              ? {
                  ...c,
                  receivedVotes: c.receivedVotes + 1,
                  votesLast7Days: c.votesLast7Days + 1,
                  impactScore: c.impactScore + 1,
                }
              : c
          );
          const nextNotif: NotificationItem = {
            id: `notif_${Date.now()}`,
            type: "vote",
            title: `Vote enregistré pour ${creator.name}`,
            body: `Solde mis à jour : ${data.remaining} / 100 votes. Contenu réservé débloqué pour la période active.`,
            createdAtLabel: "À l'instant",
            read: false,
            targetRoute: `/app?creator=${creatorId}`,
          };
          return {
            ...prev,
            voteBalance: data.remaining,
            votes: [record, ...prev.votes],
            creators: updatedCreators,
            notifications: [nextNotif, ...prev.notifications],
          };
        });

        return { ok: true as const, record };
      } catch {
        return {
          ok: false as const,
          code: "NETWORK_ERROR",
          message:
            "Vote non enregistré : connexion interrompue avant confirmation serveur. Réessayez.",
        };
      }
    },
    [isOffline, getCreatorVote, state.voteBalance, state.creators]
  );

  const toggleFavorite = useCallback(
    (creatorId: string) => {
      setState((prev) => {
        const exists = prev.favorites.includes(creatorId);
        const favorites = exists
          ? prev.favorites.filter((id) => id !== creatorId)
          : [creatorId, ...prev.favorites];
        return { ...prev, favorites };
      });
    },
    []
  );

  const blockCreator = useCallback(
    (creatorId: string, creatorName: string) => {
      setState((prev) => ({
        ...prev,
        blockedCreators: Array.from(new Set([...prev.blockedCreators, creatorId])),
      }));
      pushToast({
        tone: "warning",
        title: `${creatorName} masqué`,
        detail: "Ce profil n'apparaîtra plus dans votre flux Découvrir.",
      });
    },
    [pushToast]
  );

  const reportContent = useCallback(
    (targetId: string, targetName: string, reason: string) => {
      setState((prev) => ({
        ...prev,
        reportedIds: Array.from(new Set([...prev.reportedIds, targetId])),
      }));
      pushToast({
        tone: "success",
        title: "Signalement enregistré",
        detail: `Motif « ${reason} » transmis de façon confidentielle pour ${targetName}.`,
      });
    },
    [pushToast]
  );

  const addVoiceNote = useCallback(
    (note: Omit<VoiceNoteItem, "id" | "createdAt">) => {
      const item: VoiceNoteItem = {
        ...note,
        id: `vn_${Date.now()}`,
        createdAt: "À l'instant",
      };
      setState((prev) => ({
        ...prev,
        voiceNotes: [item, ...prev.voiceNotes],
      }));
      pushToast({
        tone: "success",
        title: "Avis vocal envoyé",
        detail: `Message audio (${note.durationSec}s) transmis à ${note.creatorName}.`,
      });
    },
    [pushToast]
  );

  const publishCreatorZap = useCallback(
    (input: {
      title: string;
      caption: string;
      niche: CreatorNiche;
      durationSec: number;
      subtitle: string;
    }) => {
      setState((prev) => {
        const updated = prev.creators.map((c, idx) =>
          idx === 0
            ? {
                ...c,
                niche: input.niche,
                zap: {
                  id: `zap_custom_${Date.now()}`,
                  title: input.title,
                  durationSec: input.durationSec,
                  caption: input.caption,
                  subtitles: [
                    `00:00 — ${input.subtitle}`,
                    `00:05 — ${input.caption}`,
                    "00:10 — Soutiens cette création avec un vote Taanal.",
                  ],
                  publishedAt: "À l'instant · En modération pilote",
                  status: "moderation" as const,
                },
              }
            : c
        );
        return { ...prev, creators: updated };
      });
      pushToast({
        tone: "success",
        title: "Zap soumis à la validation",
        detail: `Durée vérifiée (${input.durationSec}s). Statut : file de modération pilote (US05).`,
      });
    },
    [pushToast]
  );

  const markNotificationRead = useCallback((id: string) => {
    setState((prev) => ({
      ...prev,
      notifications: prev.notifications.map((n) =>
        n.id === id ? { ...n, read: true } : n
      ),
    }));
  }, []);

  const markAllNotificationsRead = useCallback(() => {
    setState((prev) => ({
      ...prev,
      notifications: prev.notifications.map((n) => ({ ...n, read: true })),
    }));
  }, []);

  const toggleShortlist = useCallback(
    (creatorId: string) => {
      setState((prev) => {
        const exists = prev.shortlist.includes(creatorId);
        const shortlist = exists
          ? prev.shortlist.filter((id) => id !== creatorId)
          : [...prev.shortlist, creatorId];
        return { ...prev, shortlist };
      });
    },
    []
  );

  const setVersusPair = useCallback((versusPair: [string, string]) => {
    setState((prev) => ({ ...prev, versusPair }));
  }, []);

  const saveCampaign = useCallback(
    (
      campaign: Omit<CampaignItem, "id" | "updatedAt" | "updatedBy"> & {
        id?: string;
      }
    ) => {
      const nowLabel = "À l'instant · Africa/Dakar";
      setState((prev) => {
        if (campaign.id) {
          return {
            ...prev,
            campaigns: prev.campaigns.map((c) =>
              c.id === campaign.id
                ? {
                    ...c,
                    ...campaign,
                    updatedAt: nowLabel,
                    updatedBy: prev.user.fullName,
                  }
                : c
            ),
          };
        }
        const created: CampaignItem = {
          ...campaign,
          id: `camp_${Date.now()}`,
          updatedAt: nowLabel,
          updatedBy: prev.user.fullName,
        };
        return { ...prev, campaigns: [created, ...prev.campaigns] };
      });
      pushToast({
        tone: "success",
        title: "Brouillon de campagne enregistré",
        detail:
          "Enregistrer un brief ne constitue ni un paiement ni une signature (F12).",
      });
    },
    [pushToast]
  );

  const updateCampaignStatus = useCallback(
    (id: string, status: CampaignStatus) => {
      setState((prev) => ({
        ...prev,
        campaigns: prev.campaigns.map((c) =>
          c.id === id
            ? {
                ...c,
                status,
                updatedAt: "À l'instant · Africa/Dakar",
                updatedBy: prev.user.fullName,
              }
            : c
        ),
      }));
      pushToast({
        tone: "info",
        title: `Statut mis à jour : ${status}`,
      });
    },
    [pushToast]
  );

  const sendBusinessMessage = useCallback(
    (input: {
      creatorId: string;
      creatorName: string;
      subject: string;
      body: string;
    }) => {
      const created: BusinessMessage = {
        id: `msg_${Date.now()}`,
        creatorId: input.creatorId,
        creatorName: input.creatorName,
        brandName: "Atelier Teranga (Démo)",
        subject: input.subject,
        body: input.body,
        status: "envoye",
        createdAt: "À l'instant · GMT",
        isConfirmedAgreement: false,
      };
      setState((prev) => ({
        ...prev,
        messages: [created, ...prev.messages],
      }));
      pushToast({
        tone: "success",
        title: "Proposition envoyée",
        detail: `Transmise à ${input.creatorName} (distincte d'un accord confirmé).`,
      });
    },
    [pushToast]
  );

  const setWaitlistPass = useCallback((waitlistPass: WaitlistPass | null) => {
    setState((prev) => ({ ...prev, waitlistPass }));
  }, []);

  const simulateZeroBalance = useCallback(() => {
    setState((prev) => ({ ...prev, voteBalance: 0 }));
    pushToast({
      tone: "warning",
      title: "Simulation QA : solde à 0 / 100",
      detail: "Testez le bouton Tannal pour vérifier le blocage explicite.",
    });
  }, [pushToast]);

  const simulateCooldownReset = useCallback(() => {
    setState((prev) => ({ ...prev, votes: [] }));
    pushToast({
      tone: "info",
      title: "Simulation QA : délais 168h réinitialisés",
      detail: "Vous pouvez voter à nouveau sur tous les créateurs.",
    });
  }, [pushToast]);

  const resetDemoState = useCallback(() => {
    setSimulatedOffline(false);
    setSwUpdateReady(false);
    setState(DEFAULT_STATE);
    try {
      window.localStorage.removeItem(STORAGE_KEY);
    } catch {
      // ignore
    }
    pushToast({
      tone: "info",
      title: "Démo réinitialisée",
      detail: "Solde restauré à 74 / 100 votes et données initiales rétablies.",
    });
  }, [pushToast]);

  const unreadNotificationsCount = useMemo(
    () => state.notifications.filter((n) => !n.read).length,
    [state.notifications]
  );

  const value = useMemo<TaanalContextValue>(
    () => ({
      hydrated,
      theme: state.theme,
      resolvedTheme,
      setTheme,
      toggleTheme,
      lowDataMode: state.lowDataMode,
      setLowDataMode,
      isOffline,
      simulatedOffline,
      setSimulatedOffline,
      canInstallPwa: Boolean(deferredPrompt),
      isIosSafari,
      isStandalonePwa,
      installBannerDismissed,
      dismissInstallBanner: () => setInstallBannerDismissed(true),
      promptInstallPwa,
      swUpdateReady,
      setSimulatedSwUpdate: setSwUpdateReady,
      applySwUpdate,
      user: state.user,
      updateUser,
      switchRole,
      signOut,
      creators: state.creators.filter(
        (c) => !state.blockedCreators.includes(c.id)
      ),
      voteBalance: state.voteBalance,
      streakWeeks: state.streakWeeks,
      superVoteAvailable: state.superVoteAvailable,
      votes: state.votes,
      getCreatorVote,
      submitVote,
      favorites: state.favorites,
      toggleFavorite,
      blockedCreators: state.blockedCreators,
      blockCreator,
      reportedIds: state.reportedIds,
      reportContent,
      voiceNotes: state.voiceNotes,
      addVoiceNote,
      publishCreatorZap,
      notifications: state.notifications,
      unreadNotificationsCount,
      markNotificationRead,
      markAllNotificationsRead,
      shortlist: state.shortlist,
      toggleShortlist,
      versusPair: state.versusPair,
      setVersusPair,
      campaigns: state.campaigns,
      saveCampaign,
      updateCampaignStatus,
      messages: state.messages,
      sendBusinessMessage,
      waitlistPass: state.waitlistPass,
      setWaitlistPass,
      simulateZeroBalance,
      simulateCooldownReset,
      resetDemoState,
      toasts,
      pushToast,
      dismissToast,
    }),
    [
      hydrated,
      state,
      resolvedTheme,
      setTheme,
      toggleTheme,
      setLowDataMode,
      isOffline,
      simulatedOffline,
      deferredPrompt,
      isIosSafari,
      isStandalonePwa,
      installBannerDismissed,
      promptInstallPwa,
      swUpdateReady,
      applySwUpdate,
      updateUser,
      switchRole,
      signOut,
      getCreatorVote,
      submitVote,
      toggleFavorite,
      blockCreator,
      reportContent,
      addVoiceNote,
      publishCreatorZap,
      unreadNotificationsCount,
      markNotificationRead,
      markAllNotificationsRead,
      toggleShortlist,
      setVersusPair,
      saveCampaign,
      updateCampaignStatus,
      sendBusinessMessage,
      setWaitlistPass,
      simulateZeroBalance,
      simulateCooldownReset,
      resetDemoState,
      toasts,
      pushToast,
      dismissToast,
    ]
  );

  return (
    <TaanalContext.Provider value={value}>{children}</TaanalContext.Provider>
  );
}

export function useTaanal() {
  const ctx = useContext(TaanalContext);
  if (!ctx) {
    throw new Error("useTaanal must be used inside TaanalProvider");
  }
  return ctx;
}
