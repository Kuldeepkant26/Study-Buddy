import { useRef, useState } from "react";
import { m } from "motion/react";
import { MoveDiagonal, MoveDiagonal2, RotateCcw, Shuffle } from "lucide-react";
import { corr, describeR, trendLine } from "@/lib/stats";
import { cn } from "@/lib/cn";
import { Button } from "@/components/ui";
import { AnimatedNumber } from "../AnimatedNumber";
import { Axes, PLOT, scale } from "./plot";

const MAX = 12;
type Pt = { x: number; y: number };
const START: Pt[] = [
  { x: 1.5, y: 2.5 },
  { x: 3, y: 4.5 },
  { x: 4, y: 3.5 },
  { x: 5.5, y: 6.5 },
  { x: 6.5, y: 5.5 },
  { x: 8, y: 8.5 },
  { x: 9, y: 7.5 },
  { x: 10.5, y: 10 },
];
const PRESETS: Record<string, Pt[]> = {
  positive: START.map((p) => ({ x: p.x, y: Math.min(11.5, p.x * 0.9 + 1) })),
  negative: START.map((p) => ({ x: p.x, y: Math.max(0.5, 11 - p.x * 0.9) })),
  scatter: [6.5, 2, 9.5, 4, 10.5, 3, 8, 5.5].map((y, i) => ({ x: START[i].x, y })),
};

const clamp = (v: number) => Math.max(0.3, Math.min(MAX - 0.3, v));

/** Drag the points (or use the arrow keys) and watch Karl Pearson's r change. */
export function DragScatter() {
  const [pts, setPts] = useState<Pt[]>(START);
  const [drag, setDrag] = useState<number | null>(null);
  const svg = useRef<SVGSVGElement>(null);
  const sx = scale(0, MAX, PLOT.left, PLOT.w - PLOT.right);
  const sy = scale(0, MAX, PLOT.h - PLOT.bottom, PLOT.top);
  const ix = scale(PLOT.left, PLOT.w - PLOT.right, 0, MAX);
  const iy = scale(PLOT.h - PLOT.bottom, PLOT.top, 0, MAX);

  const xs = pts.map((p) => p.x);
  const ys = pts.map((p) => p.y);
  const r = corr(xs, ys);
  const { a, b } = trendLine(xs, ys);

  function toData(e: React.PointerEvent): Pt | null {
    const el = svg.current;
    const ctm = el?.getScreenCTM();
    if (!el || !ctm) return null;
    const p = new DOMPoint(e.clientX, e.clientY).matrixTransform(ctm.inverse());
    return { x: clamp(ix(p.x)), y: clamp(iy(p.y)) };
  }
  const move = (i: number, p: Pt) => setPts((all) => all.map((q, k) => (k === i ? p : q)));

  return (
    <figure className="overflow-hidden rounded-xl border border-border bg-card">
      <div className="flex items-center justify-between gap-3 border-b border-border px-4 py-3">
        <p className="text-sm font-semibold tracking-tight">Try it: drag the points</p>
        <span className="text-xs text-muted-foreground">r updates as you move them</span>
      </div>
      <div className="flex flex-col items-center gap-4 bg-muted/30 px-2 py-4 sm:flex-row sm:justify-center sm:gap-8 sm:px-4">
        <svg
          ref={svg}
          viewBox={`0 0 ${PLOT.w} ${PLOT.h}`}
          className="w-full max-w-md touch-none select-none"
          onPointerMove={(e) => {
            if (drag === null) return;
            const p = toData(e);
            if (p) move(drag, p);
          }}
          onPointerUp={() => setDrag(null)}
          onPointerLeave={() => setDrag(null)}
          role="group"
          aria-label="Scatter diagram with draggable points"
        >
          <Axes max={MAX} />
          <line x1={sx(0.3)} y1={sy(a + b * 0.3)} x2={sx(MAX - 0.3)} y2={sy(a + b * (MAX - 0.3))} className="stroke-primary/45" strokeWidth={2} strokeDasharray="6 5" />
          {pts.map((p, i) => (
            <m.circle
              key={i}
              initial={false}
              animate={{ cx: sx(p.x), cy: sy(p.y), r: drag === i ? 10 : 8 }}
              transition={drag === i ? { duration: 0 } : { type: "spring", stiffness: 160, damping: 18 }}
              tabIndex={0}
              role="slider"
              aria-label={`Point ${i + 1}`}
              aria-valuetext={`X ${p.x.toFixed(1)}, Y ${p.y.toFixed(1)}`}
              className={cn("cursor-grab fill-primary stroke-card outline-none focus-visible:stroke-foreground", drag === i && "cursor-grabbing")}
              strokeWidth={2}
              onPointerDown={(e) => {
                (e.target as Element).setPointerCapture?.(e.pointerId);
                setDrag(i);
              }}
              onKeyDown={(e) => {
                const step = 0.4;
                const d: Record<string, [number, number]> = { ArrowUp: [0, step], ArrowDown: [0, -step], ArrowLeft: [-step, 0], ArrowRight: [step, 0] };
                const k = d[e.key];
                if (!k) return;
                e.preventDefault();
                move(i, { x: clamp(p.x + k[0]), y: clamp(p.y + k[1]) });
              }}
            />
          ))}
        </svg>
        <div className="w-full max-w-xs space-y-3 sm:w-56">
          <div className="space-y-0.5">
            <span className="block text-xs font-medium tracking-wide text-muted-foreground uppercase">Karl Pearson's r</span>
            <AnimatedNumber value={r} signed className="block text-3xl font-semibold tracking-tight tabular-nums" />
          </div>
          <div className="relative h-2 rounded-full bg-linear-to-r from-danger/60 via-foreground/15 to-success/60" aria-hidden="true">
            <m.span
              className="absolute top-1/2 size-4 -translate-x-1/2 -translate-y-1/2 rounded-full border-2 border-card bg-foreground shadow"
              initial={false}
              animate={{ left: `${((r + 1) / 2) * 100}%` }}
              transition={{ type: "spring", stiffness: 140, damping: 20 }}
            />
          </div>
          <div className="flex justify-between text-[11px] text-muted-foreground tabular-nums">
            <span>−1</span>
            <span>0</span>
            <span>+1</span>
          </div>
          <p className="text-sm font-medium">{describeR(r)}</p>
          <div className="flex flex-wrap gap-1.5">
            <Button size="sm" variant="outline" onClick={() => setPts(PRESETS.positive)}>
              <MoveDiagonal /> Positive
            </Button>
            <Button size="sm" variant="outline" onClick={() => setPts(PRESETS.negative)}>
              <MoveDiagonal2 /> Negative
            </Button>
            <Button size="sm" variant="outline" onClick={() => setPts(PRESETS.scatter)}>
              <Shuffle /> Scatter
            </Button>
            <Button size="sm" variant="ghost" onClick={() => setPts(START)} aria-label="Reset points">
              <RotateCcw />
            </Button>
          </div>
        </div>
      </div>
      <figcaption className="border-t border-border px-4 py-3 text-sm text-muted-foreground">
        Line the points up and r moves towards ±1. Spread them out and it falls towards 0. Points far from the rest pull r a lot.
      </figcaption>
    </figure>
  );
}
