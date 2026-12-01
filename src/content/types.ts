/**
 * Content schema. Every subject is plain data in this shape, so adding a
 * subject = adding a folder under src/content/<subject-id>/ and registering
 * it in src/content/index.ts. No component code changes needed.
 *
 * Text fields may use a tiny trusted HTML subset: <b>, <i>, <br>.
 * `t: 1` marks a question as a teacher's important topic (shows a badge).
 */

export interface MCQ {
  q: string;
  /** options */
  o: string[];
  /** index of the correct option in `o` */
  a: number;
  /** explanation shown after answering */
  e: string;
  t?: 1;
}

export interface Fill {
  /** use ___ (three underscores) for the blank */
  q: string;
  /** canonical answer, lowercase */
  a: string;
  /** other accepted answers */
  alt?: string[];
  /** how to display the answer, e.g. an abbreviation in capitals ("HYV") */
  show?: string;
  e: string;
  t?: 1;
}

export interface TF {
  q: string;
  a: boolean;
  e: string;
  t?: 1;
}

/** Numerical: she types a number, the app checks it and shows the worked steps. */
export interface Num {
  q: string;
  /** optional data table; first row is the header */
  data?: string[][];
  a: number;
  /** accepted difference from `a`; default: 1% of the answer or 0.01, whichever is bigger */
  tol?: number;
  unit?: string;
  /** worked solution, one line per step (HTML subset) */
  steps: string[];
  t?: 1;
}

/** Icon for a subject or chapter. Each name maps to a Lucide icon in src/components/study/ContentIcon.tsx. */
export type IconName =
  | "activity"
  | "briefcase"
  | "building"
  | "chart-column"
  | "chart-line"
  | "chart-pie"
  | "chart-scatter"
  | "clipboard-check"
  | "clipboard-list"
  | "compass"
  | "earth"
  | "factory"
  | "flag"
  | "globe"
  | "graduation-cap"
  | "handshake"
  | "hard-hat"
  | "landmark"
  | "laptop"
  | "layers"
  | "leaf"
  | "map"
  | "scroll"
  | "sigma"
  | "store"
  | "table"
  | "target"
  | "trending-up"
  | "wallet"
  | "wheat";

/** [front, back] */
export type Card = [string, string];

/* ---------- interactive lessons ---------- */

/** An animated or interactive figure; each id is a component in src/components/lesson/figures. */
export type FigureSpec =
  | { id: "scatter-types" }
  | { id: "scatter-drag" }
  | { id: "pearson-steps"; x: number[]; y: number[]; xLabel: string; yLabel: string; conclusion: string }
  | { id: "spearman-steps"; names: string[]; x: number[]; y: number[]; xLabel: string; yLabel: string; conclusion: string }
  | { id: "tied-ranks"; values: number[]; label: string };

export type CalloutTone = "tip" | "exam" | "warning" | "remember";

export type LessonBlock =
  | { kind: "text"; html: string }
  | { kind: "points"; items: string[] }
  | { kind: "callout"; tone: CalloutTone; title?: string; html: string }
  | { kind: "formula"; label?: string; formula: string; where?: string }
  /** comparison or reference table; first row is the header */
  | { kind: "table"; rows: string[][]; caption?: string }
  | { kind: "figure"; figure: FigureSpec }
  /** worked example revealed one step at a time */
  | { kind: "example"; title: string; problem: string; data?: string[][]; steps: string[]; answer: string };

export interface LessonSegment {
  /** stable id, used to save progress */
  id: string;
  title: string;
  minutes: number;
  blocks: LessonBlock[];
  /** check questions at the end; the segment is complete when all are answered correctly */
  check: MCQ[];
}

export interface Lesson {
  segments: LessonSegment[];
}

/* ---------- written exam answers ---------- */

export interface WrittenPoint {
  /** what the examiner looks for (HTML subset) */
  text: string;
  marks: number;
}

export interface WrittenQ {
  marks: 2 | 3 | 4 | 7;
  q: string;
  /** data table given with the question; first row is the header */
  data?: string[][];
  /** marking points; their marks add up to `marks` */
  points: WrittenPoint[];
  /** worked solution or final result shown with the points (HTML subset) */
  answer?: string;
  /** diagram the answer should include */
  diagram?: string;
  tip?: string;
  prob: "high" | "medium";
  level: "knowledge" | "understanding" | "application" | "skill";
  /** e.g. "NCERT Ex. 9" */
  source?: string;
}

