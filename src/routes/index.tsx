import { createFileRoute, Link } from "@tanstack/react-router";
import { ArrowRight, EyeOff, FileCheck2, Fingerprint, Keyboard, Languages, Lock, Scale, ShieldAlert, ShieldCheck } from "lucide-react";

import { ScoreRing } from "@/components/skillproof/bits";
import { SiteHeader } from "@/components/skillproof/brand";

export const Route = createFileRoute("/")({
  head: () => ({
    meta: [
      { title: "SkillProof — hire the work, not the college" },
      {
        name: "description",
        content:
          "Candidates prove skill on a real task. Scoring is blind, cheating is caught by how the work was produced, and employers see the name only after shortlisting.",
      },
      { property: "og:title", content: "SkillProof — hire the work, not the college" },
      {
        property: "og:description",
        content: "Blind, verified skill assessments where the name is revealed last.",
      },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  }),
  component: Index,
});

const STEPS = [
  { Icon: Lock, title: "Identity is sealed", body: "Name, college and email go into a locked vault. Everything after this point sees an anonymous ID." },
  { Icon: Keyboard, title: "Real task, real process", body: "The candidate builds something. We record how it was produced: rhythm, corrections, pastes." },
  { Icon: Scale, title: "Blind scoring", body: "Automated tests give 60 points, a fixed rubric gives 40. AI suggests the rubric score; a human finalises it." },
  { Icon: EyeOff, title: "Name revealed last", body: "The employer shortlists on evidence. Only then can they open the vault for that one candidate." },
];

const SIGNALS = [
  { title: "Inhuman bursts", body: "15 or more characters typed inside one second." },
  { title: "No corrections", body: "A full answer written without a single backspace." },
  { title: "Pasted answers", body: "Half or more of the answer arriving by paste." },
  { title: "Machine-like rhythm", body: "Near-identical gaps between every keystroke." },
  { title: "Leaving the test", body: "Switching away from the test window three or more times." },
];

const DEMO = [
  {
    code: "SP-7K2M4Q", score: 95, tone: "proof" as const, outcome: "Ranked first",
    work: "8 of 8 tests, clean process, 96 corrections along the way.",
    reveal: "Revealed after shortlisting: an unranked college in a small town.",
  },
  {
    code: "SP-3XW9RD", score: 40, tone: "muted" as const, outcome: "Below the bar",
    work: "3 of 8 tests. Only the simplest cases work.",
    reveal: "Never revealed. For the record: a top national institute.",
  },
  {
    code: "SP-9BT5HV", score: 98, tone: "flag" as const, outcome: "Held for human review",
    work: "Perfect code, but 93% pasted, zero corrections, 21 characters in one second.",
    reveal: "Cannot be shortlisted until a reviewer rules on the evidence.",
  },
];

const PLAN = [
  { phase: "Weeks 1–2", title: "Sign 5 employers", body: "Local IT services firms and start-ups that already hire freshers. Offer one free role each and a named reviewer on their side." },
  { phase: "Weeks 3–6", title: "Reach 100 candidates", body: "Placement cells of 6–8 nearby colleges, plus WhatsApp groups and a weekend test day at a college lab for those without a laptop." },
  { phase: "Weeks 7–8", title: "Prove it worked", body: "Publish the bias audit and the interview-to-offer rate from shortlists, then charge per shortlisted hire." },
];

function Index() {
  return (
    <div className="min-h-screen bg-background">
      <SiteHeader />
      <main>
        <section className="relative overflow-hidden border-b border-border">
          <div className="paper-grid absolute inset-0 opacity-70" aria-hidden="true" />
          <div className="relative mx-auto grid max-w-6xl gap-10 px-4 py-14 sm:px-6 sm:py-20 lg:grid-cols-[minmax(0,1.15fr)_minmax(0,0.85fr)] lg:items-center">
            <div>
              <p className="inline-flex items-center gap-2 rounded-full border border-border bg-card px-3 py-1 text-xs font-medium text-muted-foreground">
                <span className="size-1.5 rounded-full bg-proof" /> Proof over pedigree
              </p>
              <h1 className="mt-5 text-4xl font-semibold leading-[1.05] text-balance sm:text-6xl">
                Hire the work. <span className="italic text-proof">Meet the person after.</span>
              </h1>
              <p className="mt-5 max-w-xl text-lg text-muted-foreground">
                SkillProof scores what a candidate can actually build, checks that they built it themselves, and keeps
                their name and college sealed until you have already said yes to the work.
              </p>
              <div className="mt-8 flex flex-col gap-3 sm:flex-row">
                <Link
                  to="/assess"
                  className="inline-flex h-12 items-center justify-center gap-2 rounded-lg bg-proof px-6 font-medium text-proof-foreground shadow-card transition-transform hover:-translate-y-0.5"
                >
                  Take the skill test <ArrowRight className="size-4" aria-hidden="true" />
                </Link>
                <Link
                  to="/employer"
                  className="inline-flex h-12 items-center justify-center rounded-lg border border-input bg-card px-6 font-medium transition-colors hover:bg-secondary"
                >
                  Open the employer dashboard
                </Link>
              </div>
              <p className="mt-4 flex items-center gap-2 text-sm text-muted-foreground">
                <Languages className="size-4" aria-hidden="true" /> English · हिन्दी · मराठी · தமிழ் — works on a phone
              </p>
            </div>

            <div className="relative mx-auto w-full max-w-sm">
              <div className="absolute -inset-3 -rotate-2 rounded-2xl bg-saffron/40" aria-hidden="true" />
              <div className="relative rounded-2xl border border-border bg-card p-5 shadow-card">
                <div className="flex items-center justify-between">
                  <span className="font-mono text-sm font-semibold">SP-7K2M4Q</span>
                  <span className="inline-flex items-center gap-1 rounded-full bg-primary px-2 py-0.5 text-xs font-medium text-primary-foreground">
                    <Lock className="size-3" aria-hidden="true" /> Identity sealed
                  </span>
                </div>
                <dl className="mt-4 space-y-2 text-sm">
                  <div className="grid grid-cols-[4.5rem_minmax(0,1fr)] items-center gap-2">
                    <dt className="text-muted-foreground">Name</dt>
                    <dd className="redacted h-4 w-36" aria-label="Hidden" />
                  </div>
                  <div className="grid grid-cols-[4.5rem_minmax(0,1fr)] items-center gap-2">
                    <dt className="text-muted-foreground">College</dt>
                    <dd className="redacted h-4 w-48" aria-label="Hidden" />
                  </div>
                </dl>
                <div className="mt-5 flex items-center gap-4 border-t border-dashed border-border pt-5">
                  <ScoreRing score={95} size={72} />
                  <ul className="min-w-0 space-y-1.5 text-sm">
                    <li className="flex items-center gap-2"><FileCheck2 className="size-4 shrink-0 text-proof" aria-hidden="true" /> 8 of 8 tests passed</li>
                    <li className="flex items-center gap-2"><ShieldCheck className="size-4 shrink-0 text-proof" aria-hidden="true" /> No integrity anomalies</li>
                    <li className="flex items-center gap-2"><Fingerprint className="size-4 shrink-0 text-proof" aria-hidden="true" /> Work fingerprinted</li>
                  </ul>
                </div>
              </div>
            </div>
          </div>
        </section>

        <section className="mx-auto max-w-6xl px-4 py-14 sm:px-6 sm:py-20">
          <h2 className="max-w-2xl text-3xl font-semibold text-balance sm:text-4xl">
            Same task, three candidates. The college never enters the room.
          </h2>
          <p className="mt-3 max-w-2xl text-muted-foreground">
            These three are made-up demo candidates loaded into the dashboard so you can walk the whole journey.
          </p>
          <div className="mt-8 grid gap-4 md:grid-cols-3">
            {DEMO.map((d) => (
              <article key={d.code} className="flex flex-col rounded-xl border border-border bg-card p-5 shadow-card">
                <div className="flex items-center justify-between gap-3">
                  <div className="min-w-0">
                    <p className="font-mono text-sm font-semibold">{d.code}</p>
                    <p className={d.tone === "flag" ? "mt-1 text-sm font-medium text-flag" : d.tone === "proof" ? "mt-1 text-sm font-medium text-proof" : "mt-1 text-sm font-medium text-muted-foreground"}>
                      {d.outcome}
                    </p>
                  </div>
                  <ScoreRing score={d.score} tone={d.tone} />
                </div>
                <p className="mt-4 text-sm">{d.work}</p>
                <p className="mt-auto border-t border-dashed border-border pt-3 text-sm text-muted-foreground [margin-block-start:1rem]">{d.reveal}</p>
              </article>
            ))}
          </div>
        </section>

        <section className="border-y border-border bg-card">
          <div className="mx-auto max-w-6xl px-4 py-14 sm:px-6 sm:py-20">
            <h2 className="text-3xl font-semibold sm:text-4xl">How it works</h2>
            <ol className="mt-8 grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
              {STEPS.map(({ Icon, title, body }, i) => (
                <li key={title}>
                  <div className="flex items-center gap-3">
                    <span className="flex size-10 items-center justify-center rounded-lg bg-accent text-accent-foreground"><Icon className="size-5" aria-hidden="true" /></span>
                    <span className="font-mono text-xs text-muted-foreground">0{i + 1}</span>
                  </div>
                  <h3 className="mt-4 text-xl font-semibold">{title}</h3>
                  <p className="mt-2 text-sm text-muted-foreground">{body}</p>
                </li>
              ))}
            </ol>
          </div>
        </section>

        <section className="mx-auto grid max-w-6xl gap-10 px-4 py-14 sm:px-6 sm:py-20 lg:grid-cols-2">
          <div>
            <span className="flex size-10 items-center justify-center rounded-lg bg-flag-soft text-flag"><ShieldAlert className="size-5" aria-hidden="true" /></span>
            <h2 className="mt-4 text-3xl font-semibold text-balance sm:text-4xl">Ghostwritten answers look perfect. Their history does not.</h2>
            <p className="mt-3 text-muted-foreground">
              We never keep video or audio recordings. Where an employer turns monitoring on, only alerts and a few blurred pictures are saved. We look at how the answer came into being, flag what no person
              does, and hand the evidence to a human reviewer who makes the call.
            </p>
          </div>
          <ul className="divide-y divide-border rounded-xl border border-border bg-card">
            {SIGNALS.map((s) => (
              <li key={s.title} className="grid grid-cols-[minmax(0,1fr)] gap-1 p-4 sm:grid-cols-[11rem_minmax(0,1fr)] sm:gap-4">
                <span className="font-medium">{s.title}</span>
                <span className="text-sm text-muted-foreground">{s.body}</span>
              </li>
            ))}
          </ul>
        </section>

        <section className="border-t border-border"><div className="mx-auto max-w-6xl px-4 py-14 sm:px-6"><p className="text-xs font-medium uppercase text-proof">Next chapters</p><h2 className="mt-3 text-3xl">Beyond the first shortlist.</h2><div className="mt-8 grid gap-8 md:grid-cols-3"><div><h3 className="text-xl">Voice-only roles</h3><p className="mt-3 text-sm text-muted-foreground">Future assessments for customer support and other non-technical roles, spoken in the candidate’s own language.</p></div><div><h3 className="text-xl">Rings · RP-4</h3><p className="mt-3 text-sm text-muted-foreground">Every result can be downloaded as a sealed, identity-free record file. Mapping it to the Rings format is the next step.</p></div><div><h3 className="text-xl">A local pilot</h3><p className="mt-3 text-sm text-muted-foreground">First 100 candidates and five employers in a city such as Indore or Coimbatore, with published fairness results.</p></div></div></div></section>
        <section className="border-t border-border bg-primary text-primary-foreground">
          <div className="mx-auto max-w-6xl px-4 py-14 sm:px-6 sm:py-20">
            <p className="font-mono text-xs uppercase tracking-widest text-saffron">Proposed launch plan</p>
            <h2 className="mt-3 max-w-2xl text-3xl font-semibold text-balance sm:text-4xl">First 100 candidates and 5 employers in one tier-2 city</h2>
            <div className="mt-8 grid gap-4 md:grid-cols-3">
              {PLAN.map((p) => (
                <div key={p.phase} className="rounded-xl border border-primary-foreground/15 p-5">
                  <p className="font-mono text-xs text-saffron">{p.phase}</p>
                  <h3 className="mt-2 text-xl font-semibold">{p.title}</h3>
                  <p className="mt-2 text-sm text-primary-foreground/75">{p.body}</p>
                </div>
              ))}
            </div>
          </div>
        </section>
      </main>
      <footer className="mx-auto flex max-w-6xl flex-col gap-2 px-4 py-8 text-sm text-muted-foreground sm:flex-row sm:items-center sm:justify-between sm:px-6">
        <span>SkillProof — a prototype for blind, verified hiring.</span>
        <span className="flex gap-5">
          <Link to="/candidate" className="font-medium text-foreground underline-offset-4 hover:underline">My records</Link>
          <Link to="/assess" className="font-medium text-foreground underline-offset-4 hover:underline">Take the skill test</Link>
        </span>
      </footer>
    </div>
  );
}
