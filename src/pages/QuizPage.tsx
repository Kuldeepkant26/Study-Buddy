import { useEffect, useMemo, useRef, useState, type ReactNode } from "react";
import { Link, useParams, useSearchParams } from "react-router-dom";
import { ArrowRight, Check, ChevronLeft, CircleCheck, CircleX, PartyPopper, RotateCcw, Timer, X } from "lucide-react";
import { getSubject } from "@/content";
import { chLabel, type Subject } from "@/content/types";
import { useStore } from "@/store/useStore";
import { bestKey, buildQuiz, instantFeedback, parseSpec, quizTitle, type QuizSpec } from "@/lib/quiz";
import type { Prepared } from "@/lib/questions";
import { gradeFill, gradeNum } from "@/lib/grading";
import { pct } from "@/lib/util";
import { confetti } from "@/lib/confetti";
import { cn } from "@/lib/cn";
import { QuestionCard, Steps, correctText, type Response } from "@/components/study/QuestionCard";
import { Badge, Button, ButtonLink, Card, CardHeader, EmptyState, Html, Progress, ProgressRing, SectionHeading, type Tone } from "@/components/ui";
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

/** Full-screen quiz layout: slim header (quit, title, extras), optional progress line, centred content. */
function QuizLayout({
  backTo,
  title,
  subtitle,
  right,
  progress,
  children,
}: {
  backTo: string;
  title: string;
  subtitle?: string;
  right?: ReactNode;
  progress?: number;
  children: ReactNode;
}) {
  return (
    <>
      <header className="sticky top-0 z-30 border-b border-border bg-background/85 pt-[env(safe-area-inset-top)] backdrop-blur-xl backdrop-saturate-150">
        <div className="mx-auto flex h-14 max-w-3xl items-center gap-3 px-4 sm:px-6">
          <ButtonLink to={backTo} variant="ghost" size="icon-sm" aria-label="Quit" title="Quit">
            <X />
          </ButtonLink>
          <div className="min-w-0 flex-1">
            <p className="truncate text-sm font-semibold tracking-tight">{title}</p>
            {subtitle && <p className="truncate text-xs text-muted-foreground">{subtitle}</p>}
          </div>
          {right}
        </div>
        {progress !== undefined && (
          <div className="h-0.5 bg-foreground/[0.06]" aria-hidden="true">
            <div className="h-full bg-primary transition-[width] duration-500 ease-out" style={{ width: `${progress}%` }} />
          </div>
        )}
      </header>
      <div className="mx-auto w-full max-w-3xl animate-enter space-y-6 px-4 py-6 pb-[calc(2rem+env(safe-area-inset-bottom))] sm:px-6 sm:py-10">{children}</div>
    </>
  );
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

  function goTo(k: number) {
    setI(k);
    window.scrollTo({ top: 0 });
  }

  function next() {
    if (i < items.length - 1) goTo(i + 1);
    else finish();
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
      <QuizLayout backTo={backTo} title={title} subtitle={subject.name}>
        <Card>
          <EmptyState
            icon={spec.mode === "review" ? PartyPopper : CircleCheck}
            title={spec.mode === "review" ? "No mistakes due right now" : "No questions here yet"}
            description={spec.mode === "review" ? "Come back later, or practise a chapter in the meantime." : undefined}
            action={
              <ButtonLink variant="outline" to={`/s/${subject.id}`}>
                Back to {subject.name}
              </ButtonLink>
            }
          />
        </Card>
      </QuizLayout>
    );
  }

  if (done) {
    return (
      <QuizLayout backTo={backTo} title={title} subtitle={`${subject.name} · results`}>
        <Results subject={subject} spec={spec} items={items} values={values} results={results} onRetry={retry} title={title} />
      </QuizLayout>
    );
  }

  const isAnswered = (k: number) => values[k] !== undefined && values[k] !== "";
  const answeredCount = values.filter((v) => v !== undefined && v !== "").length;
  const left = Math.max(0, Math.ceil((endsAt - now) / 1000));
  const chapter = subject.chapters.find((c) => c.id === item.q.ch);
  const progress = ((exam ? answeredCount : i + (result ? 1 : 0)) / items.length) * 100;

  return (
    <QuizLayout
      backTo={backTo}
      title={title}
      subtitle={`Question ${i + 1} of ${items.length}`}
      progress={progress}
      right={
        endsAt > 0 && (
          <span
            className={cn(
              "inline-flex items-center gap-1.5 rounded-full px-2.5 py-1 text-sm font-medium tabular-nums transition-colors",
              left < 120 ? "bg-danger/10 text-danger" : "bg-foreground/[0.06] text-foreground",
            )}
            aria-live="off"
          >
            <Timer className="size-3.5" aria-hidden="true" />
            {String(Math.floor(left / 60)).padStart(2, "0")}:{String(left % 60).padStart(2, "0")}
          </span>
        )
      }
    >
      <Card key={item.q.id + round} className="animate-enter p-5 sm:p-8">
        <QuestionCard
          item={item}
          value={values[i]}
          onChange={setValue}
          onSubmit={() => (exam ? next() : reveal())}
          result={exam ? undefined : result}
          exam={exam}
          chapterLabel={chapter && spec.mode !== "test" && spec.mode !== "practice" ? `${chLabel(chapter)} · ${chapter.short}` : undefined}
        />
      </Card>

      <div className="flex items-center justify-between gap-3">
        {exam ? (
          <>
            <Button variant="outline" onClick={() => goTo(Math.max(0, i - 1))} disabled={i === 0}>
              <ChevronLeft /> Previous
            </Button>
            {i < items.length - 1 ? (
              <Button onClick={next} variant={isAnswered(i) ? "primary" : "secondary"}>
                {isAnswered(i) ? "Next" : "Skip"} <ArrowRight />
              </Button>
            ) : (
              <Button onClick={() => finish()}>
                <Check /> Finish test
              </Button>
            )}
          </>
        ) : (
          <>
            <span className="text-sm text-muted-foreground tabular-nums">{results.filter((r) => r?.ok).length} correct so far</span>
            {result && (
              <Button ref={nextRef} onClick={next}>
                {i < items.length - 1 ? "Next question" : "See results"} <ArrowRight />
              </Button>
            )}
          </>
        )}
      </div>

      {exam && (
        <Card className="space-y-4 p-5">
          <div className="flex items-center justify-between gap-3 text-sm">
            <span className="font-medium">Questions</span>
            <span className="text-muted-foreground tabular-nums">
              {answeredCount} of {items.length} answered
            </span>
          </div>
          <div className="grid grid-cols-8 gap-1.5 sm:grid-cols-10">
            {items.map((it, k) => (
              <button
                key={it.q.id}
                type="button"
                onClick={() => goTo(k)}
                aria-label={`Question ${k + 1}${isAnswered(k) ? ", answered" : ""}`}
                aria-current={k === i ? "step" : undefined}
                className={cn(
                  "grid h-8 place-items-center rounded-md border text-xs font-medium tabular-nums transition-colors",
                  k === i
                    ? "border-primary bg-primary text-primary-foreground"
                    : isAnswered(k)
                      ? "border-primary/30 bg-primary/10 text-primary"
                      : "border-border text-muted-foreground hover:border-foreground/25 hover:text-foreground",
                )}
              >
                {k + 1}
              </button>
            ))}
          </div>
          {i < items.length - 1 && answeredCount > 0 && (
            <Button variant="link" onClick={() => finish()} className="text-sm">
              Finish now and see results
            </Button>
          )}
        </Card>
      )}
    </QuizLayout>
  );
}

