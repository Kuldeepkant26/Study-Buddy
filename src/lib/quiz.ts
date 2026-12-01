import type { Subject } from "@/content/types";
import { chapterQuestions, getQuestion, prepare, questionsOf, spread, type PracticeType, type Prepared, type Question } from "./questions";
import { dueIds } from "./progress";
import type { ReviewItem } from "./srs";
import { pick, shuffle } from "./util";

export type QuizMode = "practice" | "test" | "mock" | "review" | "ff";

export interface QuizSpec {
  mode: QuizMode;
  ch?: number;
  type?: PracticeType;
  timer?: boolean;
}

/** Modes that show the answer right after each question. Tests show answers at the end. */
export const instantFeedback = (m: QuizMode) => m === "practice" || m === "review" || m === "ff";

export function parseSpec(params: URLSearchParams): QuizSpec {
  const mode = (params.get("mode") || "practice") as QuizMode;
  const ch = params.get("ch") ? Number(params.get("ch")) : undefined;
  const type = (params.get("type") || undefined) as PracticeType | undefined;
  return { mode, ch, type, timer: params.get("timer") === "1" };
}

export function quizTitle(spec: QuizSpec, subject: Subject): string {
  const ch = subject.chapters.find((c) => c.id === spec.ch);
  switch (spec.mode) {
    case "practice":
      return `${ch ? `Ch ${ch.id} · ` : ""}${spec.type === "mcq" ? "MCQs" : spec.type === "fill" ? "Fill-ups" : "True / False"}`;
    case "test":
      return `Chapter ${spec.ch} test`;
    case "mock":
      return "Mock test";
    case "review":
      return "Fix my mistakes";
    case "ff":
      return "Full forms quiz";
  }
}

/** Key used to store the best score. Review sessions don't have a best score. */
export function bestKey(spec: QuizSpec, subject: Subject): string | null {
  switch (spec.mode) {
    case "practice":
      return `${subject.id}:practice:${spec.ch}:${spec.type}`;
    case "test":
      return `${subject.id}:test:${spec.ch}`;
    case "mock":
      return `${subject.id}:mock`;
    case "ff":
      return `${subject.id}:ff`;
    default:
      return null;
  }
}

const TEST_MIX = { mcq: 4, fill: 3, tf: 3 };
const REVIEW_MAX = 20;
const FF_COUNT = 15;

export function buildQuiz(spec: QuizSpec, subject: Subject, review: Record<string, ReviewItem>, now = Date.now()): Prepared[] {
  let qs: Question[] = [];
  switch (spec.mode) {
    case "practice":
      qs = shuffle(chapterQuestions(subject, spec.ch!, spec.type));
      break;
    case "test":
      qs = shuffle(
        (Object.keys(TEST_MIX) as PracticeType[]).flatMap((t) => pick(chapterQuestions(subject, spec.ch!, t), TEST_MIX[t])),
      );
      break;
    case "mock": {
      const m = subject.mock ?? { mcq: 10, fill: 6, tf: 5, minutes: 20 };
      // sections in exam order: MCQ, then fill-ups, then true/false
      qs = [...spread(subject, "mcq", m.mcq), ...spread(subject, "fill", m.fill), ...spread(subject, "tf", m.tf)];
      break;
    }
    case "review":
      qs = dueIds(review, now, subject.id)
        .slice(0, REVIEW_MAX)
        .map(getQuestion)
        .filter((q): q is Question => !!q);
      qs = shuffle(qs);
      break;
    case "ff":
      qs = pick(
        questionsOf(subject).filter((q) => q.type === "ff"),
        FF_COUNT,
      );
      break;
  }
  return qs.map((q) => prepare(q, subject));
}
