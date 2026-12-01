import { useState } from "react";
import { useParams } from "react-router-dom";
import { ArrowRight, Trophy } from "lucide-react";
import { getSubject } from "@/content";
import { useStore } from "@/store/useStore";
import { cn } from "@/lib/cn";
import { Badge, ButtonLink, Card, Switch } from "@/components/ui";
import { Page, PageHeader } from "@/components/layout/Page";
import NotFound from "./NotFound";

export default function FullFormsPage() {
  const { sid } = useParams();
  const subject = getSubject(sid);
  const best = useStore((s) => s.best[`${sid}:ff`]);
  const [hide, setHide] = useState(false);
  const [shown, setShown] = useState<Set<string>>(new Set());
  if (!subject?.fullForms) return <NotFound />;

  const toggle = (k: string) => {
    const n = new Set(shown);
    if (n.has(k)) n.delete(k);
    else n.add(k);
    setShown(n);
  };

  return (
    <Page width="narrow">
      <PageHeader
        breadcrumbs={[{ label: "Subjects", to: "/subjects" }, { label: subject.name, to: `/s/${subject.id}` }, { label: "Full forms" }]}
        title="Full forms"
        description="Easy marks in the exam. Hide the meanings to test yourself, then take the quick quiz."
        actions={
          <ButtonLink to={`/s/${subject.id}/quiz?mode=ff`}>
            Quick quiz (15) <ArrowRight />
          </ButtonLink>
        }
      >
        {best !== undefined && (
          <Badge tone="success">
            <Trophy /> Quiz best: {best}%
          </Badge>
        )}
      </PageHeader>

      <Card className="overflow-hidden">
        <div className="border-b border-border bg-muted/50 px-5 py-4">
          <Switch
            id="hide-ff"
            label="Hide meanings"
            description="Tap an abbreviation to reveal its full form."
            checked={hide}
            onChange={(v) => {
              setHide(v);
              setShown(new Set());
            }}
          />
        </div>
        <div className="divide-y divide-border">
          {subject.fullForms.map(([k, v]) => {
            const hidden = hide && !shown.has(k);
            return (
              <button
                key={k}
                type="button"
                onClick={() => hide && toggle(k)}
                aria-label={hidden ? `${k}: tap to reveal` : `${k}: ${v}`}
                className={cn("grid w-full grid-cols-[6.5rem_minmax(0,1fr)] items-baseline gap-4 px-5 py-3 text-left text-sm transition-colors", hide ? "hover:bg-muted/70" : "cursor-default")}
              >
                <span className="font-semibold text-primary">{k}</span>
                <span className={cn("transition-[filter,opacity] duration-300", hidden && "opacity-60 blur-[6px] select-none")}>{v}</span>
              </button>
            );
          })}
        </div>
      </Card>
    </Page>
  );
}
