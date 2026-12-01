import type { ReactNode } from "react";
import { cn } from "@/lib/cn";

type Tone = "primary" | "success" | "danger" | "warning";

const fill: Record<Tone, string> = {
  primary: "bg-primary",
  success: "bg-success",
  danger: "bg-danger",
  warning: "bg-warning",
};
const stroke: Record<Tone, string> = {
  primary: "stroke-primary",
  success: "stroke-success",
  danger: "stroke-danger",
  warning: "stroke-warning",
};

const clamp = (v: number) => Math.max(0, Math.min(100, v));

export function Progress({ value, label, tone = "primary", className }: { value: number; label?: string; tone?: Tone; className?: string }) {
  const v = clamp(value);
  return (
    <div
      role="progressbar"
      aria-valuenow={Math.round(v)}
      aria-valuemin={0}
      aria-valuemax={100}
      aria-label={label}
      className={cn("h-1.5 w-full overflow-hidden rounded-full bg-foreground/[0.08]", className)}
    >
      <div className={cn("h-full rounded-full transition-[width] duration-700 ease-out", fill[tone])} style={{ width: `${v}%` }} />
    </div>
  );
}

/** Circular progress with optional content in the middle. */
export function ProgressRing({
  value,
  size = 72,
  thickness = 7,
  tone = "primary",
  label,
  children,
  className,
}: {
  value: number;
  size?: number;
  thickness?: number;
  tone?: Tone;
  label?: string;
  children?: ReactNode;
  className?: string;
}) {
  const v = clamp(value);
  const r = (size - thickness) / 2;
  const c = 2 * Math.PI * r;
  return (
    <div
      className={cn("relative grid shrink-0 place-items-center", className)}
      style={{ width: size, height: size }}
      role="progressbar"
      aria-valuenow={Math.round(v)}
      aria-valuemin={0}
      aria-valuemax={100}
      aria-label={label}
    >
      <svg width={size} height={size} className="-rotate-90" aria-hidden="true">
        <circle cx={size / 2} cy={size / 2} r={r} fill="none" strokeWidth={thickness} className="stroke-foreground/[0.08]" />
        <circle
          cx={size / 2}
          cy={size / 2}
          r={r}
          fill="none"
          strokeWidth={thickness}
          strokeLinecap="round"
          strokeDasharray={c}
          strokeDashoffset={c * (1 - v / 100)}
          className={cn("transition-[stroke-dashoffset] duration-1000 ease-out", stroke[tone])}
        />
      </svg>
      <div className="absolute inset-0 grid place-items-center text-center">{children}</div>
    </div>
  );
}
