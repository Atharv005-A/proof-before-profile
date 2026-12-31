// Server only. The anonymisation gateway lives here: identities are written to and read from a
// locked table, and nothing that scores or ranks ever receives them.
import { streamResponse } from "@lovable.dev/ai-gateway";
import { createClient, type SupabaseClient } from "@supabase/supabase-js";
import { z } from "zod";

import { supabaseAdmin } from "@/integrations/supabase/client.server";
import type { Database } from "@/integrations/supabase/types";

import { reportSchema, DEFAULT_PROCTORING, settingsSchema, canStartProctoring, analyzeProctoring } from "./proctoring";
import { analyzeIntegrity, type Integrity } from "./integrity";
import { PASS_BAR, canRevealIdentity, canShortlist, finalScore, identityReleasedTo } from "./scoring";
import type {
  ActionResult,
  AuditDTO,
  Identity,
  ProofDTO,
  RevealResult,
  ReviewInput,
  Rubric,
  StoredTestResult,
  SubmissionDTO,
  SubmitInput,
  TierStat,
} from "./skillproof.schemas";
import { TESTS } from "./task";
import { taskDraftSchema, weightedRubric, needsAIReview } from "./assessment-task";
import { evaluateWork } from "./evaluation.server";

type Row = Database["public"]["Tables"]["submissions"]["Row"];
type Json = Database["public"]["Tables"]["submissions"]["Row"]["integrity"];

const EMPTY_INTEGRITY: Integrity = {
  flagged: false,
  flags: [],
  cadence: [],
  timeline: [],
  metrics: {
    durationSec: 0, keystrokes: 0, backspaces: 0, pastes: 0, pastedChars: 0,
    pastedShare: 0, peakCps: 0, iatCv: null, focusLosses: 0, finalLength: 0,
  },
};

const integritySchema = z.object({
  flagged: z.boolean(),
  metrics: z.object({
    durationSec: z.number(), keystrokes: z.number(), backspaces: z.number(), pastes: z.number(),
    pastedChars: z.number(), pastedShare: z.number(), peakCps: z.number(),
    iatCv: z.number().nullable(), focusLosses: z.number(), finalLength: z.number(),
  }),
  flags: z.array(
    z.object({
      id: z.enum(["inhuman-burst", "no-revisions", "paste-heavy", "large-paste", "uniform-cadence", "focus-loss", "evaluation-review", "proctoring-review"]),
      severity: z.enum(["high", "medium"]),
      title: z.string(),
      detail: z.string(),
    }),
  ),
  cadence: z.array(z.number()),
  timeline: z.array(
    z.object({
      t: z.number(),
      kind: z.enum(["start", "paste", "blur", "focus", "run", "burst", "submit", "proctor"]),
      label: z.string(),
    }),
  ),
});
const rubricSchema = z.object({
  model: z.string(),
  summary: z.string(),
  criteria: z.array(
    z.object({ id: z.string(), label: z.string(), score: z.number(), max: z.number(), comment: z.string() }),
  ),
});
const testResultsSchema = z.array(z.object({ id: z.string(), passed: z.boolean() }));

function parseIntegrity(value: Json): Integrity {
  const parsed = integritySchema.safeParse(value);
  return parsed.success ? parsed.data : EMPTY_INTEGRITY;
}
function parseRubric(value: Json | null): Rubric | null {
  const parsed = rubricSchema.safeParse(value);
  return parsed.success ? parsed.data : null;
}
function parseTests(value: Json): StoredTestResult[] {
  const parsed = testResultsSchema.safeParse(value);
  return parsed.success ? parsed.data : [];
}
function decision(value: string): "none" | "cleared" | "confirmed" {
  return value === "cleared" || value === "confirmed" ? value : "none";
}

function toDTO(row: Row, identity: Identity | null): SubmissionDTO {
  return {
    proctoring:row.proctoring?reportSchema.safeParse(row.proctoring).data??null:null,
    id: row.id,
    publicCode: row.public_code,
    language: row.language,
    code: row.code,
    explanation: row.explanation,
    testsPassed: row.tests_passed,
    testsTotal: row.tests_total,
    testResults: parseTests(row.test_results),
    aiScore: row.ai_score,
    rubric: parseRubric(row.rubric),
    reviewerScore: row.reviewer_score,
    reviewerNotes: row.reviewer_notes,
    reviewedAt: row.reviewed_at,
    finalScore: row.final_score,
    integrity: parseIntegrity(row.integrity),
    integrityFlagged: row.integrity_flagged,
    reviewDecision: decision(row.review_decision),
    shortlisted: row.shortlisted,
    identityRevealedAt: row.identity_revealed_at,
    contentHash: row.content_hash,
    isSynthetic: row.is_synthetic,
    createdAt: row.created_at,
    identity,
    aiConfidence: row.ai_confidence,
    authenticityScore: row.authenticity_score,
    followUp: z.array(z.object({question:z.string(),answer:z.string()})).catch([]).parse(row.follow_up_answers),
  };
}

