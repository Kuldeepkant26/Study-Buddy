import { chLabel, type Chapter, type Subject } from "@/content/types";
import type { Data, Exam, QStat } from "@/store/useStore";
import { masteryQuestions } from "./questions";
import { examSummary, topPriority } from "./readiness";
import { isDue, type ReviewItem } from "./srs";
import { addDays, dayKey, daysBetween, parseDay, pct } from "./util";

/** A chapter counts as "strong" at this mastery %. */
export const STRONG = 80;

export interface Mastery {
  total: number;
  answered: number;
  /** latest answer correct and not waiting in the mistakes notebook */
  mastered: number;
  pct: number;
}

export function mastery(
  subject: Subject,
  ch: number | undefined,
  stats: Record<string, QStat>,
  review: Record<string, ReviewItem>,
): Mastery {
  const qs = masteryQuestions(subject, ch);
  let answered = 0;
  let mastered = 0;
  for (const q of qs) {
    const s = stats[q.id];
    if (!s) continue;
    answered++;
    if (s.last && !review[q.id]) mastered++;
  }
  return { total: qs.length, answered, mastered, pct: pct(mastered, qs.length) };
}

export function stars(p: number): number {
  return p >= 90 ? 3 : p >= 70 ? 2 : p >= 40 ? 1 : 0;
}

export function dueIds(review: Record<string, ReviewItem>, now: number, subjectId?: string): string[] {
  return Object.entries(review)
    .filter(([id, r]) => isDue(r, now) && (!subjectId || id.startsWith(subjectId + ":")))
    .sort((a, b) => a[1].due - b[1].due)
    .map(([id]) => id);
}

export function upcomingCount(review: Record<string, ReviewItem>, now: number, subjectId?: string): number {
  return Object.entries(review).filter(
    ([id, r]) => !isDue(r, now) && (!subjectId || id.startsWith(subjectId + ":")),
  ).length;
}

/** Consecutive days (ending today, or yesterday if nothing yet today) with at least one answer. */
export function streak(activity: Record<string, number>, now: number): number {
  let day = now;
  if (!activity[dayKey(day)]) day = addDays(day, -1);
  let n = 0;
  while (activity[dayKey(day)]) {
    n++;
    day = addDays(day, -1);
  }
  return n;
}

/** Chapters sorted weakest first (not-started chapters count as 0%). */
export function weakestChapters(subject: Subject, data: Pick<Data, "stats" | "review">): { chapter: Chapter; m: Mastery }[] {
  return subject.chapters
    .map((chapter) => ({ chapter, m: mastery(subject, chapter.id, data.stats, data.review) }))
    .sort((a, b) => a.m.pct - b.m.pct || a.chapter.id - b.chapter.id);
}

/* ---------- exam planner ---------- */

export type PlanTask =
  | { kind: "chapters"; chapters: Chapter[] }
  | { kind: "revise"; chapters: Chapter[] }
  | { kind: "final" };

export interface PlanDay {
  day: number;
  tasks: PlanTask[];
}

export function upcomingExams(exams: Exam[], now: number): Exam[] {
  return exams.filter((e) => daysBetween(now, parseDay(e.date)) >= 0).sort((a, b) => a.date.localeCompare(b.date));
}

/**
 * Spread chapters that aren't strong yet across the days before the exam,
 * weakest first. The day before the exam is always "final revision"
 * (mistakes + mock test + full forms). Spare days go to revising the
 * weakest chapters again.
 */
export function planExam(subject: Subject, exam: Exam, data: Pick<Data, "stats" | "review">, now: number): PlanDay[] {
  const examDay = parseDay(exam.date);
  const daysLeft = daysBetween(now, examDay); // study days before the exam day
  if (daysLeft <= 0) return [];
  const ranked = weakestChapters(subject, data);
  const todo = ranked.filter((r) => r.m.pct < STRONG).map((r) => r.chapter);
  const studyDays = Math.max(daysLeft - 1, 0);
  const plan: PlanDay[] = [];

  if (studyDays === 0) {
    return [{ day: now, tasks: [{ kind: "final" }] }];
  }

  const perDay = Math.max(1, Math.ceil(todo.length / studyDays));
  let i = 0;
  for (let d = 0; d < studyDays; d++) {
    const day = addDays(now, d);
    const slice = todo.slice(i, i + perDay);
    i += slice.length;
    if (slice.length) plan.push({ day, tasks: [{ kind: "chapters", chapters: slice }] });
    else {
      // spare day: revise the 2 weakest chapters, rotating
      const pool = ranked.map((r) => r.chapter);
      const k = (d * 2) % Math.max(pool.length, 1);
      plan.push({ day, tasks: [{ kind: "revise", chapters: [pool[k], pool[(k + 1) % pool.length]].filter(Boolean) }] });
    }
  }
  plan.push({ day: addDays(now, studyDays), tasks: [{ kind: "final" }] });
  return plan;
}

/* ---------- "what to study today" ---------- */

export interface Suggestion {
  title: string;
  sub: string;
  to: string;
  cta: string;
}

export function suggest(subject: Subject, data: Pick<Data, "stats" | "review" | "exams"> & Partial<Pick<Data, "lessons" | "written">>, now: number): Suggestion {
  const base = `/s/${subject.id}`;
  const due = dueIds(data.review, now, subject.id).length;
  if (due > 0)
    return {
      title: `Fix ${due} mistake${due > 1 ? "s" : ""}`,
      sub: "Questions you got wrong earlier. Getting them right now makes them stick.",
      to: `${base}/quiz?mode=review`,
      cta: "Start review",
    };

  const exam = upcomingExams(data.exams, now).find((e) => e.subjectId === subject.id);
  if (exam) {
    const today = planExam(subject, exam, data, now)[0];
    const task = today?.tasks[0];
    if (task?.kind === "final")
      return {
        title: "Final revision",
        sub: `${exam.label} is close. Do a mock test and revise full forms.`,
        to: `${base}/quiz?mode=mock&timer=1`,
        cta: "Start mock test",
      };
    if (task && (task.kind === "chapters" || task.kind === "revise")) {
      const c = task.chapters[0];
      return {
        title: `Today: ${task.chapters.map((x) => x.short).join(" + ")}`,
        sub: `From your plan for ${exam.label}. Read the notes, then take the chapter test.`,
        to: `${base}/c/${c.id}`,
        cta: `Open ${chLabel(c)}`,
      };
    }
  }

  // with an exam blueprint: the chapter with the most marks still at risk
  const summary = examSummary(subject, data);
  const top = summary && topPriority(summary);
  if (top) {
    const started = top.readiness.answered > 0;
    return {
      title: `${started ? "Practise" : "Start"} ${chLabel(top.chapter)}: ${top.chapter.short}`,
      sub: `${top.weight.marks} marks in the final exam, ${top.readiness.pct}% ready. The highest marks still to win.`,
      to: `${base}/c/${top.chapter.id}`,
      cta: started ? "Practise" : "Start",
    };
  }

  const weak = weakestChapters(subject, data).find((r) => r.m.pct < STRONG);
  if (weak) {
    const started = weak.m.answered > 0;
    return {
      title: `${started ? "Practise" : "Start"} ${chLabel(weak.chapter)}`,
      sub: `${weak.chapter.title}${started ? ` (${weak.m.pct}% mastered)` : ""}`,
      to: `${base}/c/${weak.chapter.id}`,
      cta: started ? "Practise" : "Start",
    };
  }
  return {
    title: "Everything looks strong!",
    sub: "Take a full mock test to check you're exam-ready.",
    to: `${base}/quiz?mode=mock&timer=1`,
    cta: "Start mock test",
  };
}
