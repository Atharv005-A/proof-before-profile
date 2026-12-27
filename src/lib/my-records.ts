/** Proof records a candidate keeps on their own device. Only anonymous record IDs are stored. */
export const RECORDS_KEY = "skillproof-my-records";
export const MAX_SAVED_RECORDS = 30;
const CODE = /SP-[A-Z0-9]{6}/;

/** Accepts a record ID or a pasted proof link and returns the record ID, or null. */
export function normalizeCode(input: string): string | null {
  const text = input.trim().toUpperCase();
  if (text.length > 300) return null;
  const tail = text.split(/[?#]/)[0]?.replace(/\/+$/, "").split("/").pop() ?? "";
  return new RegExp(`^${CODE.source}$`).test(tail) ? tail : null;
}

/** Newest first, no duplicates, capped. */
export function addCode(list: string[], code: string): string[] {
  return [code, ...list.filter((c) => c !== code)].slice(0, MAX_SAVED_RECORDS);
}

export function parseSaved(raw: string | null): string[] {
  if (!raw) return [];
  try {
    const value: unknown = JSON.parse(raw);
    if (!Array.isArray(value)) return [];
    const codes = value.filter((v): v is string => typeof v === "string" && normalizeCode(v) === v);
    return [...new Set(codes)].slice(0, MAX_SAVED_RECORDS);
  } catch {
    return [];
  }
}

export function readSavedCodes(): string[] {
  try {
    return parseSaved(localStorage.getItem(RECORDS_KEY));
  } catch {
    return [];
  }
}

export function writeSavedCodes(codes: string[]): void {
  try {
    localStorage.setItem(RECORDS_KEY, JSON.stringify(codes));
  } catch {
    /* storage unavailable: the record still opens from its link */
  }
}

export function rememberRecord(code: string): void {
  const clean = normalizeCode(code);
  if (clean) writeSavedCodes(addCode(readSavedCodes(), clean));
}
