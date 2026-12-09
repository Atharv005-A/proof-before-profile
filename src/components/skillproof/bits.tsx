import { CircleCheck, CircleX, Clock, ShieldAlert, ShieldCheck, ShieldX } from "lucide-react";

import type { CandidateStatus } from "@/lib/scoring";
import { cn } from "@/lib/utils";

const STATUS: Record<CandidateStatus, { label: string; className: string; Icon: typeof Clock }> = {
  eligible: { label: "Meets the bar", className: "bg-proof-soft text-accent-foreground", Icon: CircleCheck },
  held: { label: "Held for review", className: "bg-flag-soft text-flag", Icon: ShieldAlert },
  below_bar: { label: "Below the bar", className: "bg-muted text-muted-foreground", Icon: CircleX },
  disqualified: { label: "Disqualified", className: "bg-destructive/10 text-destructive", Icon: ShieldX },
};

export function StatusBadge({ status, className }: { status: CandidateStatus; className?: string }) {
  const { label, className: tone, Icon } = STATUS[status];
  return (
    <span className={cn("inline-flex items-center gap-1 rounded-full px-2 py-0.5 text-xs font-medium", tone, className)}>
      <Icon className="size-3.5" aria-hidden="true" />
      {label}
    </span>
  );
}

export function IntegrityBadge({ flagged, decision }: { flagged: boolean; decision: "none" | "cleared" | "confirmed" }) {
  if (!flagged)
    return (
      <span className="inline-flex items-center gap-1 text-xs font-medium text-proof">
        <ShieldCheck className="size-3.5" aria-hidden="true" /> No anomalies
      </span>
    );
  const text = decision === "cleared" ? "Flag cleared by reviewer" : decision === "confirmed" ? "Misconduct confirmed" : "Flagged";
  return (
    <span className={cn("inline-flex items-center gap-1 text-xs font-medium", decision === "cleared" ? "text-proof" : "text-flag")}>
      <ShieldAlert className="size-3.5" aria-hidden="true" /> {text}
    </span>
  );
}

export function ScoreRing({ score, size = 56, tone = "proof" }: { score: number; size?: number; tone?: "proof" | "flag" | "muted" }) {
  const r = 24;
  const c = 2 * Math.PI * r;
  const stroke = tone === "proof" ? "stroke-proof" : tone === "flag" ? "stroke-flag" : "stroke-muted-foreground";
  return (
    <div className="relative shrink-0" style={{ width: size, height: size }} role="img" aria-label={`Score ${score} out of 100`}>
      <svg viewBox="0 0 56 56" className="size-full -rotate-90">
        <circle cx="28" cy="28" r={r} fill="none" strokeWidth="5" className="stroke-border" />
        <circle
          cx="28" cy="28" r={r} fill="none" strokeWidth="5" strokeLinecap="round"
          className={stroke}
          strokeDasharray={c}
          strokeDashoffset={c * (1 - Math.max(0, Math.min(100, score)) / 100)}
        />
      </svg>
      <span className="absolute inset-0 flex items-center justify-center font-mono text-sm font-semibold tabular-nums">{score}</span>
    </div>
  );
}

export function formatDuration(sec: number): string {
  const m = Math.floor(sec / 60);
  const s = sec % 60;
  return `${m}:${String(s).padStart(2, "0")}`;
}
