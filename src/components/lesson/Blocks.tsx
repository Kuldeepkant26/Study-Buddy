import { useState } from "react";
import { AnimatePresence, m } from "motion/react";
import { Bookmark, ChevronDown, GraduationCap, Lightbulb, TriangleAlert, type LucideIcon } from "lucide-react";
import type { CalloutTone, LessonBlock } from "@/content/types";
import { cn } from "@/lib/cn";
import { Button, Html } from "@/components/ui";
import { DataTable } from "@/components/study/DataTable";
import { Figure } from "./figures";

const CALLOUT: Record<CalloutTone, { icon: LucideIcon; label: string; box: string; icon_: string }> = {
  tip: { icon: Lightbulb, label: "Tip", box: "border-primary/25 bg-primary/[0.05]", icon_: "text-primary" },
  exam: { icon: GraduationCap, label: "In the exam", box: "border-warning/30 bg-warning/[0.07]", icon_: "text-warning" },
  warning: { icon: TriangleAlert, label: "Careful", box: "border-danger/25 bg-danger/[0.05]", icon_: "text-danger" },
  remember: { icon: Bookmark, label: "Remember", box: "border-success/25 bg-success/[0.06]", icon_: "text-success" },
};

export function Block({ block }: { block: LessonBlock }) {
  switch (block.kind) {
    case "text":
      return <Html as="p" className="rich text-[15px] leading-7 text-foreground/85" html={block.html} />;
    case "points":
      return (
        <ul className="rich space-y-2.5 text-[15px] leading-7 text-foreground/85">
          {block.items.map((h, i) => (
            <li key={i} className="flex gap-3">
              <span className="mt-[11px] size-1.5 shrink-0 rounded-full bg-primary" aria-hidden="true" />
              <Html html={h} />
            </li>
          ))}
        </ul>
      );
    case "callout": {
      const c = CALLOUT[block.tone];
      return (
        <div className={cn("flex gap-3 rounded-xl border px-4 py-3.5", c.box)}>
          <c.icon className={cn("mt-0.5 size-[18px] shrink-0", c.icon_)} aria-hidden="true" />
          <div className="min-w-0 space-y-1 text-sm leading-relaxed">
            <p className="font-semibold">{block.title ?? c.label}</p>
            <Html as="div" className="rich text-foreground/85" html={block.html} />
          </div>
        </div>
      );
    }
    case "formula":
      return (
        <div className="rounded-xl border border-border bg-card px-4 py-3.5">
          {block.label && <p className="mb-1.5 text-xs font-medium tracking-wide text-muted-foreground uppercase">{block.label}</p>}
          <p className="overflow-x-auto font-mono text-base whitespace-pre-wrap text-foreground sm:text-lg">{block.formula}</p>
          {block.where && <Html as="p" className="rich mt-2 text-sm text-muted-foreground" html={block.where} />}
        </div>
      );
    case "table":
      return (
        <div className="space-y-2">
          <DataTable rows={block.rows} />
          {block.caption && <Html as="p" className="rich text-xs text-muted-foreground" html={block.caption} />}
        </div>
      );
    case "figure":
      return <Figure spec={block.figure} />;
    case "example":
      return <WorkedExample block={block} />;
  }
}

/** A solved example revealed one step at a time, so she can predict each step before seeing it. */
function WorkedExample({ block }: { block: Extract<LessonBlock, { kind: "example" }> }) {
  const [shown, setShown] = useState(0);
  const all = shown >= block.steps.length;
  return (
    <div className="overflow-hidden rounded-xl border border-border bg-card">
      <div className="space-y-3 border-b border-border px-4 py-3.5">
        <p className="text-xs font-semibold tracking-wide text-primary uppercase">Worked example · {block.title}</p>
        <Html as="p" className="rich text-[15px] font-medium" html={block.problem} />
        {block.data && <DataTable rows={block.data} centered />}
      </div>
      <ol className="space-y-2 px-4 py-3.5">
        <AnimatePresence initial={false}>
          {block.steps.slice(0, shown).map((s, i) => (
            <m.li key={i} initial={{ opacity: 0, x: -8 }} animate={{ opacity: 1, x: 0 }} transition={{ duration: 0.25 }} className="flex gap-3 text-sm leading-relaxed">
              <span className="grid size-5 shrink-0 place-items-center rounded-full bg-primary/10 text-[11px] font-semibold text-primary tabular-nums">{i + 1}</span>
              <Html className="rich" html={s} />
            </m.li>
          ))}
        </AnimatePresence>
        {all && (
          <m.li initial={{ opacity: 0, scale: 0.98 }} animate={{ opacity: 1, scale: 1 }} className="rounded-lg bg-success/[0.08] px-3 py-2 text-sm">
            <Html className="rich" html={`<b>Answer:</b> ${block.answer}`} />
          </m.li>
        )}
        {!shown && <li className="text-sm text-muted-foreground">Try the first step yourself, then reveal it.</li>}
      </ol>
      {!all && (
        <div className="flex gap-2 border-t border-border bg-muted/40 px-3 py-2">
          <Button size="sm" onClick={() => setShown(shown + 1)}>
            <ChevronDown /> {shown ? "Next step" : "Show first step"}
          </Button>
          <Button size="sm" variant="ghost" onClick={() => setShown(block.steps.length)}>
            Show all
          </Button>
        </div>
      )}
    </div>
  );
}