export interface MustKnow {
  kind: "definition" | "formula" | "fact" | "diagram";
  term: string;
  /** HTML subset */
  text: string;
}

export interface Chapter {
  /** unique within the subject; used in URLs and progress */
  id: number;
  /** chapter number shown to the student (defaults to id), e.g. for two-book subjects */
  no?: number;
  /** short book/part tag shown before the number, e.g. "Stats", "IED" */
  tag?: string;
  title: string;
  short: string;
  icon: IconName;
  notes: string[];
  cards: Card[];
  mcq: MCQ[];
  fill: Fill[];
  tf: TF[];
  num?: Num[];
  /** interactive lesson; replaces the plain notes as the main study view when present */
  lesson?: Lesson;
  /** written exam questions with marking points */
  written?: WrittenQ[];
  /** definitions, formulas and facts to know by heart */
  mustKnow?: MustKnow[];
}

export interface Part {
  /** matches Chapter.tag */
  tag: string;
  name: string;
}

export interface Formula {
  /** chapter id */
  ch: number;
  name: string;
  formula: string;
  note?: string;
}

export interface TeacherQ {
  /** chapter id */
  ch: number;
  q: string;
  /** model answer (HTML subset) */
  a?: string;
  /** difference-type answers: first row is the header */
  table?: string[][];
  note?: string;
}

export interface MockConfig {
  mcq: number;
  fill: number;
  tf: number;
  num?: number;
  minutes: number;
}

/* ---------- final exam blueprint ---------- */

/** Question types on the written paper, in paper order. */
export type PaperQType = "mcq" | "fill" | "vsa" | "sa" | "la" | "essay";

export interface PaperSection {
  type: PaperQType;
  label: string;
  count: number;
  /** marks per question */
  marks: number;
  /** suggested minutes for the whole section */
  minutes: number;
  /** suggested answer length, e.g. "50–60 words" */
  words?: string;
  note?: string;
}

export interface ChapterWeight {
  /** chapter id */
  ch: number;
  /** marks in the annual exam */
  marks: number;
  /** marks in the half-yearly exam, if it was tested there */
  halfYearly?: number;
  /** likely questions (a prediction from the blueprint and the textbook, not past papers) */
  likely: string[];
  /** set when the weight is uncertain in the source */
  note?: string;
}

export interface ExamBlueprint {
  /** e.g. "Annual exam 2026-27" */
  name: string;
  /** who sets the paper */
  setBy: string;
  /** estimated date (YYYY-MM-DD), used until the real date is set in the planner */
  expectedDate: string;
  dateNote: string;
  minutes: number;
  totalMarks: number;
  readingMinutes: number;
  checkingMinutes: number;
  sections: PaperSection[];
  /** thinking levels the paper is balanced on, in % of marks */
  levels: { label: string; pct: number }[];
  weights: ChapterWeight[];
  sources: { label: string; url?: string }[];
  /** false until a teacher or the official document confirms the numbers */
  verified: boolean;
  caveat?: string;
}

export interface Subject {
  id: string;
  name: string;
  short: string;
  icon: IconName;
  description: string;
  classLevel: string;
  board: string;
  chapters: Chapter[];
  /** for subjects with more than one book; chapters are grouped by Chapter.tag */
  parts?: Part[];
  formulas?: Formula[];
  teacherQs?: TeacherQ[];
  /** [abbreviation, full form] */
  fullForms?: [string, string][];
  mock?: MockConfig;
  /** final exam pattern and chapter weights; powers the Exam Prep section */
  exam?: ExamBlueprint;
  links?: { label: string; url: string }[];
}

export type QType = "mcq" | "fill" | "tf" | "num" | "ff";

/** "Ch 3", or "Stats 3" for two-book subjects */
export const chLabel = (c: Pick<Chapter, "id" | "no" | "tag">) => `${c.tag ?? "Ch"} ${c.no ?? c.id}`;
