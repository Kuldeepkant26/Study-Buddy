import { describe, expect, it } from "vitest";
import { displayFill, gradeFill, gradeNum, parseNumber } from "./grading";
import { INTERVAL_DAYS, onCorrect, onWrong } from "./srs";
import { addDays, dayKey, DAY } from "./util";
import { planExam, streak, suggest } from "./progress";
import { buildQuiz } from "./quiz";
import { questionsOf } from "./questions";
import bst from "@/content/business-studies";
import eco from "@/content/economics";

describe("gradeFill", () => {
  it("accepts exact, alt, case and punctuation differences", () => {
    expect(gradeFill({ a: "co-parceners", alt: ["coparceners"] }, "Co Parceners").ok).toBe(true);
    expect(gradeFill({ a: "warehousing", alt: ["warehouse"] }, "warehouse").ok).toBe(true);
  });
  it("allows one typo in 5+ letter words and two in 9+", () => {
    expect(gradeFill({ a: "premium" }, "premuim")).toEqual({ ok: false });
    expect(gradeFill({ a: "premium" }, "premiun")).toEqual({ ok: true, typo: true });
    expect(gradeFill({ a: "speculative" }, "speculatve")).toEqual({ ok: true, typo: true });
    expect(gradeFill({ a: "speculative" }, "specultve")).toEqual({ ok: true, typo: true });
  });
  it("is strict on short words and numbers", () => {
    expect(gradeFill({ a: "pure" }, "pur").ok).toBe(false);
    expect(gradeFill({ a: "1932" }, "1923").ok).toBe(false);
    expect(gradeFill({ a: "90", alt: ["90%"] }, "90 %").ok).toBe(true);
    expect(gradeFill({ a: "pure" }, "").ok).toBe(false);
  });
});

describe("numericals", () => {
  it("parses typed numbers with units and commas", () => {
    expect(parseNumber("1,250")).toBe(1250);
    expect(parseNumber("₹ 45.5")).toBe(45.5);
    expect(parseNumber("120%")).toBe(120);
    expect(parseNumber("72°")).toBe(72);
    expect(parseNumber("-0.8")).toBe(-0.8);
    expect(parseNumber("abc")).toBeNull();
    expect(parseNumber("")).toBeNull();
  });
  it("accepts small rounding differences only", () => {
    expect(gradeNum({ a: 25.67 }, "25.7").ok).toBe(true);
    expect(gradeNum({ a: 25.67 }, "26").ok).toBe(false);
    expect(gradeNum({ a: 0.84 }, "0.85").ok).toBe(true);
    expect(gradeNum({ a: 0.84 }, "0.86").ok).toBe(false);
    expect(gradeNum({ a: 40, tol: 0 }, "40").ok).toBe(true);
    expect(gradeNum({ a: 40, tol: 0 }, "40.2").ok).toBe(false);
  });
});

describe("displayFill", () => {
  it("capitalises inside proper names", () => {
    expect(displayFill({ q: "JHF business is governed by the Hindu ___ Act, 1956.", a: "succession" })).toBe("Succession");
    expect(displayFill({ q: "Risk which involves only the chance of loss is called ___ risk.", a: "pure" })).toBe("pure");
    expect(displayFill({ q: "___ is the reward for risk-taking in business.", a: "profit" })).toBe("Profit");
  });
});

describe("spaced repetition", () => {
  const now = new Date(2026, 11, 1, 18, 0).getTime();
  it("wrong → due now; correct climbs 1, 3, 7 days then graduates", () => {
    let item = onWrong(undefined, now);
    expect(item.box).toBe(0);
    expect(item.due).toBe(now);
    let t = now;
    for (let box = 1; box < INTERVAL_DAYS.length; box++) {
      const next = onCorrect(item, t)!;
      expect(next.box).toBe(box);
      expect(next.due).toBe(addDays(t, INTERVAL_DAYS[box]));
      item = next;
      t = next.due;
    }
    expect(onCorrect(item, t)).toBeNull();
  });
  it("correct before it is due changes nothing; wrong resets", () => {
    const item = onCorrect(onWrong(undefined, now), now)!;
    expect(onCorrect(item, now + 1000)).toEqual(item);
    const reset = onWrong(item, now + 2 * DAY);
    expect(reset.box).toBe(0);
    expect(reset.added).toBe(item.added);
  });
});

