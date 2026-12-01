import { useEffect, useRef } from "react";
import { Check, CircleCheck, CircleX, Star, X } from "lucide-react";
import type { Prepared } from "@/lib/questions";
import { TYPE_LABEL } from "@/lib/questions";
import { displayFill, formatNum } from "@/lib/grading";
import { cn } from "@/lib/cn";
import { Badge, Button, Html, inputClass } from "@/components/ui";
import { DataTable } from "./DataTable";

export interface Response {
  given: number | string;
  ok: boolean;
  typo?: boolean;
}

const PRAISE = ["Correct!", "Yes, that's right!", "Well done!", "Perfect!", "Spot on!", "Nice one!"];
const LETTERS = "ABCDEF";

interface Props {
  item: Prepared;
  /** current answer (option index or typed text) */
  value: number | string | undefined;
  onChange: (v: number | string) => void;
  /** submit a typed answer (Enter / Check) */
  onSubmit?: () => void;
  /** graded result to show; undefined = not revealed */
  result?: Response;
  /** exam mode: no word bank, no instant checking */
  exam: boolean;
  chapterLabel?: string;
}

export function correctText(item: Prepared): string {
  if (item.kind === "choice") return item.options[item.correct];
  if (item.kind === "num") return `${formatNum(item.q.a)}${item.q.unit ? ` ${item.q.unit}` : ""}`;
  return displayFill(item.q);
}

export function Steps({ steps, className }: { steps: string[]; className?: string }) {
  return (
    <ol className={cn("rich list-decimal space-y-1 pl-5 text-sm tabular-nums marker:text-muted-foreground", className)}>
      {steps.map((s, i) => (
        <Html key={i} as="li" html={s} />
      ))}
    </ol>
  );
}

type OptionState = "idle" | "picked" | "right" | "wrong" | "dim";

const optionStyle: Record<OptionState, { box: string; key: string }> = {
  idle: { box: "border-border bg-card hover:border-foreground/25 hover:bg-muted/60", key: "border-border text-muted-foreground" },
  picked: { box: "border-primary bg-primary/[0.06] ring-1 ring-primary", key: "border-primary bg-primary text-primary-foreground" },
  right: { box: "border-success bg-success/[0.08] ring-1 ring-success", key: "border-success bg-success text-white dark:text-background" },
  wrong: { box: "border-danger bg-danger/[0.07]", key: "border-danger bg-danger text-white dark:text-background" },
  dim: { box: "border-border bg-card text-muted-foreground", key: "border-border text-muted-foreground/70" },
};

