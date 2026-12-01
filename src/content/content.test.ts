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
