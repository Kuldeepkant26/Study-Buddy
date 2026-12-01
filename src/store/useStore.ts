import { create } from "zustand";
import { persist, createJSONStorage } from "zustand/middleware";
import { localStore } from "./storage";
import { onCorrect, onWrong, type ReviewItem } from "@/lib/srs";
import { dayKey } from "@/lib/util";
import { DEFAULT_STUDENT_NAME } from "@/config";
import { DEFAULT_ACCENT, DEFAULT_MODE, isAccent, isMode, type AccentId, type ThemeMode } from "@/lib/themes";
import { CONTENT_VERSION, migrateData } from "./migrate";

export interface Prefs {
  name: string;
  mode: ThemeMode;
  accent: AccentId;
  showStreak: boolean;
}

export interface QStat {
  seen: number;
  correct: number;
  /** was the latest attempt correct? */
  last: boolean;
  at: number;
  /** when it was first answered (missing for answers saved before this was tracked) */
  first?: number;
}

/** Self-marked written answer, kept per question. */
export interface WrittenAttempt {
  /** best score so far, in marks */
  best: number;
  /** latest score, in marks */
  last: number;
  max: number;
  attempts: number;
  at: number;
}

export interface Exam {
  id: string;
  label: string;
  /** YYYY-MM-DD */
  date: string;
  subjectId?: string;
  /** "final" = the subject's annual exam, used for the Exam Prep countdown */
  kind?: "final";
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
  /** content layout the question ids refer to (see store/migrate.ts) */
  contentVersion: number;
  /** completed lesson segments, by "subject:chapter" */
  lessons: Record<string, string[]>;
  /** self-marked written answers, by written question id */
  written: Record<string, WrittenAttempt>;
}

/** Local-only bookkeeping (not part of the synced data). */
export interface SyncMeta {
  /** user id this local copy belongs to; null = made before logging in */
  owner: string | null;
  /** when the data last changed (epoch ms); used for last-write-wins sync */
  updatedAt: number;
}

export const DATA_KEYS = ["prefs", "stats", "review", "best", "exams", "mood", "activity", "mastered", "contentVersion", "lessons", "written"] as const;

interface Actions {
  answer: (qid: string, ok: boolean) => void;
  saveBest: (key: string, scorePct: number) => void;
  setPrefs: (p: Partial<Prefs>) => void;
  addExam: (e: Omit<Exam, "id">) => void;
  removeExam: (id: string) => void;
  setMood: (k: string) => void;
  reset: () => void;
  importData: (raw: unknown) => boolean;
  /** mark a lesson segment as done ("subject:chapter", segment id) */
  completeSegment: (lessonKey: string, segmentId: string) => void;
  /** save a self-marked written answer */
  saveWritten: (id: string, score: number, max: number) => void;
  /** replace local data with a copy from the server (does not count as a local change) */
  applyRemote: (data: unknown, owner: string, updatedAt: number) => void;
  /** wipe everything on this device (logout) */
  clearAll: () => void;
}

export const initialData = (): Data => ({
  prefs: { name: DEFAULT_STUDENT_NAME, mode: DEFAULT_MODE, accent: DEFAULT_ACCENT, showStreak: true },
  stats: {},
  review: {},
  best: {},
  exams: [],
  mood: null,
  activity: {},
  mastered: 0,
  contentVersion: CONTENT_VERSION,
  lessons: {},
  written: {},
});

export const STORE_KEY = "study-buddy";

