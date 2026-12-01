import { Fragment, type ReactNode } from "react";
import { Link } from "react-router-dom";
import { ChevronRight } from "lucide-react";
import { cn } from "@/lib/cn";

/** Page container: centred, padded, fades in on mount. */
export function Page({ children, width = "default", className }: { children: ReactNode; width?: "default" | "narrow"; className?: string }) {
  return (
    <div
      className={cn(
        "mx-auto w-full animate-enter space-y-8 px-4 py-6 sm:px-6 sm:py-10 lg:px-8",
        width === "narrow" ? "max-w-4xl" : "max-w-6xl",
        className,
      )}
    >
      {children}
    </div>
  );
}

export interface Crumb {
  label: string;
  to?: string;
}

export function Breadcrumbs({ items }: { items: Crumb[] }) {
  return (
    <nav aria-label="Breadcrumb" className="flex min-w-0 items-center gap-1 text-sm text-muted-foreground">
      {items.map((c, i) => (
        <Fragment key={i}>
          {i > 0 && <ChevronRight className="size-3.5 shrink-0 opacity-60" aria-hidden="true" />}
          {c.to ? (
            <Link to={c.to} className="truncate rounded transition-colors hover:text-foreground">
              {c.label}
            </Link>
          ) : (
            <span className="truncate text-foreground" aria-current="page">
              {c.label}
            </span>
          )}
        </Fragment>
      ))}
    </nav>
  );
}

export function PageHeader({
  title,
  description,
  eyebrow,
  breadcrumbs,
  icon,
  actions,
  children,
}: {
  title: ReactNode;
  description?: ReactNode;
  eyebrow?: ReactNode;
  breadcrumbs?: Crumb[];
  /** e.g. an <IconTile /> shown next to the title */
  icon?: ReactNode;
  actions?: ReactNode;
  /** extra content under the description (stats, progress…) */
  children?: ReactNode;
}) {
  return (
    <header className="space-y-4">
      {breadcrumbs && <Breadcrumbs items={breadcrumbs} />}
      <div className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
        <div className="flex min-w-0 items-start gap-4">
          {icon}
          <div className="min-w-0 space-y-1.5">
            {eyebrow && <p className="text-sm font-medium text-muted-foreground">{eyebrow}</p>}
            <h1 className="text-2xl font-semibold tracking-tight sm:text-3xl">{title}</h1>
            {description && <p className="max-w-2xl text-[15px] text-muted-foreground">{description}</p>}
          </div>
        </div>
        {actions && <div className="flex shrink-0 flex-wrap gap-2">{actions}</div>}
      </div>
      {children}
    </header>
  );
}
