import { useParams, useSearchParams } from "react-router-dom";
import { ChevronDown, Lightbulb } from "lucide-react";
import { getSubject } from "@/content";
import { chLabel } from "@/content/types";
import { Button, Eyebrow, Html } from "@/components/ui";
import { Page, PageHeader } from "@/components/layout/Page";
import { DataTable } from "@/components/study/DataTable";
import NotFound from "./NotFound";

export default function TeacherQsPage() {
  const { sid } = useParams();
  const [params, setParams] = useSearchParams();
  const subject = getSubject(sid);
  if (!subject?.teacherQs) return <NotFound />;
  const only = params.get("ch") ? Number(params.get("ch")) : undefined;
  const onlyChapter = subject.chapters.find((c) => c.id === only);
  const chapters = subject.chapters.filter((c) => subject.teacherQs!.some((t) => t.ch === c.id) && (!only || c.id === only));
  const base = `/s/${subject.id}`;

  return (
    <Page width="narrow">
      <PageHeader
        breadcrumbs={[
          { label: "Subjects", to: "/subjects" },
          { label: subject.name, to: base },
          ...(onlyChapter ? [{ label: chLabel(onlyChapter), to: `${base}/c/${onlyChapter.id}` }] : []),
          { label: "Teacher's questions" },
        ]}
        title="Teacher's questions"
        description="Write the answer on paper first, then open it to check. That's how you get faster at long answers."
        actions={
          only ? (
            <Button variant="outline" size="sm" onClick={() => setParams({})}>
              Show all chapters
            </Button>
          ) : undefined
        }
      />

      {chapters.map((c) => (
        <section key={c.id} className="space-y-3">
          <Eyebrow>
            {chLabel(c)} · {c.title}
          </Eyebrow>
          <div className="space-y-2.5">
            {subject
              .teacherQs!.filter((t) => t.ch === c.id)
              .map((t) => (
                <details key={t.q} className="group rounded-xl border border-border bg-card shadow-xs transition-colors open:border-primary/30">
                  <summary className="flex list-none items-start justify-between gap-4 px-5 py-4 text-[15px] font-medium [&::-webkit-details-marker]:hidden">
                    <span>{t.q}</span>
                    <ChevronDown className="mt-0.5 size-4 shrink-0 text-muted-foreground transition-transform duration-200 group-open:rotate-180" aria-hidden="true" />
                  </summary>
                  <div className="space-y-3 border-t border-border px-5 py-4 text-sm leading-relaxed">
                    {t.a && <Html as="p" className="rich text-foreground/85" html={t.a} />}
                    {t.table && <DataTable rows={t.table} />}
                    {t.note && (
                      <p className="flex gap-2 rounded-lg bg-warning/[0.08] px-3 py-2 text-foreground/80">
                        <Lightbulb className="mt-0.5 size-4 shrink-0 text-warning" aria-hidden="true" />
                        {t.note}
                      </p>
                    )}
                  </div>
                </details>
              ))}
          </div>
        </section>
      ))}
    </Page>
  );
}
