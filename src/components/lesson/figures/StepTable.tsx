import type { CSSProperties, ReactNode } from "react";
import { m } from "motion/react";
import { cn } from "@/lib/cn";

export interface StepColumn {
  head: ReactNode;
  cells: ReactNode[];
  total?: ReactNode;
  /** step at which the column appears */
  from: number;
  /** highlight the column at this step */
  focus?: number;
  /** per-row reveal delay in seconds (e.g. to reveal ranks in rank order) */
  delays?: number[];
}

/**
 * A calculation table whose columns appear step by step. Every column is always laid out
 * (so nothing jumps); hidden ones are just transparent until their step.
 */
export function StepTable({ columns, step, className }: { columns: StepColumn[]; step: number; className?: string }) {
  const rows = Math.max(...columns.map((c) => c.cells.length));
  const hasTotal = columns.some((c) => c.total !== undefined);
  const cell = "px-2 py-1.5 text-center tabular-nums whitespace-nowrap sm:px-3 transition-[opacity,transform,background-color,color] duration-300 ease-out";
  const state = (c: StepColumn) => ({ shown: step >= c.from, focus: c.focus === step || (c.focus === undefined && c.from === step) });
  // CSS transitions (not JS animation) so a reveal always completes, even if the step changes mid-way
  const reveal = (shown: boolean, delay: number): CSSProperties => ({
    opacity: shown ? 1 : 0,
    transform: shown ? "none" : "translateY(6px)",
    transitionDelay: shown ? `${delay}s` : "0s",
  });
  return (
    <div className={cn("overflow-x-auto", className)}>
      <table className="mx-auto border-collapse text-[13px] sm:text-sm">
        <thead>
          <tr>
            {columns.map((c, j) => {
              const s = state(c);
              return (
                <th key={j} style={reveal(s.shown, 0)} className={cn(cell, "border-b border-border font-semibold", s.focus && "bg-primary/10 text-primary")}>
                  {c.head}
                </th>
              );
            })}
          </tr>
        </thead>
        <tbody>
          {Array.from({ length: rows }, (_, i) => (
            <tr key={i}>
              {columns.map((c, j) => {
                const s = state(c);
                return (
                  <td key={j} style={reveal(s.shown, s.focus ? (c.delays?.[i] ?? i * 0.07) : 0)} className={cn(cell, "border-b border-border/60", s.focus && "bg-primary/[0.06]")}>
                    {c.cells[i]}
                  </td>
                );
              })}
            </tr>
          ))}
        </tbody>
        {hasTotal && (
          <tfoot>
            <tr>
              {columns.map((c, j) => {
                const s = state(c);
                const last = Math.max(0, ...(c.delays ?? [rows * 0.07]));
                return (
                  <td key={j} style={reveal(s.shown && c.total !== undefined, s.focus ? last + 0.15 : 0)} className={cn(cell, "font-semibold", s.focus && "text-primary")}>
                    {c.total}
                  </td>
                );
              })}
            </tr>
          </tfoot>
        )}
      </table>
    </div>
  );
}

/** A formula line that fades in when its step arrives. */
export function StepNote({ show, children, className }: { show: boolean; children: ReactNode; className?: string }) {
  return (
    <m.div
      initial={false}
      animate={{ opacity: show ? 1 : 0, y: show ? 0 : 8 }}
      transition={{ duration: 0.35 }}
      className={cn("rich mx-auto mt-3 w-fit max-w-full rounded-lg border border-border bg-card px-3 py-2 text-center font-mono text-[13px] leading-relaxed sm:text-sm", className)}
      aria-hidden={!show}
    >
      {children}
    </m.div>
  );
}
