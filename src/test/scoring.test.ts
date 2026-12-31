import { describe, expect, it } from "vitest";

import {
  canRevealIdentity,
  canShortlist,
  candidateStatus,
  finalScore,
  identityReleasedTo,
  rankCandidates,
  type Rankable,
} from "@/lib/scoring";

const base = { testsTotal: 8, reviewerScore: null, reviewDecision: "none" as const, createdAt: "2026-01-01" };
// The three demo candidates. College is deliberately absent: scoring never receives it.
const strongUnranked: Rankable & { id: string } = {
  ...base, id: "unranked-strong", testsPassed: 8, aiScore: 35, finalScore: 95, integrityFlagged: false,
};
const weakFamous: Rankable & { id: string } = {
  ...base, id: "famous-weak", testsPassed: 3, aiScore: 17, finalScore: 40, integrityFlagged: false,
};
const suspicious: Rankable & { id: string } = {
  ...base, id: "suspicious", testsPassed: 8, aiScore: 38, finalScore: 98, integrityFlagged: true,
};

describe("blind scoring", () => {
  it("scores tests out of 60 plus rubric out of 40", () => {
    expect(finalScore(strongUnranked)).toBe(95);
    expect(finalScore(weakFamous)).toBe(40);
  });

  it("lets the human reviewer's rubric score replace the AI suggestion", () => {
    expect(finalScore({ ...strongUnranked, reviewerScore: 30 })).toBe(90);
  });

  it("ranks strong work first, holds flagged work, and puts weak work last", () => {
    const ranked = rankCandidates([weakFamous, suspicious, strongUnranked]).map((c) => c.id);
    expect(ranked).toEqual(["unranked-strong", "suspicious", "famous-weak"]);
  });

  it("holds a flagged submission for human review even with the top score", () => {
    expect(candidateStatus(suspicious)).toBe("held");
    expect(canShortlist(suspicious)).toBe(false);
    expect(canShortlist({ ...suspicious, reviewDecision: "cleared" })).toBe(true);
    expect(candidateStatus({ ...suspicious, reviewDecision: "confirmed" })).toBe("disqualified");
  });

  it("reveals identity only after shortlisting", () => {
    expect(canRevealIdentity({ ...strongUnranked, shortlisted: false })).toBe(false);
    expect(canRevealIdentity({ ...strongUnranked, shortlisted: true })).toBe(true);
    expect(canRevealIdentity({ ...weakFamous, shortlisted: true })).toBe(false);
  });

  it("keeps an identity sealed for employers who have not revealed it themselves", () => {
    const shortlisted = { ...strongUnranked, shortlisted: true };
    expect(identityReleasedTo(shortlisted, new Set(["unranked-strong"]))).toBe(true);
    expect(identityReleasedTo(shortlisted, new Set())).toBe(false);
  });
});
