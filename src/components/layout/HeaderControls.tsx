import { useEffect, useRef, useState } from "react";
import { Link } from "react-router-dom";
import { ChevronDown, Cloud, CloudAlert, CloudCheck, CloudOff, LogOut, Moon, RefreshCw, Settings, Sun, Users } from "lucide-react";
import { useSession } from "@/store/session";
import { useStore } from "@/store/useStore";
import { push } from "@/lib/sync";
import { resolveMode } from "@/lib/themes";
import { useLogout } from "@/hooks/useLogout";
import { cn } from "@/lib/cn";
import { Avatar, Badge, buttonClass } from "@/components/ui";
import { LogoutDialog } from "./LogoutDialog";

/* ---------- cloud sync status ---------- */

const SYNC = {
  idle: { icon: Cloud, label: "Not synced yet", className: "text-muted-foreground" },
  syncing: { icon: RefreshCw, label: "Saving to cloud…", className: "text-muted-foreground [&_svg]:animate-spin" },
  saved: { icon: CloudCheck, label: "Saved to cloud", className: "text-muted-foreground" },
  offline: { icon: CloudOff, label: "Offline: saved on this device. Tap to retry.", className: "text-warning" },
  error: { icon: CloudAlert, label: "Couldn't save to cloud. Tap to retry.", className: "text-danger" },
} as const;

export function SyncIndicator() {
  const sync = useSession((s) => s.sync);
  const s = SYNC[sync.status];
  const retry = sync.status === "offline" || sync.status === "error";
  const label = sync.status === "error" && sync.error ? `${s.label} (${sync.error})` : s.label;
  return (
    <button
      type="button"
      onClick={() => retry && push()}
      title={label}
      aria-label={label}
      className={cn(buttonClass({ variant: "ghost", size: "icon" }), s.className, !retry && "cursor-default hover:bg-transparent")}
    >
      <s.icon />
    </button>
  );
}

/* ---------- light / dark toggle ---------- */

export function ThemeToggle() {
  const mode = useStore((s) => s.prefs.mode);
  const setPrefs = useStore((s) => s.setPrefs);
  const dark = resolveMode(mode) === "dark";
  return (
    <button
      type="button"
      onClick={() => setPrefs({ mode: dark ? "light" : "dark" })}
      className={cn(buttonClass({ variant: "ghost", size: "icon" }), "relative")}
      aria-label={dark ? "Switch to light mode" : "Switch to dark mode"}
      title={dark ? "Light mode" : "Dark mode"}
    >
      <Sun className={cn("absolute transition-all duration-300", dark ? "scale-0 -rotate-90 opacity-0" : "scale-100 rotate-0 opacity-100")} />
      <Moon className={cn("absolute transition-all duration-300", dark ? "scale-100 rotate-0 opacity-100" : "scale-0 rotate-90 opacity-0")} />
    </button>
  );
}

/* ---------- account menu ---------- */

export function UserMenu() {
  const user = useSession((s) => s.user);
  const [open, setOpen] = useState(false);
  const ref = useRef<HTMLDivElement>(null);
  const logout = useLogout();

  useEffect(() => {
    if (!open) return;
    const onDown = (e: PointerEvent) => {
      if (!ref.current?.contains(e.target as Node)) setOpen(false);
    };
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && setOpen(false);
    document.addEventListener("pointerdown", onDown);
    document.addEventListener("keydown", onKey);
    return () => {
      document.removeEventListener("pointerdown", onDown);
      document.removeEventListener("keydown", onKey);
    };
  }, [open]);

  if (!user) return null;
  const item = "flex w-full items-center gap-2.5 rounded-md px-2.5 py-2 text-sm text-foreground/90 transition-colors hover:bg-foreground/[0.06] [&_svg]:size-4 [&_svg]:text-muted-foreground";

  return (
    <div ref={ref} className="relative">
      <button
        type="button"
        onClick={() => setOpen(!open)}
        aria-haspopup="menu"
        aria-expanded={open}
        className="flex items-center gap-2 rounded-full p-0.5 transition-colors hover:bg-foreground/[0.06] md:rounded-lg md:py-1 md:pr-2 md:pl-1"
      >
        <Avatar name={user.name} />
        <span className="hidden max-w-32 truncate text-sm font-medium md:inline">{user.name}</span>
        <ChevronDown className={cn("hidden size-4 text-muted-foreground transition-transform md:block", open && "rotate-180")} aria-hidden="true" />
      </button>

      {open && (
        <div role="menu" className="absolute right-0 z-50 mt-2 w-64 origin-top-right animate-pop rounded-xl border border-border bg-card p-1.5 shadow-xl">
          <div className="flex items-center gap-3 px-2.5 py-2.5">
            <Avatar name={user.name} className="size-9" />
            <div className="min-w-0">
              <p className="truncate text-sm font-medium">{user.name}</p>
              <p className="truncate text-xs text-muted-foreground">@{user.username}</p>
            </div>
            {user.role === "admin" && (
              <Badge tone="primary" className="ml-auto">
                Admin
              </Badge>
            )}
          </div>
          <div className="my-1 h-px bg-border" />
          <Link role="menuitem" to="/settings" className={item} onClick={() => setOpen(false)}>
            <Settings /> Settings
          </Link>
          {user.role === "admin" && (
            <Link role="menuitem" to="/admin" className={item} onClick={() => setOpen(false)}>
              <Users /> Manage users
            </Link>
          )}
          <div className="my-1 h-px bg-border" />
          <button role="menuitem" type="button" className={cn(item, "text-danger hover:bg-danger/10 [&_svg]:text-danger")} onClick={() => logout.run()} disabled={logout.busy}>
            <LogOut /> {logout.busy ? "Saving…" : "Log out"}
          </button>
        </div>
      )}
      <LogoutDialog logout={logout} />
    </div>
  );
}
