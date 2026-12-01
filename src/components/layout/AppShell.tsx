import type { ReactNode } from "react";
import { Link, NavLink, useLocation } from "react-router-dom";
import { CalendarDays, LayoutDashboard, Library, NotebookPen, Settings, type LucideIcon } from "lucide-react";
import { useStore } from "@/store/useStore";
import { dueIds } from "@/lib/progress";
import { cn } from "@/lib/cn";
import { Logo } from "./Logo";
import { SyncIndicator, ThemeToggle, UserMenu } from "./HeaderControls";

interface NavItem {
  to: string;
  label: string;
  icon: LucideIcon;
  /** which paths count as "inside" this section */
  match: (path: string) => boolean;
}

const NAV: NavItem[] = [
  { to: "/", label: "Dashboard", icon: LayoutDashboard, match: (p) => p === "/" },
  { to: "/subjects", label: "Subjects", icon: Library, match: (p) => p.startsWith("/subjects") || p.startsWith("/s/") },
  { to: "/review", label: "Mistakes", icon: NotebookPen, match: (p) => p.startsWith("/review") },
  { to: "/exams", label: "Planner", icon: CalendarDays, match: (p) => p.startsWith("/exams") },
];
const SETTINGS: NavItem = { to: "/settings", label: "Settings", icon: Settings, match: (p) => p.startsWith("/settings") || p.startsWith("/admin") };

/** Quizzes are full-screen (their own header, no navigation) so nothing distracts during a test. */
const isFocusRoute = (path: string) => /^\/s\/[^/]+\/quiz$/.test(path);

export function AppShell({ children }: { children: ReactNode }) {
  const { pathname } = useLocation();
  if (isFocusRoute(pathname)) return <main className="min-h-dvh">{children}</main>;
  return (
    <div className="flex min-h-dvh flex-col">
      <TopNav path={pathname} />
      <main className="flex-1 pb-[calc(4.5rem+env(safe-area-inset-bottom))] md:pb-12">{children}</main>
      <MobileTabBar path={pathname} />
    </div>
  );
}

function useDueCount() {
  const review = useStore((s) => s.review);
  return dueIds(review, Date.now()).length;
}

function TopNav({ path }: { path: string }) {
  const due = useDueCount();
  return (
    <header className="sticky top-0 z-40 border-b border-border bg-background/80 pt-[env(safe-area-inset-top)] backdrop-blur-xl backdrop-saturate-150">
      <div className="mx-auto flex h-14 max-w-6xl items-center gap-6 px-4 sm:px-6 md:h-16 lg:px-8">
        <Link to="/" className="rounded-lg" aria-label="Study Buddy home">
          <Logo />
        </Link>
        <nav aria-label="Main" className="hidden items-center gap-1 md:flex">
          {NAV.map((n) => {
            const active = n.match(path);
            return (
              <NavLink
                key={n.to}
                to={n.to}
                aria-current={active ? "page" : undefined}
                className={cn(
                  "relative inline-flex items-center gap-2 rounded-md px-3 py-1.5 text-sm font-medium transition-colors",
                  active ? "bg-foreground/[0.06] text-foreground" : "text-muted-foreground hover:text-foreground",
                )}
              >
                {n.label}
                {n.to === "/review" && due > 0 && (
                  <span className="grid h-5 min-w-5 place-items-center rounded-full bg-danger/10 px-1.5 text-[11px] font-semibold text-danger tabular-nums">
                    {due}
                  </span>
                )}
              </NavLink>
            );
          })}
        </nav>
        <div className="ml-auto flex items-center gap-1">
          <SyncIndicator />
          <ThemeToggle />
          <span className="mx-1.5 hidden h-5 w-px bg-border md:block" />
          <UserMenu />
        </div>
      </div>
    </header>
  );
}

function MobileTabBar({ path }: { path: string }) {
  const due = useDueCount();
  return (
    <nav
      aria-label="Main"
      className="fixed inset-x-0 bottom-0 z-40 border-t border-border bg-background/85 pb-[env(safe-area-inset-bottom)] backdrop-blur-xl backdrop-saturate-150 md:hidden"
    >
      <div className="mx-auto grid h-16 max-w-md grid-cols-5">
        {[...NAV, SETTINGS].map((n) => {
          const active = n.match(path);
          return (
            <NavLink
              key={n.to}
              to={n.to}
              aria-current={active ? "page" : undefined}
              className={cn(
                "relative flex flex-col items-center justify-center gap-1 text-[11px] font-medium transition-colors",
                active ? "text-primary" : "text-muted-foreground",
              )}
            >
              <span className={cn("grid h-7 w-12 place-items-center rounded-full transition-colors duration-200", active && "bg-primary/10")}>
                <n.icon className="size-[18px]" strokeWidth={active ? 2.2 : 1.9} aria-hidden="true" />
              </span>
              {n.label}
              {n.to === "/review" && due > 0 && (
                <span className="absolute top-1.5 left-1/2 ml-2 grid h-4 min-w-4 place-items-center rounded-full bg-danger px-1 text-[10px] font-semibold text-white tabular-nums dark:text-background">
                  {due > 99 ? "99+" : due}
                </span>
              )}
            </NavLink>
          );
        })}
      </div>
    </nav>
  );
}
