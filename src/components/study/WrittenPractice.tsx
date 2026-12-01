import { useEffect, useMemo, useState } from "react";
import { AnimatePresence, m } from "motion/react";
import { ArrowRight, Check, ChevronDown, CircleCheck, Clock, PenLine, RotateCcw, Timer, TriangleAlert } from "lucide-react";
import type { Chapter, PaperQType, Subject } from "@/content/types";
import { useStore } from "@/store/useStore";
import { writtenOf, writtenScore, WRITTEN_PASS, type WrittenItem } from "@/lib/written";
import { fmt } from "@/lib/stats";
import { cn } from "@/lib/cn";
import { Alert, Badge, Button, Card, Html, Progress } from "@/components/ui";
import { DataTable } from "./DataTable";

const MARK_TYPE: Record<number, PaperQType> = { 2: "vsa", 3: "sa", 4: "la", 7: "essay" };
/** suggested writing time per question, in minutes (from the exam time plan) */
const MINUTES: Record<number, number> = { 2: 3, 3: 5, 4: 7, 7: 14 };
const FILTERS = ["all", 2, 3, 4, 7] as const;

/** Written exam answers: write on paper, then self-mark against the examiner's points. */
export function WrittenPractice({ subject, chapter }: { subject: Subject; chapter: Chapter }) {
  const items = useMemo(() => writtenOf(subject, chapter), [subject, chapter]);
  const written = useStore((s) => s.written);
  const [filter, setFilter] = useState<(typeof FILTERS)[number]>("all");
  const [open, setOpen] = useState<string | null>(null);
  const score = writtenScore(items, written);
  const shown = items.filter((w) => filter === "all" || w.marks === filter);
  const words = (marks: number) => subject.exam?.sections.find((s) => s.type === MARK_TYPE[marks])?.words;

  return (
    <section className="space-y-5">
      <Card className="flex flex-col gap-4 p-5 sm:flex-row sm:items-center sm:justify-between">
        <div className="space-y-1">
          <h2 className="font-semibold tracking-tight">Exam-style written answers</h2>
          <p className="text-sm text-muted-foreground">Write each answer on paper as you would in the exam, then tick the points you covered.</p>
        </div>
        <div className="w-full shrink-0 space-y-1.5 sm:w-56">
          <div className="flex justify-between text-xs text-muted-foreground tabular-nums">
            <span>
              {score.attempted} of {items.length} attempted
            </span>
            <span className="font-medium text-foreground">{Math.round(score.value * 100)}%</span>
          </div>
          <Progress value={score.value * 100} label="Written answers score" />
        </div>
      </Card>

      <div className="flex flex-wrap gap-1.5" role="group" aria-label="Filter by marks">
        {FILTERS.map((f) => {
          const n = f === "all" ? items.length : items.filter((w) => w.marks === f).length;
          if (!n) return null;
          return (
            <button
              key={f}
              type="button"
              onClick={() => setFilter(f)}
              aria-pressed={filter === f}
              className={cn(
                "rounded-full border px-3 py-1 text-sm transition-colors",
                filter === f ? "border-primary bg-primary/10 font-medium text-primary" : "border-border bg-card text-muted-foreground hover:text-foreground",
              )}
            >
              {f === "all" ? "All" : `${f} marks`} <span className="tabular-nums opacity-70">{n}</span>
            </button>
          );
        })}
      </div>

      <div className="space-y-3">
        {shown.map((w) => (
          <WrittenCard key={w.id} item={w} open={open === w.id} onToggle={() => setOpen(open === w.id ? null : w.id)} words={words(w.marks)} />
        ))}
      </div>
    </section>
  );
}

function WrittenCard({ item, open, onToggle, words }: { item: WrittenItem; open: boolean; onToggle: () => void; words?: string }) {
  const attempt = useStore((s) => s.written[item.id]);
  return (
    <Card className={cn("overflow-hidden transition-colors", open && "border-primary/30")}>
      <button type="button" onClick={onToggle} aria-expanded={open} className="flex w-full items-start gap-3 px-4 py-3.5 text-left sm:px-5">
        <Badge tone={item.marks >= 4 ? "primary" : "neutral"} className="mt-0.5 shrink-0 tabular-nums">
          {item.marks} marks
        </Badge>
        <div className="min-w-0 flex-1 space-y-1">
          <Html as="p" className={cn("rich text-[15px] font-medium", !open && "line-clamp-2")} html={item.q} />
          <div className="flex flex-wrap items-center gap-x-3 gap-y-1 text-xs text-muted-foreground">
            {item.prob === "high" && <span className="font-medium text-warning">High chance</span>}
            {item.source && <span>{item.source}</span>}
            {attempt ? (
              <span className={cn("font-medium tabular-nums", attempt.best / item.marks >= WRITTEN_PASS ? "text-success" : "text-foreground")}>
                Best {fmt(attempt.best)}/{item.marks}
              </span>
            ) : (
              <span>Not attempted</span>
            )}
          </div>
        </div>
        <ChevronDown className={cn("mt-1 size-4 shrink-0 text-muted-foreground transition-transform duration-200", open && "rotate-180")} aria-hidden="true" />
      </button>
      <AnimatePresence initial={false}>
        {open && (
          <m.div initial={{ height: 0, opacity: 0 }} animate={{ height: "auto", opacity: 1 }} exit={{ height: 0, opacity: 0 }} transition={{ duration: 0.25 }} className="overflow-hidden">
            <Attempt item={item} words={words} onDone={onToggle} />
          </m.div>
        )}
      </AnimatePresence>
    </Card>
  );
}

