import { describe, expect, it } from "vitest";
import eco from "@/content/economics";
import { SUBJECTS } from "@/content";
import { questionsOf } from "./questions";
import { chapterReadiness, examSummary, finalExamDate, tierOf, topPriority } from "./readiness";
import { onWrong } from "./srs";
import { writtenOf } from "./written";
import { parseDay } from "./util";
import { CONTENT_VERSION, migrateData } from "@/store/migrate";
import { initialData, parseBackup, type Data, type QStat } from "@/store/useStore";

const now = parseDay("2026-12-01") + 10 * 3600_000;
const right = (at = now): QStat => ({ seen: 1, correct: 1, last: true, at });

describe("exam blueprints", () => {
  for (const s of SUBJECTS.filter((x) => x.exam)) {
    const bp = s.exam!;
    it(`${s.id}: sections, chapter marks and time plan add up`, () => {
      expect(bp.sections.reduce((t, x) => t + x.count * x.marks, 0)).toBe(bp.totalMarks);
      expect(bp.weights.reduce((t, w) => t + w.marks, 0)).toBe(bp.totalMarks);
      expect(bp.readingMinutes + bp.checkingMinutes + bp.sections.reduce((t, x) => t + x.minutes, 0)).toBe(bp.minutes);
      expect(bp.levels.reduce((t, l) => t + l.pct, 0)).toBe(100);
    });
    it(`${s.id}: every chapter has exactly one weight with likely questions`, () => {
      expect(bp.weights.map((w) => w.ch).sort((a, b) => a - b)).toEqual(s.chapters.map((c) => c.id).sort((a, b) => a - b));
      for (const w of bp.weights) expect(w.likely.length, `chapter ${w.ch}`).toBeGreaterThan(0);
    });
  }
});

describe("readiness and priorities", () => {
  const corr = eco.chapters.find((c) => c.id === 6)!;

  it("a chapter nobody has touched is not started and fully at risk", () => {
    const r = chapterReadiness(eco, corr, { stats: {}, review: {} });
    expect(r).toMatchObject({ value: 0, status: "not-started", answered: 0 });
    const s = examSummary(eco, { stats: {}, review: {} })!;
    expect(s.projected).toBe(0);
    expect(s.atRisk).toBe(100);
  });

  it("chapter without a pack: all questions right → exam-ready; numericals and objective questions both count", () => {
    const index = eco.chapters.find((c) => c.id === 7)!;
    const qs = questionsOf(eco).filter((q) => q.ch === 7);
    const all = Object.fromEntries(qs.map((q) => [q.id, right()]));
    expect(chapterReadiness(eco, index, { stats: all, review: {} })).toMatchObject({ pct: 100, status: "exam-ready" });

    const objOnly = Object.fromEntries(qs.filter((q) => q.type !== "num").map((q) => [q.id, right()]));
    const r = chapterReadiness(eco, index, { stats: objOnly, review: {} });
    expect(r.parts.map((p) => p.key)).toEqual(["objective", "skills"]);
    expect(r.pct).toBe(44); // objective weight 0.20 of 0.45
  });

  it("chapter with a full pack needs the lesson and written answers too", () => {
    const qs = questionsOf(eco).filter((q) => q.ch === 6);
    const stats = Object.fromEntries(qs.map((q) => [q.id, right()]));
    const onlyQuestions = chapterReadiness(eco, corr, { stats, review: {} });
    expect(onlyQuestions.parts.map((p) => p.key)).toEqual(["learn", "objective", "skills", "written"]);
    expect(onlyQuestions.pct).toBe(53); // (0.20 + 0.25) of 0.85
    expect(onlyQuestions.status).toBe("practised");

    const lessons = { "economics:6": corr.lesson!.segments.map((s) => s.id) };
    const written = Object.fromEntries(writtenOf(eco, corr).map((w) => [w.id, { best: w.marks, last: w.marks, max: w.marks, attempts: 1, at: now }]));
    expect(chapterReadiness(eco, corr, { stats, review: {}, lessons, written })).toMatchObject({ pct: 100, status: "exam-ready" });
  });

  it("a mistake waiting in the notebook does not count as mastered", () => {
    const q = questionsOf(eco).find((x) => x.ch === 6 && x.type === "mcq")!;
    const r = chapterReadiness(eco, corr, { stats: { [q.id]: right() }, review: { [q.id]: onWrong(undefined, now) } });
    expect(r.value).toBe(0);
    expect(r.status).toBe("learning");
  });

  it("orders by tier, then marks at risk; top priority skips exam-ready chapters", () => {
    expect([tierOf(18), tierOf(10), tierOf(9), tierOf(4), tierOf(3)]).toEqual(["must", "must", "should", "should", "quick"]);
    const s = examSummary(eco, { stats: {}, review: {} })!;
    expect(s.items[0].chapter.id).toBe(19); // India vs neighbours, 18 marks
    expect(s.items.slice(0, 5).every((i) => i.tier === "must")).toBe(true);
    const ready = Object.fromEntries(questionsOf(eco).filter((q) => q.ch === 19).map((q) => [q.id, right()]));
    const next = topPriority(examSummary(eco, { stats: ready, review: {} })!)!;
    expect(next.chapter.id).not.toBe(19);
    expect(next.weight.marks).toBe(12);
  });

  it("final exam date: the blueprint estimate until a final exam is set in the planner", () => {
    expect(finalExamDate(eco, [], now)).toMatchObject({ date: "2027-03-10", estimated: true, days: 99 });
    const set = finalExamDate(eco, [{ id: "x", label: "Eco final", date: "2027-02-20", subjectId: "economics", kind: "final" }], now);
    expect(set).toMatchObject({ date: "2027-02-20", estimated: false, days: 81, examId: "x" });
    // a unit test for the same subject is not the final
    expect(finalExamDate(eco, [{ id: "y", label: "Unit test", date: "2026-12-05", subjectId: "economics" }], now)?.estimated).toBe(true);
  });
});

