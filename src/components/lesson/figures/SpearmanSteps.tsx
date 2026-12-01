import { fmt, spearman } from "@/lib/stats";
import { Explainer } from "../Explainer";
import { StepNote, StepTable } from "./StepTable";

/** Spearman's rank correlation from raw values: rank, take differences, square, substitute. */
export function SpearmanSteps({
  names,
  x,
  y,
  xLabel,
  yLabel,
  conclusion,
}: {
  names: string[];
  x: number[];
  y: number[];
  xLabel: string;
  yLabel: string;
  conclusion: string;
}) {
  const w = spearman(x, y);
  const n = w.n;
  // reveal ranks in rank order: rank 1 first
  const delayFor = (rk: number[]) => rk.map((r) => (r - 1) * 0.35);
  const six = 6 * (w.sumD2 + w.correction);
  const captions = [
    <>The data: {n} items with <b>{xLabel}</b> (X) and <b>{yLabel}</b> (Y). Spearman works with ranks, not values.</>,
    <>Rank X: the <b>highest value gets rank 1</b>, the next rank 2, and so on.</>,
    <>Rank Y the same way, independently of X.</>,
    <>Find <b>D = R₁ − R₂</b> for each item. ΣD is always 0, a quick check.</>,
    <>Square the differences and add: <b>ΣD² = {fmt(w.sumD2)}</b>.</>,
    <>Substitute: rₛ = 1 − 6ΣD² ÷ (n³ − n) = <b>{fmt(w.rs, 2)}</b>.</>,
    <span dangerouslySetInnerHTML={{ __html: conclusion }} />,
  ];
  return (
    <Explainer title="Spearman's rank correlation, step by step" captions={captions}>
      {(step) => (
        <div>
          <StepTable
            step={step}
            columns={[
              { head: "", cells: names.map((s) => <span className="font-medium text-muted-foreground">{s}</span>), from: 0, focus: -1 },
              { head: "X", cells: x.map((v) => fmt(v)), from: 0, focus: -1 },
              { head: "Y", cells: y.map((v) => fmt(v)), from: 0, focus: -1 },
              { head: <>R₁<span className="hidden sm:inline"> (rank of X)</span></>, cells: w.rx.map((v) => fmt(v)), from: 1, delays: delayFor(w.rx) },
              { head: <>R₂<span className="hidden sm:inline"> (rank of Y)</span></>, cells: w.ry.map((v) => fmt(v)), from: 2, delays: delayFor(w.ry) },
              { head: <>D<span className="hidden sm:inline"> = R₁ − R₂</span></>, cells: w.d.map((v) => fmt(v)), total: "ΣD = 0", from: 3 },
              { head: "D²", cells: w.d2.map((v) => fmt(v)), total: `ΣD² = ${fmt(w.sumD2)}`, from: 4 },
            ]}
          />
          <StepNote show={step >= 5}>
            rₛ = 1 − 6 × {w.correction ? `(${fmt(w.sumD2)} + ${fmt(w.correction)})` : fmt(w.sumD2)} ÷ ({n}³ − {n}) = 1 − {fmt(six)} ÷ {fmt(n ** 3 - n)} ={" "}
            <b className="text-primary">{fmt(w.rs, 2)}</b>
          </StepNote>
        </div>
      )}
    </Explainer>
  );
}
