import type { FillQ } from "./questions";

/** lowercase, strip everything except a-z0-9 */
export const squash = (s: string) => String(s).toLowerCase().replace(/[^a-z0-9]+/g, "");

/** Levenshtein distance */
export function lev(a: string, b: string): number {
  const m = a.length;
  const n = b.length;
  const d: number[][] = [];
  for (let i = 0; i <= m; i++) d[i] = [i];
  for (let j = 0; j <= n; j++) d[0][j] = j;
  for (let i = 1; i <= m; i++)
    for (let j = 1; j <= n; j++)
      d[i][j] = Math.min(d[i - 1][j] + 1, d[i][j - 1] + 1, d[i - 1][j - 1] + (a[i - 1] === b[j - 1] ? 0 : 1));
  return d[m][n];
}

export interface FillGrade {
  ok: boolean;
  /** accepted, but spelled slightly wrong */
  typo?: boolean;
}

/**
 * Fill-in-the-blank grading with small typo tolerance:
 * - exact match against the answer or any `alt` (ignoring case, spaces, punctuation)
 * - numbers must be exact
 * - words of 5+ letters: 1 typo allowed; 9+ letters: 2 typos
 */
export function gradeFill(q: Pick<FillQ, "a" | "alt">, given: string): FillGrade {
  const g = squash(given || "");
  if (!g) return { ok: false };
  const targets = [q.a, ...(q.alt || [])].map(squash);
  if (targets.includes(g)) return { ok: true };
  if (/^\d+$/.test(g)) return { ok: false };
  for (const t of targets) {
    if (t.length >= 5 && lev(g, t) <= 1) return { ok: true, typo: true };
    if (t.length >= 9 && lev(g, t) <= 2) return { ok: true, typo: true };
  }
  return { ok: false };
}

/** Parse a typed number: ignores spaces, commas, ₹/Rs, %, and a trailing unit word. */
export function parseNumber(given: string): number | null {
  const s = String(given ?? "")
    .replace(/₹|rs\.?/gi, "")
    .replace(/[,\s%]/g, "")
    .replace(/[a-z°]+$/i, "");
  if (!/^[-+−]?(\d+\.?\d*|\.\d+)$/.test(s)) return null;
  return Number(s.replace("−", "-"));
}

export const numTolerance = (a: number, tol?: number) => tol ?? Math.max(0.01, Math.abs(a) * 0.01);

export function gradeNum(q: { a: number; tol?: number }, given: string): { ok: boolean } {
  const n = parseNumber(given);
  if (n === null) return { ok: false };
  return { ok: Math.abs(n - q.a) <= numTolerance(q.a, q.tol) + 1e-9 };
}

/** 12.3456 → "12.35", 40 → "40" */
export function formatNum(n: number): string {
  return Number.isInteger(n) ? String(n) : String(Math.round(n * 100) / 100);
}

const ALWAYS_CAP: Record<string, string> = { karta: "Karta", act: "Act", c2c: "C2C" };

/** How to show a fill answer inside its sentence (capitalise after capitalised words, e.g. "Hindu ___ Act"). */
export function displayFill(q: Pick<FillQ, "q" | "a" | "show">, word: string = q.a): string {
  if (q.show && word === q.a) return q.show;
  const w = word;
  if (ALWAYS_CAP[w]) return ALWAYS_CAP[w];
  const cap = w.charAt(0).toUpperCase() + w.slice(1);
  const parts = q.q.split("___");
  const before = parts[0].trim().split(/\s+/).filter(Boolean);
  const after = (parts[1] || "").trim().split(/\s+/).filter(Boolean);
  if (!before.length) return cap;
  let prev = before[before.length - 1];
  if (/^(of|to|on)$/i.test(prev) && before.length > 1) prev = before[before.length - 2];
  if (/^[A-Z]/.test(prev) && !/[.,]$/.test(prev)) return cap;
  if (after.length && /^[A-Z]/.test(after[0])) return cap;
  return w;
}
