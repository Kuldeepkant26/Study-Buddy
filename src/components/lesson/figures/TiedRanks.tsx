import { m } from "motion/react";
import { cn } from "@/lib/cn";
import { fmt, ranks, tieCorrection, tieGroups } from "@/lib/stats";
import { Explainer } from "../Explainer";

/** How equal values share a rank, and the correction factor they add. */
export function TiedRanks({ values, label }: { values: number[]; label: string }) {
  const sorted = [...values].sort((a, b) => b - a);
  const provisional = sorted.map((_, i) => i + 1);
  const shared = ranks(sorted);
  const groups = tieGroups(sorted);
  const corr = tieCorrection(groups);
  const isTied = (v: number) => sorted.filter((s) => s === v).length > 1;
  const captions = [
    <>Arrange the {label.toLowerCase()} from highest to lowest and give positions 1, 2, 3…</>,
    <>Some values are <b>equal</b>. They can't have different ranks.</>,
    <>Equal values share the <b>average</b> of the positions they occupy, e.g. positions 2 and 3 → each gets <b>2.5</b>. The next value keeps its own position.</>,
    <>
      Each group of <b>m</b> equal values adds <b>(m³ − m) ÷ 12</b> to ΣD². Here: {groups.map((g) => `(${g}³ − ${g}) ÷ 12`).join(" + ")} = <b>{fmt(corr)}</b>.
    </>,
  ];
  return (
    <Explainer title="Repeated (tied) ranks" captions={captions}>
      {(step) => (
        <div className="space-y-4">
          <div className="flex flex-wrap justify-center gap-2 sm:gap-3">
            {sorted.map((v, i) => {
              const tie = isTied(v);
              const rank = step >= 2 ? shared[i] : provisional[i];
              return (
                <m.div
                  key={i}
                  layout
                  className={cn(
                    "flex w-16 flex-col items-center gap-1 rounded-xl border px-2 py-2.5 transition-colors duration-300",
                    step >= 1 && tie ? "border-warning/50 bg-warning/[0.08]" : "border-border bg-card",
                  )}
                >
                  <span className="text-xs text-muted-foreground">{label}</span>
                  <span className="text-lg font-semibold tabular-nums">{v}</span>
                  <m.span
                    key={`${i}-${rank}`}
                    initial={{ scale: 0.6, opacity: 0 }}
                    animate={{ scale: 1, opacity: 1 }}
                    className={cn("rounded-md px-1.5 text-xs font-semibold tabular-nums", step >= 2 && tie ? "bg-warning text-white dark:text-background" : "bg-foreground/[0.07]")}
                  >
                    rank {fmt(rank)}
                  </m.span>
                </m.div>
              );
            })}
          </div>
          <m.p
            initial={false}
            animate={{ opacity: step >= 3 ? 1 : 0 }}
            className="mx-auto w-fit rounded-lg border border-border bg-card px-3 py-2 text-center font-mono text-sm"
            aria-hidden={step < 3}
          >
            correction = Σ (m³ − m) ÷ 12 = {fmt(corr)} → rₛ = 1 − 6(ΣD² + {fmt(corr)}) ÷ (n³ − n)
          </m.p>
        </div>
      )}
    </Explainer>
  );
}
