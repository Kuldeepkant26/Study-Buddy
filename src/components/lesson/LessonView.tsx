import { useMemo, useState } from "react";
import { AnimatePresence, m } from "motion/react";
import { ArrowRight, Check, ChevronLeft, ChevronRight, Clock, Sparkles } from "lucide-react";
import type { Chapter, Subject } from "@/content/types";
import { useStore } from "@/store/useStore";
import { lessonKey } from "@/lib/written";
import { pick } from "@/lib/util";
import { cn } from "@/lib/cn";
import { Badge, Button, Card, Progress } from "@/components/ui";
import { Block } from "./Blocks";
import { CheckQuestion } from "./CheckQuestion";

/** The interactive lesson: short parts, each ending with check questions that must be answered correctly. */
export function LessonView({ subject, chapter, onFinish }: { subject: Subject; chapter: Chapter; onFinish: () => void }) {
  const lesson = chapter.lesson!;
  const key = lessonKey(subject, chapter);
  const done = useStore((s) => s.lessons[key]) ?? [];
  const completeSegment = useStore((s) => s.completeSegment);
  const segs = lesson.segments;
  const firstOpen = Math.max(0, segs.findIndex((s) => !done.includes(s.id)));
  const [i, setI] = useState(done.length >= segs.length ? 0 : firstOpen);
  const [warmup, setWarmup] = useState(done.length === 0);
  const seg = segs[i];
  const isDone = done.includes(seg.id);
  const [right, setRight] = useState<Set<number>>(new Set());
  const progress = (done.length / segs.length) * 100;

  function open(k: number) {
    setI(k);
    setRight(new Set());
    window.scrollTo({ top: 0, behavior: "smooth" });
  }

  function markRight(qi: number) {
    const next = new Set(right).add(qi);
    setRight(next);
    if (next.size === seg.check.length) completeSegment(key, seg.id);
  }

  if (warmup)
    return (
      <WarmUp
        chapter={chapter}
        onStart={() => {
          setWarmup(false);
          window.scrollTo({ top: 0, behavior: "smooth" });
        }}
      />
    );

  return (
    <div className="grid gap-6 lg:grid-cols-[15rem_minmax(0,1fr)]">
      {/* parts list (desktop) */}
      <nav aria-label="Lesson parts" className="hidden lg:block">
        <div className="sticky top-24 space-y-3">
          <div className="space-y-1.5">
            <div className="flex justify-between text-xs text-muted-foreground tabular-nums">
              <span>Lesson progress</span>
              <span>
                {done.length}/{segs.length}
              </span>
            </div>
            <Progress value={progress} />
          </div>
          <ol className="space-y-0.5">
            {segs.map((s, k) => {
              const d = done.includes(s.id);
              return (
                <li key={s.id}>
                  <button
                    type="button"
                    onClick={() => open(k)}
                    aria-current={k === i ? "step" : undefined}
                    className={cn(
                      "flex w-full items-center gap-2.5 rounded-lg px-2.5 py-2 text-left text-sm transition-colors",
                      k === i ? "bg-foreground/[0.06] font-medium text-foreground" : "text-muted-foreground hover:bg-foreground/[0.04] hover:text-foreground",
                    )}
                  >
                    <span
                      className={cn(
                        "grid size-5 shrink-0 place-items-center rounded-full border text-[10px] font-semibold tabular-nums",
                        d ? "border-success bg-success text-white dark:text-background" : k === i ? "border-primary text-primary" : "border-foreground/20",
                      )}
                    >
                      {d ? <Check className="size-3" /> : k + 1}
                    </span>
                    <span className="line-clamp-2">{s.title}</span>
                  </button>
                </li>
              );
            })}
          </ol>
        </div>
      </nav>

      <div className="min-w-0 space-y-5">
        {/* compact stepper (phones and tablets) */}
        <div className="space-y-2 lg:hidden">
          <div className="flex items-center justify-between text-xs text-muted-foreground tabular-nums">
            <span>
              Part {i + 1} of {segs.length}
            </span>
            <span>{done.length} done</span>
          </div>
          <div className="flex gap-1" aria-hidden="true">
            {segs.map((s, k) => (
              <button
                key={s.id}
                type="button"
                tabIndex={-1}
                onClick={() => open(k)}
                className={cn("h-1.5 flex-1 rounded-full transition-colors", done.includes(s.id) ? "bg-success" : k === i ? "bg-primary" : "bg-foreground/10")}
              />
            ))}
          </div>
        </div>

        <AnimatePresence mode="wait" initial={false}>
          <m.article key={seg.id} initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -6 }} transition={{ duration: 0.25 }} className="space-y-5">
            <header className="space-y-1.5">
              <div className="flex flex-wrap items-center gap-2 text-xs text-muted-foreground">
                <span className="font-medium text-primary">Part {i + 1}</span>
                <span className="inline-flex items-center gap-1">
                  <Clock className="size-3" aria-hidden="true" /> {seg.minutes} min
                </span>
                {isDone && (
                  <Badge tone="success">
                    <Check /> Done
                  </Badge>
                )}
              </div>
              <h2 className="text-xl font-semibold tracking-tight sm:text-2xl">{seg.title}</h2>
            </header>

            {seg.blocks.map((b, k) => (
              <Block key={k} block={b} />
            ))}

            <Card className="space-y-5 p-5">
              <div className="flex items-center justify-between gap-3">
                <h3 className="font-semibold tracking-tight">Check yourself</h3>
                <span className="text-xs text-muted-foreground tabular-nums">{isDone ? "All correct" : `${right.size} of ${seg.check.length} correct`}</span>
              </div>
              {seg.check.map((q, k) => (
                <CheckQuestion key={`${seg.id}-${k}`} q={q} index={k} done={isDone} onCorrect={() => markRight(k)} />
              ))}
            </Card>

            <div className="flex items-center justify-between gap-3">
              <Button variant="outline" onClick={() => open(i - 1)} disabled={i === 0}>
                <ChevronLeft /> Previous
              </Button>
              {i < segs.length - 1 ? (
                <Button onClick={() => open(i + 1)} variant={isDone ? "primary" : "secondary"}>
                  {isDone ? "Next part" : "Skip for now"} <ChevronRight />
                </Button>
              ) : (
                <Button onClick={onFinish} disabled={done.length < segs.length}>
                  Go to practice <ArrowRight />
                </Button>
              )}
            </div>
          </m.article>
        </AnimatePresence>
      </div>
    </div>
  );
}

/** Three unscored questions before the lesson: guessing first makes the lesson stick better. */
function WarmUp({ chapter, onStart }: { chapter: Chapter; onStart: () => void }) {
  const qs = useMemo(() => pick(chapter.mcq, 3), [chapter]);
  return (
    <Card className="mx-auto max-w-2xl space-y-6 p-6">
      <div className="space-y-1.5">
        <p className="inline-flex items-center gap-1.5 text-xs font-semibold tracking-wide text-primary uppercase">
          <Sparkles className="size-3.5" aria-hidden="true" /> Warm-up · not scored
        </p>
        <h2 className="text-xl font-semibold tracking-tight">Have a guess first</h2>
        <p className="text-sm text-muted-foreground">Three quick questions before the lesson. Guessing, even wrongly, helps the answers stick when you meet them.</p>
      </div>
      {qs.map((q, k) => (
        <CheckQuestion key={k} q={q} index={k} />
      ))}
      <div className="flex flex-wrap gap-2">
        <Button onClick={onStart}>
          Start the lesson <ArrowRight />
        </Button>
        <Button variant="ghost" onClick={onStart}>
          Skip warm-up
        </Button>
      </div>
    </Card>
  );
}