async function sha256Hex(text: string): Promise<string> {
  const digest = await crypto.subtle.digest("SHA-256", new TextEncoder().encode(text));
  return [...new Uint8Array(digest)].map((b) => b.toString(16).padStart(2, "0")).join("");
}

function newPublicCode(): string {
  const alphabet = "23456789ABCDEFGHJKLMNPQRSTUVWXYZ";
  const bytes = crypto.getRandomValues(new Uint8Array(6));
  return "SP-" + [...bytes].map((b) => alphabet[b % alphabet.length] ?? "X").join("");
}

export async function createSubmission(input: SubmitInput): Promise<{ publicCode: string; finalScore: number }> {
  let custom = null;
  if(input.taskId){ const {data}=await supabaseAdmin.from('assessment_tasks').select('*').eq('id',input.taskId).eq('published',true).maybeSingle(); if(!data)throw new Error('Assessment unavailable.');custom=data; }
  if(input.invitationToken){
    if(!input.taskId)throw new Error('Invitation requires an assigned assessment.');
    const {validateInvitation}=await import('./invitations.server');
    await validateInvitation(input.invitationToken,input.taskId,input.email);
  }else if(custom?.invitation_required){throw new Error('A private invitation is required for this assessment.');}
  const task = custom ? taskDraftSchema.parse({title:custom.title,brief:custom.brief,starterCode:custom.starter_code,functionName:custom.function_name,workspace:custom.workspace,codeLanguage:custom.code_language,proctoring:custom.proctoring,tests:custom.tests,rubric:custom.rubric}) : {workspace:'editor' as const,codeLanguage:'javascript' as const,proctoring:DEFAULT_PROCTORING,title:'Order summary',brief:'Write summarizeOrders(orders). Ignore cancelled orders and invalid/non-positive amounts. Numeric text counts. Aggregate by customer, round totals to 2 decimals, sort by total descending then customer ascending.',starterCode:'function summarizeOrders(orders) {}',functionName:'summarizeOrders',tests:TESTS.map(t=>({...t,input:JSON.stringify(t.input),expected:JSON.stringify(t.expected)})),rubric:[{id:'correctness',label:'Correctness',weight:25},{id:'edge_cases',label:'Edge cases',weight:25},{id:'readability',label:'Readability',weight:25},{id:'efficiency',label:'Efficiency',weight:25}]};
  const settings=custom?settingsSchema.parse(custom.proctoring):DEFAULT_PROCTORING;
  if(Object.values(settings).includes('required')&&(!input.proctoring||!canStartProctoring(settings,input.proctoring)))throw new Error('Required monitoring is not active.');
  if(input.proctoring&&!input.proctoring.consented)throw new Error('Monitoring consent missing.');
  if(input.snapshots.length&&!input.proctoring?.consented)throw new Error('Evidence consent missing.');
  const proctoring=input.proctoring?{...input.proctoring,alerts:input.proctoring.alerts.map(({snapshot,...a})=>a)}:null;
  const results: StoredTestResult[] = task.tests.map(t=>({id:t.id,passed:input.testResults.find(r=>r.id===t.id)?.passed===true}));
  const testsPassed = results.filter(r=>r.passed).length;
  const integrity = analyzeIntegrity(input.events,input.code.length,task.tests.length);
  if(proctoring){const flags=analyzeProctoring(proctoring,settings);integrity.flags.push(...flags);integrity.flagged=integrity.flagged||integrity.flags.some(f=>f.severity==='high')||integrity.flags.filter(f=>f.severity==='medium').length>=2;integrity.timeline.push(...proctoring.alerts.map(a=>({t:Math.round(a.t/1000),kind:'proctor' as const,label:a.detail})));integrity.timeline.sort((a,b)=>a.t-b.t);}
  let evaluation = null;
  try { evaluation = await evaluateWork(task,input.code,input.explanation,input.answers,custom?{code:custom.calibration_code,score:custom.calibration_score}:undefined); } catch { /* retain work for human review; never retry ambiguous AI failures */ }
  const rubric:Rubric|null=evaluation?{model:'openai/gpt-6-astra',summary:evaluation.summary,criteria:task.rubric.map(c=>({id:c.id,label:c.label,score:Math.round((evaluation?.criteria.find(x=>x.id===c.id)?.score??0)*c.weight/100*.4*10)/10,max:c.weight*.4,comment:evaluation?.criteria.find(x=>x.id===c.id)?.comment??'Not scored'}))}:null;
  const aiScore=evaluation?weightedRubric(task.rubric.map(c=>({weight:c.weight,score:evaluation?.criteria.find(x=>x.id===c.id)?.score??0}))):null;
  const flagged=integrity.flagged||needsAIReview(evaluation?.confidence??null,evaluation?.authenticity??null);
  if(flagged&&!integrity.flagged){integrity.flagged=true;integrity.flags.push({id:'evaluation-review',severity:'medium',title:'Explain-back / AI review needed',detail:evaluation?`Confidence ${evaluation.confidence}/100; authenticity ${evaluation.authenticity??'not assessed'}/100. Human review required.`:'AI evaluation unavailable. Human review required.'});}
  const score=finalScore({testsPassed,testsTotal:task.tests.length,aiScore,reviewerScore:null});
  const publicCode = newPublicCode();

  const submissionId=crypto.randomUUID();
  const uploaded:string[]=[];
  try {for(const shot of input.snapshots){if(!proctoring?.alerts[shot.index])throw new Error('Invalid evidence event');const bytes=Uint8Array.from(atob(shot.jpeg.split(',')[1]??''),c=>c.charCodeAt(0));if(bytes.length>64000||bytes[0]!==255||bytes[1]!==216||bytes[bytes.length-2]!==255||bytes[bytes.length-1]!==217)throw new Error('Invalid JPEG evidence');const path=`${submissionId}/${shot.index}.jpg`;const {error}=await supabaseAdmin.storage.from('proctoring-evidence').upload(path,bytes,{contentType:'image/jpeg',upsert:false});if(error)throw new Error('Could not save evidence');uploaded.push(path);const a=proctoring.alerts[shot.index];if(a)Object.assign(a,{snapshot:path});}}catch(error){if(uploaded.length)await supabaseAdmin.storage.from('proctoring-evidence').remove(uploaded);throw error;}
  const submissionRow={
      id:submissionId, proctoring, public_code:publicCode,
      task_id:input.taskId??'order-summary',ai_confidence:evaluation?.confidence??null,
      authenticity_score:evaluation?.authenticity??null,follow_up_answers:input.answers,
      language:input.language,code:input.code,explanation:input.explanation,
      tests_passed:testsPassed,tests_total:task.tests.length,test_results:results,
      ai_score:aiScore,rubric,final_score:score,integrity,integrity_flagged:integrity.flagged,
      content_hash:await sha256Hex(input.code),
  };
  if(input.invitationToken){
    const {hashInvitation}=await import('./invitations');
    const {error}=await supabaseAdmin.rpc('complete_invited_assessment',{
      p_hash:await hashInvitation(input.invitationToken),p_submission:submissionRow,
      p_identity:{full_name:input.fullName,college:input.college,college_tier:input.tier,email:input.email},
    });
    if(error){if(uploaded.length)await supabaseAdmin.storage.from('proctoring-evidence').remove(uploaded);throw new Error('Invitation expired, revoked, already submitted, or save failed.');}
    return {publicCode,finalScore:score};
  }
  const {data,error}=await supabaseAdmin.from('submissions').insert(submissionRow).select('id').single();
  if(error||!data){
    if(uploaded.length)await supabaseAdmin.storage.from('proctoring-evidence').remove(uploaded);
    throw new Error('Could not save the submission');
  }
  // Identity goes to its own locked table; the submission row holds no pointer to it.
  const { error: identityError } = await supabaseAdmin.from("candidate_identities").insert({
    submission_id: data.id,
    full_name: input.fullName,
    college: input.college,
    college_tier: input.tier,
    email: input.email === "" ? null : input.email,
  });
  if (identityError) {
    if(uploaded.length)await supabaseAdmin.storage.from("proctoring-evidence").remove(uploaded);
    console.error("Saving identity failed", identityError);
    await supabaseAdmin.from("submissions").delete().eq("id", data.id);
    throw new Error("Could not save the submission");
  }
  return { publicCode, finalScore: score };
}

