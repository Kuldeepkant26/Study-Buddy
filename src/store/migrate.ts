import type { ReviewItem } from "@/lib/srs";
import type { Data, QStat } from "./useStore";

/**
 * Version of the content layout that saved progress refers to.
 * Bump it (and add a step below) whenever chapter ids change, so progress follows the questions.
 *
 * v1 → v2: Economics Statistics regrouped from 11 app chapters into the textbook's 8.
 */
export const CONTENT_VERSION = 2;

/** old chapter id → new chapter id, per subject */
const V2_CHAPTERS: Record<string, Record<number, number>> = {
  economics: { 1: 1, 2: 1, 3: 2, 4: 3, 5: 4, 6: 4, 7: 5, 8: 5, 9: 4, 10: 6, 11: 7 },
};

/** "subject:chapter:rest" question id → same id with the chapter remapped */
function remapQuestionId(id: string, map: Record<string, Record<number, number>>): string {
  const m = /^([^:]+):(\d+):(.+)$/.exec(id);
  if (!m) return id;
  const to = map[m[1]]?.[Number(m[2])];
  return to === undefined ? id : `${m[1]}:${to}:${m[3]}`;
}

/** best-score keys: "subject:test:ch" and "subject:practice:ch:type" */
function remapBestKey(key: string, map: Record<string, Record<number, number>>): string {
  const m = /^([^:]+):(test|practice):(\d+)(:.*)?$/.exec(key);
  if (!m) return key;
  const to = map[m[1]]?.[Number(m[3])];
  return to === undefined ? key : `${m[1]}:${m[2]}:${to}${m[4] ?? ""}`;
}

function mergeStat(a: QStat, b: QStat): QStat {
  const later = a.at >= b.at ? a : b;
  return {
    seen: a.seen + b.seen,
    correct: a.correct + b.correct,
    last: later.last,
    at: later.at,
    first: Math.min(a.first ?? a.at, b.first ?? b.at),
  };
}

function remapKeys<T>(rec: Record<string, T>, keyFn: (k: string) => string, merge: (a: T, b: T) => T): Record<string, T> {
  const out: Record<string, T> = {};
  for (const [k, v] of Object.entries(rec)) {
    const nk = keyFn(k);
    out[nk] = nk in out ? merge(out[nk], v) : v;
  }
  return out;
}

/** Bring saved data (local, synced or imported) up to the current content layout. */
export function migrateData(d: Data): Data {
  let out = d;
  if ((out.contentVersion ?? 1) < 2) {
    const map = V2_CHAPTERS;
    out = {
      ...out,
      stats: remapKeys(out.stats, (k) => remapQuestionId(k, map), mergeStat),
      // keep whichever review entry is due sooner, so nothing gets postponed
      review: remapKeys<ReviewItem>(out.review, (k) => remapQuestionId(k, map), (a, b) => (a.due <= b.due ? a : b)),
      best: remapKeys(out.best, (k) => remapBestKey(k, map), Math.max),
    };
  }
  return { ...out, contentVersion: CONTENT_VERSION };
}
