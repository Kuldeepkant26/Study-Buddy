import type { Chapter, Subject, WrittenQ } from "@/content/types";
import type { WrittenAttempt } from "@/store/useStore";
import { hash } from "./util";

export type WrittenItem = WrittenQ & { id: string; ch: number };

/** A chapter's written questions with stable ids: subject:chapter:w:hash(question). */
export function writtenOf(subject: Subject, chapter: Chapter): WrittenItem[] {
  return (chapter.written ?? []).map((w) => ({ ...w, ch: chapter.id, id: `${subject.id}:${chapter.id}:w:${hash(w.q)}` }));
}

export const lessonKey = (subject: Subject, chapter: Chapter) => `${subject.id}:${chapter.id}`;

/** Score at which a written answer counts as good enough. */
export const WRITTEN_PASS = 0.7;

/** Average best score across all of a chapter's written questions; unanswered ones count as 0. */
export function writtenScore(items: WrittenItem[], written: Record<string, WrittenAttempt>): { value: number; attempted: number } {
  if (!items.length) return { value: 0, attempted: 0 };
  let total = 0;
  let attempted = 0;
  for (const w of items) {
    const a = written[w.id];
    if (!a) continue;
    attempted++;
    total += a.best / w.marks;
  }
  return { value: total / items.length, attempted };
}
