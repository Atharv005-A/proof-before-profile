import { describe, expect, it } from "vitest";

import { analyzeIntegrity, type TelemetryEvent } from "@/lib/integrity";

// Human-like typing: irregular gaps, with corrections.
function humanTyping(chars: number): TelemetryEvent[] {
  const events: TelemetryEvent[] = [];
  let t = 0;
  for (let i = 0; i < chars; i++) {
    t += 90 + ((i * 137) % 400) + (i % 23 === 0 ? 2500 : 0);
    events.push({ t, k: i % 12 === 5 ? "del" : "key" });
  }
  return events;
}

describe("integrity engine", () => {
  it("does not flag ordinary human typing", () => {
    const result = analyzeIntegrity(humanTyping(400), 380, 8);
    expect(result.flags).toEqual([]);
    expect(result.flagged).toBe(false);
  });

  it("flags a burst of 15 or more characters in one second", () => {
    const events = humanTyping(200);
    const base = (events.at(-1)?.t ?? 0) + 3000;
    for (let i = 0; i < 15; i++) events.push({ t: base + i * 60, k: "key" });
    const result = analyzeIntegrity(events, 215, 8);
    expect(result.flags.map((f) => f.id)).toContain("inhuman-burst");
    expect(result.flagged).toBe(true);
  });

  it("does not flag 14 characters in one second", () => {
    const events = humanTyping(200);
    const base = (events.at(-1)?.t ?? 0) + 3000;
    for (let i = 0; i < 14; i++) events.push({ t: base + i * 70, k: "key" });
    const result = analyzeIntegrity(events, 214, 8);
    expect(result.flags.map((f) => f.id)).not.toContain("inhuman-burst");
  });

  it("flags an answer written with zero backspaces", () => {
    const events = humanTyping(300).map((e) => ({ ...e, k: "key" as const }));
    const result = analyzeIntegrity(events, 300, 8);
    expect(result.flags.map((f) => f.id)).toContain("no-revisions");
    expect(result.flagged).toBe(true);
  });

  it("flags a pasted answer and logs the paste in the evidence timeline", () => {
    const events: TelemetryEvent[] = [
      { t: 1000, k: "key" },
      { t: 60000, k: "paste", n: 900 },
      { t: 70000, k: "run", n: 8 },
    ];
    const result = analyzeIntegrity(events, 920, 8);
    expect(result.flags.map((f) => f.id)).toContain("paste-heavy");
    expect(result.flagged).toBe(true);
    expect(result.timeline.map((e) => e.label)).toContain("Pasted 900 characters");
  });
});