export function QuestionCard({ item, value, onChange, onSubmit, result, exam, chapterLabel }: Props) {
  const inputRef = useRef<HTMLInputElement>(null);
  const locked = !!result;

  useEffect(() => {
    if (item.kind !== "choice" && !locked) inputRef.current?.focus({ preventScroll: true });
  }, [item, locked]);

  const praise = PRAISE[item.q.id.length % PRAISE.length];

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center gap-2">
        <Badge tone="primary">{TYPE_LABEL[item.q.type]}</Badge>
        {item.q.t ? (
          <Badge tone="warning">
            <Star className="fill-current" /> Teacher's topic
          </Badge>
        ) : null}
        {chapterLabel && <span className="text-xs text-muted-foreground">{chapterLabel}</span>}
      </div>

      {item.kind === "fill" ? (
        <FillText item={item} value={value as string | undefined} result={result} />
      ) : (
        <p className="rich text-lg leading-relaxed font-medium text-pretty sm:text-xl">
          <Html html={item.q.q} />
        </p>
      )}
      {item.kind === "num" && item.q.data && <DataTable rows={item.q.data} centered />}

      {item.kind === "choice" ? (
        <div className={cn("grid gap-2.5", item.q.type === "tf" && "grid-cols-2")} role="radiogroup">
          {item.options.map((opt, i) => {
            let state: OptionState = "idle";
            if (result) state = i === item.correct ? "right" : i === value ? "wrong" : "dim";
            else if (i === value) state = "picked";
            const s = optionStyle[state];
            const tf = item.q.type === "tf";
            return (
              <button
                key={i}
                type="button"
                role="radio"
                aria-checked={i === value}
                disabled={locked}
                onClick={() => onChange(i)}
                className={cn(
                  "flex w-full items-center gap-3 rounded-xl border px-4 py-3.5 text-left text-[15px] leading-snug transition-[background-color,border-color,box-shadow,opacity] duration-150 disabled:cursor-default",
                  tf && "justify-center py-4 font-medium",
                  s.box,
                )}
              >
                {!tf && (
                  <span className={cn("grid size-7 shrink-0 place-items-center rounded-md border text-xs font-semibold transition-colors", s.key)}>
                    {state === "right" ? <Check className="size-4" /> : state === "wrong" ? <X className="size-4" /> : LETTERS[i]}
                  </span>
                )}
                {tf && state === "right" && <Check className="size-4 text-success" aria-hidden="true" />}
                {tf && state === "wrong" && <X className="size-4 text-danger" aria-hidden="true" />}
                <span className={cn(state === "wrong" && "line-through decoration-danger/50")}>{opt}</span>
              </button>
            );
          })}
        </div>
      ) : (
        <div className="space-y-3">
          <form
            className="flex gap-2"
            onSubmit={(e) => {
              e.preventDefault();
              onSubmit?.();
            }}
          >
            <input
              ref={inputRef}
              className={cn(inputClass, "h-11")}
              value={(value as string) ?? ""}
              onChange={(e) => onChange(e.target.value)}
              disabled={locked}
              placeholder={item.kind === "num" ? `Your answer${item.q.unit ? ` (${item.q.unit})` : ""}` : "Type your answer"}
              inputMode={item.kind === "num" ? "decimal" : "text"}
              autoComplete="off"
              autoCapitalize="off"
              spellCheck={false}
              aria-label="Your answer"
            />
            {!exam && !locked && (
              <Button type="submit" size="lg" disabled={!String(value ?? "").trim()}>
                Check
              </Button>
            )}
          </form>
          {item.kind === "num" && !locked && <p className="text-xs text-muted-foreground">Round to 2 decimal places if needed. Use paper for the working.</p>}
          {item.kind === "fill" && !exam && !locked && (
            <div className="space-y-2">
              <p className="text-xs font-medium text-muted-foreground">Word bank</p>
              <div className="flex flex-wrap gap-2">
                {item.bank.map((w) => (
                  <button
                    key={w}
                    type="button"
                    onClick={() => onChange(w)}
                    className={cn(
                      "rounded-full border px-3 py-1 text-sm transition-colors",
                      value === w ? "border-primary bg-primary/10 text-primary" : "border-border bg-card hover:border-foreground/25",
                    )}
                  >
                    {w}
                  </button>
                ))}
              </div>
            </div>
          )}
        </div>
      )}

      {result && (
        <div
          role="status"
          className={cn("animate-enter space-y-3 rounded-xl border p-4 text-sm", result.ok ? "border-success/25 bg-success/[0.06]" : "border-danger/25 bg-danger/[0.06]")}
        >
          <p className={cn("flex items-center gap-2 text-[15px] font-semibold", result.ok ? "text-success" : "text-danger")}>
            {result.ok ? <CircleCheck className="size-5" aria-hidden="true" /> : <CircleX className="size-5" aria-hidden="true" />}
            {result.ok ? praise : "Not quite"}
          </p>
          {!result.ok && (
            <p>
              Correct answer: <b className="font-semibold">{correctText(item)}</b>
            </p>
          )}
          {result.typo && <p className="text-muted-foreground">Small spelling slip. In the exam, write it as "{correctText(item)}".</p>}
          {item.kind === "num" ? (
            <div className="space-y-1.5">
              <p className="font-medium">Working</p>
              <Steps steps={item.q.steps} />
            </div>
          ) : (
            <Html as="p" className="rich leading-relaxed text-foreground/80" html={item.q.e} />
          )}
        </div>
      )}
    </div>
  );
}

function FillText({ item, value, result }: { item: Extract<Prepared, { kind: "fill" }>; value?: string; result?: Response }) {
  const [before, after] = item.q.q.split("___");
  const blank = "mx-1 inline-block min-w-[5.5em] border-b-2 px-1.5 text-center";
  let node = <span className={cn(blank, "border-foreground/30 text-primary")}>{value?.trim() || " "}</span>;
  if (result) {
    node = result.ok ? (
      <span className={cn(blank, "border-success font-semibold text-success")}>{displayFill(item.q)}</span>
    ) : (
      <>
        {value?.trim() ? <span className={cn(blank, "border-danger text-danger line-through")}>{value.trim()}</span> : null}
        <span className={cn(blank, "border-success font-semibold text-success")}>{displayFill(item.q)}</span>
      </>
    );
  }
  return (
    <p className="rich text-lg leading-loose font-medium text-pretty sm:text-xl">
      <Html html={before} />
      {node}
      <Html html={after ?? ""} />
    </p>
  );
}
