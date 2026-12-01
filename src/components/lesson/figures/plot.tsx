import type { ReactNode } from "react";

/** Linear scale from a data range to a pixel range. */
export function scale(d0: number, d1: number, r0: number, r1: number) {
  return (v: number) => r0 + ((v - d0) * (r1 - r0)) / (d1 - d0);
}

export const PLOT = { w: 340, h: 230, left: 34, right: 12, top: 12, bottom: 30 };

/** Axes with light grid lines for a 0–max data square. */
export function Axes({ max = 12, xLabel = "X", yLabel = "Y", children }: { max?: number; xLabel?: string; yLabel?: string; children?: ReactNode }) {
  const sx = scale(0, max, PLOT.left, PLOT.w - PLOT.right);
  const sy = scale(0, max, PLOT.h - PLOT.bottom, PLOT.top);
  const ticks = Array.from({ length: max / 2 + 1 }, (_, i) => i * 2);
  return (
    <g>
      {ticks.map((t) => (
        <g key={t}>
          <line x1={sx(t)} x2={sx(t)} y1={sy(0)} y2={sy(max)} className="stroke-foreground/[0.06]" />
          <line x1={sx(0)} x2={sx(max)} y1={sy(t)} y2={sy(t)} className="stroke-foreground/[0.06]" />
        </g>
      ))}
      <line x1={sx(0)} x2={sx(max)} y1={sy(0)} y2={sy(0)} className="stroke-foreground/40" strokeWidth={1.2} />
      <line x1={sx(0)} x2={sx(0)} y1={sy(0)} y2={sy(max)} className="stroke-foreground/40" strokeWidth={1.2} />
      <text x={sx(max)} y={PLOT.h - 8} textAnchor="end" className="fill-muted-foreground text-[11px]">
        {xLabel} →
      </text>
      <text x={10} y={sy(max) + 4} className="fill-muted-foreground text-[11px]" transform={`rotate(-90 10 ${sy(max) + 4})`} textAnchor="end">
        {yLabel} →
      </text>
      {children}
    </g>
  );
}
