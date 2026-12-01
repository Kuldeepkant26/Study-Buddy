import type { Subject } from "@/content/types";
import { SUBJECTS } from "@/content";
import { hash, pick, shuffle } from "./util";

interface Base {
  id: string;
  subjectId: string;
  /** chapter id; 0 = subject-wide (full forms) */
  ch: number;
  q: string;
  e: string;
  t?: 1;
}
export type McqQ = Base & { type: "mcq"; o: string[]; a: number };
export type FillQ = Base & { type: "fill"; a: string; alt?: string[]; show?: string };
export type TfQ = Base & { type: "tf"; a: boolean };
export type FfQ = Base & { type: "ff"; abbr: string; a: string };
export type NumQ = Base & { type: "num"; a: number; tol?: number; unit?: string; data?: string[][]; steps: string[] };
export type Question = McqQ | FillQ | TfQ | NumQ | FfQ;
export type PracticeType = "mcq" | "fill" | "tf" | "num";

export const TYPE_LABEL: Record<Question["type"], string> = {
  mcq: "MCQ",
  fill: "Fill in the blank",
  tf: "True or False",
  num: "Numerical",
  ff: "Full form",
};

const bySubject = new Map<string, Question[]>();
const byId = new Map<string, Question>();

/** All questions of a subject, with stable ids: subject:chapter:type:hash(text). */
export function questionsOf(subject: Subject): Question[] {
  const cached = bySubject.get(subject.id);
  if (cached) return cached;
  const out: Question[] = [];
  const sid = subject.id;
  for (const c of subject.chapters) {
    for (const m of c.mcq) out.push({ ...m, type: "mcq", subjectId: sid, ch: c.id, id: `${sid}:${c.id}:mcq:${hash(m.q)}` });
    for (const f of c.fill) out.push({ ...f, type: "fill", subjectId: sid, ch: c.id, id: `${sid}:${c.id}:fill:${hash(f.q)}` });
    for (const t of c.tf) out.push({ ...t, type: "tf", subjectId: sid, ch: c.id, id: `${sid}:${c.id}:tf:${hash(t.q)}` });
    for (const n of c.num ?? [])
      out.push({ ...n, e: "", type: "num", subjectId: sid, ch: c.id, id: `${sid}:${c.id}:num:${hash(n.q + JSON.stringify(n.data ?? ""))}` });
  }
  for (const [abbr, full] of subject.fullForms || []) {
    out.push({
      type: "ff",
      subjectId: sid,
      ch: 0,
      abbr,
      a: full,
      q: `What is the full form of ${abbr}?`,
      e: `${abbr} = ${full}`,
      id: `${sid}:0:ff:${hash(abbr)}`,
    });
  }
  bySubject.set(sid, out);
  for (const q of out) byId.set(q.id, q);
  return out;
}

export function getQuestion(id: string): Question | undefined {
  if (!byId.size) SUBJECTS.forEach(questionsOf);
  return byId.get(id);
}

export function chapterQuestions(subject: Subject, ch: number, type?: PracticeType): Question[] {
  return questionsOf(subject).filter((q) => q.ch === ch && (!type || q.type === type));
}

/** Practice-able questions (excludes full forms) used for mastery. */
export function masteryQuestions(subject: Subject, ch?: number): Question[] {
  return questionsOf(subject).filter((q) => q.type !== "ff" && (ch == null || q.ch === ch));
}

/* ---------- prepared (ready-to-render) items ---------- */

export type Prepared =
  | { kind: "choice"; q: Question; options: string[]; correct: number }
  | { kind: "fill"; q: FillQ; bank: string[] }
  | { kind: "num"; q: NumQ };

export function prepare(q: Question, subject: Subject): Prepared {
  switch (q.type) {
    case "mcq": {
      const order = shuffle(q.o.map((_, i) => i));
      return { kind: "choice", q, options: order.map((i) => q.o[i]), correct: order.indexOf(q.a) };
    }
    case "tf":
      return { kind: "choice", q, options: ["True", "False"], correct: q.a ? 0 : 1 };
    case "ff": {
      const others = (subject.fullForms || []).map((f) => f[1]).filter((f) => f !== q.a);
      const options = shuffle([q.a, ...pick(others, 3)]);
      return { kind: "choice", q, options, correct: options.indexOf(q.a) };
    }
    case "num":
      return { kind: "num", q };
    case "fill": {
      const chapter = subject.chapters.find((c) => c.id === q.ch);
      const mine = q.show ?? q.a;
      const others = [...new Set((chapter?.fill || []).map((f) => f.show ?? f.a).filter((a) => a !== mine))];
      return { kind: "fill", q, bank: shuffle([mine, ...pick(others, 3)]) };
    }
  }
}

/** Pick n from each type across chapters, spreading evenly so every chapter is covered. */
export function spread(subject: Subject, type: PracticeType, n: number): Question[] {
  const perCh = subject.chapters.map((c) => shuffle(chapterQuestions(subject, c.id, type)));
  const out: Question[] = [];
  let round = 0;
  while (out.length < n && perCh.some((l) => l.length > round)) {
    for (const list of shuffle(perCh)) {
      if (out.length >= n) break;
      if (list[round]) out.push(list[round]);
    }
    round++;
  }
  return out;
}