function Attempt({ item, words, onDone }: { item: WrittenItem; words?: string; onDone: () => void }) {
  const save = useStore((s) => s.saveWritten);
  const [phase, setPhase] = useState<"write" | "check" | "saved">("write");
  const [ticked, setTicked] = useState<Set<number>>(new Set());
  const [timerEnd, setTimerEnd] = useState<number | null>(null);
  const [now, setNow] = useState(Date.now());
  const minutes = MINUTES[item.marks];
  const score = item.points.reduce((s, p, i) => s + (ticked.has(i) ? p.marks : 0), 0);

  useEffect(() => {
    if (!timerEnd || phase !== "write") return;
    const t = window.setInterval(() => setNow(Date.now()), 1000);
    return () => window.clearInterval(t);
  }, [timerEnd, phase]);
  const left = timerEnd ? Math.max(0, Math.ceil((timerEnd - now) / 1000)) : 0;

  return (
    <div className="space-y-4 border-t border-border px-4 py-4 sm:px-5">
      {item.data && <DataTable rows={item.data} centered />}

      {phase === "write" && (
        <div className="space-y-4">
          <div className="flex flex-wrap gap-x-4 gap-y-1 text-sm text-muted-foreground">
            <span className="inline-flex items-center gap-1.5">
              <PenLine className="size-4" aria-hidden="true" /> Write it on paper
            </span>
            {words && <span>About {words}</span>}
            <span className="inline-flex items-center gap-1.5">
              <Clock className="size-4" aria-hidden="true" /> {minutes} min in the exam
            </span>
            {item.diagram && <span className="font-medium text-foreground">Include: {item.diagram}</span>}
          </div>
          <div className="flex flex-wrap items-center gap-2">
            <Button onClick={() => setPhase("check")}>
              I've written it, check my answer <ArrowRight />
            </Button>
            {timerEnd ? (
              <span className={cn("inline-flex items-center gap-1.5 rounded-full px-3 py-1 text-sm font-medium tabular-nums", left === 0 ? "bg-danger/10 text-danger" : "bg-foreground/[0.06]")}>
                <Timer className="size-4" aria-hidden="true" />
                {left === 0 ? "Time's up" : `${Math.floor(left / 60)}:${String(left % 60).padStart(2, "0")}`}
              </span>
            ) : (
              <Button variant="outline" onClick={() => setTimerEnd(Date.now() + minutes * 60_000)}>
                <Timer /> Start a {minutes}-min timer
              </Button>
            )}
          </div>
        </div>
      )}

      {phase !== "write" && (
        <div className="space-y-4">
          <div className="space-y-2">
            <div className="flex items-center justify-between gap-3">
              <p className="text-sm font-semibold">Marking points: tick what your answer has</p>
              <span className="text-sm font-semibold tabular-nums">
                {fmt(score)} / {item.marks}
              </span>
            </div>
            <ul className="space-y-1.5">
              {item.points.map((p, i) => {
                const on = ticked.has(i);
                return (
                  <li key={i}>
                    <button
                      type="button"
                      disabled={phase === "saved"}
                      onClick={() => {
                        const n = new Set(ticked);
                        if (on) n.delete(i);
                        else n.add(i);
                        setTicked(n);
                      }}
                      aria-pressed={on}
                      className={cn(
                        "flex w-full items-start gap-3 rounded-lg border px-3 py-2.5 text-left text-sm transition-colors disabled:cursor-default",
                        on ? "border-success/40 bg-success/[0.07]" : "border-border hover:bg-muted/60",
                      )}
                    >
                      <span className={cn("mt-0.5 grid size-4 shrink-0 place-items-center rounded border", on ? "border-success bg-success text-white dark:text-background" : "border-foreground/30")}>
                        {on && <Check className="size-3" />}
                      </span>
                      <Html className="rich flex-1 text-foreground/85" html={p.text} />
                      <span className="shrink-0 text-xs font-medium text-muted-foreground tabular-nums">{fmt(p.marks)}</span>
                    </button>
                  </li>
                );
              })}
            </ul>
          </div>
          {item.answer && (
            <div className="rounded-lg bg-muted/70 px-3.5 py-3 text-sm">
              <p className="mb-1 font-semibold">Model answer / working</p>
              <Html as="div" className="rich leading-relaxed text-foreground/85" html={item.answer} />
            </div>
          )}
          {item.tip && (
            <p className="flex items-start gap-2 text-sm text-muted-foreground">
              <TriangleAlert className="mt-0.5 size-4 shrink-0 text-warning" aria-hidden="true" />
              <Html className="rich" html={item.tip} />
            </p>
          )}

          {phase === "check" ? (
            <Button
              onClick={() => {
                save(item.id, score, item.marks);
                setPhase("saved");
              }}
            >
              <Check /> Save my score ({fmt(score)}/{item.marks})
            </Button>
          ) : (
            <div className="space-y-3">
              {score / item.marks >= WRITTEN_PASS ? (
                <Alert tone="success" title="Good answer">
                  This counts towards your exam readiness for the chapter.
                </Alert>
              ) : (
                <Alert tone="warning" title="Worth another go">
                  Learn the points you missed, then write it again in a day or two. Coming back later is what makes it stick.
                </Alert>
              )}
              <div className="flex flex-wrap gap-2">
                <Button
                  variant="outline"
                  onClick={() => {
                    setTicked(new Set());
                    setTimerEnd(null);
                    setPhase("write");
                  }}
                >
                  <RotateCcw /> Try again
                </Button>
                <Button variant="ghost" onClick={onDone}>
                  <CircleCheck /> Close
                </Button>
              </div>
            </div>
          )}
        </div>
      )}
    </div>
  );
}
