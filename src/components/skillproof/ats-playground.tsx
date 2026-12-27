import { useEffect, useState, type FormEvent } from "react";
import { Copy, Play } from "lucide-react";
import { toast } from "sonner";

import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";

const PATH = "/api/public/v1/results";
const FIELDS: [string, string][] = [
  ["candidateCode", "Anonymous record ID"],
  ["taskId", "Which of your assessments"],
  ["score", "Final score out of 100"],
  ["testsPassed / testsTotal", "Automated test results"],
  ["codeFingerprint", "SHA-256 of the submitted code"],
  ["shortlisted", "Your shortlist decision"],
  ["integrityFlagged", "Whether the work needs a reviewer"],
  ["createdAt", "When the work was handed in"],
];

type Outcome = { status: number; ms: number; body: string; count: number | null };

/** Sends a real request to the results endpoint. The key stays in this tab's memory only. */
export function ATSPlayground({ suggestedKey }: { suggestedKey: string }) {
  const [key, setKey] = useState("");
  const [origin, setOrigin] = useState("");
  const [busy, setBusy] = useState(false);
  const [outcome, setOutcome] = useState<Outcome | null>(null);
  const [failed, setFailed] = useState(false);

  useEffect(() => { setOrigin(window.location.origin); }, []);
  useEffect(() => { if (suggestedKey) setKey(suggestedKey); }, [suggestedKey]);

  const curl = `curl -H "Authorization: Bearer $SKILLPROOF_KEY" ${origin}${PATH}`;

  const send = async (e: FormEvent) => {
    e.preventDefault();
    setBusy(true);
    setFailed(false);
    const started = performance.now();
    try {
      const response = await fetch(PATH, { headers: { Authorization: `Bearer ${key.trim()}` }, cache: "no-store" });
      const text = await response.text();
      let body = text;
      let count: number | null = null;
      try {
        const json: unknown = JSON.parse(text);
        body = JSON.stringify(json, null, 2);
        if (json && typeof json === "object" && "results" in json && Array.isArray(json.results)) count = json.results.length;
      } catch { /* show the raw reply */ }
      setOutcome({ status: response.status, ms: Math.round(performance.now() - started), body, count });
    } catch {
      setOutcome(null);
      setFailed(true);
    } finally {
      setBusy(false);
    }
  };

  return (
    <section className="mt-10 border-t border-border pt-6" aria-labelledby="playground-title">
      <h2 id="playground-title" className="text-xl">Test console</h2>
      <p className="mt-2 text-sm text-muted-foreground">Send a live request and see exactly what your hiring system receives. Your key is used for this request only and is never saved.</p>

      <form onSubmit={send} className="mt-5 flex flex-col gap-3 sm:flex-row">
        <Input aria-label="Connection key" type="password" autoComplete="off" spellCheck={false} placeholder="sp_…" value={key} maxLength={100} required onChange={(e) => setKey(e.target.value)} className="font-mono" />
        <Button type="submit" disabled={busy} className="shrink-0"><Play />{busy ? "Sending…" : "Send test request"}</Button>
      </form>

      <div aria-live="polite">
        {failed && <p role="alert" className="mt-4 text-sm text-flag">The request could not be sent. Check your connection and try again.</p>}
        {outcome && (
          <div className="mt-5">
            <div className="flex flex-wrap items-center gap-2 text-xs font-medium">
              <span data-testid="playground-status" className={`rounded-full px-2.5 py-1 ${outcome.status === 200 ? "bg-proof-soft text-accent-foreground" : "bg-flag-soft text-flag"}`}>
                {outcome.status === 200 ? "200 OK" : outcome.status === 401 ? "401 Key not accepted" : `${outcome.status} Unavailable`}
              </span>
              <span className="rounded-full bg-secondary px-2.5 py-1">{outcome.ms} ms</span>
              {outcome.count !== null && <span className="rounded-full bg-secondary px-2.5 py-1">{outcome.count} {outcome.count === 1 ? "result" : "results"}</span>}
            </div>
            {outcome.status === 401 && <p className="mt-3 text-sm text-muted-foreground">This key is wrong or has been revoked. Create a new key above and try again.</p>}
            {outcome.count === 0 && <p className="mt-3 text-sm text-muted-foreground">No results yet. They appear once candidates complete assessments you created.</p>}
            <pre data-testid="playground-response" tabIndex={0} aria-label="Response" className="mt-3 max-h-96 overflow-auto rounded-lg border border-border bg-card p-4 font-mono text-xs leading-relaxed">{outcome.body}</pre>
          </div>
        )}
      </div>

      <h3 className="mt-8 text-base font-medium">What is sent</h3>
      <dl className="mt-3 grid gap-x-6 gap-y-2 text-sm sm:grid-cols-2">
        {FIELDS.map(([name, meaning]) => (
          <div key={name} className="min-w-0">
            <dt className="break-all font-mono text-xs">{name}</dt>
            <dd className="text-muted-foreground">{meaning}</dd>
          </div>
        ))}
      </dl>
      <p className="mt-4 text-sm text-muted-foreground">Never sent: name, email, college, the code itself, or camera pictures.</p>

      <h3 className="mt-8 text-base font-medium">Run it from a terminal</h3>
      <pre className="mt-3 overflow-x-auto rounded-lg border border-border bg-card p-4 font-mono text-xs">{curl}</pre>
      <Button variant="outline" size="sm" className="mt-3" onClick={async () => { try { await navigator.clipboard.writeText(curl); toast.success("Command copied"); } catch { toast.error("Could not copy. Select the command and copy it."); } }}><Copy />Copy command</Button>
      <p className="mt-2 text-xs text-muted-foreground">Set SKILLPROOF_KEY to your key first. Returns your latest 100 results.</p>
    </section>
  );
}
