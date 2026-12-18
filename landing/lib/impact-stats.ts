import { prisma } from '@/lib/prisma';

/**
 * Single source of truth for the public impact numbers shown on the home page
 * (transparency grid + school progress bar).
 *
 * These are read server-side so the numbers are present in the initial HTML.
 * Before, the counters lived only in client `useEffect` state, which meant the
 * server rendered literal zeros — visible to crawlers, to users with JS
 * disabled, and to anyone whose hydration was slow or failed.
 *
 * The DB rows (`Stats#main`, `SchoolProject#zacapa`) are authoritative.
 * IMPACT_FALLBACK is only used when a value is missing or the DB is unreachable,
 * so the section can never render zeros.
 */

export interface ImpactStats {
  totalIncome: number;
  socialFund: number;
  treesPlanted: number;
  familiesHelped: number;
  schoolRaised: number;
  schoolGoal: number;
  schoolProgress: number;
  /** true when any value came from IMPACT_FALLBACK instead of the DB */
  usedFallback: boolean;
}

export const IMPACT_FALLBACK: { totalIncome: number; socialFund: number; schoolGoal: number } = {
  totalIncome: 0,
  socialFund: 0,
  schoolGoal: 50000,
} as const;

/** Returns `value` unless it is missing/zero/negative, in which case `fallback`. */
function orFallback(value: number | null | undefined, fallback: number): { value: number; usedFallback: boolean } {
  if (typeof value !== 'number' || !Number.isFinite(value) || value <= 0) {
    return { value: fallback, usedFallback: true };
  }
  return { value, usedFallback: false };
}

function buildStats(
  raw: Partial<Record<keyof typeof IMPACT_FALLBACK | 'treesPlanted' | 'familiesHelped', number | null | undefined>>,
  dbUnreachable = false,
): ImpactStats {
  // Money figures come only from paid adoptions in the DB (traceable to Stripe), never padded.
  const totalIncome = { value: raw.totalIncome ?? 0, usedFallback: false };
  const socialFund = { value: raw.socialFund ?? 0, usedFallback: false };
  // Trees and families are never padded with a fallback: only provable numbers are shown,
  // and a 0 hides the tile (see transparency-section).
  const treesPlanted = { value: raw.treesPlanted ?? 0, usedFallback: false };
  const familiesHelped = { value: raw.familiesHelped ?? 0, usedFallback: false };
  const schoolGoal = orFallback(raw.schoolGoal, IMPACT_FALLBACK.schoolGoal);

  // The school bar tracks the school fund, NOT total income. `SchoolProject.raisedEur`
  // used to mirror total income, which made the bar read ~11% when only the 30%
  // school share — 1.626,06 € of 50.000 €, i.e. 3,3% — has actually been set aside.
  // Deriving it from socialFund keeps the bar and the "Schulfonds Zacapa" tile
  // showing the same euro figure by construction.
  const schoolRaised = socialFund.value;

  return {
    totalIncome: totalIncome.value,
    socialFund: socialFund.value,
    treesPlanted: Math.round(treesPlanted.value),
    familiesHelped: Math.round(familiesHelped.value),
    schoolRaised,
    schoolGoal: schoolGoal.value,
    schoolProgress: Math.min(100, (schoolRaised / schoolGoal.value) * 100),
    usedFallback:
      dbUnreachable ||
      totalIncome.usedFallback ||
      socialFund.usedFallback ||
      treesPlanted.usedFallback ||
      familiesHelped.usedFallback ||
      schoolGoal.usedFallback,
  };
}

export async function getImpactStats(): Promise<ImpactStats> {
  try {
    const [stats, school, planted] = await Promise.all([
      prisma.stats.findUnique({ where: { id: 'main' } }),
      prisma.schoolProject.findUnique({ where: { id: 'zacapa' } }),
      // Counted from real adoptions with a planting date, not from a hand-edited row.
      prisma.adoption.aggregate({ _sum: { quantity: true }, where: { plantedAt: { not: null } } }),
    ]);
    const paid = await prisma.adoption.aggregate({
      _sum: { amount: true, socialFundAmount: true },
      where: { status: { in: ['paid', 'active', 'completed'] }, stripeSessionId: { not: null } },
    });

    return buildStats({
      totalIncome: paid._sum.amount ?? 0,
      socialFund: paid._sum.socialFundAmount ?? 0,
      treesPlanted: planted._sum.quantity ?? 0,
      // Not shown until there is a documented list of the families paid for planting work.
      familiesHelped: 0,
      // `school.raisedEur` is deliberately not read — see buildStats. Only the
      // goal comes from SchoolProject.
      schoolGoal: school?.goalEur,
    });
  } catch (error: unknown) {
    const message = error instanceof Error ? error.message : 'Unknown error';
    console.error('[getImpactStats] falling back to static values:', message);
    return buildStats({}, true);
  }
}
