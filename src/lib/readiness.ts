/**
 * Exam readiness and priorities.
 *
 * Readiness (0–1) of a chapter is a weighted mix of what can be measured for it.
 * Planned components and weights:
 *   learn 15% · objective questions 20% · numerical skills 25% · written answers 25% · retention 15%
 * Only components that exist for a chapter count, and their weights are rescaled to add up to 1,
 * so a chapter is never marked down for content the app doesn't have yet.
 *
 * Marks at risk = chapter marks × (1 − readiness). The priority list sorts by it, inside tiers.
 */
import type { Chapter, ChapterWeight, ExamBlueprint, Subject } from "@/content/types";
import type { Data, Exam } from "@/store/useStore";
import { masteryQuestions, type Question } from "./questions";
import { daysBetween, parseDay } from "./util";
import { lessonKey, writtenOf, writtenScore } from "./written";

export type ComponentKey = "learn" | "objective" | "skills" | "written" | "retention";

export const COMPONENT_WEIGHT: Record<ComponentKey, number> = {
  learn: 0.15,
  objective: 0.2,
  skills: 0.25,
  written: 0.25,
  retention: 0.15,
};

export const COMPONENT_LABEL: Record<ComponentKey, string> = {
  learn: "Lesson",
  objective: "Objective questions",
  skills: "Numericals",
  written: "Written answers",
  retention: "Remembered later",
};

export type Status = "not-started" | "learning" | "practised" | "exam-ready";

export const STATUS_LABEL: Record<Status, string> = {
  "not-started": "Not started",
  learning: "Learning",
  practised: "Practised",
  "exam-ready": "Exam-ready",
};

/** Readiness at which a chapter counts as exam-ready. */
export const READY_AT = 0.8;
const PRACTISED_AT = 0.5;

export interface ReadinessPart {
  key: ComponentKey;
  value: number;
  /** weight after rescaling over the available parts */
  weight: number;
}

export interface Readiness {
  /** 0–1 */
  value: number;
  pct: number;
  status: Status;
  parts: ReadinessPart[];
  /** questions in the chapter answered at least once */
  answered: number;
}

type Progress = Pick<Data, "stats" | "review"> & Partial<Pick<Data, "lessons" | "written">>;

/** Share of questions whose latest answer was correct and that aren't waiting in the mistakes notebook. */
function masteredShare(qs: Question[], data: Progress): { value: number; answered: number } {
  if (!qs.length) return { value: 0, answered: 0 };
  let mastered = 0;
  let answered = 0;
  for (const q of qs) {
    const s = data.stats[q.id];
    if (!s) continue;
    answered++;
    if (s.last && !data.review[q.id]) mastered++;
  }
  return { value: mastered / qs.length, answered };
}

export function chapterReadiness(subject: Subject, chapter: Chapter, data: Progress): Readiness {
  const qs = masteryQuestions(subject, chapter.id);
  const objective = masteredShare(
    qs.filter((q) => q.type !== "num"),
    data,
  );
  const numericals = qs.filter((q) => q.type === "num");
  const skills = numericals.length ? masteredShare(numericals, data) : null;

  const raw: { key: ComponentKey; value: number; weight: number }[] = [];
  const segments = chapter.lesson?.segments ?? [];
  let lessonDone = 0;
  if (segments.length) {
    const done = new Set(data.lessons?.[lessonKey(subject, chapter)] ?? []);
    lessonDone = segments.filter((s) => done.has(s.id)).length;
    raw.push({ key: "learn", value: lessonDone / segments.length, weight: COMPONENT_WEIGHT.learn });
  }
  raw.push({ key: "objective", value: objective.value, weight: COMPONENT_WEIGHT.objective });
  if (skills) raw.push({ key: "skills", value: skills.value, weight: COMPONENT_WEIGHT.skills });
  const writtenItems = writtenOf(subject, chapter);
  const written = writtenItems.length ? writtenScore(writtenItems, data.written ?? {}) : null;
  if (written) {
    // theory chapters have no numericals: written answers take that share too
    raw.push({ key: "written", value: written.value, weight: COMPONENT_WEIGHT.written + (skills ? 0 : COMPONENT_WEIGHT.skills) });
  }
  // retention joins here once spaced checks are tracked

  const total = raw.reduce((s, p) => s + p.weight, 0);
  const parts = raw.map((p) => ({ key: p.key, value: p.value, weight: p.weight / total }));
  const value = parts.reduce((s, p) => s + p.value * p.weight, 0);
  const answered = objective.answered + (skills?.answered ?? 0) + (written?.attempted ?? 0) + lessonDone;
  const status: Status = answered === 0 ? "not-started" : value >= READY_AT ? "exam-ready" : value >= PRACTISED_AT ? "practised" : "learning";
  return { value, pct: Math.round(value * 100), status, parts, answered };
}

