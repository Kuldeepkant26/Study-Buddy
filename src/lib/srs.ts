import { addDays } from "./util";

/**
 * Mistakes notebook with spaced repetition (Leitner boxes).
 *
 * Wrong answer (anywhere)  → box 0, due now ("fix it today")
 * Correct while due        → move up a box: due again after 1, then 3, then 7 days
 * Correct in the last box  → mastered, leaves the notebook
 * Wrong at any point       → back to box 0
 * Correct while NOT due    → no change (keeps the spacing honest)
 */
export const INTERVAL_DAYS = [0, 1, 3, 7] as const;

export interface ReviewItem {
  box: number;
  due: number;
  added: number;
}

export function onWrong(prev: ReviewItem | undefined, now: number): ReviewItem {
  return { box: 0, due: now, added: prev?.added ?? now };
}

/** Returns the updated item, or null if it graduated (mastered). */
export function onCorrect(item: ReviewItem, now: number): ReviewItem | null {
  if (item.due > now) return item;
  const next = item.box + 1;
  if (next >= INTERVAL_DAYS.length) return null;
  return { ...item, box: next, due: addDays(now, INTERVAL_DAYS[next]) };
}

export const isDue = (item: ReviewItem, now: number) => item.due <= now;
