import { useEffect, useMemo, useRef, useState } from "react";
import { Link, useParams, useSearchParams } from "react-router-dom";
import { getSubject } from "@/content";
import { chLabel, type Subject } from "@/content/types";
import { useStore } from "@/store/useStore";
import { bestKey, buildQuiz, instantFeedback, parseSpec, quizTitle, type QuizSpec } from "@/lib/quiz";
import type { Prepared } from "@/lib/questions";
import { gradeFill, gradeNum } from "@/lib/grading";
import { pct } from "@/lib/util";
import { confetti } from "@/lib/confetti";
import { QuestionCard, Steps, correctText, type Response } from "@/components/QuestionCard";
import { Bar, Html, Page, TopBar } from "@/components/ui";
import NotFound from "./NotFound";

type Value = number | string | undefined;

function grade(item: Prepared, value: Value): Response {
  if (value === undefined || value === "") return { given: value ?? "", ok: false };
  if (item.kind === "choice") return { given: value, ok: value === item.correct };
  if (item.kind === "num") return { given: value, ok: gradeNum(item.q, String(value)).ok };
  const g = gradeFill(item.q, String(value));
  return { given: value, ok: g.ok, typo: g.typo };
}

export default function QuizPage() {
  const { sid } = useParams();
  const [params] = useSearchParams();
  const subject = getSubject(sid);
  if (!subject) return <NotFound />;
  return <Quiz key={params.toString()} subject={subject} spec={parseSpec(params)} />;
}