/* ---------- priorities ---------- */

export type Tier = "must" | "should" | "quick";

export const TIERS: { key: Tier; label: string; hint: string }[] = [
  { key: "must", label: "Must-do", hint: "10 or more marks each" },
  { key: "should", label: "Should-do", hint: "4 to 9 marks each" },
  { key: "quick", label: "Quick revision", hint: "3 marks or less each" },
];

export const tierOf = (marks: number): Tier => (marks >= 10 ? "must" : marks >= 4 ? "should" : "quick");

export interface PriorityItem {
  chapter: Chapter;
  weight: ChapterWeight;
  tier: Tier;
  readiness: Readiness;
  /** marks still to win: marks × (1 − readiness) */
  atRisk: number;
}

export interface ExamSummary {
  blueprint: ExamBlueprint;
  /** sorted by tier, then marks at risk (highest first) */
  items: PriorityItem[];
  /** expected marks from current readiness */
  projected: number;
  atRisk: number;
  totalMarks: number;
}

const TIER_ORDER: Record<Tier, number> = { must: 0, should: 1, quick: 2 };

export function examSummary(subject: Subject, data: Progress): ExamSummary | null {
  const bp = subject.exam;
  if (!bp) return null;
  const items: PriorityItem[] = [];
  for (const w of bp.weights) {
    const chapter = subject.chapters.find((c) => c.id === w.ch);
    if (!chapter) continue;
    const readiness = chapterReadiness(subject, chapter, data);
    items.push({ chapter, weight: w, tier: tierOf(w.marks), readiness, atRisk: w.marks * (1 - readiness.value) });
  }
  items.sort(
    (a, b) =>
      TIER_ORDER[a.tier] - TIER_ORDER[b.tier] || b.atRisk - a.atRisk || b.weight.marks - a.weight.marks || a.chapter.id - b.chapter.id,
  );
  const projected = items.reduce((s, i) => s + i.weight.marks * i.readiness.value, 0);
  const totalMarks = items.reduce((s, i) => s + i.weight.marks, 0);
  return { blueprint: bp, items, projected, atRisk: totalMarks - projected, totalMarks };
}

/** The chapter to work on next: highest marks at risk among chapters that aren't exam-ready yet. */
export function topPriority(summary: ExamSummary): PriorityItem | undefined {
  return summary.items.filter((i) => i.readiness.status !== "exam-ready").sort((a, b) => b.atRisk - a.atRisk)[0];
}

export function chapterWeight(subject: Subject, chapterId: number): ChapterWeight | undefined {
  return subject.exam?.weights.find((w) => w.ch === chapterId);
}

/* ---------- exam date ---------- */

export interface ExamDate {
  /** YYYY-MM-DD */
  date: string;
  /** true while it's the blueprint's estimate rather than a date she set */
  estimated: boolean;
  days: number;
  /** planner entry holding the date, when set */
  examId?: string;
}

/** The subject's final exam date: the planner entry marked "final" if there is one, else the blueprint estimate. */
export function finalExamDate(subject: Subject, exams: Exam[], now: number): ExamDate | null {
  const set = exams
    .filter((e) => e.subjectId === subject.id && e.kind === "final")
    .sort((a, b) => a.date.localeCompare(b.date))
    .find((e) => daysBetween(now, parseDay(e.date)) >= 0);
  if (set) return { date: set.date, estimated: false, days: daysBetween(now, parseDay(set.date)), examId: set.id };
  if (!subject.exam) return null;
  return { date: subject.exam.expectedDate, estimated: true, days: Math.max(0, daysBetween(now, parseDay(subject.exam.expectedDate))) };
}
