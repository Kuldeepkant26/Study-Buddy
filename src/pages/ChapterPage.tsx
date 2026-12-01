import { Link, useParams, useSearchParams } from "react-router-dom";
import { chapterReadiness, chapterWeight } from "@/lib/readiness";
import { StatusBadge } from "@/components/study/ExamBits";
import { ArrowRight, BookMarked, BookOpen, Calculator, ChevronLeft, ChevronRight, ClipboardCheck, FileText, GalleryVerticalEnd, GraduationCap, Info, PenLine, RotateCcw, SquareFunction, Target, type LucideIcon } from "lucide-react";
import { getSubject } from "@/content";
import { chLabel, type Chapter } from "@/content/types";
import { useStore } from "@/store/useStore";
import { mastery } from "@/lib/progress";
import { cn } from "@/lib/cn";
import { Badge, Button, ButtonLink, Card, CardLink, Html, IconTile, Progress } from "@/components/ui";
import { Page, PageHeader } from "@/components/layout/Page";
import { ContentTile } from "@/components/study/ContentIcon";
import { Flashcards } from "@/components/study/Flashcards";
import { WrittenPractice } from "@/components/study/WrittenPractice";
import { RevisePanel } from "@/components/study/RevisePanel";
import { LessonView } from "@/components/lesson/LessonView";
import NotFound from "./NotFound";

type Tab = "learn" | "notes" | "cards" | "practice" | "exam" | "revise";
const TAB_INFO: Record<Tab, { label: string; icon: LucideIcon }> = {
  learn: { label: "Learn", icon: GraduationCap },
  notes: { label: "Notes", icon: BookOpen },
  cards: { label: "Flashcards", icon: GalleryVerticalEnd },
  practice: { label: "Practice", icon: PenLine },
  exam: { label: "Exam questions", icon: FileText },
  revise: { label: "Revise", icon: RotateCcw },
};

/** Chapters with an interactive lesson get the full exam pack; others keep the simple notes layout. */
function tabsFor(chapter: Chapter): Tab[] {
  const exam: Tab[] = chapter.written?.length ? ["exam"] : [];
  return chapter.lesson ? ["learn", "practice", ...exam, "revise"] : ["notes", "cards", "practice", ...exam];
}

