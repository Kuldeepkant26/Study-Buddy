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
  e: string;
  t?: 1;
}

export interface TF {
  q: string;
  a: boolean;
  e: string;
  t?: 1;
}

/** [front, back] */
export type Card = [string, string];

export interface Chapter {
  id: number;
  title: string;
  short: string;
  icon: string;
  notes: string[];
  cards: Card[];
  mcq: MCQ[];
  fill: Fill[];
  tf: TF[];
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
  minutes: number;
}

export interface Subject {
  id: string;
  name: string;
  short: string;
  icon: string;
  description: string;
  classLevel: string;
  board: string;
  chapters: Chapter[];
  teacherQs?: TeacherQ[];
  /** [abbreviation, full form] */
  fullForms?: [string, string][];
  mock?: MockConfig;
  links?: { label: string; url: string }[];
}

export type QType = "mcq" | "fill" | "tf" | "ff";