export async function fetchProof(code: string): Promise<ProofDTO | null> {
  const key = process.env["SUPABASE_PUBLISHABLE_KEY"]!;
  const client = createClient<Database>(process.env["SUPABASE_URL"]!, key, {
    auth: { storage: undefined, persistSession: false, autoRefreshToken: false },
    global: {
      fetch: (input, init) => {
        const headers = new Headers(init?.headers);
        if (key.startsWith("sb_") && headers.get("Authorization") === `Bearer ${key}`) headers.delete("Authorization");
        headers.set("apikey", key);
        return fetch(input, { ...init, headers });
      },
    },
  });
  const { data, error } = await client.rpc("get_proof_record", { _code: code });
  if (error) {
    console.error("Proof lookup failed", error);
    throw new Error("Could not load the proof record");
  }
  const parsed = z
    .object({
      public_code: z.string(),
      task_id: z.string(),
      tests_passed: z.number(),
      tests_total: z.number(),
      test_results: testResultsSchema,
      final_score: z.number(),
      rubric_score: z.number().nullable(),
      human_reviewed: z.boolean(),
      integrity_flagged: z.boolean(),
      review_decision: z.string(),
      integrity_metrics: z.object({ durationSec: z.number() }).nullable(),
      content_hash: z.string(),
      is_synthetic: z.boolean(),
      created_at: z.string(),
    })
    .safeParse(data);
  if (!parsed.success) return null;
  const p = parsed.data;
  const {data:customTask}=p.task_id!=="order-summary"?await supabaseAdmin.from("assessment_tasks").select("title,tests").eq("id",p.task_id).maybeSingle():{data:null};
  return {
    taskTitle:customTask?.title??"Junior JavaScript Developer",
    tests:customTask?z.array(z.object({id:z.string(),name:z.string()})).parse(customTask.tests):TESTS.map(t=>({id:t.id,name:t.name})),
    publicCode: p.public_code,
    testsPassed: p.tests_passed,
    testsTotal: p.tests_total,
    testResults: p.test_results,
    finalScore: p.final_score,
    rubricScore: p.rubric_score,
    humanReviewed: p.human_reviewed,
    integrityFlagged: p.integrity_flagged,
    reviewDecision: decision(p.review_decision),
    durationSec: p.integrity_metrics?.durationSec ?? 0,
    contentHash: p.content_hash,
    isSynthetic: p.is_synthetic,
    createdAt: p.created_at,
  };
}

