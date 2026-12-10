import { useEffect, useRef, useState, type FormEvent, type ChangeEvent } from "react";
import { Link } from "@tanstack/react-router";
import { ArrowRight, Check, CircleCheck, CircleX, Clock3, Code2, Copy, FileCheck2, Languages, Loader2, Lock, Play, ShieldCheck, Volume2, Square } from "lucide-react";
import { toast } from "sonner";

import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { LANGUAGE_NAMES, SPEECH_LOCALES, STRINGS } from "@/lib/i18n";
import type { TelemetryEvent } from "@/lib/integrity";
import { runTests } from "@/lib/run-tests";
import { submitAssessment } from "@/lib/skillproof.functions";
import { LANGUAGES, submitInputSchema, type Language } from "@/lib/skillproof.schemas";
import { ROLE_TITLE, STARTER_CODE, TESTS, type TestResult } from "@/lib/task";

export function CandidateAssessment() {
  const [language, setLanguage] = useState<Language>("en");
  const s = STRINGS[language];
  const [stage, setStage] = useState<"details" | "task" | "done">("details");
  const [details, setDetails] = useState({ fullName: "", college: "", email: "", tier: 3 });
  const [code, setCode] = useState(STARTER_CODE);
  const [explanation, setExplanation] = useState("");
  const [results, setResults] = useState<TestResult[] | null>(null);
  const [busy, setBusy] = useState<"run" | "submit" | null>(null);
  const [error, setError] = useState("");
  const [elapsed, setElapsed] = useState(0);
  const [speaking, setSpeaking] = useState(false);
  const [proof, setProof] = useState<{ publicCode: string; finalScore: number } | null>(null);
  const [counts, setCounts] = useState({ key: 0, del: 0, paste: 0, blur: 0 });
  const started = useRef(0);
  const events = useRef<TelemetryEvent[]>([]);
  const inFlight = useRef(false);
  const locked = busy !== null;

  function record(k: TelemetryEvent["k"], n?: number) {
    if (events.current.length >= 7999 || inFlight.current) return;
    events.current.push({ t: Math.round(performance.now() - started.current), k, ...(n === undefined ? {} : { n }) });
    if (k === "key" || k === "del" || k === "paste" || k === "blur") {
      setCounts((c) => ({ ...c, [k]: c[k] + (k === "key" ? n ?? 1 : 1) }));
    }
  }

  useEffect(() => {
    if (stage !== "task") return;
    const timer = window.setInterval(() => setElapsed(Math.floor((performance.now() - started.current) / 1000)), 1000);
    const blur = () => record("blur");
    const focus = () => record("focus");
    const leave = (e: BeforeUnloadEvent) => { e.preventDefault(); e.returnValue = ""; };
    window.addEventListener("blur", blur);
    window.addEventListener("focus", focus);
    window.addEventListener("beforeunload", leave);
    return () => {
      window.clearInterval(timer);
      window.removeEventListener("blur", blur);
      window.removeEventListener("focus", focus);
      window.removeEventListener("beforeunload", leave);
    };
  }, [stage]);

  useEffect(() => {
    if ("speechSynthesis" in window) window.speechSynthesis.cancel();
    setSpeaking(false);
    return () => { if ("speechSynthesis" in window) window.speechSynthesis.cancel(); };
  }, [language, stage]);

  function start(e: FormEvent) {
    e.preventDefault();
    const parsed = submitInputSchema.safeParse({ ...details, language, code, explanation, events: [], testResults: [] });
    if (!parsed.success) { setError(parsed.error.issues[0]?.message ?? "Check your details."); return; }
    setError("");
    started.current = performance.now();
    setStage("task");
  }

  function changeText(e: ChangeEvent<HTMLTextAreaElement>, previous: string, update: (value: string) => void) {
    const value = e.target.value;
    const inputType = (e.nativeEvent as InputEvent).inputType ?? "";
    if (inputType.startsWith("delete") || value.length < previous.length) record("del");
    else if (inputType !== "insertFromPaste") record("key", Math.max(1, value.length - previous.length));
    update(value);
  }

  function listen() {
    if (!("speechSynthesis" in window)) { toast.error("Your browser does not support reading aloud."); return; }
    window.speechSynthesis.cancel();
    if (speaking) { setSpeaking(false); return; }
    const utterance = new SpeechSynthesisUtterance([s.taskTitle, s.taskBrief, ...s.rules].join(". "));
    utterance.lang = SPEECH_LOCALES[language];
    utterance.onend = () => setSpeaking(false);
    utterance.onerror = () => { setSpeaking(false); toast.error("Reading aloud is unavailable for this language on your device."); };
    setSpeaking(true);
    window.speechSynthesis.speak(utterance);
  }

  async function execute(submit = false) {
    if (inFlight.current || busy) return;
    setError("");
    setBusy(submit ? "submit" : "run");
    try {
      const next = await runTests(code);
      setResults(next);
      record("run", next.filter((r) => r.passed).length);
      if (submit) {
        const data = submitInputSchema.parse({ ...details, language, code, explanation, events: events.current, testResults: next.map(({ id, passed }) => ({ id, passed })) });
        inFlight.current = true;
        const saved = await submitAssessment({ data });
        setProof(saved);
        setStage("done");
      }
    } catch {
      setError(submit ? "Your work could not be submitted. Your answer is still here; please try again." : "The tests could not run. Please try again.");
    } finally {
      inFlight.current = false;
      setBusy(null);
    }
  }

  return (
    <main className="mx-auto max-w-6xl px-4 py-8 sm:px-6 sm:py-10">
      <div className="flex flex-wrap items-center justify-between gap-4 border-b border-border pb-5">
        <div className="flex items-center gap-2 text-sm text-muted-foreground"><Code2 className="size-4 text-proof" /> Candidate assessment <span aria-hidden="true">/</span> <span>{ROLE_TITLE}</span></div>
        <label className="flex items-center gap-2 text-sm"><Languages className="size-4 text-muted-foreground" /><span className="sr-only">Assessment language</span><select aria-label="Assessment language" value={language} disabled={locked} onChange={(e) => { const next = LANGUAGES.find((l) => l === e.target.value); if (next) setLanguage(next); }} className="h-9 max-w-40 rounded-md border border-input bg-background px-3 text-foreground">{LANGUAGES.map((l) => <option key={l} value={l}>{LANGUAGE_NAMES[l]}</option>)}</select></label>
      </div>
      <ol className="mt-6 flex flex-wrap gap-x-8 gap-y-3 text-xs font-medium text-muted-foreground" aria-label="Assessment progress">
        {["Your details", "The challenge", "Your proof"].map((label, i) => { const current = stage === "details" ? 0 : stage === "task" ? 1 : 2; return <li key={label} aria-current={i === current ? "step" : undefined} className={`flex items-center gap-2 ${i <= current ? "text-proof" : ""}`}><span className={`flex size-6 items-center justify-center rounded-full border ${i <= current ? "border-proof bg-proof-soft" : "border-border"}`}>{i < current ? <Check className="size-3" /> : i + 1}</span>{label}</li>; })}
      </ol>

      {stage === "details" && <div className="grid gap-10 py-10 lg:grid-cols-[1fr_1fr] lg:gap-20">
        <section>
          <p className="text-sm font-medium text-proof">SkillProof · Proof over pedigree</p>
          <h1 className="mt-4 max-w-lg text-4xl font-semibold leading-tight sm:text-5xl">{s.introTitle}<span className="text-proof">.</span></h1>
          <p className="mt-5 max-w-md text-lg leading-relaxed text-muted-foreground">{s.introBody}</p>
          <div className="mt-8 flex flex-wrap gap-5 text-sm"><span className="flex items-center gap-2"><Clock3 className="size-4 text-proof" /> About 20 minutes</span><span className="flex items-center gap-2"><Code2 className="size-4 text-proof" /> JavaScript</span><span className="flex items-center gap-2"><FileCheck2 className="size-4 text-proof" /> 8 test cases</span></div>
          <div className="mt-10 border-t border-border pt-6"><Lock className="size-7 text-proof" /><h2 className="mt-3 text-xl font-semibold">Your work speaks first</h2><p className="mt-2 max-w-md text-sm leading-relaxed text-muted-foreground">{s.sealedNote}</p></div>
        </section>
        <form onSubmit={start} className="space-y-5">
          <h2 className="text-2xl font-semibold">Your details</h2>
          <label className="block space-y-2 text-sm font-medium"><span>{s.name}</span><Input required minLength={2} maxLength={120} autoComplete="name" value={details.fullName} onChange={(e) => setDetails({ ...details, fullName: e.target.value })} className="h-11 bg-card" /></label>
          <label className="block space-y-2 text-sm font-medium"><span>{s.college}</span><Input required minLength={2} maxLength={160} value={details.college} onChange={(e) => setDetails({ ...details, college: e.target.value })} className="h-11 bg-card" /></label>
          <label className="block space-y-2 text-sm font-medium"><span>{s.tier}</span><select value={details.tier} onChange={(e) => setDetails({ ...details, tier: Number(e.target.value) })} className="h-11 w-full rounded-md border border-input bg-card px-3 text-sm">{s.tiers.map((tier, i) => <option value={i + 1} key={tier}>{tier}</option>)}</select></label>
          <label className="block space-y-2 text-sm font-medium"><span>{s.email}</span><Input type="email" maxLength={200} autoComplete="email" value={details.email} onChange={(e) => setDetails({ ...details, email: e.target.value })} className="h-11 bg-card" /></label>
          <p className="flex items-start gap-2 text-xs leading-relaxed text-muted-foreground"><ShieldCheck className="mt-0.5 size-4 shrink-0 text-proof" />{s.watchBody}</p>
          {error && <p role="alert" className="text-sm text-destructive">{error}</p>}
          <Button size="lg" className="h-auto min-h-11 w-full whitespace-normal py-3" type="submit"><Lock />{s.start}<ArrowRight /></Button>
        </form>
      </div>}

      {stage === "task" && <>
        <div className="mt-8 flex flex-wrap items-center justify-between gap-4"><h1 className="text-3xl font-semibold">{s.taskTitle}</h1><span className="flex items-center gap-2 font-mono text-sm text-muted-foreground"><Clock3 className="size-4" />{Math.floor(elapsed / 60).toString().padStart(2, "0")}:{(elapsed % 60).toString().padStart(2, "0")}</span></div>
        <div className="mt-6 grid gap-8 lg:grid-cols-[minmax(0,0.8fr)_minmax(0,1.2fr)]">
          <section className="min-w-0">
            <div className="flex items-center justify-between gap-3"><h2 className="text-xl font-semibold">The brief</h2><Button variant="outline" size="sm" onClick={listen}>{speaking ? <Square /> : <Volume2 />}{speaking ? s.stop : s.listen}</Button></div>
            <p className="mt-4 text-sm leading-relaxed text-muted-foreground">{s.taskBrief}</p>
            <ol className="mt-5 space-y-3 text-sm leading-relaxed">{s.rules.map((rule, i) => <li key={rule} className="flex gap-3"><span className="font-mono text-proof">0{i + 1}</span><span>{rule}</span></li>)}</ol>
            <h3 className="mt-6 font-sans text-sm font-medium">{s.example}</h3><pre className="mt-2 overflow-x-auto rounded-md bg-secondary p-4 font-mono text-xs leading-6">{'[\n  { customer: "Meera", total: 125.5, orders: 2 },\n  { customer: "Dev", total: 50, orders: 1 }\n]'}</pre>
            <div className="mt-6 border-t border-border pt-5"><h3 className="flex items-center gap-2 font-sans text-sm font-medium"><ShieldCheck className="size-4 text-proof" />{s.watchTitle}</h3><p className="mt-2 text-xs leading-relaxed text-muted-foreground">{s.watchBody}</p><dl className="mt-4 grid grid-cols-2 gap-4">{([[s.keystrokes, counts.key], [s.corrections, counts.del], [s.pastes, counts.paste], [s.leftWindow, counts.blur]] as const).map(([label, value]) => <div key={label}><dt className="text-xs text-muted-foreground">{label}</dt><dd className="mt-1 font-mono text-lg">{value}</dd></div>)}</dl></div>
          </section>
          <section className="min-w-0">
            <div className="overflow-hidden rounded-md border border-border bg-code text-code-foreground"><div className="flex h-11 items-center justify-between border-b border-code-foreground/15 px-4 text-xs"><label htmlFor="candidate-code" className="flex items-center gap-2"><Code2 className="size-4" />{s.yourCode}</label><span className="font-mono">solution.js</span></div><textarea id="candidate-code" value={code} maxLength={20000} disabled={locked} spellCheck={false} autoCapitalize="off" autoCorrect="off" onChange={(e) => { changeText(e, code, setCode); setResults(null); }} onPaste={(e) => record("paste", e.clipboardData.getData("text").length)} className="block min-h-80 w-full resize-y bg-code p-4 font-mono text-sm leading-6 text-code-foreground outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-ring" /></div>
            <div className="mt-3 flex flex-wrap items-center justify-between gap-3"><span aria-live="polite" className="text-xs text-muted-foreground">{results ? s.testsPassed(results.filter((r) => r.passed).length, TESTS.length) : "Ready to test"}</span><Button variant="outline" onClick={() => void execute()} disabled={locked}>{busy === "run" ? <Loader2 className="animate-spin" /> : <Play />}{s.runTests}</Button></div>
            {results && <ul className="mt-4 divide-y divide-border border-y border-border">{TESTS.map((test) => { const result = results.find((r) => r.id === test.id); return <li key={test.id} className="flex items-start gap-2 py-2.5 text-xs">{result?.passed ? <CircleCheck className="size-4 shrink-0 text-proof" /> : <CircleX className="size-4 shrink-0 text-destructive" />}<div><span>{test.name}</span><span className="sr-only">{result?.passed ? " — passed" : " — failed"}</span>{result?.error && <p className="mt-1 break-all font-mono text-muted-foreground">{result.error}</p>}</div></li>; })}</ul>}
            <label className="mt-6 block space-y-2 text-sm font-medium"><span>{s.explain}</span><Textarea disabled={locked} value={explanation} maxLength={1000} onChange={(e) => changeText(e, explanation, setExplanation)} onPaste={(e) => record("paste", e.clipboardData.getData("text").length)} placeholder={s.explainHint} className="min-h-24 bg-card" /></label>
            {error && <p role="alert" className="mt-4 text-sm text-destructive">{error}</p>}
            <div className="mt-6 border-t border-border pt-5"><Button className="h-auto min-h-11 w-full whitespace-normal py-3" onClick={() => void execute(true)} disabled={locked || !code.trim()}>{busy === "submit" ? <Loader2 className="animate-spin" /> : <FileCheck2 />}{busy === "submit" ? s.submitting : s.submit}<ArrowRight /></Button></div>
          </section>
        </div>
      </>}

      {stage === "done" && proof && <section className="mx-auto max-w-xl py-14 text-center"><CircleCheck className="mx-auto size-14 text-proof" /><h1 className="mt-6 text-4xl font-semibold">{s.doneTitle}</h1><p className="mt-4 leading-relaxed text-muted-foreground">{s.doneBody}</p><p className="mt-8 font-mono text-2xl font-semibold">{proof.publicCode}</p><p className="mt-2 text-sm text-muted-foreground">{results && s.testsPassed(results.filter((r) => r.passed).length, TESTS.length)} · Initial score {proof.finalScore}/100</p><div className="mt-8 flex flex-wrap justify-center gap-3"><Button asChild><Link to="/proof/$code" params={{ code: proof.publicCode }}><FileCheck2 />{s.viewProof}</Link></Button><Button variant="outline" onClick={async () => { try { await navigator.clipboard.writeText(`${window.location.origin}/proof/${proof.publicCode}`); toast.success(s.copied); } catch { toast.error("Could not copy the link. Open your proof record and copy its address."); } }}><Copy />{s.copyLink}</Button></div></section>}
    </main>
  );
}
