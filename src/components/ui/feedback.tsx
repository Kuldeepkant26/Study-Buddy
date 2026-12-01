import type { ReactNode } from "react";
import { CircleAlert, CircleCheck, Info, TriangleAlert, type LucideIcon } from "lucide-react";
import { cn } from "@/lib/cn";

type AlertTone = "success" | "danger" | "warning" | "info";

const alertTone: Record<AlertTone, { box: string; icon: LucideIcon; iconColor: string }> = {
  success: { box: "border-success/25 bg-success/[0.07]", icon: CircleCheck, iconColor: "text-success" },
  danger: { box: "border-danger/25 bg-danger/[0.07]", icon: CircleAlert, iconColor: "text-danger" },
  warning: { box: "border-warning/25 bg-warning/[0.07]", icon: TriangleAlert, iconColor: "text-warning" },
  info: { box: "border-border bg-muted", icon: Info, iconColor: "text-muted-foreground" },
};

export function Alert({
  tone = "info",
  title,
  children,
  action,
  className,
}: {
  tone?: AlertTone;
  title?: ReactNode;
  children?: ReactNode;
  action?: ReactNode;
  className?: string;
}) {
  const t = alertTone[tone];
  return (
    <div role={tone === "danger" ? "alert" : "status"} className={cn("flex gap-3 rounded-lg border px-4 py-3 text-sm", t.box, className)}>
      <t.icon className={cn("mt-0.5 size-4 shrink-0", t.iconColor)} aria-hidden="true" />
      <div className="min-w-0 flex-1 space-y-1">
        {title && <p className="font-medium">{title}</p>}
        {children && <div className="text-foreground/80">{children}</div>}
        {action && <div className="pt-1">{action}</div>}
      </div>
    </div>
  );
}

export function EmptyState({
  icon: Icon,
  title,
  description,
  action,
  className,
}: {
  icon: LucideIcon;
  title: ReactNode;
  description?: ReactNode;
  action?: ReactNode;
  className?: string;
}) {
  return (
    <div className={cn("flex flex-col items-center justify-center gap-3 px-6 py-12 text-center", className)}>
      <span className="grid size-12 place-items-center rounded-full bg-foreground/[0.06] text-muted-foreground">
        <Icon className="size-5" aria-hidden="true" />
      </span>
      <div className="max-w-sm space-y-1">
        <p className="font-medium">{title}</p>
        {description && <p className="text-sm text-muted-foreground">{description}</p>}
      </div>
      {action && <div className="pt-1">{action}</div>}
    </div>
  );
}
