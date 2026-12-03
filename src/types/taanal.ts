export type UserRole = "personnel" | "createur" | "business";

export type ThemePreference = "system" | "light" | "dark";

export type CreatorNiche =
  | "Lifestyle"
  | "Musique"
  | "Tech"
  | "Mode"
  | "Humour"
  | "Culture";

export interface GatedItem {
  id: string;
  title: string;
  description: string;
  previewNote: string;
  conditionLabel: string;
  requiredVotesOnPeriod: number;
  durationLabel: string;
  unlockedContentText: string;
  mediaLabel: string;
}

export interface Creator {
  id: string;
  name: string;
  initials: string;
  handle: string;
  niche: CreatorNiche;
  country: string;
  city: string;
  continent: "Afrique de l'Ouest" | "Diaspora";
  bio: string;
  avatar: string;
  cover: string;
  verified: boolean;
  verifiedReason: string;
  /** Charte p. 16 : séparer le capital de départ (100) des votes reçus et de l'Impact Score */
  startingVotes: number;
  receivedVotes: number;
  votesLast7Days: number;
  impactScore: number;
  scoreEvolutionPct: number;
  rankCountry: number;
  rankScope: string;
  /** Charte p. 24 : valeurs absentes explicites (N/D ou Non mesurée), jamais un 0 inventé */
  weeklyRegularity: string | null;
  audioEngagement: string | null;
  conversionMetric: string;
  socialLinks: {
    instagram?: string;
    tiktok?: string;
    youtube?: string;
  };
  zap: {
    id: string;
    title: string;
    durationSec: number;
    caption: string;
    subtitles: string[];
    publishedAt: string;
    status: "published" | "moderation";
  };
  gated: GatedItem;
  weeklyTrend: number[];
}

export interface VoteRecord {
  voteId: string;
  creatorId: string;
  creatorName: string;
  createdAt: string;
  nextAllowedAt: string;
  idempotencyKey: string;
  weight: number;
}

export interface VoiceNoteItem {
  id: string;
  creatorId: string;
  creatorName: string;
  authorName: string;
  authorInitials: string;
  durationSec: number;
  createdAt: string;
  transcript: string;
  audioUrl?: string;
  isDemoSimulated: boolean;
}

export type NotificationType = "vote" | "cooldown" | "ranking" | "business";

export interface NotificationItem {
  id: string;
  type: NotificationType;
  title: string;
  body: string;
  createdAtLabel: string;
  read: boolean;
  targetRoute: string;
}

export type CampaignStatus = "brouillon" | "active" | "terminee";

export interface CampaignItem {
  id: string;
  title: string;
  objective: string;
  startDate: string;
  endDate: string;
  budgetFcfa: number;
  creatorIds: string[];
  deliverables: string[];
  status: CampaignStatus;
  updatedAt: string;
  updatedBy: string;
}

export type MessageStatus = "nouveau" | "envoye" | "repondu" | "archive";

export interface BusinessMessage {
  id: string;
  creatorId: string;
  creatorName: string;
  brandName: string;
  subject: string;
  body: string;
  status: MessageStatus;
  createdAt: string;
  isConfirmedAgreement: false;
}

export interface WaitlistPass {
  code: string;
  fullName: string;
  email: string;
  role: UserRole;
  country: string;
  nicheOrBrand?: string;
  createdAt: string;
}

export interface UserProfile {
  authenticated: boolean;
  emailVerified: boolean;
  onboardingCompleted: boolean;
  fullName: string;
  initials: string;
  email: string;
  role: UserRole;
  country: string;
  interests: CreatorNiche[];
  bio: string;
  socialUrl: string;
}
