/**
 * Content checks: run `npm test` after adding or editing a subject.
 * Catches wrong answer indexes, duplicate questions, missing blanks, etc.
 */
import { describe, expect, it } from "vitest";
import { SUBJECTS } from ".";
import { questionsOf } from "@/lib/questions";

describe.each(SUBJECTS.map((s) => [s.id, s] as const))("subject %s", (_id, subject) => {
  it("has unique chapter ids and question ids", () => {
    const chIds = subject.chapters.map((c) => c.id);
    expect(new Set(chIds).size).toBe(chIds.length);
    const ids = questionsOf(subject).map((q) => q.id);
    expect(new Set(ids).size).toBe(ids.length);
  });

  for (const c of subject.chapters) {
    it(`chapter ${c.id} questions are well-formed`, () => {
      expect(c.notes.length).toBeGreaterThan(0);
      for (const m of c.mcq) {
        expect(m.o.length, m.q).toBeGreaterThanOrEqual(2);
        expect(m.a, m.q).toBeGreaterThanOrEqual(0);
        expect(m.a, m.q).toBeLessThan(m.o.length);
        expect(new Set(m.o).size, m.q).toBe(m.o.length);
      }
      for (const f of c.fill) {
        expect(f.q.split("___").length, f.q).toBe(2);
        expect(f.a, f.q).toBe(f.a.toLowerCase());
        expect(f.a.trim().length, f.q).toBeGreaterThan(0);
      }
      for (const t of c.tf) expect(typeof t.a, t.q).toBe("boolean");
      for (const card of c.cards) expect(card).toHaveLength(2);
      for (const n of c.num ?? []) {
        expect(Number.isFinite(n.a), n.q).toBe(true);
        expect(n.steps.length, n.q).toBeGreaterThan(0);
        if (n.data) for (const row of n.data) expect(row.length, n.q).toBe(n.data[0].length);
      }
    });
  }

  it("parts and formulas point at real chapters", () => {
    if (subject.parts) {
      for (const c of subject.chapters) expect(subject.parts.some((p) => p.tag === c.tag), c.title).toBe(true);
      const labels = subject.chapters.map((c) => `${c.tag}${c.no}`);
      expect(new Set(labels).size).toBe(labels.length);
    }
    for (const f of subject.formulas ?? []) expect(subject.chapters.some((c) => c.id === f.ch), f.name).toBe(true);
  });

  it("teacher questions point at real chapters and have an answer", () => {
    for (const t of subject.teacherQs || []) {
      expect(subject.chapters.some((c) => c.id === t.ch), t.q).toBe(true);
      expect(!!t.a || !!t.table, t.q).toBe(true);
    }
  });

  it("mock test has enough questions of each type", () => {
    if (!subject.mock) return;
    const qs = questionsOf(subject);
    expect(qs.filter((q) => q.type === "mcq").length).toBeGreaterThanOrEqual(subject.mock.mcq);
    expect(qs.filter((q) => q.type === "fill").length).toBeGreaterThanOrEqual(subject.mock.fill);
    expect(qs.filter((q) => q.type === "tf").length).toBeGreaterThanOrEqual(subject.mock.tf);
    expect(qs.filter((q) => q.type === "num").length).toBeGreaterThanOrEqual(subject.mock.num ?? 0);
  });
});

/* ---------- lessons and written answers ---------- */
import { pearson, round, spearman, spearmanFromRanks } from "@/lib/stats";
import eco from "./economics";

