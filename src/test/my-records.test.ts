import { describe, expect, it } from "vitest";
import { MAX_SAVED_RECORDS, addCode, normalizeCode, parseSaved } from "@/lib/my-records";

describe("candidate record list", () => {
  it("accepts a record ID or a pasted proof link", () => {
    expect(normalizeCode(" sp-7k2m4q ")).toBe("SP-7K2M4Q");
    expect(normalizeCode("https://example.com/proof/SP-7K2M4Q/?x=1")).toBe("SP-7K2M4Q");
  });
  it("rejects anything that is not a record ID", () => {
    expect(normalizeCode("someone@example.com")).toBeNull();
    expect(normalizeCode("SP-123")).toBeNull();
    expect(normalizeCode("XSP-7K2M4QX")).toBeNull();
  });
  it("keeps the newest first without duplicates and caps the list", () => {
    expect(addCode(["SP-AAAAAA", "SP-BBBBBB"], "SP-BBBBBB")).toEqual(["SP-BBBBBB", "SP-AAAAAA"]);
    const many = Array.from({ length: 40 }, (_, i) => `SP-${String(i).padStart(6, "0")}`);
    expect(addCode(many, "SP-NEWEST")).toHaveLength(MAX_SAVED_RECORDS);
  });
  it("ignores damaged saved data", () => {
    expect(parseSaved("not json")).toEqual([]);
    expect(parseSaved('["SP-7K2M4Q","bad",5,"SP-7K2M4Q"]')).toEqual(["SP-7K2M4Q"]);
  });
});
