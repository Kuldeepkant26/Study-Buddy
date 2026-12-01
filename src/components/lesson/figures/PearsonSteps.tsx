import { fmt, pearson } from "@/lib/stats";
import { Explainer } from "../Explainer";
import { StepNote, StepTable } from "./StepTable";

/** Karl Pearson's r by deviations from the actual means, built one column at a time. */
export function PearsonSteps({ x, y, xLabel, yLabel, conclusion }: { x: number[]; y: number[]; xLabel: string; yLabel: string; conclusion: string }) {
  const w = pearson(x, y);
  const n = w.n;
  const root = Math.sqrt(w.sumDx2 * w.sumDy2);
  const captions = [
    <>The data: <b>{xLabel}</b> (X) and <b>{yLabel}</b> (Y) for {n} pairs.</>,
    <>Find the means: X̄ = ΣX ÷ N = {fmt(w.sumX)} ÷ {n} = <b>{fmt(w.meanX)}</b>, and Ȳ = ΣY ÷ N = {fmt(w.sumY)} ÷ {n} = <b>{fmt(w.meanY)}</b>.</>,
    <>Deviations of X from its mean: <b>x = X − X̄</b>. They always add up to 0, a quick check.</>,
    <>Deviations of Y from its mean: <b>y = Y − Ȳ</b>. These also add up to 0.</>,
    <>Square the deviations: <b>Σx² = {fmt(w.sumDx2)}</b> and <b>Σy² = {fmt(w.sumDy2)}</b>.</>,
    <>Multiply each pair of deviations: <b>Σxy = {fmt(w.sumDxy)}</b>. Its sign decides the sign of r.</>,
    <>Put the totals into the formula: r = Σxy ÷ √(Σx² × Σy²) = <b>{fmt(w.r, 3)}</b>.</>,
    <span dangerouslySetInnerHTML={{ __html: conclusion }} />,
  ];
  return (
    <Explainer title="Karl Pearson's r, step by step" captions={captions}>
      {(step) => (
        <div>
          <StepNote show={step >= 1} className="mt-0 mb-3">
            X̄ = {fmt(w.sumX)} ÷ {n} = {fmt(w.meanX)} &nbsp;·&nbsp; Ȳ = {fmt(w.sumY)} ÷ {n} = {fmt(w.meanY)}
            <span className="block text-xs text-muted-foreground sm:hidden">x = X − X̄, y = Y − Ȳ</span>
          </StepNote>
          <StepTable
            step={step}
            columns={[
              { head: "X", cells: x.map((v) => fmt(v)), total: `ΣX = ${fmt(w.sumX)}`, from: 0, focus: -1 },
              { head: "Y", cells: y.map((v) => fmt(v)), total: `ΣY = ${fmt(w.sumY)}`, from: 0, focus: -1 },
              { head: <>x<span className="hidden sm:inline"> = X − X̄</span></>, cells: w.dx.map((v) => fmt(v)), total: "0", from: 2 },
              { head: <>y<span className="hidden sm:inline"> = Y − Ȳ</span></>, cells: w.dy.map((v) => fmt(v)), total: "0", from: 3 },
              { head: "x²", cells: w.dx2.map((v) => fmt(v)), total: fmt(w.sumDx2), from: 4 },
              { head: "y²", cells: w.dy2.map((v) => fmt(v)), total: fmt(w.sumDy2), from: 4 },
              { head: "xy", cells: w.dxy.map((v) => <span className={v < 0 ? "text-danger" : undefined}>{fmt(v)}</span>), total: fmt(w.sumDxy), from: 5 },
            ]}
          />
          <StepNote show={step >= 6}>
            r = Σxy ÷ √(Σx² × Σy²) = {fmt(w.sumDxy)} ÷ √({fmt(w.sumDx2)} × {fmt(w.sumDy2)}) = {fmt(w.sumDxy)} ÷ {fmt(root)} = <b className="text-primary">{fmt(w.r, 3)}</b>
          </StepNote>
        </div>
      )}
    </Explainer>
  );
}
