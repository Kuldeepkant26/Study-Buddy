import { useEffect, useState } from "react";
import { KeyRound, LoaderCircle, Trash2, UserPlus } from "lucide-react";
import { api } from "@/lib/api";
import { useSession, type PublicUser } from "@/store/session";
import { Alert, Avatar, Badge, Button, Card, CardHeader, ConfirmDialog, Field, Input, Select } from "@/components/ui";
import { Page, PageHeader } from "@/components/layout/Page";
import NotFound from "./NotFound";

const ago = (t: number | null) => {
  if (!t) return "Never";
  const m = Math.round((Date.now() - t) / 60000);
  if (m < 2) return "Just now";
  if (m < 60) return `${m} min ago`;
  const h = Math.round(m / 60);
  if (h < 24) return `${h} h ago`;
  return new Date(t).toLocaleDateString("en-IN", { day: "numeric", month: "short" });
};

type Msg = { ok: boolean; text: string };

export default function AdminPage() {
  const me = useSession((s) => s.user);
  const [list, setList] = useState<PublicUser[] | null>(null);
  const [msg, setMsg] = useState<Msg | null>(null);
  const [form, setForm] = useState({ name: "", username: "", pin: "", role: "student" });
  const [busy, setBusy] = useState(false);

  async function load() {
    try {
      const r = await api<{ users: PublicUser[] }>("users");
      setList(r.users);
    } catch (e) {
      setMsg({ ok: false, text: (e as Error).message });
    }
  }
  useEffect(() => {
    if (me?.role === "admin") load();
  }, [me?.role]);

  if (me?.role !== "admin") return <NotFound />;

  async function create(e: React.FormEvent) {
    e.preventDefault();
    setBusy(true);
    setMsg(null);
    try {
      const r = await api<{ user: PublicUser }>("users", { method: "POST", body: form });
      setMsg({ ok: true, text: `Account created for ${r.user.name}. Share the username "${r.user.username}" and the PIN with them.` });
      setForm({ name: "", username: "", pin: "", role: "student" });
      load();
    } catch (err) {
      setMsg({ ok: false, text: (err as Error).message });
    } finally {
      setBusy(false);
    }
  }

  return (
    <Page>
      <PageHeader
        breadcrumbs={[{ label: "Settings", to: "/settings" }, { label: "Users" }]}
        title="Users"
        description="Create accounts for friends or classmates. Each person gets their own progress."
      />

      {msg && <Alert tone={msg.ok ? "success" : "danger"}>{msg.text}</Alert>}

      <div className="grid items-start gap-6 lg:grid-cols-3">
        <Card className="lg:sticky lg:top-24">
          <CardHeader title="New account" description="They log in with the username and PIN you set." />
          <form className="space-y-4 p-5 sm:p-6" onSubmit={create}>
            <Field label="Name" htmlFor="nu-name">
              <Input id="nu-name" value={form.name} maxLength={40} onChange={(e) => setForm({ ...form, name: e.target.value })} placeholder="e.g. Riya" />
            </Field>
            <Field label="Username" htmlFor="nu-user" hint="3–20 characters: letters, numbers, dot or underscore.">
              <Input
                id="nu-user"
                value={form.username}
                maxLength={20}
                autoCapitalize="off"
                spellCheck={false}
                onChange={(e) => setForm({ ...form, username: e.target.value.toLowerCase().replace(/[^a-z0-9_.]/g, "") })}
                placeholder="e.g. riya11"
              />
            </Field>
            <div className="grid grid-cols-2 gap-3">
              <Field label="PIN" htmlFor="nu-pin">
                <Input id="nu-pin" inputMode="numeric" maxLength={6} placeholder="4–6 digits" value={form.pin} onChange={(e) => setForm({ ...form, pin: e.target.value.replace(/\D/g, "") })} />
              </Field>
              <Field label="Role" htmlFor="nu-role">
                <Select id="nu-role" value={form.role} onChange={(e) => setForm({ ...form, role: e.target.value })}>
                  <option value="student">Student</option>
                  <option value="admin">Admin</option>
                </Select>
              </Field>
            </div>
            <Button type="submit" disabled={busy || !form.name.trim() || form.username.length < 3 || form.pin.length < 4} className="w-full">
              {busy ? <LoaderCircle className="animate-spin" /> : <UserPlus />}
              {busy ? "Creating…" : "Create account"}
            </Button>
          </form>
        </Card>

        <Card className="overflow-hidden lg:col-span-2">
          <CardHeader title="All accounts" description={list ? `${list.length} ${list.length === 1 ? "account" : "accounts"}` : undefined} />
          <div className="mt-5 border-t border-border">
            {!list ? (
              <p className="flex items-center gap-2 px-6 py-8 text-sm text-muted-foreground">
                <LoaderCircle className="size-4 animate-spin" aria-hidden="true" /> Loading…
              </p>
            ) : (
              <ul className="divide-y divide-border">
                {list.map((u) => (
                  <UserRow key={u.id} u={u} self={u.id === me.id} onChanged={load} onMessage={setMsg} />
                ))}
              </ul>
            )}
          </div>
        </Card>
      </div>
    </Page>
  );
}

