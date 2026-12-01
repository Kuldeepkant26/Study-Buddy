import { useState } from "react";
import { Cloud, CloudAlert, CloudCheck, CloudOff, KeyRound, LogOut, RefreshCw, Users } from "lucide-react";
import { api } from "@/lib/api";
import { push } from "@/lib/sync";
import { useSession } from "@/store/session";
import { useLogout } from "@/hooks/useLogout";
import { cn } from "@/lib/cn";
import { Alert, Avatar, Badge, Button, ButtonLink, Field, Input } from "@/components/ui";
import { LogoutDialog } from "@/components/layout/LogoutDialog";
import { SettingsSection } from "./SettingsSection";

const SYNC = {
  idle: { icon: Cloud, text: "Not synced yet", className: "text-muted-foreground" },
  syncing: { icon: RefreshCw, text: "Saving…", className: "text-muted-foreground [&_svg]:animate-spin" },
  saved: { icon: CloudCheck, text: "Saved to cloud", className: "text-success" },
  offline: { icon: CloudOff, text: "Offline. Progress is saved on this device and uploads when you're back online.", className: "text-warning" },
  error: { icon: CloudAlert, text: "Couldn't save to cloud", className: "text-danger" },
} as const;

export function AccountSection() {
  const { user, sync } = useSession();
  const [pinForm, setPinForm] = useState(false);
  const [cur, setCur] = useState("");
  const [next, setNext] = useState("");
  const [msg, setMsg] = useState<{ ok: boolean; text: string } | null>(null);
  const logout = useLogout();
  if (!user) return null;
  const s = SYNC[sync.status];

  async function changePin(e: React.FormEvent) {
    e.preventDefault();
    try {
      await api("me", { method: "PATCH", body: { currentPin: cur, newPin: next } });
      setMsg({ ok: true, text: "PIN changed. Use the new PIN next time you log in." });
      setPinForm(false);
      setCur("");
      setNext("");
    } catch (err) {
      setMsg({ ok: false, text: (err as Error).message });
    }
  }

  return (
    <SettingsSection title="Account" description="Your login, cloud sync and PIN.">
      <div className="flex items-center gap-4">
        <Avatar name={user.name} className="size-11 text-sm" />
        <div className="min-w-0 flex-1">
          <p className="flex flex-wrap items-center gap-2 font-medium">
            {user.name}
            {user.role === "admin" && <Badge tone="primary">Admin</Badge>}
          </p>
          <p className="text-sm text-muted-foreground">@{user.username}</p>
        </div>
      </div>

      <div className={cn("flex items-start gap-2 text-sm", s.className)}>
        <s.icon className="mt-0.5 size-4 shrink-0" aria-hidden="true" />
        <p>
          {s.text}
          {sync.status === "saved" && sync.at ? ` · ${new Date(sync.at).toLocaleTimeString("en-IN", { hour: "numeric", minute: "2-digit" })}` : ""}
          {sync.status === "error" && sync.error ? `: ${sync.error}` : ""}
          {(sync.status === "error" || sync.status === "offline") && (
            <>
              {" "}
              <Button variant="link" onClick={() => push()}>
                Try again
              </Button>
            </>
          )}
        </p>
      </div>

      <div className="flex flex-wrap gap-2">
        {user.role === "admin" && (
          <ButtonLink to="/admin" variant="outline">
            <Users /> Manage users
          </ButtonLink>
        )}
        <Button variant="outline" onClick={() => setPinForm(!pinForm)} aria-expanded={pinForm}>
          <KeyRound /> Change PIN
        </Button>
        <Button variant="outline" onClick={() => logout.run()} disabled={logout.busy} className="text-danger hover:text-danger">
          <LogOut /> {logout.busy ? "Saving…" : "Log out"}
        </Button>
      </div>

      {pinForm && (
        <form onSubmit={changePin} className="grid animate-enter gap-4 rounded-lg border border-border bg-muted/40 p-4 sm:grid-cols-[1fr_1fr_auto] sm:items-end">
          <Field label="Current PIN" htmlFor="pin-cur">
            <Input id="pin-cur" type="password" inputMode="numeric" maxLength={6} value={cur} onChange={(e) => setCur(e.target.value.replace(/\D/g, ""))} />
          </Field>
          <Field label="New PIN" htmlFor="pin-new">
            <Input id="pin-new" type="password" inputMode="numeric" maxLength={6} value={next} onChange={(e) => setNext(e.target.value.replace(/\D/g, ""))} />
          </Field>
          <Button type="submit" disabled={cur.length < 4 || next.length < 4} className="h-10">
            Save PIN
          </Button>
        </form>
      )}
      {msg && <Alert tone={msg.ok ? "success" : "danger"}>{msg.text}</Alert>}
      <LogoutDialog logout={logout} />
    </SettingsSection>
  );
}
