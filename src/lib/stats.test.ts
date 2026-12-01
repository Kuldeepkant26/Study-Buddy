import { describe, expect, it } from "vitest";
import { fmt, pearson, ranks, round, spearman, spearmanFromRanks, tieCorrection, tieGroups } from "./stats";

/** All expected values below are from the NCERT Statistics for Economics textbook, Chapter 6 (reprint 2026-27). */
describe("Karl Pearson's r", () => {
  it("Example 1: years of schooling vs yield → 0.644", () => {
    const w = pearson([0, 2, 4, 6, 8, 10, 12], [4, 4, 6, 10, 10, 8, 7]);
    expect([w.meanX, w.meanY, w.sumDx2, w.sumDy2, w.sumDxy]).toEqual([6, 7, 112, 38, 42]);
    expect(round(w.r, 3)).toBe(0.644);
  });
  it("Exercise 18: heights of fathers and sons → 0.603 (with the misprints corrected)", () => {
    // The book prints X₃ = 57 and Y₂ = 56; with those, r = 0.438, not the stated answer.
    expect(round(pearson([65, 66, 57, 67, 68, 69, 70, 72], [67, 56, 65, 68, 72, 72, 69, 71]).r, 3)).toBe(0.438);
    // The standard version of this problem (67 and 68) gives the book's answer exactly.
    const w = pearson([65, 66, 67, 67, 68, 69, 70, 72], [67, 68, 65, 68, 72, 72, 69, 71]);
    expect([w.meanX, w.meanY, w.sumDxy, w.sumDx2, w.sumDy2]).toEqual([68, 69, 24, 36, 44]);
    expect(round(w.r, 3)).toBe(0.603);
  });
  it("Exercise 19: Y = X² → 0 (a relation exists but it is not linear)", () => {
    expect(round(pearson([-3, -2, -1, 1, 2, 3], [9, 4, 1, 1, 4, 9]).r, 3)).toBe(0);
  });
  it("Exercise 20: Y = 2X → 1", () => {
    expect(round(pearson([1, 3, 4, 5, 7, 8], [2, 6, 8, 10, 14, 16]).r, 3)).toBe(1);
  });
  it("Example 2: unaffected by change of origin and scale (price index vs money supply)", () => {
    const x = [120, 150, 190, 220, 230];
    const y = [1800, 2000, 2500, 2700, 3000];
    const u = x.map((v) => (v - 100) / 10);
    const v = y.map((w) => (w - 1700) / 100);
    expect(u).toEqual([2, 5, 9, 12, 13]);
    expect(v).toEqual([1, 3, 8, 10, 13]);
    expect(round(pearson(x, y).r, 6)).toBe(round(pearson(u, v).r, 6));
    expect(round(pearson(u, v).r, 3)).toBe(0.987); // the textbook prints 0.98
  });
});

describe("Spearman's rank correlation", () => {
  const A = [1, 2, 3, 4, 5];
  const B = [2, 4, 1, 5, 3];
  const C = [1, 3, 5, 2, 4];
  it("Example 3: three judges", () => {
    expect(spearmanFromRanks(A, B).sumD2).toBe(14);
    expect(round(spearmanFromRanks(A, B).rs, 2)).toBe(0.3);
    expect(round(spearmanFromRanks(A, C).rs, 2)).toBe(0.5);
    // the textbook prints 0.9 for B and C; the working gives −0.4
    expect(spearmanFromRanks(B, C).sumD2).toBe(28);
    expect(round(spearmanFromRanks(B, C).rs, 2)).toBe(-0.4);
  });
  it("Example 4: ranks worked out from marks → 0.9", () => {
    const w = spearman([85, 60, 55, 65, 75], [60, 48, 49, 50, 55]);
    expect(w.rx).toEqual([1, 4, 5, 3, 2]);
    expect(w.ry).toEqual([1, 5, 4, 3, 2]);
    expect(w.sumD2).toBe(2);
    expect(round(w.rs, 2)).toBe(0.9);
  });
  it("Example 5: repeated ranks get the average rank plus a correction → ≈ 0.30", () => {
    const x = [1200, 1150, 1000, 990, 800, 780, 760, 750, 730, 700, 620, 600];
    const y = [75, 65, 50, 100, 90, 85, 90, 40, 50, 60, 50, 75];
    expect(ranks(y)).toEqual([5.5, 7, 10, 1, 2.5, 4, 2.5, 12, 10, 8, 10, 5.5]);
    expect(tieGroups(y).sort()).toEqual([2, 2, 3]);
    expect(tieCorrection([3, 2, 2])).toBe(3);
    const w = spearman(x, y);
    expect(w.sumD2).toBe(198);
    expect(round(w.rs, 2)).toBe(0.3);
  });
});

describe("display helpers", () => {
  it("formats numbers for tables", () => {
    expect(fmt(-3)).toBe("−3");
    expect(fmt(0.64379)).toBe("0.64");
    expect(fmt(2.5)).toBe("2.5");
    expect(fmt(-0.0001)).toBe("0");
  });
});
