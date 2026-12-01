import { ArrowUpRight, Plus } from "lucide-react";
import type { Subject } from "@/content/types";
import { useStore } from "@/store/useStore";
import { mastery } from "@/lib/progress";
import { CardLink, IconTile, Progress } from "@/components/ui";
import { ContentTile } from "./ContentIcon";

export function SubjectCard({ subject }: { subject: Subject }) {
  const { stats, review } = useStore();
  const m = mastery(subject, undefined, stats, review);
  return (
    <CardLink to={`/s/${subject.id}`} className="group flex flex-col gap-5 p-5">
      <div className="flex items-start justify-between gap-3">
        <ContentTile name={subject.icon} />
        <ArrowUpRight className="size-4 text-muted-foreground opacity-0 transition-all duration-200 group-hover:translate-x-0.5 group-hover:-translate-y-0.5 group-hover:opacity-100" aria-hidden="true" />
      </div>
      <div className="space-y-1">
        <h3 className="font-semibold tracking-tight">{subject.name}</h3>
        <p className="text-sm text-muted-foreground">
          Class {subject.classLevel} · {subject.board} · {subject.chapters.length} chapters
        </p>
      </div>
      <div className="mt-auto space-y-2">
        <div className="flex items-baseline justify-between text-sm">
          <span className="text-muted-foreground">Mastery</span>
          <span className="font-medium tabular-nums">{m.pct}%</span>
        </div>
        <Progress value={m.pct} label={`${subject.name} mastery`} />
        <p className="text-xs text-muted-foreground tabular-nums">
          {m.answered} of {m.total} questions tried
        </p>
      </div>
    </CardLink>
  );
}

export function MoreSubjectsCard() {
  return (
    <div className="flex flex-col items-start gap-5 rounded-xl border border-dashed border-border p-5">
      <IconTile icon={Plus} tone="neutral" />
      <div className="space-y-1">
        <h3 className="font-semibold tracking-tight text-muted-foreground">More subjects</h3>
        <p className="text-sm text-muted-foreground">Coming soon.</p>
      </div>
    </div>
  );
}