export default function ChapterPage() {
  const { sid, cid } = useParams();
  const [params, setParams] = useSearchParams();
  const subject = getSubject(sid);
  const chapter = subject?.chapters.find((c) => c.id === Number(cid));
  const { stats, review, best, lessons, written } = useStore();
  if (!subject || !chapter) return <NotFound />;

  const tabs = tabsFor(chapter);
  const asked = params.get("tab") as Tab | null;
  const tab: Tab = asked && tabs.includes(asked) ? asked : tabs[0];
  const setTab = (t: Tab) => setParams({ tab: t }, { replace: true });
  const m = mastery(subject, chapter.id, stats, review);
  const base = `/s/${subject.id}`;
  const quiz = (q: string) => `${base}/quiz?${q}&ch=${chapter.id}`;
  const b = (k: string) => best[`${subject.id}:${k}`];
  const testBest = b(`test:${chapter.id}`);
  const tqCount = subject.teacherQs?.filter((t) => t.ch === chapter.id).length ?? 0;
  const hasFormulas = subject.formulas?.some((f) => f.ch === chapter.id);
  // previous/next within the same book, in book order
  const book = subject.chapters.filter((c) => c.tag === chapter.tag);
  const at = book.indexOf(chapter);
  const prev = book[at - 1];
  const next = book[at + 1];
  const weight = chapterWeight(subject, chapter.id);
  // chapters in the exam blueprint show exam readiness; others show question mastery
  const ready = weight ? chapterReadiness(subject, chapter, { stats, review, lessons, written }) : null;
  const partName = subject.parts?.find((p) => p.tag === chapter.tag)?.name;

  return (
    <Page width="narrow">
      <PageHeader
        breadcrumbs={[{ label: "Subjects", to: "/subjects" }, { label: subject.name, to: base }, { label: chLabel(chapter) }]}
        icon={<ContentTile name={chapter.icon} size="lg" className="hidden sm:grid" />}
        eyebrow={partName ? `${partName} · ${chLabel(chapter)}` : chLabel(chapter)}
        title={chapter.title}
      >
        <div className="flex flex-wrap items-center gap-x-5 gap-y-2 text-sm text-muted-foreground tabular-nums">
          <div className="flex w-full items-center gap-3 sm:w-64">
            <Progress value={ready ? ready.pct : m.pct} label={ready ? "Exam readiness" : "Chapter mastery"} />
            <span className="font-medium whitespace-nowrap text-foreground">
              {ready ? `${ready.pct}% ready` : `${m.pct}%`}
            </span>
          </div>
          {ready && <StatusBadge status={ready.status} />}
          <span>
            {m.answered}/{m.total} questions tried
          </span>
          {testBest !== undefined && <span>Test best {testBest}%</span>}
          {weight && (
            <Link to={`${base}/exam`} className="inline-flex">
              <Badge tone={weight.marks >= 10 ? "primary" : "neutral"}>
                <Target /> {weight.marks} marks in the final exam
              </Badge>
            </Link>
          )}
        </div>
      </PageHeader>

      <div role="tablist" aria-label="Chapter sections" className="-mx-4 flex gap-1 overflow-x-auto border-b border-border px-4 sm:mx-0 sm:px-0">
        {tabs.map((k) => {
          const t = { k, ...TAB_INFO[k] };
          const active = tab === t.k;
          return (
            <button
              key={t.k}
              type="button"
              role="tab"
              aria-selected={active}
              onClick={() => setTab(t.k)}
              className={cn(
                "relative -mb-px inline-flex shrink-0 items-center gap-2 border-b-2 px-3 pt-1 pb-3 text-sm font-medium whitespace-nowrap transition-colors",
                active ? "border-primary text-foreground" : "border-transparent text-muted-foreground hover:text-foreground",
              )}
            >
              <t.icon className="size-4" aria-hidden="true" />
              {t.label}
            </button>
          );
        })}
      </div>

      <div key={tab} className="animate-enter">
        {tab === "learn" && <LessonView subject={subject} chapter={chapter} onFinish={() => setTab("practice")} />}
        {tab === "exam" && <WrittenPractice subject={subject} chapter={chapter} />}
        {tab === "revise" && <RevisePanel chapter={chapter} onPractise={() => setTab("practice")} />}
        {tab === "notes" && (
          <section className="space-y-6">
            <Card className="p-6 sm:p-8">
              <ul className="rich space-y-4 text-[15px] leading-7 text-foreground/85">
                {chapter.notes.map((n, i) => (
                  <li key={i} className="flex gap-3">
                    <span className="mt-[11px] size-1.5 shrink-0 rounded-full bg-primary" aria-hidden="true" />
                    <Html html={n} />
                  </li>
                ))}
              </ul>
            </Card>
            <div className="flex flex-wrap gap-2">
              <Button onClick={() => setTab("cards")}>
                Study flashcards <ArrowRight />
              </Button>
              {hasFormulas && (
                <ButtonLink variant="outline" to={`${base}/formulas?ch=${chapter.id}`}>
                  <SquareFunction /> Formulas
                </ButtonLink>
              )}
              {tqCount > 0 && (
                <ButtonLink variant="outline" to={`${base}/teacher?ch=${chapter.id}`}>
                  <BookMarked /> Teacher's questions ({tqCount})
                </ButtonLink>
              )}
            </div>
          </section>
        )}

        {tab === "cards" && <Flashcards key={chapter.id} cards={chapter.cards} onDone={() => setTab("practice")} />}

        {tab === "practice" && (
          <section className="space-y-4">
            <CardLink to={quiz("mode=test")} className="group flex items-center gap-4 border-primary/30 bg-primary/[0.04] p-5">
              <IconTile icon={ClipboardCheck} size="lg" />
              <div className="min-w-0 flex-1 space-y-0.5">
                <p className="font-semibold tracking-tight">Chapter test</p>
                <p className="text-sm text-muted-foreground">
                  10 mixed questions{chapter.num && chapter.num.length >= 3 ? " incl. 3 numericals" : ""}, answers at the end
                  {testBest !== undefined ? ` · best ${testBest}%` : ""}
                </p>
              </div>
              <ChevronRight className="size-4 shrink-0 text-muted-foreground transition-transform group-hover:translate-x-0.5" aria-hidden="true" />
            </CardLink>
            <div className="grid gap-3 sm:grid-cols-2">
              <PracticePick to={quiz("mode=practice&type=mcq")} title="Multiple choice" n={chapter.mcq.length} best={b(`practice:${chapter.id}:mcq`)} />
              <PracticePick to={quiz("mode=practice&type=fill")} title="Fill in the blanks" n={chapter.fill.length} best={b(`practice:${chapter.id}:fill`)} />
              <PracticePick to={quiz("mode=practice&type=tf")} title="True or false" n={chapter.tf.length} best={b(`practice:${chapter.id}:tf`)} />
              {chapter.num?.length ? (
                <PracticePick to={quiz("mode=practice&type=num")} title="Numericals" icon={Calculator} n={chapter.num.length} best={b(`practice:${chapter.id}:num`)} />
              ) : null}
            </div>
            <p className="flex items-start gap-2 text-sm text-muted-foreground">
              <Info className="mt-0.5 size-4 shrink-0" aria-hidden="true" />
              Practice shows the answer after every question. The chapter test shows answers at the end, like the real exam.
            </p>
          </section>
        )}
      </div>

      {(prev || next) && (
        <nav aria-label="Chapters" className="grid gap-3 border-t border-border pt-6 sm:grid-cols-2">
          {prev ? <ChapterNav chapter={prev} to={`${base}/c/${prev.id}`} dir="prev" /> : <span className="hidden sm:block" />}
          {next && <ChapterNav chapter={next} to={`${base}/c/${next.id}`} dir="next" />}
        </nav>
      )}
    </Page>
  );
}

