import { Link, useParams } from "react-router-dom";
import { BookMarked, Calculator, ChevronRight, ExternalLink, Hourglass, RotateCcw, SquareFunction, Timer, Type, type LucideIcon } from "lucide-react";
import { getSubject } from "@/content";
import { chLabel, type Subject } from "@/content/types";
import { useStore } from "@/store/useStore";
import { dueIds, mastery, stars, suggest } from "@/lib/progress";
import { cn } from "@/lib/cn";
import { Badge, Card, CardLink, Eyebrow, IconTile, Progress, ProgressRing, SectionHeading, Stars } from "@/components/ui";
import { Page, PageHeader } from "@/components/layout/Page";
import { ContentTile } from "@/components/study/ContentIcon";
import { NextStepCard } from "@/components/study/NextStepCard";
import { SubjectTabs } from "@/components/study/SubjectTabs";
import { chapterWeight } from "@/lib/readiness";
import NotFound from "./NotFound";

function mockSummary(subject: Subject) {
  const m = subject.mock;
  if (!m) return "Mixed questions from every chapter";
  return `${m.mcq} MCQs, ${m.fill} fill-ups, ${m.tf} true/false${m.num ? `, ${m.num} numericals` : ""} · ${m.minutes} min`;
}

export default function SubjectPage() {
  const { sid } = useParams();
  const subject = getSubject(sid);
  const { stats, review, exams, best, lessons, written } = useStore();
  if (!subject) return <NotFound />;
  const now = Date.now();
  const m = mastery(subject, undefined, stats, review);
  const tip = suggest(subject, { stats, review, exams, lessons, written }, now);
  const due = dueIds(review, now, subject.id).length;
  const base = `/s/${subject.id}`;
  const mockBest = best[`${subject.id}:mock`];

  const tools: { to: string; icon: LucideIcon; title: string; desc: string; featured?: boolean }[] = [
    { to: `${base}/quiz?mode=mock&timer=1`, icon: Timer, title: "Timed mock test", desc: mockSummary(subject) + (mockBest !== undefined ? ` · best ${mockBest}%` : ""), featured: true },
    { to: `${base}/quiz?mode=review`, icon: RotateCcw, title: "Fix mistakes", desc: due ? `${due} due for review now` : "All clear for now" },
    ...(subject.teacherQs?.length ? [{ to: `${base}/teacher`, icon: BookMarked, title: "Teacher's questions", desc: `${subject.teacherQs.length} questions with model answers` }] : []),
    ...(subject.formulas?.length ? [{ to: `${base}/formulas`, icon: SquareFunction, title: "Formula sheet", desc: `${subject.formulas.length} formulas with notes` }] : []),
    ...(subject.fullForms?.length ? [{ to: `${base}/full-forms`, icon: Type, title: "Full forms", desc: `${subject.fullForms.length} abbreviations + rapid quiz` }] : []),
    { to: `${base}/quiz?mode=mock`, icon: Hourglass, title: "Untimed mock", desc: "The same test, without the clock" },
  ];

  return (
    <Page>
      <PageHeader
        breadcrumbs={[{ label: "Subjects", to: "/subjects" }, { label: subject.name }]}
        icon={<ContentTile name={subject.icon} size="lg" className="hidden sm:grid" />}
        eyebrow={`Class ${subject.classLevel} · ${subject.board}`}
        title={subject.name}
        description={subject.description}
      >
        <SubjectTabs subject={subject} />
      </PageHeader>

      <div className="grid gap-6 lg:grid-cols-3">
        <NextStepCard tip={tip} label="Next step" className="lg:col-span-2" />
        <Card className="flex items-center gap-5 p-6">
          <ProgressRing value={m.pct} size={84} thickness={8} label="Subject mastery">
            <span className="text-lg font-semibold tabular-nums">{m.pct}%</span>
          </ProgressRing>
          <div className="space-y-1">
            <p className="font-semibold tracking-tight">Subject mastery</p>
            <p className="text-sm text-muted-foreground tabular-nums">
              {m.answered} of {m.total} questions tried
            </p>
            {mockBest !== undefined && <p className="text-sm text-muted-foreground tabular-nums">Mock test best: {mockBest}%</p>}
          </div>
        </Card>
      </div>

      <section className="space-y-4">
        <SectionHeading title="Study tools" description="Tests and revision aids for the whole subject" />
        <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
          {tools.map((t) => (
            <CardLink key={t.title} to={t.to} className={cn("group flex items-start gap-4 p-4", t.featured && "border-primary/30 bg-primary/[0.04]")}>
              <IconTile icon={t.icon} tone={t.featured ? "primary" : "neutral"} />
              <div className="min-w-0 flex-1 space-y-0.5">
                <p className="font-medium">{t.title}</p>
                <p className="text-sm text-muted-foreground">{t.desc}</p>
              </div>
              <ChevronRight className="mt-0.5 size-4 shrink-0 text-muted-foreground transition-transform group-hover:translate-x-0.5" aria-hidden="true" />
            </CardLink>
          ))}
        </div>
      </section>

      <section className="space-y-4">
        <SectionHeading title="Chapters" description={`${subject.chapters.length} chapters`} />
        {(subject.parts ?? [{ tag: "", name: "" }]).map((part) => (
          <div key={part.tag} className="space-y-2.5">
            {part.name && <Eyebrow className="pt-2">{part.name}</Eyebrow>}
            <Card className="divide-y divide-border overflow-hidden">
              {subject.chapters
                .filter((c) => !part.tag || c.tag === part.tag)
                .map((c) => {
                  const cm = mastery(subject, c.id, stats, review);
                  const tb = best[`${subject.id}:test:${c.id}`];
                  const w = chapterWeight(subject, c.id);
                  return (
                    <Link key={c.id} to={`${base}/c/${c.id}`} className="group flex items-center gap-4 px-4 py-3.5 transition-colors hover:bg-muted/70 sm:px-5">
                      <ContentTile name={c.icon} tone="neutral" />
                      <div className="min-w-0 flex-1 space-y-1">
                        <p className="truncate font-medium">{c.title}</p>
                        <div className="flex flex-wrap items-center gap-x-2 gap-y-1 text-xs text-muted-foreground tabular-nums">
                          <span className="font-medium text-foreground/70">{chLabel(c)}</span>
                          {w && (
                            <Badge tone={w.marks >= 10 ? "primary" : "neutral"} className="px-1.5 py-0 text-[11px]">
                              {w.marks} marks in final
                            </Badge>
                          )}
                          <span aria-hidden="true">·</span>
                          <span>{cm.pct}% mastered</span>
                          {c.num?.length ? (
                            <Badge className="px-1.5 py-0 text-[11px]">
                              <Calculator /> {c.num.length} numericals
                            </Badge>
                          ) : null}
                          {tb !== undefined && (
                            <>
                              <span aria-hidden="true">·</span>
                              <span>test best {tb}%</span>
                            </>
                          )}
                        </div>
                      </div>
                      <div className="hidden w-28 shrink-0 sm:block">
                        <Progress value={cm.pct} label={`${c.title} mastery`} />
                      </div>
                      <Stars n={stars(Math.max(cm.pct, tb ?? 0))} className="hidden sm:inline-flex" />
                      <ChevronRight className="size-4 shrink-0 text-muted-foreground transition-transform group-hover:translate-x-0.5" aria-hidden="true" />
                    </Link>
                  );
                })}
            </Card>
          </div>
        ))}
      </section>

      {subject.links?.length ? (
        <section className="space-y-4">
          <SectionHeading title="Past papers" />
          <Card className="divide-y divide-border overflow-hidden">
            {subject.links.map((l) => (
              <a
                key={l.url}
                href={l.url}
                target="_blank"
                rel="noreferrer"
                className="flex items-center justify-between gap-4 px-5 py-3.5 text-sm font-medium transition-colors hover:bg-muted/70"
              >
                {l.label}
                <ExternalLink className="size-4 shrink-0 text-muted-foreground" aria-hidden="true" />
              </a>
            ))}
          </Card>
        </section>
      ) : null}
    </Page>
  );
}