const withPacks = SUBJECTS.filter((s) => s.chapters.some((c) => c.lesson || c.written));
describe.each(withPacks.map((s) => [s.id, s] as const))("exam packs: %s", (_id, subject) => {
  for (const c of subject.chapters) {
    if (c.lesson) {
      it(`chapter ${c.id} lesson is well-formed`, () => {
        const ids = c.lesson!.segments.map((s) => s.id);
        expect(new Set(ids).size).toBe(ids.length);
        for (const s of c.lesson!.segments) {
          expect(s.blocks.length, s.id).toBeGreaterThan(0);
          expect(s.check.length, s.id).toBeGreaterThan(0);
          for (const q of s.check) {
            expect(q.a, q.q).toBeGreaterThanOrEqual(0);
            expect(q.a, q.q).toBeLessThan(q.o.length);
            expect(new Set(q.o).size, q.q).toBe(q.o.length);
          }
          for (const b of s.blocks) {
            if (b.kind === "figure" && (b.figure.id === "pearson-steps" || b.figure.id === "spearman-steps")) expect(b.figure.x.length).toBe(b.figure.y.length);
            if (b.kind === "figure" && b.figure.id === "spearman-steps") expect(b.figure.names.length).toBe(b.figure.x.length);
            if (b.kind === "table" || (b.kind === "example" && b.data)) {
              const rows = b.kind === "table" ? b.rows : b.data!;
              for (const r of rows) expect(r.length, s.id).toBe(rows[0].length);
            }
          }
        }
      });
    }
    if (c.written) {
      it(`chapter ${c.id} written answers: marking points add up to the marks`, () => {
        const qs = c.written!.map((w) => w.q);
        expect(new Set(qs).size).toBe(qs.length);
        for (const w of c.written!) {
          expect(w.points.reduce((s, p) => s + p.marks, 0), w.q).toBeCloseTo(w.marks, 6);
          if (w.data) for (const r of w.data) expect(r.length, w.q).toBe(w.data[0].length);
        }
      });
    }
  }
});

describe("Correlation pack: every number shown is what the method gives", () => {
  const ch = eco.chapters.find((c) => c.id === 6)!;
  const num = (s: string) => Number(s.replace("−", "-"));
  const row = (data: string[][], i: number) => data[i].slice(1).map(num);
  const findQ = (start: string) => ch.written!.find((w) => w.q.startsWith(start))!;

  it("Pearson examples", () => {
    expect(round(pearson([0, 2, 4, 6, 8, 10, 12], [4, 4, 6, 10, 10, 8, 7]).r, 3)).toBe(0.644);
    const q20 = ch.written!.find((w) => w.source === "NCERT Ex. 20")!;
    const w20 = pearson(row(q20.data!, 0), row(q20.data!, 1));
    expect([round(w20.sumDx2, 2), round(w20.sumDy2, 2), round(w20.sumDxy, 2), round(w20.r, 3)]).toEqual([33.33, 133.33, 66.67, 1]);
    const q19 = ch.written!.find((w) => w.source === "NCERT Ex. 19")!;
    expect(round(pearson(row(q19.data!, 0), row(q19.data!, 1)).r, 3)).toBe(0);
    const q18 = ch.written!.find((w) => w.source === "NCERT Ex. 18 (corrected)")!;
    const w18 = pearson(row(q18.data!, 0), row(q18.data!, 1));
    expect([w18.meanX, w18.meanY, w18.sumDx2, w18.sumDy2, w18.sumDxy, round(w18.r, 3)]).toEqual([68, 69, 36, 44, 24, 0.603]);
  });

  it("Spearman examples", () => {
    const judges = findQ("Explain Spearman's rank correlation. Three judges").data!;
    const [A, B, C] = [row(judges, 1), row(judges, 2), row(judges, 3)];
    expect([spearmanFromRanks(A, B).sumD2, spearmanFromRanks(A, C).sumD2, spearmanFromRanks(B, C).sumD2]).toEqual([14, 10, 28]);
    expect(round(spearmanFromRanks(A, B).rs, 2)).toBe(0.3);
    expect(round(spearmanFromRanks(A, C).rs, 2)).toBe(0.5);
    expect(round(spearmanFromRanks(B, C).rs, 2)).toBe(-0.4);
    const marks = findQ("Calculate Spearman's rank correlation from the marks").data!;
    const w = spearman(row(marks, 1), row(marks, 2));
    expect([w.sumD2, round(w.rs, 2)]).toEqual([2, 0.9]);
    const tied = findQ("Calculate the rank correlation coefficient. Some values").data!;
    const t = spearman(row(tied, 0), row(tied, 1));
    expect([t.sumD2, t.correction, round(t.rs, 3)]).toEqual([41, 3, 0.733]);
  });
});
