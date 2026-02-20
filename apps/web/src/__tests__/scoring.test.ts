import { describe, it, expect } from 'vitest';
import {
  getAffordability,
  calculateMonthlyCost,
  getLegalStatus,
  scoreDestination,
  sortScoredDestinations,
  type DestinationWithRelations,
} from '../lib/scoring';
import type { ProfileInput } from '../types';

// ─── Fixtures ────────────────────────────────────────────────────────────────

const baseCostModel = {
  id: 'cost-1',
  destinationId: 'dest-1',
  housingMedian: 900,
  coworkingInternet: 150,
  insurance: 80,
  dailyLife: 600,
  currency: 'EUR',
  updatedAt: new Date(),
};

const baseLegalRule = {
  id: 'rule-1',
  destinationId: 'dest-1',
  residenceCountryCode: 'GB',
  durationMaxDays: 90,
  workAllowed: 'YES' as const,
  visaType: 'DNV' as const,
  notes: 'Placeholder – verify with official sources.',
  riskOverride: null,
};

const baseDestination: DestinationWithRelations = {
  id: 'dest-1',
  countryCode: 'PT',
  countryName: 'Portugal',
  region: 'Europe',
  tags: ['DNV', 'EU'],
  baseRisk: 'LOW',
  emoji: '🇵🇹',
  costModel: baseCostModel,
  legalRules: [baseLegalRule],
};

const baseProfile: ProfileInput = {
  residenceCountry: 'GB',
  workType: 'EMPLOYED',
  incomeBand: 'FROM_2000',
  durationDays: 30,
};

// ─── getAffordability ────────────────────────────────────────────────────────

describe('getAffordability', () => {
  it('returns GREEN for cost <= 1200 with UNDER_2000 income', () => {
    expect(getAffordability(1000, 'UNDER_2000')).toBe('GREEN');
  });

  it('returns AMBER for cost 1201-1700 with UNDER_2000 income', () => {
    expect(getAffordability(1500, 'UNDER_2000')).toBe('AMBER');
  });

  it('returns RED for cost > 1700 with UNDER_2000 income', () => {
    expect(getAffordability(1800, 'UNDER_2000')).toBe('RED');
  });

  it('returns GREEN for cost <= 2000 with FROM_2000 income', () => {
    expect(getAffordability(1900, 'FROM_2000')).toBe('GREEN');
  });

  it('returns AMBER for cost 2001-2600 with FROM_2000 income', () => {
    expect(getAffordability(2400, 'FROM_2000')).toBe('AMBER');
  });

  it('returns RED for cost > 2600 with FROM_2000 income', () => {
    expect(getAffordability(2800, 'FROM_2000')).toBe('RED');
  });

  it('returns GREEN for cost <= 3200 with FROM_3500 income', () => {
    expect(getAffordability(3000, 'FROM_3500')).toBe('GREEN');
  });

  it('returns AMBER for cost 3201-4200 with FROM_3500 income', () => {
    expect(getAffordability(3800, 'FROM_3500')).toBe('AMBER');
  });

  it('returns RED for cost > 4200 with FROM_3500 income', () => {
    expect(getAffordability(4500, 'FROM_3500')).toBe('RED');
  });

  it('returns GREEN for cost <= 6000 with ABOVE_6000 income', () => {
    expect(getAffordability(5500, 'ABOVE_6000')).toBe('GREEN');
  });

  it('returns AMBER for cost > 6000 with ABOVE_6000 income', () => {
    expect(getAffordability(6500, 'ABOVE_6000')).toBe('AMBER');
  });
});

// ─── calculateMonthlyCost ────────────────────────────────────────────────────

describe('calculateMonthlyCost', () => {
  it('sums all cost categories correctly', () => {
    const total = calculateMonthlyCost(baseCostModel);
    expect(total).toBe(900 + 150 + 80 + 600); // 1730
  });

  it('returns 0 for null cost model', () => {
    expect(calculateMonthlyCost(null)).toBe(0);
  });
});

// ─── getLegalStatus ──────────────────────────────────────────────────────────

