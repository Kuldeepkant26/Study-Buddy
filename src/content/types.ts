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
  links?: { label: string; url: string }[];
}

export type QType = "mcq" | "fill" | "tf" | "num" | "ff";

/** "Ch 3", or "Stats 3" for two-book subjects */
export const chLabel = (c: Pick<Chapter, "id" | "no" | "tag">) => `${c.tag ?? "Ch"} ${c.no ?? c.id}`;