describe("progress migration to the textbook's chapters (v2)", () => {
  const v1 = (): Data => ({
    ...initialData(),
    contentVersion: 1,
    stats: {
      "economics:7:mcq:aaa": { seen: 2, correct: 1, last: true, at: 100 },
      "economics:2:fill:bbb": { seen: 1, correct: 0, last: false, at: 50 },
      "economics:9:tf:ccc": { seen: 1, correct: 1, last: true, at: 70 },
      "economics:12:mcq:ddd": { seen: 1, correct: 1, last: true, at: 80 },
      "business-studies:7:mcq:eee": { seen: 1, correct: 1, last: true, at: 90 },
    },
    review: { "economics:8:num:fff": { box: 1, due: 500, added: 10 } },
    best: { "economics:test:7": 60, "economics:test:8": 80, "economics:practice:10:mcq": 90, "economics:mock": 40, "business-studies:test:7": 70 },
  });

  it("moves progress to the new chapter ids and leaves other chapters and subjects alone", () => {
    const d = migrateData(v1());
    expect(Object.keys(d.stats).sort()).toEqual(
      ["business-studies:7:mcq:eee", "economics:1:fill:bbb", "economics:12:mcq:ddd", "economics:4:tf:ccc", "economics:5:mcq:aaa"].sort(),
    );
    expect(d.review).toEqual({ "economics:5:num:fff": { box: 1, due: 500, added: 10 } });
    // merged chapters keep the better score
    expect(d.best).toEqual({ "economics:test:5": 80, "economics:practice:6:mcq": 90, "economics:mock": 40, "business-studies:test:7": 70 });
    expect(d.contentVersion).toBe(CONTENT_VERSION);
  });

  it("merges answers to the same question and runs only once", () => {
    const d = v1();
    d.stats["economics:1:mcq:zzz"] = { seen: 1, correct: 1, last: true, at: 10 };
    d.stats["economics:2:mcq:zzz"] = { seen: 3, correct: 1, last: false, at: 20 };
    const m = migrateData(d);
    expect(m.stats["economics:1:mcq:zzz"]).toEqual({ seen: 4, correct: 2, last: false, at: 20, first: 10 });
    expect(migrateData(m)).toEqual(m);
  });

  it("old backups and synced copies are migrated when loaded", () => {
    const { contentVersion: _drop, ...old } = v1();
    const parsed = parseBackup({ data: old })!;
    expect(parsed.stats["economics:5:mcq:aaa"]).toBeDefined();
    expect(parsed.contentVersion).toBe(CONTENT_VERSION);
  });

  it("every saved question id still points at a real question after migration", () => {
    const ids = new Set(questionsOf(eco).map((q) => q.id));
    for (const q of questionsOf(eco)) expect(ids.has(q.id)).toBe(true);
    // a v1 id whose text still exists maps onto an existing v2 id
    const corrQ = questionsOf(eco).find((q) => q.ch === 6 && q.type === "mcq")!;
    const v1Id = corrQ.id.replace("economics:6:", "economics:10:");
    const m = migrateData({ ...initialData(), contentVersion: 1, stats: { [v1Id]: right() } });
    expect(ids.has(Object.keys(m.stats)[0])).toBe(true);
  });
});
