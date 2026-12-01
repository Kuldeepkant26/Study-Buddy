import { m } from "motion/react";
import { corr, describeR, trendLine } from "@/lib/stats";
import { Explainer } from "../Explainer";
import { AnimatedNumber } from "../AnimatedNumber";
import { Axes, PLOT, scale } from "./plot";

const MAX = 12;
const X = [1, 1.8, 2.6, 3.4, 4.2, 5, 5.8, 6.6, 7.4, 8.2, 9, 9.8];
/** fixed "random" scatter so the figure looks the same every time */
const NOISE = [0.9, -1.3, 1.5, -0.7, 0.4, -1.6, 1.2, -0.5, 1.0, -1.2, 0.6, -0.3];
/** scatter with no linear trend (r ≈ 0) */
const NOISE_B = [2.64, -2.77, 0.51, 2.39, -3.12, 1.36, -1.06, 3.52, -1.99, 0.49, 2.47, -1.24];

const clampY = (v: number) => Math.max(0.4, Math.min(MAX - 0.4, v));

interface State {
  y: number[];
  /** draw the straight trend line? */
  line: boolean;
  caption: string;
}

const STATES: State[] = [
  { y: X.map((x, i) => clampY(0.8 + 0.95 * x + NOISE[i] * 1.3)), line: true, caption: "<b>Positive correlation</b> (Fig. 6.1): points scatter around an upward-rising line. When X rises, Y also rises, e.g. income and consumption." },
  { y: X.map((x, i) => clampY(11.2 - 0.95 * x + NOISE[i] * 1.3)), line: true, caption: "<b>Negative correlation</b> (Fig. 6.2): points scatter around a downward-sloping line. When X rises, Y falls, e.g. the price of apples and their demand." },
  { y: X.map((_, i) => clampY(6 + NOISE_B[i] * 1.4)), line: false, caption: "<b>No correlation</b> (Fig. 6.3): no rising or falling line fits the points. r is close to 0." },
  { y: X.map((x) => clampY(0.6 + x)), line: true, caption: "<b>Perfect positive correlation</b> (Fig. 6.4): every point lies <b>on</b> a rising line. r = +1." },
  { y: X.map((x) => clampY(11.4 - x)), line: true, caption: "<b>Perfect negative correlation</b> (Fig. 6.5): every point lies on a falling line. r = −1." },
  {
    y: X.map((x) => clampY(0.6 + 0.4 * (x - 5.4) ** 2)),
    line: false,
    caption: "<b>Non-linear relation</b> (Figs. 6.6–6.7): a clear curved pattern, yet r is close to 0, because Karl Pearson's r measures only <b>straight-line</b> relations. Draw the scatter diagram first.",
  },
];

export function ScatterTypes() {
  const sx = scale(0, MAX, PLOT.left, PLOT.w - PLOT.right);
  const sy = scale(0, MAX, PLOT.h - PLOT.bottom, PLOT.top);
  return (
    <Explainer title="Six patterns a scatter diagram can show" captions={STATES.map((s) => <span dangerouslySetInnerHTML={{ __html: s.caption }} />)}>
      {(step) => {
        const st = STATES[step];
        const r = corr(X, st.y);
        const { a, b } = trendLine(X, st.y);
        const x0 = 0.3;
        const x1 = MAX - 0.3;
        return (
          <div className="flex flex-col items-center gap-3 sm:flex-row sm:items-center sm:justify-center sm:gap-6">
            <svg viewBox={`0 0 ${PLOT.w} ${PLOT.h}`} className="w-full max-w-md" role="img" aria-label={`Scatter diagram, ${describeR(r)}, r = ${r.toFixed(2)}`}>
              <Axes max={MAX} />
              <m.line
                initial={false}
                animate={{ x1: sx(x0), y1: sy(a + b * x0), x2: sx(x1), y2: sy(a + b * x1), opacity: st.line ? 1 : 0 }}
                transition={{ type: "spring", stiffness: 90, damping: 18 }}
                className="stroke-primary/50"
                strokeWidth={2}
                strokeDasharray="6 5"
              />
              {X.map((x, i) => (
                <m.circle
                  key={i}
                  initial={false}
                  animate={{ cy: sy(st.y[i]) }}
                  transition={{ type: "spring", stiffness: 110, damping: 16, delay: i * 0.025 }}
                  cx={sx(x)}
                  r={5.5}
                  className="fill-primary stroke-card"
                  strokeWidth={1.5}
                />
              ))}
            </svg>
            <div className="flex shrink-0 flex-row items-baseline gap-3 sm:flex-col sm:items-start sm:gap-1">
              <span className="text-xs font-medium tracking-wide text-muted-foreground uppercase">r</span>
              <AnimatedNumber value={r} signed className="text-3xl font-semibold tracking-tight tabular-nums" />
              <span className="text-sm text-muted-foreground">{describeR(r)}</span>
            </div>
          </div>
        );
      }}
    </Explainer>
  );
}
