import { NavLink } from "react-router-dom";
import { BookOpen, Target, type LucideIcon } from "lucide-react";
import type { Subject } from "@/content/types";
import { cn } from "@/lib/cn";

/** Sections of a subject: the full overview (book order) and Exam Prep (priority order). */
export function SubjectTabs({ subject }: { subject: Subject }) {
  const tabs: { to: string; label: string; icon: LucideIcon; end?: boolean }[] = [
    { to: `/s/${subject.id}`, label: "Overview", icon: BookOpen, end: true },
    { to: `/s/${subject.id}/exam`, label: "Exam Prep", icon: Target },
  ];
  return (
    <nav aria-label={`${subject.name} sections`} className="flex gap-1 border-b border-border">
      {tabs.map((t) => (
        <NavLink
          key={t.to}
          to={t.to}
          end={t.end}
          className={({ isActive }) =>
            cn(
              "relative -mb-px inline-flex items-center gap-2 border-b-2 px-3 pt-1 pb-3 text-sm font-medium transition-colors",
              isActive ? "border-primary text-foreground" : "border-transparent text-muted-foreground hover:text-foreground",
            )
          }
        >
          <t.icon className="size-4" aria-hidden="true" />
          {t.label}
        </NavLink>
      ))}
    </nav>
  );
}
