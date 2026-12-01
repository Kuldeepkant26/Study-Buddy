import { useState } from "react";
import { Link } from "react-router-dom";
import { CalendarDays, ChevronDown, Plus, Trash2 } from "lucide-react";
import { SUBJECTS, getSubject } from "@/content";
import { chLabel } from "@/content/types";
import { useStore } from "@/store/useStore";
import { planExam, upcomingExams } from "@/lib/progress";
import { dayKey, daysBetween, formatDay, parseDay } from "@/lib/util";
import { cn } from "@/lib/cn";
import { Badge, Button, Card, CardHeader, EmptyState, Field, Input, Select } from "@/components/ui";
import { Page, PageHeader } from "@/components/layout/Page";

const linkClass = "font-medium text-primary underline-offset-4 hover:underline";

export default function ExamsPage() {
  const { exams, addExam, removeExam, stats, review } = useStore();
  const now = Date.now();
  const upcoming = upcomingExams(exams, now);
  const past = exams.filter((e) => !upcoming.includes(e));
  const [label, setLabel] = useState("");
  const [date, setDate] = useState("");
  const [subjectId, setSubjectId] = useState(SUBJECTS[0]?.id ?? "");

  return (
    <Page>
      <PageHeader
        title="Exam planner"
        description="Add each exam from your date sheet. The plan puts your weakest chapters first and keeps the last day for final revision."
      />

      <div className="grid items-start gap-6 lg:grid-cols-3">
        <Card className="lg:sticky lg:top-24">
          <CardHeader title="Add an exam" description="It appears in your plan straight away." />
          <form
            className="space-y-4 p-5 sm:p-6"
            onSubmit={(e) => {
              e.preventDefault();
              if (!label.trim() || !date) return;
              addExam({ label: label.trim(), date, subjectId: subjectId || undefined });
              setLabel("");
              setDate("");
            }}
          >
            <Field label="Name" htmlFor="ex-label">
              <Input id="ex-label" value={label} onChange={(e) => setLabel(e.target.value)} placeholder="e.g. BST unit test" />
            </Field>
            <Field label="Date" htmlFor="ex-date">
              <Input id="ex-date" type="date" min={dayKey(now)} value={date} onChange={(e) => setDate(e.target.value)} />
            </Field>
            <Field label="Subject" htmlFor="ex-sub">
              <Select id="ex-sub" value={subjectId} onChange={(e) => setSubjectId(e.target.value)}>
                {SUBJECTS.map((s) => (
                  <option key={s.id} value={s.id}>
                    {s.name}
                  </option>
                ))}
                <option value="">Other subject</option>
              </Select>
            </Field>
            <Button type="submit" disabled={!label.trim() || !date} className="w-full">
              <Plus /> Add exam
            </Button>
          </form>
        </Card>

        <div className="space-y-6 lg:col-span-2">
          {upcoming.length === 0 && (
            <Card>
              <EmptyState icon={CalendarDays} title="No upcoming exams" description="Add one from your date sheet to get a day-by-day revision plan." />
            </Card>
          )}

          {upcoming.map((exam) => {
            const subject = getSubject(exam.subjectId);
            const days = daysBetween(now, parseDay(exam.date));
            const plan = subject ? planExam(subject, exam, { stats, review }, now) : [];
            return (
              <Card key={exam.id} className="overflow-hidden">
                <div className="flex items-start justify-between gap-4 border-b border-border p-5 sm:p-6">
                  <div className="space-y-1.5">
                    <div className="flex flex-wrap items-center gap-2">
                      <h2 className="text-lg font-semibold tracking-tight">{exam.label}</h2>
                      <Badge tone={days <= 3 ? "warning" : "primary"}>{days === 0 ? "Today" : days === 1 ? "Tomorrow" : `${days} days left`}</Badge>
                    </div>
                    <p className="text-sm text-muted-foreground">
                      {formatDay(parseDay(exam.date))}
                      {subject ? ` · ${subject.name}` : ""}
                    </p>
                  </div>
                  <Button variant="ghost" size="icon-sm" onClick={() => removeExam(exam.id)} aria-label={`Remove ${exam.label}`} title="Remove exam" className="hover:text-danger">
                    <Trash2 />
                  </Button>
                </div>

                {days === 0 ? (
                  <p className="p-5 text-sm sm:p-6">All the best today! Stay calm and read each question twice.</p>
                ) : plan.length ? (
                  <ol className="relative space-y-1 p-3 sm:p-4">
                    {plan.map((d, k) => (
                      <li key={d.day} className={cn("grid grid-cols-[5.5rem_minmax(0,1fr)] items-baseline gap-3 rounded-lg px-3 py-2.5 text-sm", k === 0 && "bg-primary/[0.06]")}>
                        <span className={cn("text-xs font-medium tabular-nums", k === 0 ? "text-primary" : "text-muted-foreground")}>{k === 0 ? "Today" : formatDay(d.day)}</span>
                        <span className="leading-relaxed">
                          {d.tasks.map((t, j) =>
                            t.kind === "final" ? (
                              <span key={j}>
                                Final revision:{" "}
                                <Link className={linkClass} to={`/s/${subject!.id}/quiz?mode=review`}>
                                  mistakes
                                </Link>
                                ,{" "}
                                <Link className={linkClass} to={`/s/${subject!.id}/quiz?mode=mock&timer=1`}>
                                  mock test
                                </Link>
                                {subject!.fullForms?.length ? (
                                  <>
                                    ,{" "}
                                    <Link className={linkClass} to={`/s/${subject!.id}/full-forms`}>
                                      full forms
                                    </Link>
                                  </>
                                ) : null}
                              </span>
                            ) : (
                              <span key={j}>
                                {t.kind === "revise" ? "Revise " : ""}
                                {t.chapters.map((c, n) => (
                                  <span key={c.id}>
                                    {n > 0 && " + "}
                                    <Link className={linkClass} to={`/s/${subject!.id}/c/${c.id}`}>
                                      {chLabel(c)} {c.short}
                                    </Link>
                                  </span>
                                ))}
                              </span>
                            ),
                          )}
                        </span>
                      </li>
                    ))}
                  </ol>
                ) : (
                  <p className="p-5 text-sm text-muted-foreground sm:p-6">Revise your notes for this one. Plans appear for subjects that are in the app.</p>
                )}
              </Card>
            );
          })}

          {past.length > 0 && (
            <details className="group rounded-xl border border-border bg-card shadow-xs">
              <summary className="flex list-none items-center justify-between gap-3 px-5 py-4 text-sm font-medium [&::-webkit-details-marker]:hidden">
                Past exams ({past.length})
                <ChevronDown className="size-4 text-muted-foreground transition-transform group-open:rotate-180" aria-hidden="true" />
              </summary>
              <ul className="divide-y divide-border border-t border-border">
                {past.map((e) => (
                  <li key={e.id} className="flex items-center justify-between gap-3 px-5 py-3 text-sm">
                    <span>
                      {e.label} <span className="text-muted-foreground">· {formatDay(parseDay(e.date))}</span>
                    </span>
                    <Button variant="ghost" size="icon-sm" onClick={() => removeExam(e.id)} aria-label={`Remove ${e.label}`} className="hover:text-danger">
                      <Trash2 />
                    </Button>
                  </li>
                ))}
              </ul>
            </details>
          )}
        </div>
      </div>
    </Page>
  );
}
