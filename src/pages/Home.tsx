import { ArrowRight, BatteryLow, CalendarDays, CircleCheck, Flame, Frown, Laugh, Plus, RotateCcw, Smile, Target, type LucideIcon } from "lucide-react";
import { SUBJECTS, getSubject } from "@/content";
import { useStore } from "@/store/useStore";
import { dueIds, mastery, streak, suggest, upcomingExams } from "@/lib/progress";
import { dayKey, daysBetween, formatDay, parseDay } from "@/lib/util";
import { cn } from "@/lib/cn";
import { ButtonLink, Card, IconTile, SectionHeading, StatCard } from "@/components/ui";
import { Page, PageHeader } from "@/components/layout/Page";
import { NextStepCard } from "@/components/study/NextStepCard";
import { MoreSubjectsCard, SubjectCard } from "@/components/study/SubjectCard";
import { ExamPrepCard } from "@/components/study/ExamBits";
import { Link } from "react-router-dom";

const MOODS: { k: string; icon: LucideIcon; label: string; reply: string }[] = [
  { k: "great", icon: Laugh, label: "Great", reply: "That's the best mood to study in. Let's use it well." },
  { k: "okay", icon: Smile, label: "Okay", reply: "Okay is a good start. A little practice and you'll feel more sure." },
  { k: "tired", icon: BatteryLow, label: "Tired", reply: "Small steps today. Drink some water, then try one short practice set. Even 10 questions is progress." },
  { k: "stressed", icon: Frown, label: "Stressed", reply: "That's normal before exams. Go slowly, one chapter at a time. Start with your mistakes or one easy chapter." },
];

function greeting(now: Date) {
  const h = now.getHours();
  return h < 12 ? "Good morning" : h < 17 ? "Good afternoon" : "Good evening";
}

export default function Home() {
  const { prefs, mood, setMood, stats, review, exams, activity, lessons, written } = useStore();
  const now = Date.now();
  const todayMood = mood && mood.day === dayKey(now) ? MOODS.find((m) => m.k === mood.k) : undefined;
  const due = dueIds(review, now).length;
  const nextExam = upcomingExams(exams, now)[0];
  const focus = getSubject(nextExam?.subjectId) ?? SUBJECTS[0];
  const tip = focus ? suggest(focus, { stats, review, exams, lessons, written }, now) : null;
  const days = nextExam ? daysBetween(now, parseDay(nextExam.date)) : 0;
  const s = streak(activity, now);
  const overall = SUBJECTS.length ? Math.round(SUBJECTS.reduce((sum, sub) => sum + mastery(sub, undefined, stats, review).pct, 0) / SUBJECTS.length) : 0;
  const today = new Date(now);

  return (
    <Page>
      <PageHeader
        eyebrow={today.toLocaleDateString("en-IN", { weekday: "long", day: "numeric", month: "long" })}
        title={`${greeting(today)}, ${prefs.name}`}
        description="Here's where your preparation stands today."
      />

      <div className={cn("grid grid-cols-2 gap-3 sm:gap-4", prefs.showStreak ? "lg:grid-cols-4" : "lg:grid-cols-3")}>
        {prefs.showStreak && <StatCard icon={Flame} tone="warning" label="Day streak" value={s} hint={s === 1 ? "day in a row" : "days in a row"} />}
        <StatCard icon={CircleCheck} tone="success" label="Answered today" value={activity[dayKey(now)] ?? 0} hint="questions" />
        <StatCard icon={RotateCcw} tone="danger" label="Mistakes to fix" value={due} hint={due ? "due for review" : "all clear"} to="/review" />
        <StatCard icon={Target} tone="primary" label="Overall mastery" value={`${overall}%`} hint="across all subjects" />
      </div>

      <div className="grid gap-6 lg:grid-cols-3">
        <div className="space-y-8 lg:col-span-2">
          {tip && <NextStepCard tip={tip} />}

          <section className="space-y-4">
            <SectionHeading
              title="Subjects"
              description="Your mastery in each subject"
              action={
                <Link to="/subjects" className="inline-flex items-center gap-1 text-sm font-medium text-primary hover:underline">
                  View all <ArrowRight className="size-3.5" aria-hidden="true" />
                </Link>
              }
            />
            <div className="grid gap-4 sm:grid-cols-2">
              {SUBJECTS.map((sub) => (
                <SubjectCard key={sub.id} subject={sub} />
              ))}
              {SUBJECTS.length % 2 === 1 && <MoreSubjectsCard />}
            </div>
          </section>
        </div>

        <aside className="space-y-6">
          <ExamPrepCard subjects={SUBJECTS} />
          <Card className="space-y-4 p-5">
            <div className="flex items-center justify-between">
              <h3 className="text-[15px] font-semibold tracking-tight">Next exam</h3>
              <IconTile icon={CalendarDays} size="sm" />
            </div>
            {nextExam ? (
              <>
                <div className="space-y-1">
                  <p className="text-3xl font-semibold tracking-tight tabular-nums">{days === 0 ? "Today" : days === 1 ? "Tomorrow" : `${days} days`}</p>
                  <p className="text-sm text-muted-foreground">
                    {nextExam.label} · {formatDay(parseDay(nextExam.date))}
                  </p>
                </div>
                {days === 0 && <p className="text-sm">All the best! You've got this.</p>}
                <ButtonLink to="/exams" variant="outline" className="w-full">
                  {days > 0 ? "Open revision plan" : "View planner"}
                  <ArrowRight />
                </ButtonLink>
              </>
            ) : (
              <>
                <p className="text-sm text-muted-foreground">Add your date sheet and get a day-by-day revision plan built around your weakest chapters.</p>
                <ButtonLink to="/exams" variant="outline" className="w-full">
                  <Plus /> Add exam date
                </ButtonLink>
              </>
            )}
          </Card>

          <Card className="space-y-4 p-5">
            <h3 className="text-[15px] font-semibold tracking-tight">Daily check-in</h3>
            {todayMood ? (
              <div className="flex gap-3">
                <IconTile icon={todayMood.icon} size="sm" />
                <div className="space-y-0.5">
                  <p className="text-sm font-medium">Feeling {todayMood.label.toLowerCase()}</p>
                  <p className="text-sm text-muted-foreground">{todayMood.reply}</p>
                </div>
              </div>
            ) : (
              <>
                <p className="text-sm text-muted-foreground">How are you feeling today?</p>
                <div className="grid grid-cols-4 gap-2">
                  {MOODS.map((m) => (
                    <button
                      key={m.k}
                      type="button"
                      onClick={() => setMood(m.k)}
                      className="flex flex-col items-center gap-1.5 rounded-lg border border-border py-3 text-xs font-medium text-muted-foreground transition-colors hover:border-primary/40 hover:bg-primary/5 hover:text-primary"
                    >
                      <m.icon className="size-5" aria-hidden="true" />
                      {m.label}
                    </button>
                  ))}
                </div>
              </>
            )}
          </Card>
        </aside>
      </div>
    </Page>
  );
}