describe("streak", () => {
  const now = new Date(2026, 11, 10, 12).getTime();
  it("counts consecutive days, allowing today to be empty", () => {
    const a = { [dayKey(addDays(now, -1))]: 5, [dayKey(addDays(now, -2))]: 3, [dayKey(addDays(now, -4))]: 1 };
    expect(streak(a, now)).toBe(2);
    expect(streak({ ...a, [dayKey(now)]: 1 }, now)).toBe(3);
    expect(streak({}, now)).toBe(0);
  });
});

describe("exam planner", () => {
  const now = new Date(2026, 11, 1, 9).getTime();
  const empty = { stats: {}, review: {} };
  it("covers every chapter before the final-revision day", () => {
    const plan = planExam(bst, { id: "x", label: "Finals", date: dayKey(addDays(now, 6)), subjectId: bst.id }, empty, now);
    expect(plan).toHaveLength(6);
    expect(plan[plan.length - 1].tasks[0].kind).toBe("final");
    const covered = plan.flatMap((d) => d.tasks.flatMap((t) => (t.kind === "chapters" ? t.chapters.map((c) => c.id) : [])));
    expect(new Set(covered).size).toBe(8);
  });
  it("adds revision days when there is spare time", () => {
    const plan = planExam(bst, { id: "x", label: "Finals", date: dayKey(addDays(now, 20)), subjectId: bst.id }, empty, now);
    expect(plan.some((d) => d.tasks[0].kind === "revise")).toBe(true);
  });
  it("exam tomorrow → final revision only; past exam → no plan", () => {
    expect(planExam(bst, { id: "x", label: "T", date: dayKey(addDays(now, 1)) }, empty, now)[0].tasks[0].kind).toBe("final");
    expect(planExam(bst, { id: "x", label: "T", date: dayKey(now) }, empty, now)).toEqual([]);
  });
});

describe("quiz building", () => {
  const now = Date.now();
  it("chapter test has 10 mixed questions from that chapter", () => {
    const items = buildQuiz({ mode: "test", ch: 3 }, bst, {}, now);
    expect(items).toHaveLength(10);
    expect(items.every((i) => i.q.ch === 3)).toBe(true);
  });
  it("mock test follows the subject config and spans chapters", () => {
    const items = buildQuiz({ mode: "mock" }, bst, {}, now);
    expect(items).toHaveLength(21);
    expect(new Set(items.map((i) => i.q.ch)).size).toBeGreaterThanOrEqual(6);
    expect(items.map((i) => i.q.type).join(",")).toMatch(/^(mcq,){10}(fill,){6}(tf,){4}tf$/);
  });
  it("numerical chapters put 3 numericals in the chapter test; Eco mock ends with numericals", () => {
    const test = buildQuiz({ mode: "test", ch: 7 }, eco, {}, now);
    expect(test).toHaveLength(10);
    expect(test.filter((i) => i.kind === "num")).toHaveLength(3);
    const mock = buildQuiz({ mode: "mock" }, eco, {}, now);
    expect(mock).toHaveLength(25);
    expect(mock.slice(-4).every((i) => i.kind === "num")).toBe(true);
    expect(new Set(mock.map((i) => i.q.ch)).size).toBeGreaterThanOrEqual(12);
  });
  it("abbreviation fill answers display in capitals", () => {
    const q = questionsOf(eco).find((x) => x.type === "fill" && x.a === "hyv");
    expect(q && q.type === "fill" && displayFill(q)).toBe("HYV");
  });

  it("review picks only due mistakes", () => {
    const qs = questionsOf(bst);
    const review = { [qs[0].id]: onWrong(undefined, now), [qs[1].id]: { box: 1, due: now + DAY, added: now } };
    const items = buildQuiz({ mode: "review" }, bst, review, now);
    expect(items.map((i) => i.q.id)).toEqual([qs[0].id]);
  });
  it("prepared choices keep the right answer", () => {
    for (const item of buildQuiz({ mode: "practice", ch: 1, type: "mcq" }, bst, {}, now)) {
      if (item.kind !== "choice" || item.q.type !== "mcq") throw new Error("expected mcq");
      expect(item.options[item.correct]).toBe(item.q.o[item.q.a]);
    }
  });
  it("suggests fixing mistakes first", () => {
    const qs = questionsOf(bst);
    const s = suggest(bst, { stats: {}, review: { [qs[0].id]: onWrong(undefined, now) }, exams: [] }, now);
    expect(s.to).toContain("mode=review");
  });
});
