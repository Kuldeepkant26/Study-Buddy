import { Link, useParams } from "react-router-dom";
import { ChevronRight, CircleHelp, ExternalLink, FileText, Target } from "lucide-react";
import { getSubject } from "@/content";
import { chLabel, type ExamBlueprint, type Subject } from "@/content/types";
import { useStore } from "@/store/useStore";
import { examSummary, TIERS, topPriority, type PriorityItem } from "@/lib/readiness";
import { cn } from "@/lib/cn";
import { Alert, Badge, Card, CardHeader, EmptyState, IconTile, Progress, ProgressRing, SectionHeading } from "@/components/ui";
import { Page, PageHeader } from "@/components/layout/Page";
import { ContentTile } from "@/components/study/ContentIcon";
import { NextStepCard } from "@/components/study/NextStepCard";
import { SubjectTabs } from "@/components/study/SubjectTabs";
import { ExamCountdownCard, StatusBadge } from "@/components/study/ExamBits";
import NotFound from "./NotFound";

const fmtMarks = (n: number) => (Math.round(n * 10) / 10).toString();

export default function ExamPrepPage() {
  const { sid } = useParams();
  const subject = getSubject(sid);
  const { stats, review, lessons, written } = useStore();
  if (!subject) return <NotFound />;
  const summary = examSummary(subject, { stats, review, lessons, written });

  return (
    <Page>
      <PageHeader
        breadcrumbs={[{ label: "Subjects", to: "/subjects" }, { label: subject.name, to: `/s/${subject.id}` }, { label: "Exam Prep" }]}
        icon={<ContentTile name={subject.icon} size="lg" className="hidden sm:grid" />}
        eyebrow={summary ? `${summary.blueprint.name} · Class ${subject.classLevel} ${subject.board}` : `Class ${subject.classLevel} · ${subject.board}`}
        title={`${subject.name}: Exam Prep`}
        description="Every chapter in the order that wins the most marks: the most marks still at risk come first."
      >
        <SubjectTabs subject={subject} />
      </PageHeader>

      {!summary ? (
        <Card>
          <EmptyState
            icon={Target}
            title="Exam blueprint not added yet"
            description={`The final exam pattern and chapter marks for ${subject.name} will appear here once its blueprint is added.`}
          />
        </Card>
      ) : (
        <>
          <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
            <ExamCountdownCard subject={subject} />
            <ScoreCard projected={summary.projected} atRisk={summary.atRisk} total={summary.totalMarks} />
            <PaperCard bp={summary.blueprint} className="md:col-span-2 lg:col-span-1" />
          </div>

          <TopPick subject={subject} item={topPriority(summary)} />

          {TIERS.map((tier) => {
            const items = summary.items.filter((i) => i.tier === tier.key);
            if (!items.length) return null;
            const marks = items.reduce((s, i) => s + i.weight.marks, 0);
            const risk = items.reduce((s, i) => s + i.atRisk, 0);
            return (
              <section key={tier.key} className="space-y-3">
                <SectionHeading
                  title={tier.label}
                  description={`${items.length} chapters · ${marks} marks · ${tier.hint}`}
                  action={<span className="text-sm text-muted-foreground tabular-nums">{fmtMarks(risk)} marks at risk</span>}
                />
                <Card className="divide-y divide-border overflow-hidden">
                  {items.map((item) => (
                    <PriorityRow key={item.chapter.id} subject={subject} item={item} rank={summary.items.indexOf(item) + 1} />
                  ))}
                </Card>
              </section>
            );
          })}

          <PatternSection bp={summary.blueprint} />
        </>
      )}
    </Page>
  );
}

function ScoreCard({ projected, atRisk, total }: { projected: number; atRisk: number; total: number }) {
  const p = total ? (projected / total) * 100 : 0;
  return (
    <Card className="flex flex-col gap-4 p-5">
      <div className="flex items-center justify-between">
        <h3 className="text-[15px] font-semibold tracking-tight">Projected score</h3>
        <IconTile icon={Target} size="sm" />
      </div>
      <div className="flex items-center gap-5">
        <ProgressRing value={p} size={88} thickness={8} label="Projected score">
          <div>
            <p className="text-xl font-semibold tabular-nums">{Math.round(projected)}</p>
            <p className="text-[11px] text-muted-foreground">of {total}</p>
          </div>
        </ProgressRing>
        <div className="space-y-1">
          <p className="text-2xl font-semibold tracking-tight tabular-nums">{fmtMarks(atRisk)}</p>
          <p className="text-sm text-muted-foreground">marks still at risk</p>
        </div>
      </div>
      <p className="mt-auto text-xs text-muted-foreground">Each chapter's marks × how ready you are in it. It rises as chapters become exam-ready.</p>
    </Card>
  );
}

