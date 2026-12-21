import { fingerprint } from "@/lib/proof-fingerprint";

/** SkillProof's own portable proof-of-work record. Identity-free by construction. */
export const RECORD_FORMAT = "skillproof.work-record";
export const RECORD_VERSION = 1;

export type RecordSource = {
  publicCode: string;
  taskTitle: string;
  tests: { id: string; name: string }[];
  testResults: { id: string; passed: boolean }[];
  testsPassed: number;
  testsTotal: number;
  finalScore: number;
  rubricScore: number | null;
  humanReviewed: boolean;
  integrityFlagged: boolean;
  reviewDecision: string;
  durationSec: number;
  contentHash: string;
  isSynthetic: boolean;
  createdAt: string;
};

export type IntegrityStatus = "clear" | "cleared_by_reviewer" | "held_for_review" | "confirmed_by_reviewer";

export function integrityStatus(p: Pick<RecordSource, "integrityFlagged" | "reviewDecision">): IntegrityStatus {
  if (p.reviewDecision === "confirmed") return "confirmed_by_reviewer";
  if (!p.integrityFlagged) return "clear";
  return p.reviewDecision === "none" ? "held_for_review" : "cleared_by_reviewer";
}

function recordBody(p: RecordSource) {
  return {
    format: RECORD_FORMAT,
    version: RECORD_VERSION,
    issuer: "SkillProof",
    recordId: p.publicCode,
    issuedAt: p.createdAt,
    synthetic: p.isSynthetic,
    identity: "sealed",
    task: { title: p.taskTitle },
    evidence: {
      codeSha256: p.contentHash,
      testsPassed: p.testsPassed,
      testsTotal: p.testsTotal,
      tests: p.tests.map((t) => ({ name: t.name, passed: p.testResults.find((r) => r.id === t.id)?.passed === true })),
      rubricScore: p.rubricScore,
      rubricMax: 40,
      rubricFinalisedByReviewer: p.humanReviewed,
      finalScore: p.finalScore,
      durationSec: p.durationSec,
    },
    integrity: { status: integrityStatus(p) },
  };
}

export type WorkRecord = ReturnType<typeof recordBody> & { digest: { algorithm: "SHA-256"; value: string } };

/** Stable text form: object keys sorted at every depth, so formatting never changes the digest. */
export function canonical(value: unknown): string {
  if (Array.isArray(value)) return `[${value.map(canonical).join(",")}]`;
  if (value && typeof value === "object") {
    const entries = Object.entries(value as Record<string, unknown>).sort(([a], [b]) => (a < b ? -1 : a > b ? 1 : 0));
    return `{${entries.map(([k, v]) => `${JSON.stringify(k)}:${canonical(v)}`).join(",")}}`;
  }
  return JSON.stringify(value) ?? "null";
}

export async function buildWorkRecord(p: RecordSource): Promise<WorkRecord> {
  const body = recordBody(p);
  return { ...body, digest: { algorithm: "SHA-256", value: await fingerprint(canonical(body)) } };
}

export type RecordCheck = "match" | "mismatch" | "other-record" | "invalid";

/** Compares a downloaded record with the one rebuilt from the live proof. */
export async function checkWorkRecord(text: string, live: RecordSource): Promise<RecordCheck> {
  let parsed: unknown;
  try {
    parsed = JSON.parse(text);
  } catch {
    return "invalid";
  }
  if (!parsed || typeof parsed !== "object" || Array.isArray(parsed)) return "invalid";
  const record = parsed as Record<string, unknown>;
  if (record["format"] !== RECORD_FORMAT || record["version"] !== RECORD_VERSION) return "invalid";
  if (record["recordId"] !== live.publicCode) return "other-record";
  return canonical(record) === canonical(await buildWorkRecord(live)) ? "match" : "mismatch";
}