/** Reads as the signed-in employer; identities are attached only where this employer's own reveal is logged. */
export async function listForEmployer(userClient: SupabaseClient<Database>): Promise<SubmissionDTO[]> {
  const { data, error } = await userClient.from("submissions").select("*").limit(500);
  if (error) {
    console.error("Listing submissions failed", error);
    throw new Error("Could not load candidates");
  }
  const rows = data ?? [];
  const candidates = rows.filter((r) => r.identity_revealed_at && r.shortlisted).map((r) => r.id);
  const ownReveals = new Set<string>();
  if (candidates.length > 0) {
    // Row access limits this to the signed-in employer's own log entries.
    const { data: logs, error: logsError } = await userClient
      .from("reveal_logs").select("submission_id").in("submission_id", candidates);
    if (logsError) throw new Error("Could not load candidates");
    for (const l of logs ?? []) ownReveals.add(l.submission_id);
  }
  const revealedIds = rows.filter((r) => identityReleasedTo(r, ownReveals)).map((r) => r.id);
  const identities = new Map<string, Identity>();
  if (revealedIds.length > 0) {
    const { data: ids } = await supabaseAdmin
      .from("candidate_identities")
      .select("submission_id, full_name, college, college_tier")
      .in("submission_id", revealedIds);
    for (const i of ids ?? [])
      identities.set(i.submission_id, { fullName: i.full_name, college: i.college, tier: i.college_tier });
  }
  return rows.map((r) => toDTO(r, identities.get(r.id) ?? null));
}

async function loadRow(id: string): Promise<Row | null> {
  const { data } = await supabaseAdmin.from("submissions").select("*").eq("id", id).maybeSingle();
  return data;
}

export async function applyReview(input: ReviewInput): Promise<ActionResult> {
  const row = await loadRow(input.id);
  if (!row) return { ok: false, error: "Candidate not found" };
  const score = finalScore({
    testsPassed: row.tests_passed,
    testsTotal: row.tests_total,
    aiScore: row.ai_score,
    reviewerScore: input.reviewerScore,
  });
  const next = toDTO(
    { ...row, reviewer_score: input.reviewerScore, review_decision: input.decision, final_score: score },
    null,
  );
  const stillShortlistable = canShortlist(next);
  const { error } = await supabaseAdmin
    .from("submissions")
    .update({
      reviewer_score: input.reviewerScore,
      reviewer_notes: input.notes,
      review_decision: input.decision,
      reviewed_at: new Date().toISOString(),
      final_score: score,
      ...(stillShortlistable ? {} : { shortlisted: false, shortlisted_at: null }),
    })
    .eq("id", input.id);
  if (error) return { ok: false, error: "Could not save the review" };
  return { ok: true };
}