export const useStore = create<Data & SyncMeta & Actions>()(
  persist(
    (set) => ({
      ...initialData(),
      owner: null,
      updatedAt: 0,

      answer: (qid, ok) =>
        set((s) => {
          const now = Date.now();
          const prev = s.stats[qid];
          const stats = {
            ...s.stats,
            [qid]: { seen: (prev?.seen ?? 0) + 1, correct: (prev?.correct ?? 0) + (ok ? 1 : 0), last: ok, at: now, first: prev?.first ?? prev?.at ?? now },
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
          return { stats, review, activity, mastered, updatedAt: now };
        }),

      saveBest: (key, scorePct) =>
        set((s) => (scorePct > (s.best[key] ?? -1) ? { best: { ...s.best, [key]: scorePct }, updatedAt: Date.now() } : s)),

      setPrefs: (p) => set((s) => ({ prefs: { ...s.prefs, ...p }, updatedAt: Date.now() })),

      addExam: (e) =>
        set((s) => ({
          exams: [...s.exams, { ...e, id: Math.random().toString(36).slice(2, 10) }].sort((a, b) =>
            a.date.localeCompare(b.date),
          ),
          updatedAt: Date.now(),
        })),

      removeExam: (id) => set((s) => ({ exams: s.exams.filter((e) => e.id !== id), updatedAt: Date.now() })),

      setMood: (k) => set({ mood: { k, day: dayKey() }, updatedAt: Date.now() }),

      completeSegment: (key, segId) =>
        set((s) => {
          const done = s.lessons[key] ?? [];
          if (done.includes(segId)) return s;
          return { lessons: { ...s.lessons, [key]: [...done, segId] }, updatedAt: Date.now() };
        }),

      saveWritten: (id, score, max) =>
        set((s) => {
          const now = Date.now();
          const prev = s.written[id];
          const today = dayKey(now);
          return {
            written: {
              ...s.written,
              [id]: { best: Math.max(prev?.best ?? 0, score), last: score, max, attempts: (prev?.attempts ?? 0) + 1, at: now },
            },
            activity: { ...s.activity, [today]: (s.activity[today] ?? 0) + 1 },
            updatedAt: now,
          };
        }),

      reset: () => set((s) => ({ ...initialData(), prefs: s.prefs, updatedAt: Date.now() })),

      importData: (raw) => {
        const d = parseBackup(raw);
        if (!d) return false;
        set({ ...d, updatedAt: Date.now() });
        return true;
      },

      applyRemote: (raw, owner, updatedAt) => {
        const d = parseBackup(raw) ?? initialData();
        set({ ...d, owner, updatedAt });
      },

      clearAll: () => set({ ...initialData(), owner: null, updatedAt: 0 }),
    }),
    {
      name: STORE_KEY,
      version: 1,
      storage: createJSONStorage(() => localStore),
      partialize: ({ prefs, stats, review, best, exams, mood, activity, mastered, contentVersion, lessons, written, owner, updatedAt }): Data & SyncMeta => ({
        prefs,
        stats,
        review,
        best,
        exams,
        mood,
        activity,
        mastered,
        contentVersion,
        lessons,
        written,
        owner,
        updatedAt,
      }),
      merge: (persisted, current) => {
        const p = (persisted || {}) as Partial<Data>;
        // data saved before versioning has no contentVersion: treat it as v1 so it gets migrated
        const data = migrateData({ ...current, ...p, prefs: normalizePrefs(p.prefs), contentVersion: p.contentVersion ?? 1 });
        return { ...current, ...data };
      },
    },
  ),
);

/**
 * Clean up saved preferences: fills in missing values, drops unknown ones, and maps
 * settings saved by older versions (theme "notebook" | "pastel" | "night" | "minimal",
 * font "hand" | "neat") to the current mode + accent.
 */
export function normalizePrefs(raw: unknown): Prefs {
  const base = initialData().prefs;
  const p = (raw && typeof raw === "object" ? raw : {}) as Record<string, unknown>;
  return {
    name: typeof p.name === "string" && p.name.trim() ? p.name : base.name,
    mode: isMode(p.mode) ? p.mode : p.theme === "night" ? "dark" : base.mode,
    accent: isAccent(p.accent) ? p.accent : base.accent,
    showStreak: typeof p.showStreak === "boolean" ? p.showStreak : base.showStreak,
  };
}

/* ---------- backup ---------- */

/** Just the synced data fields of the current state. */
export function currentData(): Data {
  const s = useStore.getState();
  return Object.fromEntries(DATA_KEYS.map((k) => [k, s[k]])) as unknown as Data;
}

export function exportBackup(): string {
  return JSON.stringify({ app: "study-buddy", version: 1, exportedAt: new Date().toISOString(), data: currentData() }, null, 2);
}

export function parseBackup(raw: unknown): Data | null {
  try {
    const obj = typeof raw === "string" ? JSON.parse(raw) : raw;
    const d = obj?.data ?? obj;
    if (!d || typeof d !== "object" || typeof d.stats !== "object" || typeof d.review !== "object") return null;
    const base = initialData();
    const picked = Object.fromEntries(DATA_KEYS.filter((k) => k in d).map((k) => [k, d[k]]));
    return migrateData({
      ...base,
      ...picked,
      prefs: normalizePrefs(d.prefs),
      exams: Array.isArray(d.exams) ? d.exams : [],
      contentVersion: typeof d.contentVersion === "number" ? d.contentVersion : 1,
    });
  } catch {
    return null;
  }
}
