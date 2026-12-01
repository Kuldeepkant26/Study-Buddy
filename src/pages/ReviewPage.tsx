import { ArrowRight, CircleCheck, Clock, Trophy } from "lucide-react";
import { SUBJECTS } from "@/content";
import { chLabel } from "@/content/types";
import { useStore } from "@/store/useStore";
import { dueIds } from "@/lib/progress";
import { getQuestion } from "@/lib/questions";
import { isDue } from "@/lib/srs";
import { formatDay } from "@/lib/util";
import { Badge, ButtonLink, Card, EmptyState, Html } from "@/components/ui";
import { Page, PageHeader } from "@/components/layout/Page";
import { ContentTile } from "@/components/study/ContentIcon";

export default function ReviewPage() {
  const { review, mastered } = useStore();
  const now = Date.now();

  return (
    <Page width="narrow">
      <PageHeader
        title="Mistakes notebook"
        description="Every question you get wrong lands here. Get it right today, then again after 1, 3 and 7 days, and it's yours for good."
      >
        {mastered > 0 && (
          <Badge tone="success" className="px-2.5 py-1 text-sm">
            <Trophy /> {mastered} mistakes fixed for good
          </Badge>
        )}
      </PageHeader>

      {SUBJECTS.map((s) => {
        const due = dueIds(review, now, s.id);
        const later = Object.entries(review)
          .filter(([id, r]) => id.startsWith(s.id + ":") && !isDue(r, now))
          .sort((a, b) => a[1].due - b[1].due);
        const empty = !due.length && !later.length;

        return (
          <Card key={s.id} className="overflow-hidden">
            <div className="flex flex-col gap-4 border-b border-border p-5 sm:flex-row sm:items-center sm:justify-between sm:p-6">
              <div className="flex items-center gap-4">
                <ContentTile name={s.icon} />
                <div>
                  <h2 className="font-semibold tracking-tight">{s.name}</h2>
                  <p className="text-sm text-muted-foreground tabular-nums">
                    {empty ? "No saved mistakes" : `${due.length} due now · ${later.length} scheduled later`}
                  </p>
                </div>
              </div>
              {due.length > 0 && (
                <ButtonLink to={`/s/${s.id}/quiz?mode=review`} className="w-full sm:w-auto">
                  Review {due.length} now <ArrowRight />
                </ButtonLink>
              )}
            </div>

            {empty ? (
              <EmptyState icon={CircleCheck} title="Nothing to fix" description="Take a chapter test. Any slip-ups will show up here for review." />
            ) : due.length === 0 ? (
              <EmptyState icon={Clock} title="Nothing due right now" description={later.length ? `Next ones come back on ${formatDay(later[0][1].due)}.` : undefined} />
            ) : (
              <>
                <ul className="divide-y divide-border">
                  {due.slice(0, 12).map((id) => {
                    const q = getQuestion(id);
                    if (!q) return null;
                    const ch = s.chapters.find((c) => c.id === q.ch);
                    return (
                      <li key={id} className="space-y-1 px-5 py-3.5 sm:px-6">
                        <Html as="p" className="rich text-sm" html={q.q} />
                        <p className="text-xs text-muted-foreground">{ch ? `${chLabel(ch)} · ${ch.short}` : "Full forms"}</p>
                      </li>
                    );
                  })}
                </ul>
                {(due.length > 12 || later.length > 0) && (
                  <p className="flex items-center gap-2 border-t border-border bg-muted/50 px-5 py-3 text-xs text-muted-foreground sm:px-6">
                    <Clock className="size-3.5" aria-hidden="true" />
                    {due.length > 12 && `${due.length - 12} more due. `}
                    {later.length > 0 && `Next scheduled ones come back on ${formatDay(later[0][1].due)}.`}
                  </p>
                )}
              </>
            )}
          </Card>
        );
      })}
    </Page>
  );
}
