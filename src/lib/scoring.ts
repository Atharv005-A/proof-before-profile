// Blind scoring and ranking. Nothing here accepts a name, college or tier: pedigree cannot
// influence a score because it is never an input.
export const TEST_WEIGHT = 60;
export const RUBRIC_MAX = 40;
export const PASS_BAR = 70;

export type Scorable = {
  testsPassed: number;
  testsTotal: number;
  aiScore: number | null;
  reviewerScore: number | null;
};
export type Rankable = Scorable & {
  finalScore: number;
  integrityFlagged: boolean;
  reviewDecision: "none" | "cleared" | "confirmed";
  createdAt: string;
};
export type CandidateStatus = "eligible" | "held" | "below_bar" | "disqualified";

export function testScore(passed: number, total: number): number {
  return total > 0 ? Math.round((TEST_WEIGHT * passed) / total) : 0;
}

/** The reviewer's rubric score replaces the AI suggestion once given. */
export function rubricScore(s: Scorable): number {
  return Math.max(0, Math.min(RUBRIC_MAX, s.reviewerScore ?? s.aiScore ?? 0));
}

export function finalScore(s: Scorable): number {
  return testScore(s.testsPassed, s.testsTotal) + rubricScore(s);
}

export function candidateStatus(s: Rankable): CandidateStatus {
  if (s.reviewDecision === "confirmed") return "disqualified";
  if (s.integrityFlagged && s.reviewDecision !== "cleared") return "held";
  return s.finalScore >= PASS_BAR ? "eligible" : "below_bar";
}

const STATUS_ORDER: Record<CandidateStatus, number> = {
  eligible: 0,
  held: 1,
  below_bar: 2,
  disqualified: 3,
};

/** Eligible work first, then work held for review, then below the bar; score decides within each. */
export function rankCandidates<T extends Rankable>(items: T[]): T[] {
  return [...items].sort(
    (a, b) =>
      STATUS_ORDER[candidateStatus(a)] - STATUS_ORDER[candidateStatus(b)] ||
      b.finalScore - a.finalScore ||
      a.createdAt.localeCompare(b.createdAt),
  );
}

export function canShortlist(s: Rankable): boolean {
  return candidateStatus(s) === "eligible";
}

/** Identity is released only for work that has already been shortlisted on merit. */
export function canRevealIdentity(s: Rankable & { shortlisted: boolean }): boolean {
  return s.shortlisted && candidateStatus(s) === "eligible";
}

/** One employer's logged reveal never releases the identity to another employer. */
export function identityReleasedTo(
  s: { id: string; shortlisted: boolean },
  ownReveals: ReadonlySet<string>,
): boolean {
  return s.shortlisted && ownReveals.has(s.id);
}
