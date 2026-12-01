import { useMemo, useState } from "react";
import { m } from "motion/react";
import { Check, CircleCheck, CircleX, RotateCcw, X } from "lucide-react";
import type { MCQ } from "@/content/types";
import { shuffle } from "@/lib/util";
import { cn } from "@/lib/cn";
import { Button, Html } from "@/components/ui";

/** One multiple-choice check. Wrong answers show the explanation and allow another try. */
export function CheckQuestion({ q, index, onCorrect, done = false }: { q: MCQ; index?: number; onCorrect?: () => void; done?: boolean }) {
  const order = useMemo(() => shuffle(q.o.map((_, i) => i)), [q]);
  const [picked, setPicked] = useState<number | null>(done ? q.a : null);
  const correct = picked === q.a;
  const answered = picked !== null;

  return (
    <div className="space-y-3">
      <p className="rich text-[15px] font-medium">
        {index !== undefined && <span className="mr-1.5 text-muted-foreground">{index + 1}.</span>}
        <Html html={q.q} />
      </p>
      <div className="grid gap-2 sm:grid-cols-2">
        {order.map((i) => {
          const isPicked = picked === i;
          const state = !answered ? "idle" : i === q.a && correct ? "right" : isPicked ? "wrong" : "dim";
          return (
            <button
              key={i}
              type="button"
              disabled={answered}
              onClick={() => {
                setPicked(i);
                if (i === q.a) onCorrect?.();
              }}
              className={cn(
                "flex items-center gap-2.5 rounded-lg border px-3 py-2.5 text-left text-sm transition-colors",
                state === "idle" && "border-border bg-card hover:border-foreground/25 hover:bg-muted/60",
                state === "right" && "border-success bg-success/[0.08]",
                state === "wrong" && "border-danger bg-danger/[0.07]",
                state === "dim" && "border-border bg-card text-muted-foreground",
              )}
            >
              {state === "right" ? <Check className="size-4 shrink-0 text-success" /> : state === "wrong" ? <X className="size-4 shrink-0 text-danger" /> : <span className="size-4 shrink-0 rounded-full border border-foreground/25" />}
              <span>{q.o[i]}</span>
            </button>
          );
        })}
      </div>
      {answered && (
        <m.div initial={{ opacity: 0, y: 4 }} animate={{ opacity: 1, y: 0 }} className={cn("flex items-start gap-2 rounded-lg px-3 py-2.5 text-sm", correct ? "bg-success/[0.07]" : "bg-danger/[0.06]")}>
          {correct ? <CircleCheck className="mt-0.5 size-4 shrink-0 text-success" /> : <CircleX className="mt-0.5 size-4 shrink-0 text-danger" />}
          <div className="flex-1 space-y-2">
            <Html as="p" className="rich text-foreground/85" html={(correct ? "<b>Correct.</b> " : "<b>Not quite.</b> ") + q.e} />
            {!correct && (
              <Button size="sm" variant="outline" onClick={() => setPicked(null)}>
                <RotateCcw /> Try again
              </Button>
            )}
          </div>
        </m.div>
      )}
    </div>
  );
}