function verdict(p: number): { label: string; tone: Tone; ring: "success" | "primary" | "warning" } {
  if (p >= 90) return { label: "Outstanding", tone: "success", ring: "success" };
  if (p >= 75) return { label: "Great work", tone: "success", ring: "success" };
  if (p >= 50) return { label: "Good effort", tone: "primary", ring: "primary" };
  return { label: "Keep practising", tone: "warning", ring: "warning" };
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
  const v = verdict(p);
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
  const givenText = (it: Prepared, val: Value) =>
    val === undefined || val === "" ? "Skipped" : it.kind === "choice" ? it.options[val as number] : String(val);
  const label = (it: Prepared) => {
    const c = subject.chapters.find((x) => x.id === it.q.ch);
    return c ? `${chLabel(c)} · ${c.short}` : "Full forms";
  };

  return (
    <div className="space-y-8">
      <Card className="relative overflow-hidden">
        <div className="pointer-events-none absolute inset-0 bg-linear-to-br from-primary/[0.07] via-transparent to-transparent" aria-hidden="true" />
        <div className="relative flex flex-col items-center gap-6 p-6 text-center sm:flex-row sm:p-8 sm:text-left">
          <ProgressRing value={p} size={132} thickness={10} tone={v.ring} label="Score">
            <div>
              <p className="text-3xl font-semibold tracking-tight tabular-nums">
                {score}
                <span className="text-lg text-muted-foreground">/{items.length}</span>
              </p>
              <p className="text-xs text-muted-foreground tabular-nums">{p}%</p>
            </div>
          </ProgressRing>
          <div className="space-y-3">
            <Badge tone={v.tone}>{v.label}</Badge>
            <h1 className="text-2xl font-semibold tracking-tight">{title} complete</h1>
            <p className="text-sm text-muted-foreground tabular-nums">
              {spec.mode === "review"
                ? `${score} fixed, ${items.length - score} still need work`
                : `You scored ${p}%${best !== undefined ? ` · your best is ${best}%` : ""}`}
            </p>
            <div className="flex flex-wrap justify-center gap-2 pt-1 sm:justify-start">
              {toFix > 0 && spec.mode !== "review" && (
                <ButtonLink to={`/s/${subject.id}/quiz?mode=review`}>
                  Fix {toFix === 1 ? "this mistake" : `these ${toFix} mistakes`} <ArrowRight />
                </ButtonLink>
              )}
              <Button variant="outline" onClick={onRetry}>
                <RotateCcw /> {spec.mode === "review" ? "Next round" : "Try again"}
              </Button>
            </div>
          </div>
        </div>
      </Card>

      {byChapter.length > 0 && (
        <Card>
          <CardHeader title="By chapter" description="Chapters under 60% are worth revising first." />
          <div className="space-y-1 p-3 sm:p-4">
            {byChapter.map(({ c, total, ok }) => {
              const cp = pct(ok, total);
              const weak = cp < 60;
              return (
                <Link
                  key={c.id}
                  to={`/s/${subject.id}/c/${c.id}`}
                  className="grid grid-cols-[minmax(0,1fr)_5rem_3rem] items-center gap-3 rounded-lg px-2 py-2 text-sm transition-colors hover:bg-muted/70 sm:grid-cols-[minmax(0,1fr)_9rem_3rem]"
                >
                  <span className="truncate">
                    <span className="text-muted-foreground">{chLabel(c)}</span> · {c.short}
                  </span>
                  <Progress value={cp} tone={weak ? "danger" : "success"} />
                  <span className={cn("text-right tabular-nums", weak ? "font-semibold text-danger" : "text-muted-foreground")}>
                    {ok}/{total}
                  </span>
                </Link>
              );
            })}
          </div>
        </Card>
      )}

      <section className="space-y-4">
        <SectionHeading
          title={showAll ? "All answers" : wrong.length ? "Review your mistakes" : "No mistakes!"}
          description={showAll ? `${items.length} questions` : wrong.length ? `${wrong.length} to go over` : "Every answer was correct."}
          action={
            <Button variant="ghost" size="sm" onClick={() => setShowAll(!showAll)}>
              {showAll ? "Mistakes only" : "Show all"}
            </Button>
          }
        />
        <div className="space-y-3">
          {list.map(({ it, k }) => {
            const ok = !!results[k]?.ok;
            return (
              <Card key={it.q.id} className="flex gap-3 p-4 sm:p-5">
                {ok ? (
                  <CircleCheck className="mt-0.5 size-5 shrink-0 text-success" aria-label="Correct" />
                ) : (
                  <CircleX className="mt-0.5 size-5 shrink-0 text-danger" aria-label="Wrong" />
                )}
                <div className="min-w-0 flex-1 space-y-2 text-sm">
                  <p className="text-xs text-muted-foreground">{label(it)}</p>
                  <Html as="p" className="rich text-[15px] font-medium" html={it.q.q.replace("___", "_____")} />
                  {!ok && (
                    <p className="text-muted-foreground">
                      Your answer: <span className="text-danger line-through decoration-danger/40">{givenText(it, values[k])}</span>
                    </p>
                  )}
                  <p>
                    Correct answer: <b className="font-semibold text-success">{correctText(it)}</b>
                  </p>
                  {it.kind === "num" ? <Steps steps={it.q.steps} className="text-muted-foreground" /> : <Html as="p" className="rich text-muted-foreground" html={it.q.e} />}
                </div>
              </Card>
            );
          })}
        </div>
      </section>
    </div>
  );
}
