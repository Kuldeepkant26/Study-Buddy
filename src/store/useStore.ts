import { create } from "zustand";
import { persist, createJSONStorage } from "zustand/middleware";
import { localStore } from "./storage";
import { onCorrect, onWrong, type ReviewItem } from "@/lib/srs";
import { dayKey } from "@/lib/util";
import { DEFAULT_STUDENT_NAME } from "@/config";

export type ThemeId = "notebook" | "pastel" | "night" | "minimal";
export type FontId = "hand" | "neat";

export interface Prefs {
  name: string;
  theme: ThemeId;
  font: FontId;
  showStreak: boolean;
}

export interface QStat {
  seen: number;
  correct: number;
  /** was the latest attempt correct? */
  last: boolean;
  at: number;
}

export interface Exam {
  id: string;
  label: string;
  /** YYYY-MM-DD */
  date: string;
  subjectId?: string;
}

export interface Data {
  prefs: Prefs;
  stats: Record<string, QStat>;
  review: Record<string, ReviewItem>;
  /** best score % by key, e.g. "business-studies:mock", "business-studies:test:3" */
  best: Record<string, number>;
  exams: Exam[];
  mood: { k: string; day: string } | null;
  /** questions answered per day (YYYY-MM-DD) */
  activity: Record<string, number>;
  /** total mistakes fixed for good */
  mastered: number;
}

interface Actions {
  answer: (qid: string, ok: boolean) => void;
  saveBest: (key: string, scorePct: number) => void;
  setPrefs: (p: Partial<Prefs>) => void;
  addExam: (e: Omit<Exam, "id">) => void;
  removeExam: (id: string) => void;
  setMood: (k: string) => void;
  reset: () => void;
  importData: (raw: unknown) => boolean;
}

export const initialData = (): Data => ({
  prefs: { name: DEFAULT_STUDENT_NAME, theme: "notebook", font: "hand", showStreak: true },
  stats: {},
  review: {},
  best: {},
  exams: [],
  mood: null,
  activity: {},
  mastered: 0,
});

export const STORE_KEY = "study-buddy";

export const useStore = create<Data & Actions>()(
  persist(
    (set) => ({
      ...initialData(),

      answer: (qid, ok) =>
        set((s) => {
          const now = Date.now();
          const prev = s.stats[qid];
          const stats = {
            ...s.stats,
            [qid]: { seen: (prev?.seen ?? 0) + 1, correct: (prev?.correct ?? 0) + (ok ? 1 : 0), last: ok, at: now },
          };
          const review = { ...s.review };
          let mastered = s.mastered;
          if (!ok) {
            review[qid] = onWrong(review[qid], now);
          } else if (review[qid]) {
            const next = onCorrect(review[qid], now);
            if (next) review[qid] = next;
            else {
              delete review[qid];
              mastered++;
            }
          }
          const today = dayKey(now);
          const activity = { ...s.activity, [today]: (s.activity[today] ?? 0) + 1 };
          return { stats, review, activity, mastered };
        }),

      saveBest: (key, scorePct) =>
        set((s) => (scorePct > (s.best[key] ?? -1) ? { best: { ...s.best, [key]: scorePct } } : s)),

      setPrefs: (p) => set((s) => ({ prefs: { ...s.prefs, ...p } })),

      addExam: (e) =>
        set((s) => ({
          exams: [...s.exams, { ...e, id: Math.random().toString(36).slice(2, 10) }].sort((a, b) =>
            a.date.localeCompare(b.date),
          ),
        })),

      removeExam: (id) => set((s) => ({ exams: s.exams.filter((e) => e.id !== id) })),

      setMood: (k) => set({ mood: { k, day: dayKey() } }),

      reset: () => set((s) => ({ ...initialData(), prefs: s.prefs })),

      importData: (raw) => {
        const d = parseBackup(raw);
        if (!d) return false;
        set(d);
        return true;
      },
    }),
    {
      name: STORE_KEY,
      version: 1,
      storage: createJSONStorage(() => localStore),
      partialize: ({ prefs, stats, review, best, exams, mood, activity, mastered }): Data => ({
        prefs,
        stats,
        review,
        best,
        exams,
        mood,
        activity,
        mastered,
      }),
      merge: (persisted, current) => {
        const p = (persisted || {}) as Partial<Data>;
        return { ...current, ...p, prefs: { ...current.prefs, ...(p.prefs || {}) } };
      },
    },
  ),
);

/* ---------- backup ---------- */

export function exportBackup(): string {
  const { prefs, stats, review, best, exams, mood, activity, mastered } = useStore.getState();
  const data: Data = { prefs, stats, review, best, exams, mood, activity, mastered };
  return JSON.stringify({ app: "study-buddy", version: 1, exportedAt: new Date().toISOString(), data }, null, 2);
}

export function parseBackup(raw: unknown): Data | null {
  try {
    const obj = typeof raw === "string" ? JSON.parse(raw) : raw;
    const d = obj?.data ?? obj;
    if (!d || typeof d !== "object" || typeof d.stats !== "object" || typeof d.review !== "object") return null;
    const base = initialData();
    return {
      ...base,
      ...d,
      prefs: { ...base.prefs, ...(d.prefs || {}) },
      exams: Array.isArray(d.exams) ? d.exams : [],
    };
  } catch {
    return null;
  }
}