function Quiz({ subject, spec }: { subject: Subject; spec: QuizSpec }) {
  const answer = useStore((s) => s.answer);
  const saveBest = useStore((s) => s.saveBest);
  const [round, setRound] = useState(0);
  const items = useMemo(
    () => buildQuiz(spec, subject, useStore.getState().review),
    // rebuild only when retrying
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [round],
  );
  const exam = !instantFeedback(spec.mode);
  const [i, setI] = useState(0);
  const [values, setValues] = useState<Value[]>([]);
  const [results, setResults] = useState<(Response | undefined)[]>([]);
  const [done, setDone] = useState(false);
  const nextRef = useRef<HTMLButtonElement>(null);

  const minutes = spec.mode === "mock" && spec.timer ? (subject.mock?.minutes ?? 20) : 0;
  const [endsAt, setEndsAt] = useState(() => (minutes ? Date.now() + minutes * 60_000 : 0));
  const [now, setNow] = useState(Date.now());

  const backTo = spec.ch ? `/s/${subject.id}/c/${spec.ch}` : `/s/${subject.id}`;
  const item = items[i];
  const result = results[i];

  function finish(finalValues = values) {
    let all = results;
    if (exam) {
      all = items.map((it, k) => grade(it, finalValues[k]));
      items.forEach((it, k) => {
        if (finalValues[k] !== undefined && finalValues[k] !== "") answer(it.q.id, all[k]!.ok);
      });
      setResults(all);
    }
    const score = all.filter((r) => r?.ok).length;
    const p = pct(score, items.length);
    const key = bestKey(spec, subject);
    if (key) saveBest(key, p);
    if (p >= 80) confetti();
    setDone(true);
    window.scrollTo({ top: 0 });
  }

  useEffect(() => {
    if (!endsAt || done) return;
    const t = setInterval(() => setNow(Date.now()), 1000);
    return () => clearInterval(t);
  }, [endsAt, done]);

  useEffect(() => {
    if (endsAt && !done && now >= endsAt) finish();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [now]);

  useEffect(() => {
    if (result) nextRef.current?.focus({ preventScroll: true });
  }, [result]);

  function setValue(v: number | string) {
    const vs = values.slice();
    vs[i] = v;
    setValues(vs);
    if (!exam && item.kind === "choice") reveal(v);
  }

  function reveal(v: Value = values[i]) {
    if (results[i] || v === undefined || v === "") return;
    const r = grade(item, v);
    const rs = results.slice();
    rs[i] = r;
    setResults(rs);
    answer(item.q.id, r.ok);
  }

  function next() {
    if (i < items.length - 1) {
      setI(i + 1);
      window.scrollTo({ top: 0 });
    } else finish();
  }

  function retry() {
    setRound((r) => r + 1);
    setI(0);
    setValues([]);
    setResults([]);
    setDone(false);
    setEndsAt(minutes ? Date.now() + minutes * 60_000 : 0);
  }

  const title = quizTitle(spec, subject);

  if (!items.length) {
    return (
      <Page>
        <TopBar back={backTo} />
        <h1>{title}</h1>
        <div className="empty">
          <span style={{ fontSize: "2.4rem" }}>🎉</span>
          <p>{spec.mode === "review" ? "No mistakes due right now. Come back later or practise a chapter." : "No questions here yet."}</p>
          <Link className="btn ghost small" to={`/s/${subject.id}`}>
            Back to {subject.name}
          </Link>
        </div>
      </Page>
    );
  }

  if (done) {
    return (
      <Page>
        <TopBar back={backTo} />
        <Results subject={subject} spec={spec} items={items} values={values} results={results} onRetry={retry} title={title} />
      </Page>
    );
  }

  const answeredCount = values.filter((v) => v !== undefined && v !== "").length;
  const left = Math.max(0, Math.ceil((endsAt - now) / 1000));
  const chapter = subject.chapters.find((c) => c.id === item.q.ch);

  return (
    <Page>
      <TopBar back={backTo} backLabel="← Quit" />
      <div className="qtop">
        <h2>{title}</h2>
        <div className="row" style={{ gap: 8 }}>
          {endsAt > 0 && (
            <span className={`timer ${left < 120 ? "low" : ""}`} aria-live="off">
              ⏱ {String(Math.floor(left / 60)).padStart(2, "0")}:{String(left % 60).padStart(2, "0")}
            </span>
          )}
          <span className="dp">
            <b>{i + 1}</b> / {items.length}
          </span>
        </div>
      </div>
      <div className="prog" aria-hidden="true">
        <i style={{ width: `${((exam ? answeredCount : i + (result ? 1 : 0)) / items.length) * 100}%` }} />
      </div>

      <div className="card taped">
        <QuestionCard
          key={item.q.id + round}
          item={item}
          value={values[i]}
          onChange={setValue}
          onSubmit={() => (exam ? next() : reveal())}
          result={exam ? undefined : result}
          exam={exam}
          chapterLabel={chapter && spec.mode !== "test" && spec.mode !== "practice" ? `${chLabel(chapter)} · ${chapter.short}` : undefined}
        />
      </div>

      <div className="qnav">
        {exam ? (
          <>
            <button className="btn ghost small" onClick={() => setI(Math.max(0, i - 1))} disabled={i === 0}>
              ← Prev
            </button>
            {i < items.length - 1 ? (
              <button className="btn small" onClick={next}>
                {values[i] === undefined || values[i] === "" ? "Skip →" : "Next →"}
              </button>
            ) : (
              <button className="btn small" onClick={() => finish()}>
                Finish test ✓
              </button>
            )}
          </>
        ) : (
          <>
            <span className="small">{results.filter((r) => r?.ok).length} correct so far</span>
            {result && (
              <button ref={nextRef} className="btn small" onClick={next}>
                {i < items.length - 1 ? "Next →" : "See results"}
              </button>
            )}
          </>
        )}
      </div>
      {exam && i < items.length - 1 && answeredCount > 0 && (
        <button className="linkbtn" onClick={() => finish()}>
          Finish now ({answeredCount}/{items.length} answered)
        </button>
      )}
    </Page>
  );
}

function stampFor(p: number) {
  return p >= 90 ? "Topper!" : p >= 75 ? "Great work" : p >= 50 ? "Good try" : "Keep going";
}

function Results({
  subject,
  spec,
  items,
  values,
  results,
  onRetry,
  title,
}: {
  subject: Subject;
  spec: QuizSpec;
  items: Prepared[];
  values: Value[];
  results: (Response | undefined)[];
  onRetry: () => void;
  title: string;
}) {
  const [showAll, setShowAll] = useState(false);
  const score = results.filter((r) => r?.ok).length;
  const p = pct(score, items.length);
  const wrong = items.map((it, k) => ({ it, k })).filter(({ k }) => !results[k]?.ok);
  // skipped questions aren't saved as mistakes, so only count answered-but-wrong ones
  const toFix = wrong.filter(({ k }) => values[k] !== undefined && values[k] !== "").length;
  const best = useStore((s) => {
    const key = bestKey(spec, subject);
    return key ? s.best[key] : undefined;
  });

  const byChapter = useMemo(() => {
    if (spec.mode !== "mock") return [];
    return subject.chapters
      .map((c) => {
        const ks = items.map((it, k) => ({ it, k })).filter(({ it }) => it.q.ch === c.id);
        return { c, total: ks.length, ok: ks.filter(({ k }) => results[k]?.ok).length };
      })
      .filter((r) => r.total > 0);
  }, [spec.mode, subject, items, results]);

  const list = showAll ? items.map((it, k) => ({ it, k })) : wrong;
  const givenText = (it: Prepared, v: Value) =>
    v === undefined || v === "" ? "(skipped)" : it.kind === "choice" ? it.options[v as number] : String(v);
  const label = (it: Prepared) => {
    const c = subject.chapters.find((x) => x.id === it.q.ch);
    return c ? `${chLabel(c)} · ${c.short}` : "";
  };

  return (
    <div className="res">
      <span className="eyebrow">{title} · results</span>
      <div className="scoreline">
        <div className="bigscore">
          {score}
          <small>/{items.length}</small>
        </div>
        <div className="stamp">{stampFor(p)}</div>
      </div>
      <p className="sub">
        {p}%{best !== undefined && spec.mode !== "review" ? ` · best ${best}%` : ""}
        {spec.mode === "review" && ` · ${score} fixed, ${items.length - score} still need work`}
      </p>

      {byChapter.length > 0 && (
        <div className="breakdown">
          <h3>By chapter</h3>
          {byChapter.map(({ c, total, ok }) => {
            const cp = pct(ok, total);
            return (
              <Link key={c.id} to={`/s/${subject.id}/c/${c.id}`} className={`bd ${cp < 60 ? "weak" : ""}`} style={{ color: "inherit", textDecoration: "none" }}>
                <span>
                  {chLabel(c)} · {c.short}
                </span>
                <Bar value={cp} />
                <span className="n">
                  {ok}/{total}
                </span>
              </Link>
            );
          })}
        </div>
      )}

      <div className="row">
        {toFix > 0 && spec.mode !== "review" && (
          <Link className="btn" to={`/s/${subject.id}/quiz?mode=review`}>
            Fix {toFix === 1 ? "this mistake" : `these ${toFix}`} now
          </Link>
        )}
        <button className="btn ghost" onClick={onRetry}>
          {spec.mode === "review" ? "Next round" : "Try again"}
        </button>
      </div>

      <div className="review">
        <div className="row" style={{ justifyContent: "space-between", width: "100%" }}>
          <h3>{showAll ? "All answers" : wrong.length ? "Check your mistakes" : "No mistakes!"}</h3>
          <button className="linkbtn" onClick={() => setShowAll(!showAll)}>
            {showAll ? "Show mistakes only" : "Show all"}
          </button>
        </div>
        {list.map(({ it, k }) => {
          const ok = !!results[k]?.ok;
          return (
            <div key={it.q.id} className={`rv ${ok ? "" : "no"}`}>
              <span className="small">{label(it)}</span>
              <Html as="p" className="rq" html={it.q.q.replace("___", "_____")} />
              {!ok && <p className="small">Your answer: {givenText(it, values[k])}</p>}
              <p>
                <b>{correctText(it)}</b>
              </p>
              {it.kind === "num" ? <Steps steps={it.q.steps} /> : <Html as="p" className="small" html={it.q.e} />}
            </div>
          );
        })}
      </div>
    </div>
  );
}
