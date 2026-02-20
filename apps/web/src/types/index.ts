import type {
  Destination,
  LegalRule,
  CostModel,
  ChecklistItem,
  Profile,
  Plan,
  User,
} from '@prisma/client';

export type { Destination, LegalRule, CostModel, ChecklistItem, Profile, Plan, User };

// ─── Enums (re-exported as string unions for client use) ──────────────────────

export type WorkType = 'EMPLOYED' | 'FREELANCE';
export type IncomeBand = 'UNDER_2000' | 'FROM_2000' | 'FROM_3500' | 'ABOVE_6000';
export type RiskLevel = 'LOW' | 'MEDIUM' | 'HIGH';
export type WorkAllowed = 'YES' | 'NO' | 'CONDITIONAL';
export type VisaType = 'NONE' | 'TOURIST' | 'DNV' | 'OTHER';
export type ChecklistPhase = 'BEFORE' | 'ARRIVAL' | 'AVOID';
export type ViabilityStatus = 'GREEN' | 'AMBER' | 'RED';

// ─── Profile Input ────────────────────────────────────────────────────────────

export interface ProfileInput {
  residenceCountry: string;
  workType: WorkType;
  incomeBand: IncomeBand;
  durationDays: 30 | 60 | 90;
}

// ─── Scoring ──────────────────────────────────────────────────────────────────

export interface ScoredDestination {
  destination: Destination & {
    costModel: CostModel | null;
    legalRules: LegalRule[];
  };
  status: ViabilityStatus;
  shortReason: string;
  legalSummary: {
    workAllowed: WorkAllowed;
    visaType: VisaType;
    durationMaxDays: number;
    notes: string;
  } | null;
  monthlyCost: number;
  affordability: ViabilityStatus;
  costBreakdown: {
    housing: number;
    coworking: number;
    insurance: number;
    dailyLife: number;
    total: number;
    currency: string;
  } | null;
}

export interface CompareResult {
  destinations: ScoredDestination[];
  profile: ProfileInput;
}

// ─── API Response Types ───────────────────────────────────────────────────────

export interface ApiResponse<T> {
  data?: T;
  error?: string;
}

export interface ResultsResponse {
  results: ScoredDestination[];
  profileId: string;
  isPro: boolean;
}

export interface DestinationDetailResponse {
  scored: ScoredDestination;
  checklist: {
    BEFORE: ChecklistItem[];
    ARRIVAL: ChecklistItem[];
    AVOID: ChecklistItem[];
  };
  isMasked: boolean;
}

// ─── Session Profile (stored in session for guests) ──────────────────────────

export interface SessionProfile extends ProfileInput {
  id: string;
  createdAt: string;
}

// ─── Stripe ───────────────────────────────────────────────────────────────────

export interface CheckoutSessionResponse {
  url: string;
}

// ─── User with Pro status ─────────────────────────────────────────────────────

export interface MeResponse {
  id: string;
  email: string;
  name: string | null;
  image: string | null;
  isPro: boolean;
  proExpiresAt: string | null;
}

// ─── Masked Checklist Item (API adds masked field for guests) ─────────────────

export interface MaskedChecklistItem extends ChecklistItem {
  masked: boolean;
}

// ─── Plan with relations ──────────────────────────────────────────────────────

export interface PlanWithDestination extends Plan {
  destination: Destination & {
    costModel: CostModel | null;
  };
}

// ─── Income band display helpers ─────────────────────────────────────────────

export const INCOME_BAND_LABELS: Record<IncomeBand, string> = {
  UNDER_2000: 'Under €2,000/mo',
  FROM_2000: '€2,000 – €3,500/mo',
  FROM_3500: '€3,500 – €6,000/mo',
  ABOVE_6000: 'Over €6,000/mo',
};

export const INCOME_BAND_VALUES: Record<IncomeBand, string> = {
  UNDER_2000: '<2000',
  FROM_2000: '2000-3500',
  FROM_3500: '3500-6000',
  ABOVE_6000: '>6000',
};

export const DURATION_OPTIONS = [
  { value: 30, label: '30 days' },
  { value: 60, label: '60 days' },
  { value: 90, label: '90 days' },
] as const;

export const WORK_TYPE_LABELS: Record<WorkType, string> = {
  EMPLOYED: 'Employed (remote)',
  FREELANCE: 'Freelancer / Self-employed',
};
