// Process-based integrity: judges how the answer was produced, never who produced it.
export type TelemetryKind = "key" | "del" | "paste" | "blur" | "focus" | "run";
export type TelemetryEvent = { t: number; k: TelemetryKind; n?: number | undefined };

export type IntegrityFlag = {
  id: "inhuman-burst" | "no-revisions" | "paste-heavy" | "large-paste" | "uniform-cadence" | "focus-loss" | "evaluation-review" | "proctoring-review";
  severity: "high" | "medium";
  title: string;
  detail: string;
};
export type IntegrityMetrics = {
  durationSec: number;
  keystrokes: number;
  backspaces: number;
  pastes: number;
  pastedChars: number;
  pastedShare: number;
  peakCps: number;
  iatCv: number | null;
  focusLosses: number;
  finalLength: number;
};
export type TimelineEntry = {
  t: number;
  kind: "start" | "paste" | "blur" | "focus" | "run" | "burst" | "submit" | "proctor";
  label: string;
};
export type Integrity = {
  flagged: boolean;
  metrics: IntegrityMetrics;
  flags: IntegrityFlag[];
  cadence: number[];
  timeline: TimelineEntry[];
};

export const BURST_CPS = 15; // characters typed within one second
export const MIN_CHARS_FOR_REVISION_CHECK = 150;
export const PASTE_SHARE_LIMIT = 0.5;
export const LARGE_PASTE_CHARS = 40;
export const UNIFORM_CV_LIMIT = 0.25;
export const FOCUS_LOSS_LIMIT = 3;
const CADENCE_BUCKETS = 24;

export function analyzeIntegrity(
  rawEvents: TelemetryEvent[],
  finalLength: number,
  testsTotal: number,
): Integrity {
  const events = [...rawEvents].sort((a, b) => a.t - b.t);
  const durationMs = events.at(-1)?.t ?? 0;
  const keys = events.filter((e) => e.k === "key");
  const pasteEvents = events.filter((e) => e.k === "paste" && (e.n ?? 0) > 0);
  const keystrokes = keys.reduce((s, e) => s + (e.n ?? 1), 0);
  const backspaces = events.filter((e) => e.k === "del").length;
  const pastedChars = pasteEvents.reduce((s, e) => s + (e.n ?? 0), 0);
  const inserted = keystrokes + pastedChars;
  const pastedShare = inserted > 0 ? pastedChars / inserted : 0;
  const focusLosses = events.filter((e) => e.k === "blur").length;
  const largestPaste = pasteEvents.reduce((m, e) => Math.max(m, e.n ?? 0), 0);

  // Peak characters typed (not pasted) inside any one-second window.
  let peakCps = 0;
  let peakAt = 0;
  let windowSum = 0;
  let start = 0;
  keys.forEach((e, i) => {
    windowSum += e.n ?? 1;
    while (start < i && e.t - (keys[start]?.t ?? e.t) >= 1000) {
      windowSum -= keys[start]?.n ?? 1;
      start += 1;
    }
    if (windowSum > peakCps) {
      peakCps = windowSum;
      peakAt = e.t;
    }
  });

  // Rhythm: variation of gaps between keystrokes inside typing runs (pauses over 5s excluded).
  const gaps: number[] = [];
  for (let i = 1; i < keys.length; i++) {
    const gap = (keys[i]?.t ?? 0) - (keys[i - 1]?.t ?? 0);
    if (gap <= 5000) gaps.push(gap);
  }
  let iatCv: number | null = null;
  if (gaps.length >= 30) {
    const mean = gaps.reduce((s, g) => s + g, 0) / gaps.length;
    const variance = gaps.reduce((s, g) => s + (g - mean) ** 2, 0) / gaps.length;
    iatCv = mean > 0 ? Math.round((Math.sqrt(variance) / mean) * 100) / 100 : 0;
  }

  const flags: IntegrityFlag[] = [];
  if (pastedShare >= PASTE_SHARE_LIMIT) {
    flags.push({
      id: "paste-heavy",
      severity: "high",
      title: "Most of the answer was pasted",
      detail: `${Math.round(pastedShare * 100)}% of what was entered arrived by paste (${pastedChars} characters).`,
    });
  } else if (largestPaste >= LARGE_PASTE_CHARS) {
    flags.push({
      id: "large-paste",
      severity: "medium",
      title: "Large paste",
      detail: `A single paste of ${largestPaste} characters.`,
    });
  }
  if (peakCps >= BURST_CPS) {
    flags.push({
      id: "inhuman-burst",
      severity: "high",
      title: "Inhuman typing burst",
      detail: `${peakCps} characters typed within one second. Fast human typing peaks near 12 to 14.`,
    });
  }
  if (backspaces === 0 && inserted >= MIN_CHARS_FOR_REVISION_CHECK) {
    flags.push({
      id: "no-revisions",
      severity: "high",
      title: "No corrections at all",
      detail: "Zero backspaces or deletions across the whole session.",
    });
  }
  if (iatCv !== null && iatCv < UNIFORM_CV_LIMIT) {
    flags.push({
      id: "uniform-cadence",
      severity: "medium",
      title: "Machine-like rhythm",
      detail: `Gaps between keystrokes were almost identical (variation ${iatCv}; people usually exceed 0.6).`,
    });
  }
  if (focusLosses >= FOCUS_LOSS_LIMIT) {
    flags.push({
      id: "focus-loss",
      severity: "medium",
      title: "Left the test window repeatedly",
      detail: `The test window lost focus ${focusLosses} times.`,
    });
  }
  const high = flags.filter((f) => f.severity === "high").length;
  const medium = flags.length - high;

  const cadence = Array.from({ length: CADENCE_BUCKETS }, () => 0);
  const bucketMs = Math.max(1, durationMs / CADENCE_BUCKETS);
  for (const e of events) {
    if (e.k !== "key" && e.k !== "paste") continue;
    const idx = Math.min(CADENCE_BUCKETS - 1, Math.floor(e.t / bucketMs));
    cadence[idx] = (cadence[idx] ?? 0) + (e.n ?? 1);
  }

  const sec = (ms: number) => Math.round(ms / 1000);
  const timeline: TimelineEntry[] = [{ t: 0, kind: "start", label: "Started the task" }];
  for (const e of events) {
    if (e.k === "paste" && (e.n ?? 0) > 0)
      timeline.push({ t: sec(e.t), kind: "paste", label: `Pasted ${e.n} characters` });
    else if (e.k === "blur") timeline.push({ t: sec(e.t), kind: "blur", label: "Left the test window" });
    else if (e.k === "focus")
      timeline.push({ t: sec(e.t), kind: "focus", label: "Returned to the test window" });
    else if (e.k === "run")
      timeline.push({ t: sec(e.t), kind: "run", label: `Ran tests: ${e.n ?? 0} of ${testsTotal} passed` });
  }
  if (peakCps >= BURST_CPS)
    timeline.push({ t: sec(peakAt), kind: "burst", label: `Typed ${peakCps} characters in one second` });
  timeline.sort((a, b) => a.t - b.t);
  const trimmed = timeline.slice(0, 80);
  trimmed.push({ t: sec(durationMs), kind: "submit", label: "Submitted" });

  return {
    flagged: high >= 1 || medium >= 2,
    metrics: {
      durationSec: sec(durationMs),
      keystrokes,
      backspaces,
      pastes: pasteEvents.length,
      pastedChars,
      pastedShare: Math.round(pastedShare * 100) / 100,
      peakCps,
      iatCv,
      focusLosses,
      finalLength,
    },
    flags,
    cadence,
    timeline: trimmed,
  };
}
