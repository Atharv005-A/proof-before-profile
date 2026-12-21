import { describe, expect, it } from "vitest";
import { buildWorkRecord, canonical, checkWorkRecord, integrityStatus, type RecordSource } from "@/lib/work-record";

const proof: RecordSource = {
  publicCode: "SP-7K2M4Q", taskTitle: "Junior JavaScript Developer",
  tests: [{ id: "t1", name: "Sums totals" }, { id: "t2", name: "Handles empty input" }],
  testResults: [{ id: "t1", passed: true }, { id: "t2", passed: false }],
  testsPassed: 1, testsTotal: 2, finalScore: 62, rubricScore: 30, humanReviewed: true,
  integrityFlagged: false, reviewDecision: "none", durationSec: 840,
  contentHash: "a".repeat(64), isSynthetic: true, createdAt: "2026-12-10T10:00:00.000Z",
};

describe("portable work record", () => {
  it("never carries personal information", async () => {
    const record = await buildWorkRecord({ ...proof, name: "Asha Rao", college: "Unranked College", email: "a@example.com" } as RecordSource);
    const text = JSON.stringify(record);
    expect(text).not.toMatch(/Asha|Unranked College|example\.com/);
    expect(record.identity).toBe("sealed");
  });
  it("accepts an untouched record even when reformatted", async () => {
    const record = await buildWorkRecord(proof);
    expect(await checkWorkRecord(JSON.stringify(record), proof)).toBe("match");
    expect(await checkWorkRecord(JSON.stringify(Object.fromEntries(Object.entries(record).reverse()), null, 4), proof)).toBe("match");
  });
  it("rejects a record whose score or test result was edited", async () => {
    const record = await buildWorkRecord(proof);
    const inflated = { ...record, evidence: { ...record.evidence, finalScore: 99 } };
    expect(await checkWorkRecord(JSON.stringify(inflated), proof)).toBe("mismatch");
    const passedAll = { ...record, evidence: { ...record.evidence, tests: record.evidence.tests.map((t) => ({ ...t, passed: true })) } };
    expect(await checkWorkRecord(JSON.stringify(passedAll), proof)).toBe("mismatch");
  });
  it("tells apart other records and non-records", async () => {
    const other = await buildWorkRecord({ ...proof, publicCode: "SP-3XW9RD" });
    expect(await checkWorkRecord(JSON.stringify(other), proof)).toBe("other-record");
    expect(await checkWorkRecord("not json", proof)).toBe("invalid");
    expect(await checkWorkRecord('{"format":"something-else"}', proof)).toBe("invalid");
  });
  it("reports the integrity status from the review outcome", () => {
    expect(integrityStatus({ integrityFlagged: false, reviewDecision: "none" })).toBe("clear");
    expect(integrityStatus({ integrityFlagged: true, reviewDecision: "none" })).toBe("held_for_review");
    expect(integrityStatus({ integrityFlagged: true, reviewDecision: "cleared" })).toBe("cleared_by_reviewer");
    expect(integrityStatus({ integrityFlagged: true, reviewDecision: "confirmed" })).toBe("confirmed_by_reviewer");
  });
  it("sorts keys so key order does not change the seal", () => {
    expect(canonical({ b: 1, a: [{ d: 2, c: 3 }] })).toBe('{"a":[{"c":3,"d":2}],"b":1}');
  });
});
