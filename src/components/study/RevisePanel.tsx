import { useState } from "react";
import { m } from "motion/react";
import { Eye, EyeOff, Printer } from "lucide-react";
import type { Chapter, MustKnow } from "@/content/types";
import { cn } from "@/lib/cn";
import { Button, Card, Html, SectionHeading } from "@/components/ui";
import { Flashcards } from "./Flashcards";

const GROUPS: { kind: MustKnow["kind"]; label: string }[] = [
  { kind: "definition", label: "Definitions" },
  { kind: "formula", label: "Formulas" },
  { kind: "fact", label: "Key facts" },
  { kind: "diagram", label: "Diagrams to draw" },
];

/** Revision: must-know items to recall before revealing, flashcards, and a printable one-page summary. */
export function RevisePanel({ chapter, onPractise }: { chapter: Chapter; onPractise: () => void }) {
  const [revealAll, setRevealAll] = useState(false);
  const mk = chapter.mustKnow ?? [];
  return (
    <div className="space-y-10">
      {mk.length > 0 && (
        <section className="space-y-4">
          <SectionHeading
            title="Must know"
            description="Say each one out loud from memory, then tap to check."
            action={
              <Button size="sm" variant="ghost" onClick={() => setRevealAll(!revealAll)}>
                {revealAll ? <EyeOff /> : <Eye />} {revealAll ? "Hide all" : "Show all"}
              </Button>
            }
          />
          {GROUPS.map((g) => {
            const list = mk.filter((x) => x.kind === g.kind);
            if (!list.length) return null;
            return (
              <div key={g.kind} className="space-y-2">
                <p className="text-xs font-medium tracking-wide text-muted-foreground uppercase">{g.label}</p>
                <div className="grid gap-2 sm:grid-cols-2">
                  {list.map((x) => (
                    <RecallCard key={x.term} item={x} forceOpen={revealAll} />
                  ))}
                </div>
              </div>
            );
          })}
        </section>
      )}

      <section className="space-y-4">
        <SectionHeading title="Flashcards" description="Quick recall of key terms." />
        <Flashcards key={chapter.id} cards={chapter.cards} onDone={onPractise} />
      </section>

      <section className="space-y-4">
        <SectionHeading
          title="One-page summary"
          description="For the night before the exam."
          action={
            <Button size="sm" variant="outline" onClick={() => window.print()}>
              <Printer /> Print
            </Button>
          }
        />
        <Card className="p-6 sm:p-8">
          <ul className="rich space-y-3 text-[15px] leading-7 text-foreground/85">
            {chapter.notes.map((n, i) => (
              <li key={i} className="flex gap-3">
                <span className="mt-[11px] size-1.5 shrink-0 rounded-full bg-primary" aria-hidden="true" />
                <Html html={n} />
              </li>
            ))}
          </ul>
        </Card>
      </section>
    </div>
  );
}

function RecallCard({ item, forceOpen }: { item: MustKnow; forceOpen: boolean }) {
  const [open, setOpen] = useState(false);
  const shown = open || forceOpen;
  return (
    <button
      type="button"
      onClick={() => setOpen(!open)}
      aria-expanded={shown}
      className={cn("rounded-xl border px-4 py-3 text-left transition-colors", shown ? "border-primary/30 bg-primary/[0.04]" : "border-border bg-card hover:border-foreground/20")}
    >
      <p className="font-medium">{item.term}</p>
      <m.div initial={false} animate={{ height: shown ? "auto" : 0, opacity: shown ? 1 : 0 }} transition={{ duration: 0.22 }} className="overflow-hidden">
        <Html as="p" className={cn("rich pt-1.5 text-sm text-foreground/80", item.kind === "formula" && "font-mono")} html={item.text} />
      </m.div>
      {!shown && <p className="pt-1 text-xs text-muted-foreground">Tap to check</p>}
    </button>
  );
}
