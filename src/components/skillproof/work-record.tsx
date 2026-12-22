import { useEffect, useState } from "react";
import { Download, FileCheck2 } from "lucide-react";

import { Button } from "@/components/ui/button";
import { buildWorkRecord, checkWorkRecord, type RecordCheck, type RecordSource, type WorkRecord } from "@/lib/work-record";

const MESSAGES: Record<RecordCheck, string> = {
  match: "Match — this file is identical to the current record.",
  mismatch: "No match — this file was changed, or the record has been reviewed since it was downloaded.",
  "other-record": "This file belongs to a different record.",
  invalid: "This is not a SkillProof record file.",
};

export function WorkRecordCard({ proof }: { proof: RecordSource }) {
  const [record, setRecord] = useState<WorkRecord | null>(null);
  const [error, setError] = useState("");
  const [result, setResult] = useState<RecordCheck | null>(null);

  useEffect(() => {
    let live = true;
    setRecord(null);
    setResult(null);
    setError("");
    void buildWorkRecord(proof).then((r) => { if (live) setRecord(r); }).catch(() => { if (live) setError("Could not prepare the record. Reload this page and try again."); });
    return () => { live = false; };
  }, [proof]);

  const download = () => {
    if (!record) return;
    const url = URL.createObjectURL(new Blob([JSON.stringify(record, null, 2)], { type: "application/json" }));
    const a = document.createElement("a");
    a.href = url;
    a.download = `skillproof-${proof.publicCode}.json`;
    a.click();
    URL.revokeObjectURL(url);
  };

  return (
    <section className="mt-8 rounded-2xl border border-border bg-card p-6 shadow-card">
      <h2 className="text-xl">Portable proof-of-work record</h2>
      <p className="mt-2 text-sm text-muted-foreground">
        One file holding the task, test results, score, integrity status and code fingerprint — never the name or college.
        Check this file against the current proof here to spot changed scores or results.
      </p>
      <p className="mt-3 text-xs text-muted-foreground">SkillProof format v1 — not a Rings integration or a signed credential. The seal checks content, not who authored the work.</p>
      {error && <p role="alert" className="mt-3 text-sm text-flag">{error}</p>}
      <p className="mt-4 text-xs uppercase tracking-wide text-muted-foreground">Record seal (SHA-256)</p>
      <p data-testid="record-seal" className="mt-1 break-all font-mono text-xs">{record ? record.digest.value : "Calculating…"}</p>
      <div className="mt-4 flex flex-wrap items-center gap-3">
        <Button disabled={!record} onClick={download}><Download />Download record</Button>
        <label className="inline-flex h-9 cursor-pointer items-center gap-2 rounded-md border border-input bg-background px-4 text-sm font-medium hover:bg-secondary">
          <FileCheck2 className="size-4" aria-hidden="true" />Check a record file
          <input
            type="file"
            accept="application/json,.json"
            className="sr-only"
            onChange={async (e) => {
              const file = e.target.files?.[0];
              e.target.value = "";
              if (!file) return;
              try {
                setResult(file.size > 200_000 ? "invalid" : await checkWorkRecord(await file.text(), proof));
              } catch {
                setError("Could not read this file. Please try again.");
              }
            }}
          />
        </label>
      </div>
      {result && <p role="status" className={`mt-3 text-sm ${result === "match" ? "text-proof" : "text-flag"}`}>{MESSAGES[result]}</p>}
    </section>
  );
}
