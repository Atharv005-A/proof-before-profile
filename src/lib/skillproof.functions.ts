import { createServerFn } from "@tanstack/react-start";
import { z } from "zod";

import { requireSupabaseAuth } from "@/integrations/supabase/auth-middleware";

import { reviewInputSchema, submitInputSchema } from "./skillproof.schemas";
import {
  applyReview,
  applyShortlist,
  biasAudit,
  createSubmission,
  fetchProof,
  listForEmployer,
  revealIdentity,
} from "./skillproof.server";

// Public: a candidate hands in their work. Scores and integrity are computed on the server.
export const submitAssessment = createServerFn({ method: "POST" })
  .inputValidator((d) => submitInputSchema.parse(d))
  .handler(async ({ data }) => createSubmission(data));

// Public: the shareable proof record. Returns no identity fields.
export const getProof = createServerFn({ method: "GET" })
  .inputValidator((d) => z.object({ code: z.string().regex(/^SP-[A-Z0-9]{6}$/) }).parse(d))
  .handler(async ({ data }) => fetchProof(data.code));

export const listSubmissions = createServerFn({ method: "GET" })
  .middleware([requireSupabaseAuth])
  .handler(async ({ context }) => listForEmployer(context.supabase));

export const reviewSubmission = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth])
  .inputValidator((d) => reviewInputSchema.parse(d))
  .handler(async ({ data, context }) => { const {data:row}=await context.supabase.from("submissions").select("id").eq("id",data.id).maybeSingle(); if(!row)return {ok:false as const,error:"Candidate not accessible"};return applyReview(data); });

export const setShortlist = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth])
  .inputValidator((d) => z.object({ id: z.uuid(), shortlisted: z.boolean() }).parse(d))
  .handler(async ({ data, context }) => {const {data:row}=await context.supabase.from("submissions").select("id").eq("id",data.id).maybeSingle();if(!row)return {ok:false as const,error:"Candidate not accessible"};return applyShortlist(data.id,data.shortlisted);});

export const revealCandidate = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth])
  .inputValidator((d) => z.object({ id: z.uuid() }).parse(d))
  .handler(async ({ data, context }) => {const {data:row}=await context.supabase.from("submissions").select("id").eq("id",data.id).maybeSingle();if(!row)return {ok:false as const,error:"Candidate not accessible"};return revealIdentity(data.id,context.userId);});

export const getBiasAudit = createServerFn({ method: "GET" })
  .middleware([requireSupabaseAuth])
  .handler(async ({context}) => {const rows=await listForEmployer(context.supabase);return biasAudit(rows.map(r=>r.id));});