function UserRow({ u, self, onChanged, onMessage }: { u: PublicUser; self: boolean; onChanged: () => void; onMessage: (m: Msg) => void }) {
  const [mode, setMode] = useState<"none" | "pin" | "delete">("none");
  const [pin, setPin] = useState("");

  async function resetPin(e: React.FormEvent) {
    e.preventDefault();
    try {
      await api("users", { method: "PATCH", body: { id: u.id, pin } });
      onMessage({ ok: true, text: `New PIN set for ${u.name}.` });
      setMode("none");
      setPin("");
    } catch (err) {
      onMessage({ ok: false, text: (err as Error).message });
    }
  }
  async function remove() {
    try {
      await api(`users?id=${encodeURIComponent(u.id)}`, { method: "DELETE" });
      onMessage({ ok: true, text: `${u.name}'s account was deleted.` });
      setMode("none");
      onChanged();
    } catch (err) {
      onMessage({ ok: false, text: (err as Error).message });
    }
  }

  return (
    <li className="space-y-3 px-5 py-4 sm:px-6">
      <div className="flex items-center gap-3">
        <Avatar name={u.name} className="size-9" />
        <div className="min-w-0 flex-1">
          <p className="flex flex-wrap items-center gap-2 text-sm font-medium">
            {u.name}
            {u.role === "admin" && <Badge tone="primary">Admin</Badge>}
            {self && <Badge>You</Badge>}
          </p>
          <p className="truncate text-xs text-muted-foreground">
            @{u.username} · Active {ago(u.lastSeen).toLowerCase()}
          </p>
        </div>
        <div className="flex shrink-0 gap-1">
          <Button variant="ghost" size="icon-sm" onClick={() => setMode(mode === "pin" ? "none" : "pin")} aria-label={`Reset PIN for ${u.name}`} title="Reset PIN">
            <KeyRound />
          </Button>
          {!self && (
            <Button variant="ghost" size="icon-sm" onClick={() => setMode("delete")} aria-label={`Delete ${u.name}`} title="Delete account" className="hover:text-danger">
              <Trash2 />
            </Button>
          )}
        </div>
      </div>
      {mode === "pin" && (
        <form onSubmit={resetPin} className="flex animate-enter gap-2 sm:pl-12">
          <Input inputMode="numeric" maxLength={6} placeholder="New PIN (4–6 digits)" value={pin} onChange={(e) => setPin(e.target.value.replace(/\D/g, ""))} aria-label={`New PIN for ${u.name}`} className="sm:max-w-56" />
          <Button type="submit" disabled={pin.length < 4} className="h-10">
            Save
          </Button>
          <Button variant="ghost" onClick={() => setMode("none")} className="h-10">
            Cancel
          </Button>
        </form>
      )}
      <ConfirmDialog
        open={mode === "delete"}
        title={`Delete ${u.name}?`}
        description="Their account and all their progress will be removed. This can't be undone."
        confirmLabel="Delete account"
        danger
        onConfirm={remove}
        onCancel={() => setMode("none")}
      />
    </li>
  );
}
