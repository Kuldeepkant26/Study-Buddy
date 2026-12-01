/**
 * Statistics used by the lessons and figures. Every worked example in the notes is computed
 * here, so the numbers on screen always match the method being taught.
 */

export const sum = (a: number[]) => a.reduce((s, v) => s + v, 0);
export const mean = (a: number[]) => (a.length ? sum(a) / a.length : 0);

/** Round half away from zero to `dp` decimal places (avoids 0.1 + 0.2 noise in displays). */
export function round(v: number, dp = 2): number {
  const f = 10 ** dp;
  return Math.round((v + Math.sign(v) * Number.EPSILON) * f) / f;
}

/** Number formatted for tables: up to `dp` decimals, no trailing zeros, proper minus sign. */
export function fmt(v: number, dp = 2): string {
  const r = round(v, dp);
  const s = Object.is(r, -0) ? "0" : String(r);
  return s.replace("-", "−");
}

export interface PearsonWork {
  n: number;
  meanX: number;
  meanY: number;
  /** deviations from the means */
  dx: number[];
  dy: number[];
  dx2: number[];
  dy2: number[];
  dxy: number[];
  sumX: number;
  sumY: number;
  sumDx2: number;
  sumDy2: number;
  sumDxy: number;
  r: number;
}

/** Karl Pearson's r by deviations from the actual means: r = Σxy ÷ √(Σx² · Σy²). */
export function pearson(x: number[], y: number[]): PearsonWork {
  if (x.length !== y.length || x.length < 2) throw new Error("pearson: need two equal-length series");
  const meanX = mean(x);
  const meanY = mean(y);
  const dx = x.map((v) => v - meanX);
  const dy = y.map((v) => v - meanY);
  const dx2 = dx.map((v) => v * v);
  const dy2 = dy.map((v) => v * v);
  const dxy = dx.map((v, i) => v * dy[i]);
  const sumDx2 = sum(dx2);
  const sumDy2 = sum(dy2);
  const sumDxy = sum(dxy);
  const denom = Math.sqrt(sumDx2 * sumDy2);
  return {
    n: x.length,
    meanX,
    meanY,
    dx,
    dy,
    dx2,
    dy2,
    dxy,
    sumX: sum(x),
    sumY: sum(y),
    sumDx2,
    sumDy2,
    sumDxy,
    r: denom === 0 ? 0 : sumDxy / denom,
  };
}

/** Pearson's r only (for live figures). */
export const corr = (x: number[], y: number[]) => pearson(x, y).r;

/**
 * Ranks with the largest value ranked 1 (as in the textbook). Equal values share the
 * average of the ranks they would have taken, e.g. two values in 2nd place both get 2.5.
 */
export function ranks(values: number[], largestFirst = true): number[] {
  const order = values.map((v, i) => ({ v, i })).sort((a, b) => (largestFirst ? b.v - a.v : a.v - b.v));
  const out = new Array<number>(values.length);
  let k = 0;
  while (k < order.length) {
    let j = k;
    while (j + 1 < order.length && order[j + 1].v === order[k].v) j++;
    const avg = (k + 1 + (j + 1)) / 2;
    for (let t = k; t <= j; t++) out[order[t].i] = avg;
    k = j + 1;
  }
  return out;
}

/** Sizes of groups of repeated values (only groups of 2 or more). */
export function tieGroups(values: number[]): number[] {
  const counts = new Map<number, number>();
  for (const v of values) counts.set(v, (counts.get(v) ?? 0) + 1);
  return [...counts.values()].filter((m) => m > 1);
}

/** Correction for repeated ranks: Σ (m³ − m) ÷ 12 over every group of m equal values. */
export const tieCorrection = (groups: number[]) => sum(groups.map((m) => (m ** 3 - m) / 12));

export interface SpearmanWork {
  n: number;
  rx: number[];
  ry: number[];
  d: number[];
  d2: number[];
  sumD2: number;
  correction: number;
  rs: number;
}

/** Spearman's rank correlation from two lists of ranks: rₛ = 1 − 6(ΣD² + correction) ÷ (n³ − n). */
export function spearmanFromRanks(rx: number[], ry: number[], correction = 0): SpearmanWork {
  const n = rx.length;
  const d = rx.map((v, i) => v - ry[i]);
  const d2 = d.map((v) => v * v);
  const sumD2 = sum(d2);
  return { n, rx, ry, d, d2, sumD2, correction, rs: 1 - (6 * (sumD2 + correction)) / (n ** 3 - n) };
}

/** Spearman's rank correlation from raw values: ranks them (largest = 1) and corrects for ties. */
export function spearman(x: number[], y: number[]): SpearmanWork {
  const correction = tieCorrection(tieGroups(x)) + tieCorrection(tieGroups(y));
  return spearmanFromRanks(ranks(x), ranks(y), correction);
}

/** Least-squares line y = a + b·x, for drawing a trend line through a scatter. */
export function trendLine(x: number[], y: number[]): { a: number; b: number } {
  const mx = mean(x);
  const my = mean(y);
  const sxx = sum(x.map((v) => (v - mx) ** 2));
  const b = sxx === 0 ? 0 : sum(x.map((v, i) => (v - mx) * (y[i] - my))) / sxx;
  return { a: my - b * mx, b };
}

/** Plain-language strength of a correlation coefficient. */
export function describeR(r: number): string {
  const a = Math.abs(r);
  if (a > 0.999) return r > 0 ? "Perfect positive" : "Perfect negative";
  if (a < 0.05) return "No linear correlation";
  const strength = a >= 0.75 ? "Strong" : a >= 0.4 ? "Moderate" : "Weak";
  return `${strength} ${r > 0 ? "positive" : "negative"}`;
}
