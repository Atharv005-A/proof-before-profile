import { useEffect, useState, type FormEvent } from "react";
import { useQueries } from "@tanstack/react-query";
import { createFileRoute, Link } from "@tanstack/react-router";
import { ArrowRight, Copy, Download, FileCheck2, Lock, Plus, ShieldAlert, ShieldCheck, Trash2 } from "lucide-react";
import { toast } from "sonner";

import { ScoreRing, formatDuration } from "@/components/skillproof/bits";
import { SiteHeader } from "@/components/skillproof/brand";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { addCode, normalizeCode, readSavedCodes, writeSavedCodes } from "@/lib/my-records";
import { getProof } from "@/lib/skillproof.functions";
import { buildWorkRecord, integrityStatus, type IntegrityStatus, type RecordSource } from "@/lib/work-record";

const INDIAN_DEMO_CODES = ["SP-7K2M4Q", "SP-4HD7PC", "SP-5GJ2WN", "SP-9BT5HV", "SP-3XW9RD"];

const TITLE = "My proof of work — SkillProof";
const DESCRIPTION = "Keep every SkillProof record you have earned in one place: scores, test results, integrity status and shareable proof links.";

export const Route = createFileRoute("/candidate")({
  head: () => ({
    meta: [
      { title: TITLE },
      { name: "description", content: DESCRIPTION },
      { property: "og:title", content: TITLE },
      { property: "og:description", content: DESCRIPTION },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  }),
  component: CandidateHub,
});

const INTEGRITY: Record<IntegrityStatus, { label: string; ok: boolean }> = {
  clear: { label: "Integrity verified", ok: true },
  cleared_by_reviewer: { label: "Cleared by a reviewer", ok: true },
  held_for_review: { label: "On hold for review", ok: false },
  confirmed_by_reviewer: { label: "Not accepted by reviewer", ok: false },
};

function CandidateHub() {
  const [codes, setCodes] = useState<string[] | null>(null);
  const [entry, setEntry] = useState("");
  const [problem, setProblem] = useState("");

  useEffect(() => { setCodes(readSavedCodes()); }, []);

  const records = useQueries({
    queries: (codes ?? []).map((code) => ({
      queryKey: ["proof", code],
      queryFn: () => getProof({ data: { code } }),
      staleTime: 30_000,
    })),
  });

  const demos = useQueries({
    queries: INDIAN_DEMO_CODES.map((code) => ({
      queryKey: ["proof", code],
      queryFn: () => getProof({ data: { code } }),
      staleTime: 30_000,
    })),
  });

  const update = (next: string[]) => { setCodes(next); writeSavedCodes(next); };

  const add = (e: FormEvent) => {
    e.preventDefault();
    const code = normalizeCode(entry);
    if (!code) { setProblem("Enter a record ID like SP-7K2M4Q, or paste your proof link."); return; }
    setProblem("");
    setEntry("");
    update(addCode(codes ?? [], code));
  };

  const loaded = records.flatMap((r) => (r.data ? [r.data] : []));
  const best = loaded.reduce((max, r) => Math.max(max, r.finalScore), 0);
  const verified = loaded.filter((r) => INTEGRITY[integrityStatus(r)].ok).length;

  return (
    <div className="min-h-screen bg-background">
      <SiteHeader />
      <main className="mx-auto max-w-3xl px-4 py-10 sm:px-6">
        <p className="text-sm font-medium text-proof">For candidates</p>
        <h1 className="mt-3 text-4xl leading-tight sm:text-5xl">Your proof of work</h1>
        <p className="mt-4 max-w-xl text-muted-foreground">
          Every test you finish on this device appears here. Share a record with any employer — it shows what you built, never your name or college.
        </p>

        <dl className="mt-8 grid grid-cols-3 gap-3">
          <Stat label="Records" value={codes === null ? "–" : String(codes.length)} />
          <Stat label="Best score" value={loaded.length ? `${best}` : "–"} />
          <Stat label="Integrity verified" value={loaded.length ? `${verified} of ${loaded.length}` : "–"} />
        </dl>

        <form onSubmit={add} className="mt-8 rounded-2xl border border-border bg-card p-5 shadow-card">
          <label htmlFor="record-id" className="text-sm font-medium">Add a record you already have</label>
          <div className="mt-3 flex flex-col gap-3 sm:flex-row">
            <Input id="record-id" value={entry} onChange={(e) => setEntry(e.target.value)} placeholder="SP-7K2M4Q or your proof link" maxLength={300} autoComplete="off" className="h-11 bg-background font-mono" aria-describedby="record-help" />
            <Button type="submit" className="h-11 shrink-0" disabled={codes === null}><Plus />Add record</Button>
          </div>
          {problem && <p role="alert" className="mt-2 text-sm text-flag">{problem}</p>}
          <p id="record-help" className="mt-3 flex items-start gap-2 text-xs text-muted-foreground">
            <Lock className="mt-0.5 size-3.5 shrink-0" aria-hidden="true" />
            Your list is kept only in this browser. Save your record ID to open it on another device.
          </p>
        </form>

        <section className="mt-8" aria-label="Your records">
          {codes === null ? (
            <p className="text-sm text-muted-foreground">Loading your records…</p>
          ) : codes.length === 0 ? (
            <div className="rounded-2xl border border-dashed border-border p-8 text-center">
              <FileCheck2 className="mx-auto size-10 text-proof" aria-hidden="true" />
              <h2 className="mt-4 text-2xl">No records yet</h2>
              <p className="mx-auto mt-2 max-w-sm text-sm text-muted-foreground">Finish a skill test and your proof record will be saved here automatically.</p>
              <Link to="/assess" className="mt-6 inline-flex h-11 items-center gap-2 rounded-lg bg-proof px-5 font-medium text-proof-foreground">
                Take the skill test <ArrowRight className="size-4" aria-hidden="true" />
              </Link>
            </div>
          ) : (
            <ul className="space-y-4">
              {codes.map((code, i) => {
                const query = records[i];
                const remove = () => update(codes.filter((c) => c !== code));
                return (
                  <li key={code} data-testid={`record-${code}`} className="rounded-2xl border border-border bg-card p-5 shadow-card">
                    {query?.data ? (
                      <RecordCard proof={query.data} onRemove={remove} />
                    ) : (
                      <div className="grid grid-cols-[minmax(0,1fr)_auto] items-center gap-4">
                        <div className="min-w-0">
                          <p className="font-mono text-lg font-semibold">{code}</p>
                          <p className="mt-1 text-sm text-muted-foreground">
                            {!query || query.isPending ? "Loading…" : query.isError ? "This record didn't load. Check your connection." : "No record with this ID was found."}
                          </p>
                        </div>
                        <div className="flex shrink-0 gap-2">
                          {query?.isError && <Button variant="outline" size="sm" onClick={() => void query.refetch()}>Try again</Button>}
                          <Button variant="ghost" size="icon" aria-label={`Remove ${code}`} onClick={remove}><Trash2 /></Button>
                        </div>
                      </div>
                    )}
                  </li>
                );
              })}
            </ul>
          )}
        </section>

        <section className="mt-12 border-t border-border pt-8" aria-labelledby="indian-demo-title">
          <p className="text-xs font-medium uppercase tracking-widest text-proof">Indian hiring demo</p>
          <h2 id="indian-demo-title" className="mt-3 text-3xl">Talent beyond the big cities</h2>
          <p className="mt-3 text-sm leading-relaxed text-muted-foreground">
            Five fictional candidates from Indian colleges, including small-town Maharashtra and Uttar Pradesh.
            Compare strong work, a weaker result and a high score held for human review — without seeing anyone’s name or college.
            These examples are not your results.
          </p>
          <ul className="mt-6 space-y-4">
            {INDIAN_DEMO_CODES.map((code, i) => {
              const demo = demos[i];
              return (
                <li key={code} data-testid={`demo-${code}`} className="rounded-2xl border border-border bg-card p-5 shadow-card">
                  {demo?.data ? <RecordCard proof={demo.data} /> : (
                    <div>
                      <p className="font-mono text-sm">{code}</p>
                      <p className="mt-2 text-sm text-muted-foreground">{demo?.isError ? "This example didn't load. Please try again." : demo?.isPending ? "Loading demo record…" : "This example is unavailable."}</p>
                      {demo?.isError && <Button variant="outline" size="sm" className="mt-3" onClick={() => void demo.refetch()}>Try again</Button>}
                    </div>
                  )}
                </li>
              );
            })}
          </ul>
        </section>
      </main>
    </div>
  );
}

function Stat({ label, value }: { label: string; value: string }) {
  return (
    <div className="rounded-xl border border-border bg-card p-4">
      <dt className="text-xs uppercase tracking-wide text-muted-foreground">{label}</dt>
      <dd className="mt-1 font-mono text-2xl font-semibold tabular-nums">{value}</dd>
    </div>
  );
}

function RecordCard({ proof, onRemove }: { proof: RecordSource; onRemove?: () => void }) {
  const status = integrityStatus(proof);
  const { label, ok } = INTEGRITY[status];
  const date = new Date(proof.createdAt).toLocaleDateString("en-IN", { day: "numeric", month: "short", year: "numeric" });
  const Shield = ok ? ShieldCheck : ShieldAlert;

  const copy = async () => {
    try {
      await navigator.clipboard.writeText(`${window.location.origin}/proof/${proof.publicCode}`);
      toast.success("Proof link copied");
    } catch {
      toast.error("Could not copy the link. Open the record and copy its address.");
    }
  };

  const download = async () => {
    try {
      const record = await buildWorkRecord(proof);
      const url = URL.createObjectURL(new Blob([JSON.stringify(record, null, 2)], { type: "application/json" }));
      const a = document.createElement("a");
      a.href = url;
      a.download = `skillproof-${proof.publicCode}.json`;
      a.click();
      URL.revokeObjectURL(url);
    } catch {
      toast.error("Could not prepare the record file. Please try again.");
    }
  };

  return (
    <article>
      <div className="grid grid-cols-[minmax(0,1fr)_auto] items-center gap-4">
        <div className="min-w-0">
          <h2 className="truncate text-xl">{proof.taskTitle}</h2>
          <p className="mt-1 font-mono text-sm text-muted-foreground">{proof.publicCode} · {date}</p>
        </div>
        <ScoreRing score={proof.finalScore} size={64} tone={status === "confirmed_by_reviewer" ? "muted" : ok ? "proof" : "flag"} />
      </div>
      <div className="mt-4 flex flex-wrap gap-2 text-xs font-medium">
        <span className={`inline-flex items-center gap-1 rounded-full px-2.5 py-1 ${ok ? "bg-proof-soft text-accent-foreground" : "bg-flag-soft text-flag"}`}>
          <Shield className="size-3.5" aria-hidden="true" />{label}
        </span>
        <span className="rounded-full bg-secondary px-2.5 py-1">Tests {proof.testsPassed} / {proof.testsTotal}</span>
        <span className="rounded-full bg-secondary px-2.5 py-1">{proof.rubricScore === null ? "Rubric awaiting review" : `Rubric ${proof.rubricScore} / 40`}</span>
        <span className="rounded-full bg-secondary px-2.5 py-1">{formatDuration(proof.durationSec)}</span>
        {proof.isSynthetic && <span className="rounded-full bg-secondary px-2.5 py-1 text-muted-foreground">Demo data</span>}
      </div>
      <div className="mt-5 flex flex-wrap items-center gap-2 border-t border-border pt-4">
        <Button asChild size="sm"><Link to="/proof/$code" params={{ code: proof.publicCode }}><FileCheck2 />Open record</Link></Button>
        <Button variant="outline" size="sm" onClick={() => void copy()}><Copy />Copy link</Button>
        <Button variant="outline" size="sm" onClick={() => void download()}><Download />Download file</Button>
        {onRemove && <Button variant="ghost" size="icon" className="ml-auto" aria-label={`Remove ${proof.publicCode}`} onClick={onRemove}><Trash2 /></Button>}
      </div>
    </article>
  );
}