function PaperCard({ bp, className }: { bp: ExamBlueprint; className?: string }) {
  const questions = bp.sections.reduce((s, x) => s + x.count, 0);
  const h = Math.floor(bp.minutes / 60);
  const m = bp.minutes % 60;
  return (
    <Card className={cn("flex flex-col gap-4 p-5", className)}>
      <div className="flex items-center justify-between">
        <h3 className="text-[15px] font-semibold tracking-tight">Paper pattern</h3>
        <IconTile icon={FileText} size="sm" />
      </div>
      <p className="text-sm font-medium tabular-nums">
        {questions} questions · {bp.totalMarks} marks · {h} h {m} min
      </p>
      <ul className="grid grid-cols-2 gap-x-4 gap-y-1.5 text-sm">
        {bp.sections.map((s) => (
          <li key={s.type} className="flex justify-between gap-2 tabular-nums">
            <span className="truncate text-muted-foreground">{s.label.replace(/ answer$/, "")}</span>
            <span>
              {s.count}×{s.marks}
            </span>
          </li>
        ))}
      </ul>
      <a href="#pattern" className="mt-auto text-sm font-medium text-primary hover:underline">
        Time plan and sources
      </a>
    </Card>
  );
}

function TopPick({ subject, item }: { subject: Subject; item?: PriorityItem }) {
  if (!item) {
    return (
      <NextStepCard
        label="Everything is exam-ready"
        tip={{ title: "Keep it fresh", sub: "Take a full mock test to check you're exam-ready.", to: `/s/${subject.id}/quiz?mode=mock&timer=1`, cta: "Start mock test" }}
      />
    );
  }
  const started = item.readiness.answered > 0;
  return (
    <NextStepCard
      label="Highest priority"
      tip={{
        title: `${chLabel(item.chapter)}: ${item.chapter.title}`,
        sub: `${item.weight.marks} marks in the final exam, ${item.readiness.pct}% ready. ${fmtMarks(item.atRisk)} marks still to win here, more than any other chapter.`,
        to: `/s/${subject.id}/c/${item.chapter.id}`,
        cta: started ? "Continue" : "Start this chapter",
      }}
    />
  );
}

function PriorityRow({ subject, item, rank }: { subject: Subject; item: PriorityItem; rank: number }) {
  const { chapter, weight, readiness } = item;
  return (
    <Link to={`/s/${subject.id}/c/${chapter.id}`} className="group flex items-start gap-3 px-4 py-4 transition-colors hover:bg-muted/70 sm:items-center sm:gap-4 sm:px-5">
      <span className="hidden w-5 shrink-0 text-right text-sm font-medium text-muted-foreground tabular-nums sm:block">{rank}</span>
      <ContentTile name={chapter.icon} tone={item.tier === "must" ? "primary" : "neutral"} />
      <div className="min-w-0 flex-1 space-y-1.5">
        <div className="flex flex-wrap items-center gap-x-2 gap-y-1">
          <p className="font-medium">{chapter.title}</p>
          <span className="text-xs text-muted-foreground">{chLabel(chapter)}</span>
        </div>
        <p className="line-clamp-2 text-xs text-muted-foreground sm:line-clamp-1">
          {weight.halfYearly ? `Tested in the half-yearly (${weight.halfYearly} marks). ` : ""}
          Likely: {weight.likely.join(" · ")}
        </p>
        <div className="flex items-center gap-3 sm:hidden">
          <Progress value={readiness.pct} className="flex-1" label={`${chapter.title} readiness`} />
          <span className="text-xs font-medium tabular-nums">{readiness.pct}%</span>
        </div>
      </div>
      <div className="hidden w-36 shrink-0 space-y-1.5 sm:block">
        <div className="flex items-center justify-between text-xs">
          <StatusBadge status={readiness.status} />
          <span className="font-medium tabular-nums">{readiness.pct}%</span>
        </div>
        <Progress value={readiness.pct} label={`${chapter.title} readiness`} />
      </div>
      <div className="flex shrink-0 flex-col items-end gap-1">
        <Badge tone={item.tier === "must" ? "primary" : "neutral"} className="tabular-nums">
          {weight.marks} marks
          {weight.note && <CircleHelp aria-label={weight.note} />}
        </Badge>
        <span className="text-xs text-muted-foreground tabular-nums" title="Marks still to win: marks × (1 − readiness)">
          {fmtMarks(item.atRisk)} at risk
        </span>
      </div>
      <ChevronRight className="mt-2.5 size-4 shrink-0 text-muted-foreground transition-transform group-hover:translate-x-0.5 sm:mt-0" aria-hidden="true" />
    </Link>
  );
}

