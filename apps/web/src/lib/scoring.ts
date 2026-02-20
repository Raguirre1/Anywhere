import type {
  Destination,
  LegalRule,
  CostModel,
} from '@prisma/client';
import type {
  IncomeBand,
  ProfileInput,
  ScoredDestination,
  ViabilityStatus,
  WorkAllowed,
  VisaType,
} from '@/types';

// ─── Affordability Heuristics ─────────────────────────────────────────────────

export function getAffordability(
  monthlyCost: number,
  incomeBand: IncomeBand
): ViabilityStatus {
  switch (incomeBand) {
    case 'UNDER_2000':
      if (monthlyCost <= 1200) return 'GREEN';
      if (monthlyCost <= 1700) return 'AMBER';
      return 'RED';
    case 'FROM_2000':
      if (monthlyCost <= 2000) return 'GREEN';
      if (monthlyCost <= 2600) return 'AMBER';
      return 'RED';
    case 'FROM_3500':
      if (monthlyCost <= 3200) return 'GREEN';
      if (monthlyCost <= 4200) return 'AMBER';
      return 'RED';
    case 'ABOVE_6000':
      if (monthlyCost > 6000) return 'AMBER';
      return 'GREEN';
    default:
      return 'AMBER';
  }
}

// ─── Monthly Cost Calculator ──────────────────────────────────────────────────

export function calculateMonthlyCost(costModel: CostModel | null): number {
  if (!costModel) return 0;
  return (
    costModel.housingMedian +
    costModel.coworkingInternet +
    costModel.insurance +
    costModel.dailyLife
  );
}

// ─── Viability Status from Legal Rule ────────────────────────────────────────

export function getLegalStatus(
  rule: LegalRule | null,
  profile: ProfileInput,
  baseRisk: string
): { status: ViabilityStatus; shortReason: string } {
  // No rule found
  if (!rule) {
    return {
      status: 'AMBER',
      shortReason: 'No rule data – verify with official sources',
    };
  }

  // Duration check
  if (profile.durationDays > rule.durationMaxDays) {
    return {
      status: 'RED',
      shortReason: `Stay of ${profile.durationDays} days exceeds max allowed ${rule.durationMaxDays} days`,
    };
  }

  // Work allowed check
  let status: ViabilityStatus;
  let shortReason: string;

  if (rule.workAllowed === 'NO') {
    status = 'RED';
    shortReason = 'Remote work not permitted on available visa';
  } else if (rule.workAllowed === 'CONDITIONAL') {
    status = 'AMBER';
    shortReason = 'Remote work conditionally permitted – verify requirements';
  } else {
    // YES
    status = 'GREEN';
    shortReason = 'Remote work permitted';
  }

  // Apply baseRisk modifier for freelancers
  if (profile.workType === 'FREELANCE' && baseRisk === 'HIGH') {
    if (status === 'GREEN') {
      status = 'AMBER';
      shortReason += ' (elevated risk for freelancers)';
    }
  }

  // Apply riskOverride
  if (rule.riskOverride) {
    if (rule.riskOverride === 'HIGH' && status !== 'RED') {
      status = 'RED';
      shortReason += ' (high risk override)';
    } else if (rule.riskOverride === 'MEDIUM' && status === 'GREEN') {
      status = 'AMBER';
      shortReason += ' (medium risk override)';
    }
  }

  return { status, shortReason };
}

// ─── Main Scoring Function ────────────────────────────────────────────────────

export type DestinationWithRelations = Destination & {
  costModel: CostModel | null;
  legalRules: LegalRule[];
};

export function scoreDestination(
  destination: DestinationWithRelations,
  profile: ProfileInput
): ScoredDestination {
  // Find matching legal rule
  const rule =
    destination.legalRules.find(
      (r) => r.residenceCountryCode === profile.residenceCountry
    ) ?? null;

  // Calculate cost
  const monthlyCost = calculateMonthlyCost(destination.costModel);

  // Get legal status
  const { status, shortReason } = getLegalStatus(
    rule,
    profile,
    destination.baseRisk
  );

  // Get affordability
  const affordability = getAffordability(monthlyCost, profile.incomeBand);

  // Build legal summary
  const legalSummary = rule
    ? {
        workAllowed: rule.workAllowed as WorkAllowed,
        visaType: rule.visaType as VisaType,
        durationMaxDays: rule.durationMaxDays,
        notes: rule.notes,
      }
    : null;

  // Build cost breakdown
  const costBreakdown = destination.costModel
    ? {
        housing: destination.costModel.housingMedian,
        coworking: destination.costModel.coworkingInternet,
        insurance: destination.costModel.insurance,
        dailyLife: destination.costModel.dailyLife,
        total: monthlyCost,
        currency: destination.costModel.currency,
      }
    : null;

  return {
    destination,
    status,
    shortReason,
    legalSummary,
    monthlyCost,
    affordability,
    costBreakdown,
  };
}

// ─── Sort Results ─────────────────────────────────────────────────────────────

const STATUS_ORDER: Record<ViabilityStatus, number> = {
  GREEN: 0,
  AMBER: 1,
  RED: 2,
};

export function sortScoredDestinations(
  results: ScoredDestination[]
): ScoredDestination[] {
  return [...results].sort((a, b) => {
    // Sort by status first
    const statusDiff = STATUS_ORDER[a.status] - STATUS_ORDER[b.status];
    if (statusDiff !== 0) return statusDiff;
    // Then by cost ascending
    return a.monthlyCost - b.monthlyCost;
  });
}

// ─── Filter Results ───────────────────────────────────────────────────────────

export function filterScoredDestinations(
  results: ScoredDestination[],
  filters: {
    region?: string;
    tags?: string[];
    status?: ViabilityStatus[];
  }
): ScoredDestination[] {
  return results.filter((r) => {
    if (filters.region && r.destination.region !== filters.region) return false;
    if (filters.tags && filters.tags.length > 0) {
      const hasTag = filters.tags.some((tag) =>
        r.destination.tags.includes(tag)
      );
      if (!hasTag) return false;
    }
    if (filters.status && filters.status.length > 0) {
      if (!filters.status.includes(r.status)) return false;
    }
    return true;
  });
}
