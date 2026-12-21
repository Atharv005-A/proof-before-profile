import { queryOptions, useSuspenseQuery } from "@tanstack/react-query";
import { createFileRoute, Link, notFound, useRouter, type ErrorComponentProps } from "@tanstack/react-router";
import { CircleCheck, CircleX, Fingerprint, Lock, ShieldAlert, ShieldCheck } from "lucide-react";

import { ProofVerifier } from "@/components/skillproof/proof-verifier";
import { WorkRecordCard } from "@/components/skillproof/work-record";
import { ScoreRing, formatDuration } from "@/components/skillproof/bits";
import { SiteHeader } from "@/components/skillproof/brand";
import { getProof } from "@/lib/skillproof.functions";
import { ROLE_TITLE, TESTS } from "@/lib/task";

const proofQuery = (code: string) =>
  queryOptions({
    queryKey: ["proof", code],
    queryFn: async () => {
      const proof = await getProof({ data: { code } });
      if (!proof) throw notFound();
      return proof;
    },
  });

export const Route = createFileRoute("/proof/$code")({
  loader: ({ context, params }) => {
    if (!/^SP-[A-Z0-9]{6}$/.test(params.code)) throw notFound();
    return context.queryClient.ensureQueryData(proofQuery(params.code));
  },
  head: ({ params }) => ({
    meta: [
      { title: `Proof of work ${params.code} — SkillProof` },
      { name: "description", content: "An anonymous, verifiable record of a completed SkillProof task." },
      { property: "og:title", content: `Proof of work ${params.code} — SkillProof` },
      { property: "og:description", content: "An anonymous, verifiable record of a completed SkillProof task." },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
      { name: "robots", content: "noindex" },
    ],
  }),
  component: ProofPage,
  notFoundComponent: ProofMissing,
  errorComponent: ProofError,
});

function Shell({ children }: { children: React.ReactNode }) {
  return (
    <div className="min-h-screen bg-background">
      <SiteHeader />
      <main className="mx-auto max-w-2xl px-4 py-10 sm:px-6">{children}</main>
    </div>
  );
}

function ProofMissing() {
  return (
    <Shell>
      <h1 className="text-3xl font-semibold">No record with that ID</h1>
      <p className="mt-2 text-muted-foreground">Check the link, or take the test to create your own record.</p>
      <Link to="/assess" className="mt-6 inline-flex h-10 items-center rounded-lg bg-primary px-4 text-sm font-medium text-primary-foreground">Take the skill test</Link>
    </Shell>
  );
}

function ProofError({ reset }: ErrorComponentProps) {
  const router = useRouter();
  return (
    <Shell>
      <h1 className="text-3xl font-semibold">This record didn't load</h1>
      <button
        onClick={() => { void router.invalidate(); reset(); }}
        className="mt-6 inline-flex h-10 items-center rounded-lg bg-primary px-4 text-sm font-medium text-primary-foreground"
      >
        Try again
      </button>
    </Shell>
  );
}

