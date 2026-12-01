import type { FigureSpec } from "@/content/types";
import { ScatterTypes } from "./ScatterTypes";
import { DragScatter } from "./DragScatter";
import { PearsonSteps } from "./PearsonSteps";
import { SpearmanSteps } from "./SpearmanSteps";
import { TiedRanks } from "./TiedRanks";

/** Renders a lesson figure from its content spec. */
export function Figure({ spec }: { spec: FigureSpec }) {
  switch (spec.id) {
    case "scatter-types":
      return <ScatterTypes />;
    case "scatter-drag":
      return <DragScatter />;
    case "pearson-steps":
      return <PearsonSteps {...spec} />;
    case "spearman-steps":
      return <SpearmanSteps {...spec} />;
    case "tied-ranks":
      return <TiedRanks {...spec} />;
  }
}
