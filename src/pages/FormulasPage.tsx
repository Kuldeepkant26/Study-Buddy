import { useParams, useSearchParams } from "react-router-dom";
import { getSubject } from "@/content";
import { chLabel } from "@/content/types";
import { Button, Card, Eyebrow, Html } from "@/components/ui";
import { Page, PageHeader } from "@/components/layout/Page";
import NotFound from "./NotFound";

export default function FormulasPage() {
  const { sid } = useParams();
  const [params, setParams] = useSearchParams();
  const subject = getSubject(sid);
  if (!subject?.formulas) return <NotFound />;
  const only = params.get("ch") ? Number(params.get("ch")) : undefined;
  const onlyChapter = subject.chapters.find((c) => c.id === only);
  const chapters = subject.chapters.filter((c) => subject.formulas!.some((f) => f.ch === c.id) && (!only || c.id === only));
  const base = `/s/${subject.id}`;

  return (
    <Page width="narrow">
      <PageHeader
        breadcrumbs={[
          { label: "Subjects", to: "/subjects" },
          { label: subject.name, to: base },
          ...(onlyChapter ? [{ label: chLabel(onlyChapter), to: `${base}/c/${onlyChapter.id}` }] : []),
          { label: "Formula sheet" },
        ]}
        title="Formula sheet"
        description="Read this before solving numericals. In the exam, always write the formula first: it earns marks even if the answer goes wrong."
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
            {chLabel(c)} · {c.short}
          </Eyebrow>
          <div className="grid gap-3 sm:grid-cols-2">
            {subject
              .formulas!.filter((f) => f.ch === c.id)
              .map((f) => (
                <Card key={f.name} className="space-y-3 p-5">
                  <p className="font-medium">{f.name}</p>
                  <pre className="overflow-x-auto rounded-lg border border-border bg-muted px-3 py-2.5 font-mono text-[13px] leading-relaxed whitespace-pre-wrap text-foreground">
                    {f.formula}
                  </pre>
                  {f.note && <Html as="p" className="rich text-sm text-muted-foreground" html={f.note} />}
                </Card>
              ))}
          </div>
        </section>
      ))}
    </Page>
  );
}