function PracticePick({ to, title, n, best, icon = PenLine }: { to: string; title: string; n: number; best?: number; icon?: LucideIcon }) {
  return (
    <CardLink to={to} className="group flex items-center gap-4 p-4">
      <IconTile icon={icon} tone="neutral" size="sm" />
      <div className="min-w-0 flex-1">
        <p className="font-medium">{title}</p>
        <p className="text-sm text-muted-foreground tabular-nums">
          {n} questions{best !== undefined ? ` · best ${best}%` : ""}
        </p>
      </div>
      <ChevronRight className="size-4 shrink-0 text-muted-foreground transition-transform group-hover:translate-x-0.5" aria-hidden="true" />
    </CardLink>
  );
}

function ChapterNav({ chapter, to, dir }: { chapter: Chapter; to: string; dir: "prev" | "next" }) {
  const Icon = dir === "prev" ? ChevronLeft : ChevronRight;
  return (
    <CardLink to={to} className={cn("group flex items-center gap-3 p-4", dir === "next" && "flex-row-reverse text-right sm:col-start-2")}>
      <Icon className="size-4 shrink-0 text-muted-foreground transition-transform group-hover:scale-110" aria-hidden="true" />
      <div className="min-w-0">
        <p className="text-xs text-muted-foreground">{dir === "prev" ? "Previous" : "Next"} · {chLabel(chapter)}</p>
        <p className="truncate text-sm font-medium">{chapter.title}</p>
      </div>
    </CardLink>
  );
}