function PatternSection({ bp }: { bp: ExamBlueprint }) {
  const th = "px-4 py-2.5 text-left text-xs font-medium tracking-wide text-muted-foreground uppercase";
  const td = "px-4 py-3 tabular-nums";
  return (
    <section id="pattern" className="scroll-mt-24 space-y-4">
      <SectionHeading title="Paper pattern and time plan" description={`${bp.setBy}. Suggested time for each part of the ${bp.minutes}-minute paper.`} />
      <Card className="overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full min-w-[34rem] text-sm">
            <thead className="border-b border-border bg-muted/60">
              <tr>
                <th className={th}>Section</th>
                <th className={th}>Questions</th>
                <th className={th}>Marks</th>
                <th className={th}>Time</th>
                <th className={th}>Length</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-border">
              <tr className="text-muted-foreground">
                <td className={td}>Reading the paper</td>
                <td className={td}>–</td>
                <td className={td}>–</td>
                <td className={td}>{bp.readingMinutes} min</td>
                <td className={td}>–</td>
              </tr>
              {bp.sections.map((s) => (
                <tr key={s.type}>
                  <td className={cn(td, "font-medium")}>
                    {s.label}
                    {s.note && <span className="ml-2 text-xs font-normal text-muted-foreground">({s.note})</span>}
                  </td>
                  <td className={td}>{s.count}</td>
                  <td className={td}>
                    {s.marks} each · {s.count * s.marks}
                  </td>
                  <td className={td}>{s.minutes} min</td>
                  <td className={cn(td, "text-muted-foreground")}>{s.words ?? "One word or phrase"}</td>
                </tr>
              ))}
              <tr className="text-muted-foreground">
                <td className={td}>Checking</td>
                <td className={td}>–</td>
                <td className={td}>–</td>
                <td className={td}>{bp.checkingMinutes} min</td>
                <td className={td}>–</td>
              </tr>
            </tbody>
            <tfoot className="border-t border-border bg-muted/60 font-medium">
              <tr>
                <td className={td}>Total</td>
                <td className={td}>{bp.sections.reduce((s, x) => s + x.count, 0)}</td>
                <td className={td}>{bp.totalMarks}</td>
                <td className={td}>{bp.minutes} min</td>
                <td className={td} />
              </tr>
            </tfoot>
          </table>
        </div>
      </Card>

      <div className="grid gap-4 lg:grid-cols-2">
        <Card>
          <CardHeader title="What the questions test" description="Share of marks by thinking level, per the blueprint." />
          <div className="space-y-4 p-5 sm:p-6">
            <div className="flex h-3 overflow-hidden rounded-full" aria-hidden="true">
              {bp.levels.map((l, i) => (
                <span key={l.label} className="h-full bg-primary" style={{ width: `${l.pct}%`, opacity: 1 - i * 0.22 }} />
              ))}
            </div>
            <ul className="grid grid-cols-2 gap-2 text-sm">
              {bp.levels.map((l, i) => (
                <li key={l.label} className="flex items-center gap-2">
                  <span className="size-2.5 shrink-0 rounded-full bg-primary" style={{ opacity: 1 - i * 0.22 }} aria-hidden="true" />
                  <span className="text-muted-foreground">{l.label}</span>
                  <span className="ml-auto font-medium tabular-nums">{l.pct}%</span>
                </li>
              ))}
            </ul>
          </div>
        </Card>

        <Card>
          <CardHeader title="Sources" description="Where these numbers come from." />
          <div className="space-y-3 p-5 sm:p-6">
            {!bp.verified && bp.caveat && <Alert tone="warning" title="Not confirmed yet">{bp.caveat}</Alert>}
            <ul className="space-y-2 text-sm">
              {bp.sources.map((s) => (
                <li key={s.label}>
                  {s.url ? (
                    <a href={s.url} target="_blank" rel="noreferrer" className="inline-flex items-start gap-1.5 text-foreground/85 hover:text-primary">
                      <ExternalLink className="mt-0.5 size-3.5 shrink-0" aria-hidden="true" />
                      {s.label}
                    </a>
                  ) : (
                    s.label
                  )}
                </li>
              ))}
            </ul>
          </div>
        </Card>
      </div>
    </section>
  );
}
