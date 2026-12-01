import type { ReactNode } from "react";
import { Star, type LucideIcon } from "lucide-react";
import { cn } from "@/lib/cn";
import type { Tone } from "./badge";

/** Renders trusted content strings (our own data files) that use <b>, <i>, <br>. */
export function Html({ html, as: Tag = "span", className }: { html: string; as?: "span" | "p" | "li" | "div"; className?: string }) {
  return <Tag className={className} dangerouslySetInnerHTML={{ __html: html }} />;
}

export function Stars({ n, className }: { n: number; className?: string }) {
  return (
    <span className={cn("inline-flex items-center gap-0.5", className)} role="img" aria-label={`${n} of 3 stars`}>
      {[0, 1, 2].map((i) => (
        <Star key={i} className={cn("size-3.5", i < n ? "fill-warning text-warning" : "text-foreground/20")} aria-hidden="true" />
      ))}
    </span>
  );
}

const tileTone: Record<Tone, string> = {
  neutral: "bg-foreground/[0.06] text-foreground/70",
  primary: "bg-primary/10 text-primary",
  success: "bg-success/10 text-success",
  danger: "bg-danger/10 text-danger",
  warning: "bg-warning/10 text-warning",
};
const tileSize = {
  sm: "size-8 rounded-lg [&_svg]:size-4",
  md: "size-10 rounded-xl [&_svg]:size-5",
  lg: "size-12 rounded-xl [&_svg]:size-6",
} as const;

/** A tinted rounded square holding an icon. */
export function IconTile({
  icon: Icon,
  children,
  tone = "primary",
  size = "md",
  className,
}: {
  icon?: LucideIcon;
  children?: ReactNode;
  tone?: Tone;
  size?: keyof typeof tileSize;
  className?: string;
}) {
  return (
    <span className={cn("grid shrink-0 place-items-center", tileTone[tone], tileSize[size], className)} aria-hidden="true">
      {Icon ? <Icon /> : children}
    </span>
  );
}

export function Avatar({ name, className }: { name: string; className?: string }) {
  const initials =
    name
      .trim()
      .split(/\s+/)
      .slice(0, 2)
      .map((w) => w[0]?.toUpperCase() ?? "")
      .join("") || "?";
  return (
    <span
      className={cn("grid size-8 shrink-0 place-items-center rounded-full bg-primary/15 text-xs font-semibold text-primary", className)}
      aria-hidden="true"
    >
      {initials}
    </span>
  );
}

export function SectionHeading({ title, description, action, className }: { title: ReactNode; description?: ReactNode; action?: ReactNode; className?: string }) {
  return (
    <div className={cn("flex items-end justify-between gap-4", className)}>
      <div className="min-w-0 space-y-0.5">
        <h2 className="text-base font-semibold tracking-tight">{title}</h2>
        {description && <p className="text-sm text-muted-foreground">{description}</p>}
      </div>
      {action}
    </div>
  );
}

/** Small uppercase label above a group of items. */
export function Eyebrow({ className, children }: { className?: string; children: ReactNode }) {
  return <p className={cn("text-xs font-medium tracking-wide text-muted-foreground uppercase", className)}>{children}</p>;
}