export async function applyShortlist(id: string, shortlisted: boolean): Promise<ActionResult> {
  const row = await loadRow(id);
  if (!row) return { ok: false, error: "Candidate not found" };
  if (shortlisted && !canShortlist(toDTO(row, null)))
    return { ok: false, error: `Only work that scores ${PASS_BAR}+ and has no open integrity flag can be shortlisted` };
  if (!shortlisted && row.identity_revealed_at)
    return { ok: false, error: "Identity has already been revealed for this candidate" };
  const { error } = await supabaseAdmin
    .from("submissions")
    .update({ shortlisted, shortlisted_at: shortlisted ? new Date().toISOString() : null })
    .eq("id", id);
  if (error) return { ok: false, error: "Could not update the shortlist" };
  return { ok: true };
}

export async function revealIdentity(id: string, employerId: string): Promise<RevealResult> {
  const row = await loadRow(id);
  if (!row) return { ok: false, error: "Candidate not found" };
  if (!canRevealIdentity(toDTO(row, null)))
    return { ok: false, error: "Shortlist this candidate on their work before revealing who they are" };
  const { data } = await supabaseAdmin
    .from("candidate_identities")
    .select("full_name, college, college_tier")
    .eq("submission_id", id)
    .maybeSingle();
  if (!data) return { ok: false, error: "No identity is stored for this candidate" };
  const { error: logError } = await supabaseAdmin.from("reveal_logs").insert({ employer_id: employerId, submission_id: id });
  if (logError) return { ok: false, error: "Could not record the identity reveal" };
  if (!row.identity_revealed_at)
    await supabaseAdmin.from("submissions").update({ identity_revealed_at: new Date().toISOString() }).eq("id", id);
  return { ok: true, identity: { fullName: data.full_name, college: data.college, tier: data.college_tier } };
}

/** Aggregates only: tier is never returned next to an individual candidate. */
export async function biasAudit(allowedIds: string[]): Promise<AuditDTO> {
  const [{ data: subs }, { data: ids }] = await Promise.all([
    supabaseAdmin.from("submissions").select("id, final_score, shortlisted, review_decision").in("id",allowedIds).limit(5000),
    supabaseAdmin.from("candidate_identities").select("submission_id, college_tier").in("submission_id",allowedIds).limit(5000),
  ]);
  const tierOf = new Map((ids ?? []).map((i) => [i.submission_id, i.college_tier]));
  const points = (subs ?? [])
    .filter((s) => s.review_decision !== "confirmed" && tierOf.has(s.id))
    .map((s) => ({ tier: tierOf.get(s.id) ?? 0, score: s.final_score, shortlisted: s.shortlisted }));

  const tiers: TierStat[] = [1, 2, 3].map((tier) => {
    const scores = points.filter((p) => p.tier === tier).map((p) => p.score).sort((a, b) => a - b);
    const n = scores.length;
    const mid = Math.floor(n / 2);
    const median = n === 0 ? 0 : n % 2 ? (scores[mid] ?? 0) : ((scores[mid - 1] ?? 0) + (scores[mid] ?? 0)) / 2;
    return {
      tier,
      count: n,
      mean: n ? Math.round((scores.reduce((s, v) => s + v, 0) / n) * 10) / 10 : 0,
      median,
      min: scores[0] ?? 0,
      max: scores[n - 1] ?? 0,
      passRate: n ? Math.round((scores.filter((v) => v >= PASS_BAR).length / n) * 100) : 0,
      shortlisted: points.filter((p) => p.tier === tier && p.shortlisted).length,
    };
  });
  const means = tiers.filter((t) => t.count > 0).map((t) => t.mean);
  const gap = means.length > 1 ? Math.round((Math.max(...means) - Math.min(...means)) * 10) / 10 : 0;

  let correlation: number | null = null;
  if (points.length >= 3) {
    const mx = points.reduce((s, p) => s + p.tier, 0) / points.length;
    const my = points.reduce((s, p) => s + p.score, 0) / points.length;
    const cov = points.reduce((s, p) => s + (p.tier - mx) * (p.score - my), 0);
    const vx = points.reduce((s, p) => s + (p.tier - mx) ** 2, 0);
    const vy = points.reduce((s, p) => s + (p.score - my) ** 2, 0);
    correlation = vx > 0 && vy > 0 ? Math.round((cov / Math.sqrt(vx * vy)) * 100) / 100 : null;
  }
  return { total: points.length, tiers, gap, correlation };
}
