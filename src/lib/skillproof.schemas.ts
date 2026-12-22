// Client-safe shapes shared by the pages and the server functions.
import { z } from "zod";
import { reportSchema, snapshotsSchema, type ProctorReport } from "./proctoring";

import type { Integrity } from "./integrity";

export const LANGUAGES = ["en", "hi", "mr", "ta"] as const;
export type Language = (typeof LANGUAGES)[number];

export const submitInputSchema = z.object({
  taskId: z.uuid().optional(),
  invitationToken: z.string().regex(/^[a-f0-9]{64}$/).optional(),
  proctoring: reportSchema.optional(),
  snapshots: snapshotsSchema.default([]),
  answers: z.array(z.object({question:z.string().max(400),answer:z.string().max(1500)})).max(3).default([]),
  fullName: z.string().trim().min(2).max(120),
  college: z.string().trim().min(2).max(160),
  tier: z.number().int().min(1).max(3),
  email: z.union([z.literal(""), z.email().max(200)]),
  language: z.enum(LANGUAGES),
  code: z.string().min(1).max(20000),
  explanation: z.string().max(1000),
  events: z
    .array(
      z.object({
        t: z.number().min(0).max(86_400_000),
        k: z.enum(["key", "del", "paste", "blur", "focus", "run"]),
        n: z.number().int().min(0).max(100000).optional(),
      }),
    )
    .max(8000),
  testResults: z.array(z.object({ id: z.string().max(10), passed: z.boolean() })).max(20),
});
export type SubmitInput = z.infer<typeof submitInputSchema>;

export const reviewInputSchema = z.object({
  id: z.uuid(),
  decision: z.enum(["none", "cleared", "confirmed"]),
  reviewerScore: z.number().int().min(0).max(40).nullable(),
  notes: z.string().max(2000),
});
export type ReviewInput = z.infer<typeof reviewInputSchema>;

export type RubricCriterion = { id: string; label: string; score: number; max: number; comment: string };
export type Rubric = { model: string; summary: string; criteria: RubricCriterion[] };
export type StoredTestResult = { id: string; passed: boolean };
export type Identity = { fullName: string; college: string; tier: number };

export type SubmissionDTO = {
  proctoring?: ProctorReport | null;
  id: string;
  publicCode: string;
  language: string;
  code: string;
  explanation: string;
  testsPassed: number;
  testsTotal: number;
  testResults: StoredTestResult[];
  aiScore: number | null;
  rubric: Rubric | null;
  reviewerScore: number | null;
  reviewerNotes: string;
  reviewedAt: string | null;
  finalScore: number;
  integrity: Integrity;
  integrityFlagged: boolean;
  reviewDecision: "none" | "cleared" | "confirmed";
  shortlisted: boolean;
  identityRevealedAt: string | null;
  contentHash: string;
  isSynthetic: boolean;
  createdAt: string;
  identity: Identity | null;
  aiConfidence: number | null;
  authenticityScore: number | null;
  followUp: {question:string;answer:string}[];
};

export type ProofDTO = {
  taskTitle: string;
  tests: {id:string;name:string}[];
  publicCode: string;
  testsPassed: number;
  testsTotal: number;
  testResults: StoredTestResult[];
  finalScore: number;
  rubricScore: number | null;
  humanReviewed: boolean;
  integrityFlagged: boolean;
  reviewDecision: "none" | "cleared" | "confirmed";
  durationSec: number;
  contentHash: string;
  isSynthetic: boolean;
  createdAt: string;
};

export type TierStat = {
  tier: number;
  count: number;
  mean: number;
  median: number;
  min: number;
  max: number;
  passRate: number;
  shortlisted: number;
};
export type AuditDTO = { total: number; tiers: TierStat[]; gap: number; correlation: number | null };

export type ActionResult = { ok: true } | { ok: false; error: string };
export type RevealResult = { ok: true; identity: Identity } | { ok: false; error: string };