describe('getLegalStatus', () => {
  it('returns GREEN when workAllowed is YES and duration within limit', () => {
    const result = getLegalStatus(baseLegalRule, baseProfile, 'LOW');
    expect(result.status).toBe('GREEN');
  });

  it('returns RED when workAllowed is NO', () => {
    const rule = { ...baseLegalRule, workAllowed: 'NO' as const };
    const result = getLegalStatus(rule, baseProfile, 'LOW');
    expect(result.status).toBe('RED');
  });

  it('returns AMBER when workAllowed is CONDITIONAL', () => {
    const rule = { ...baseLegalRule, workAllowed: 'CONDITIONAL' as const };
    const result = getLegalStatus(rule, baseProfile, 'LOW');
    expect(result.status).toBe('AMBER');
  });

  it('returns RED when durationDays exceeds durationMaxDays', () => {
    const profile = { ...baseProfile, durationDays: 120 as 90 };
    const result = getLegalStatus(baseLegalRule, profile, 'LOW');
    expect(result.status).toBe('RED');
  });

  it('returns at least AMBER for HIGH baseRisk + FREELANCE workType', () => {
    const profile = { ...baseProfile, workType: 'FREELANCE' as const };
    const result = getLegalStatus(baseLegalRule, profile, 'HIGH');
    expect(['AMBER', 'RED']).toContain(result.status);
  });

  it('returns AMBER with descriptive reason when no legal rule found', () => {
    const result = getLegalStatus(null, baseProfile, 'LOW');
    expect(result.status).toBe('AMBER');
    expect(result.shortReason).toContain('No rule data');
  });
});

// ─── scoreDestination ────────────────────────────────────────────────────────

describe('scoreDestination', () => {
  it('returns a complete scored destination object', () => {
    const result = scoreDestination(baseDestination, baseProfile);
    expect(result).toHaveProperty('destination');
    expect(result).toHaveProperty('status');
    expect(result).toHaveProperty('shortReason');
    expect(result).toHaveProperty('monthlyCost');
    expect(result).toHaveProperty('affordability');
    expect(result).toHaveProperty('legalSummary');
    expect(result).toHaveProperty('costBreakdown');
  });

  it('calculates correct monthly cost (900+150+80+600 = 1730)', () => {
    const result = scoreDestination(baseDestination, baseProfile);
    expect(result.monthlyCost).toBe(1730);
  });

  it('scores GREEN for low-risk destination with matching profile', () => {
    const result = scoreDestination(baseDestination, baseProfile);
    expect(result.status).toBe('GREEN');
  });

  it('scores RED when work is not allowed', () => {
    const dest: DestinationWithRelations = {
      ...baseDestination,
      legalRules: [{ ...baseLegalRule, workAllowed: 'NO' as const }],
    };
    const result = scoreDestination(dest, baseProfile);
    expect(result.status).toBe('RED');
  });

  it('handles missing legal rule (no matching residenceCountry) gracefully', () => {
    const dest: DestinationWithRelations = {
      ...baseDestination,
      legalRules: [], // no rules
    };
    const result = scoreDestination(dest, baseProfile);
    expect(result.status).toBe('AMBER');
    expect(result.legalSummary).toBeNull();
  });

  it('handles missing cost model gracefully', () => {
    const dest: DestinationWithRelations = {
      ...baseDestination,
      costModel: null,
    };
    const result = scoreDestination(dest, baseProfile);
    expect(result.monthlyCost).toBe(0);
    expect(result.costBreakdown).toBeNull();
  });
});

// ─── sortScoredDestinations ───────────────────────────────────────────────────

describe('sortScoredDestinations', () => {
  it('sorts GREEN before AMBER before RED', () => {
    const greenDest = scoreDestination(baseDestination, baseProfile);
    const redDest = scoreDestination(
      { ...baseDestination, legalRules: [{ ...baseLegalRule, workAllowed: 'NO' as const }] },
      baseProfile
    );
    const amberDest = scoreDestination(
      { ...baseDestination, legalRules: [{ ...baseLegalRule, workAllowed: 'CONDITIONAL' as const }] },
      baseProfile
    );

    const sorted = sortScoredDestinations([redDest, amberDest, greenDest]);
    expect(sorted[0].status).toBe('GREEN');
    expect(sorted[1].status).toBe('AMBER');
    expect(sorted[2].status).toBe('RED');
  });
});