function ProofPage() {
  const { code } = Route.useParams();
  const { data: proof } = useSuspenseQuery(proofQuery(code));
  const held = proof.integrityFlagged && proof.reviewDecision === "none";
  const confirmed = proof.reviewDecision === "confirmed";
  const date = new Date(proof.createdAt).toLocaleDateString("en-IN", { day: "numeric", month: "long", year: "numeric" });

  return (
    <Shell>
      <article className="overflow-hidden rounded-2xl border border-border bg-card shadow-card">
        <header className="border-b border-dashed border-border p-6">
          <p className="font-mono text-xs uppercase tracking-widest text-muted-foreground">Proof-of-work record</p>
          <div className="mt-3 grid grid-cols-[minmax(0,1fr)_auto] items-center gap-4">
            <div className="min-w-0">
              <h1 className="font-mono text-3xl font-semibold tracking-tight">{proof.publicCode}</h1>
              <p className="mt-1 text-sm text-muted-foreground">{proof.taskTitle} task · {date}</p>
            </div>
            <ScoreRing score={proof.finalScore} size={84} tone={confirmed ? "muted" : held ? "flag" : "proof"} />
          </div>
          {proof.isSynthetic && (
            <p className="mt-4 inline-block rounded-full bg-secondary px-2.5 py-0.5 text-xs font-medium text-muted-foreground">Demo candidate — made-up data</p>
          )}
        </header>

        <section className="grid gap-4 p-6 sm:grid-cols-3">
          <Fact label="Automated tests" value={`${proof.testsPassed} / ${proof.testsTotal}`} />
          <Fact label="Rubric" value={proof.rubricScore === null ? "Awaiting review" : `${proof.rubricScore} / 40`} note={proof.humanReviewed ? "Finalised by a reviewer" : "AI suggestion, not yet finalised"} />
          <Fact label="Time taken" value={formatDuration(proof.durationSec)} />
        </section>

        <section className="border-t border-border p-6">
          <h2 className="text-lg font-semibold">Integrity</h2>
          {confirmed ? (
            <p className="mt-2 flex items-start gap-2 text-sm text-destructive"><ShieldAlert className="mt-0.5 size-4 shrink-0" aria-hidden="true" /> A reviewer confirmed this work was not produced by the candidate alone.</p>
          ) : held ? (
            <p className="mt-2 flex items-start gap-2 text-sm text-flag"><ShieldAlert className="mt-0.5 size-4 shrink-0" aria-hidden="true" /> Unusual working patterns were detected. This record is on hold until a reviewer decides.</p>
          ) : (
            <p className="mt-2 flex items-start gap-2 text-sm text-proof"><ShieldCheck className="mt-0.5 size-4 shrink-0" aria-hidden="true" /> {proof.integrityFlagged ? "A reviewer examined the flagged patterns and cleared this work." : "No anomalies in how this work was produced."}</p>
          )}
        </section>

        <section className="border-t border-border p-6">
          <h2 className="text-lg font-semibold">Test results</h2>
          <ul className="mt-3 space-y-2 text-sm">
            {proof.tests.map((t) => {
              const passed = proof.testResults.find((r) => r.id === t.id)?.passed === true;
              return (
                <li key={t.id} className="flex items-start gap-2">
                  {passed ? <CircleCheck className="mt-0.5 size-4 shrink-0 text-proof" aria-hidden="true" /> : <CircleX className="mt-0.5 size-4 shrink-0 text-muted-foreground" aria-hidden="true" />}
                  <span className={passed ? "" : "text-muted-foreground"}>{t.name}<span className="sr-only">{passed ? " — passed" : " — failed"}</span></span>
                </li>
              );
            })}
          </ul>
        </section>

        <footer className="space-y-3 border-t border-border bg-secondary/50 p-6 text-sm">
          <p className="flex items-start gap-2"><Lock className="mt-0.5 size-4 shrink-0" aria-hidden="true" /> The candidate's name and college are sealed and are not part of this record.</p>
          <div className="flex items-start gap-2">
            <Fingerprint className="mt-0.5 size-4 shrink-0" aria-hidden="true" />
            <div className="min-w-0">
              <p>Fingerprint of the submitted code (SHA-256)</p>
              <p className="mt-1 break-all font-mono text-xs text-muted-foreground">{proof.contentHash}</p>
            </div>
          </div>
        </footer>
      </article>
      <WorkRecordCard proof={proof} />
      <ProofVerifier hash={proof.contentHash}/>
    </Shell>
  );
}

function Fact({ label, value, note }: { label: string; value: string; note?: string }) {
  return (
    <div>
      <p className="text-xs uppercase tracking-wide text-muted-foreground">{label}</p>
      <p className="mt-1 font-mono text-xl font-semibold">{value}</p>
      {note && <p className="mt-1 text-xs text-muted-foreground">{note}</p>}
    </div>
  );
}
