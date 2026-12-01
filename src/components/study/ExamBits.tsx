import { useState } from "react";
import { Link } from "react-router-dom";
import { ArrowRight, CalendarDays, Pencil, Target } from "lucide-react";
import { chLabel, type Subject } from "@/content/types";
import { useStore } from "@/store/useStore";
import { examSummary, finalExamDate, STATUS_LABEL, topPriority, type Status } from "@/lib/readiness";
import { dayKey, formatDay, parseDay } from "@/lib/util";
import { Badge, Button, ButtonLink, Card, IconTile, Input, ProgressRing, type Tone } from "@/components/ui";

export const STATUS_TONE: Record<Status, Tone> = {
  "not-started": "neutral",
  learning: "warning",
  practised: "primary",
  "exam-ready": "success",
};

export function StatusBadge({ status }: { status: Status }) {
  return <Badge tone={STATUS_TONE[status]}>{STATUS_LABEL[status]}</Badge>;
}

export const daysText = (days: number) => (days === 0 ? "Today" : days === 1 ? "Tomorrow" : `${days} days`);

/** Countdown to the final exam, with an inline form to set or change the real date (stored in the planner). */
export function ExamCountdownCard({ subject }: { subject: Subject }) {
  const { exams, addExam, removeExam } = useStore();
  const now = Date.now();
  const exam = finalExamDate(subject, exams, now);
  const [editing, setEditing] = useState(false);
  const [date, setDate] = useState("");
  if (!exam) return null;

  function save(e: React.FormEvent) {
    e.preventDefault();
    if (!date) return;
    if (exam?.examId) removeExam(exam.examId);
    addExam({ label: `${subject.name} final exam`, date, subjectId: subject.id, kind: "final" });
    setEditing(false);
  }

  return (
    <Card className="flex flex-col gap-4 p-5">
      <div className="flex items-center justify-between">
        <h3 className="text-[15px] font-semibold tracking-tight">Final exam</h3>
        <IconTile icon={CalendarDays} size="sm" />
      </div>
      <div className="space-y-1">
        <p className="text-3xl font-semibold tracking-tight tabular-nums">
          {exam.estimated && exam.days > 1 ? "≈ " : ""}
          {daysText(exam.days)}
        </p>
        <p className="flex flex-wrap items-center gap-2 text-sm text-muted-foreground">
          {formatDay(parseDay(exam.date))}
          {exam.estimated ? <Badge tone="warning">Estimated</Badge> : <Badge tone="success">Date set</Badge>}
        </p>
      </div>
      {exam.estimated && subject.exam?.dateNote && <p className="text-xs text-muted-foreground">{subject.exam.dateNote}</p>}
      {editing ? (
        <form onSubmit={save} className="mt-auto flex animate-enter gap-2">
          <Input type="date" min={dayKey(now)} value={date} onChange={(e) => setDate(e.target.value)} aria-label="Exam date" required />
          <Button type="submit" disabled={!date} className="h-10">
            Save
          </Button>
          <Button variant="ghost" onClick={() => setEditing(false)} className="h-10">
            Cancel
          </Button>
        </form>
      ) : (
        <Button
          variant="outline"
          className="mt-auto w-full"
          onClick={() => {
            setDate(exam.estimated ? "" : exam.date);
            setEditing(true);
          }}
        >
          {exam.estimated ? <CalendarDays /> : <Pencil />}
          {exam.estimated ? "Set the exact date" : "Change date"}
        </Button>
      )}
    </Card>
  );
}

/** Dashboard summary: countdown, projected score and the next chapter, for each subject with a blueprint. */
export function ExamPrepCard({ subjects }: { subjects: Subject[] }) {
  const { stats, review, exams, lessons, written } = useStore();
  const now = Date.now();
  const rows = subjects
    .map((s) => ({ subject: s, summary: examSummary(s, { stats, review, lessons, written }), date: finalExamDate(s, exams, now) }))
    .filter((r) => r.summary && r.date);
  if (!rows.length) return null;
  return (
    <Card className="space-y-5 p-5">
      <div className="flex items-center justify-between">
        <h3 className="text-[15px] font-semibold tracking-tight">Final exam prep</h3>
        <IconTile icon={Target} size="sm" />
      </div>
      {rows.map(({ subject, summary, date }) => {
        const top = topPriority(summary!);
        return (
          <div key={subject.id} className="space-y-4">
            <div className="flex items-center gap-4">
              <ProgressRing value={(summary!.projected / summary!.totalMarks) * 100} size={64} thickness={6} label={`${subject.name} projected score`}>
                <span className="text-sm font-semibold tabular-nums">{Math.round(summary!.projected)}</span>
              </ProgressRing>
              <div className="min-w-0 space-y-0.5">
                <p className="font-medium">{subject.name}</p>
                <p className="text-sm text-muted-foreground tabular-nums">
                  {date!.days === 0 ? "Exam today" : date!.days === 1 ? "Exam tomorrow" : `${date!.estimated ? "≈ " : ""}${date!.days} days to go`}
                  {" · "}
                  {Math.round(summary!.projected)}/{summary!.totalMarks} projected
                </p>
              </div>
            </div>
            {top && (
              <p className="text-sm">
                <span className="text-muted-foreground">Next: </span>
                <Link to={`/s/${subject.id}/c/${top.chapter.id}`} className="font-medium hover:text-primary">
                  {chLabel(top.chapter)} {top.chapter.short}
                </Link>
                <span className="text-muted-foreground"> ({top.weight.marks} marks)</span>
              </p>
            )}
            <ButtonLink to={`/s/${subject.id}/exam`} variant="outline" className="w-full">
              Open Exam Prep <ArrowRight />
            </ButtonLink>
          </div>
        );
      })}
    </Card>
  );
}
