import type { ReactNode } from "react";
import { Link } from "react-router-dom";
import type { LucideIcon } from "lucide-react";
import { cn } from "@/lib/cn";
import { cardClass, interactiveCardClass } from "./card";
import { IconTile } from "./misc";
import type { Tone } from "./badge";

/** A KPI tile: label, big number, optional hint. Becomes a link with `to`. */
export function StatCard({
  icon,
  label,
  value,
  hint,
  tone = "primary",
  to,
}: {
  icon: LucideIcon;
  label: string;
  value: ReactNode;
  hint?: ReactNode;
  tone?: Tone;
  to?: string;
}) {
  const body = (
    <>
      <div className="flex flex-col-reverse items-start gap-3 sm:flex-row sm:items-center sm:justify-between sm:gap-2">
        <span className="text-sm text-muted-foreground">{label}</span>
        <IconTile icon={icon} tone={tone} size="sm" />
      </div>
      <div className="space-y-0.5">
        <p className="text-2xl font-semibold tracking-tight tabular-nums">{value}</p>
        {hint && <p className="truncate text-xs text-muted-foreground">{hint}</p>}
      </div>
    </>
  );
  const className = cn(cardClass, "flex flex-col gap-3 p-4 sm:p-5");
  return to ? (
    <Link to={to} className={cn(className, interactiveCardClass)}>
      {body}
    </Link>
  ) : (
    <div className={className}>{body}</div>
  );
}
