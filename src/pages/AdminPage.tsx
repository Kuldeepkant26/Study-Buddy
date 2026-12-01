import { useEffect, useState } from "react";
import { api } from "@/lib/api";
import { useSession, type PublicUser } from "@/store/session";
import { Page, TopBar } from "@/components/ui";
import NotFound from "./NotFound";

const ago = (t: number | null) => {
  if (!t) return "never";
  const m = Math.round((Date.now() - t) / 60000);
  if (m < 2) return "just now";
  if (m < 60) return `${m} min ago`;
  const h = Math.round(m / 60);
  if (h < 24) return `${h} h ago`;
  return new Date(t).toLocaleDateString("en-IN", { day: "numeric", month: "short" });
};

export default function AdminPage() {
  const me = useSession((s) => s.user);
  const [list, setList] = useState<PublicUser[] | null>(null);
  const [msg, setMsg] = useState<{ ok: boolean; text: string } | null>(null);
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
      <TopBar back="/settings" backLabel="← Settings" />
      <header className="stack" style={{ gap: 6 }}>
        <h1>👥 Users</h1>
        <p className="sub">Create accounts for friends or classmates. Each person gets their own progress.</p>
      </header>

      <form className="card stack" onSubmit={create}>
        <h3>New account</h3>
        <div className="field">
          <label htmlFor="nu-name">Name</label>
          <input id="nu-name" className="input" value={form.name} maxLength={40} onChange={(e) => setForm({ ...form, name: e.target.value })} placeholder="e.g. Riya" />
        </div>
        <div className="field">
          <label htmlFor="nu-user">Username</label>
          <input
            id="nu-user"
            className="input"
            value={form.username}
            maxLength={20}
            autoCapitalize="off"
            spellCheck={false}
            onChange={(e) => setForm({ ...form, username: e.target.value.toLowerCase().replace(/[^a-z0-9_.]/g, "") })}
            placeholder="e.g. riya11"
          />
          <span className="small">3–20 characters: letters, numbers, dot or underscore.</span>
        </div>
        <div className="row" style={{ alignItems: "flex-end" }}>
          <div className="field" style={{ flex: "1 1 140px" }}>
            <label htmlFor="nu-pin">PIN (4–6 digits)</label>
            <input
              id="nu-pin"
              className="input"
              inputMode="numeric"
              maxLength={6}
              value={form.pin}
              onChange={(e) => setForm({ ...form, pin: e.target.value.replace(/\D/g, "") })}
            />
          </div>
          <div className="field" style={{ flex: "1 1 140px" }}>
            <label htmlFor="nu-role">Role</label>
            <select id="nu-role" className="input" value={form.role} onChange={(e) => setForm({ ...form, role: e.target.value })}>
              <option value="student">Student</option>
              <option value="admin">Admin</option>
            </select>
          </div>
        </div>
        <button className="btn" type="submit" disabled={busy || !form.name.trim() || form.username.length < 3 || form.pin.length < 4} style={{ alignSelf: "flex-start" }}>
          {busy ? "Creating…" : "Create account"}
        </button>
        {msg && <p className={`toast ${msg.ok ? "" : "no"}`}>{msg.text}</p>}
      </form>

      <h2 className="sec">All accounts</h2>
      {!list ? (
        <p className="small">Loading…</p>
      ) : (
        <ul className="mlist">
          {list.map((u) => (
            <UserRow key={u.id} u={u} self={u.id === me.id} onChanged={load} onMessage={setMsg} />
          ))}
        </ul>
      )}
    </Page>
  );
}

function UserRow({
  u,
  self,
  onChanged,
  onMessage,
}: {
  u: PublicUser;
  self: boolean;
  onChanged: () => void;
  onMessage: (m: { ok: boolean; text: string }) => void;
}) {
  const [mode, setMode] = useState<"none" | "pin" | "delete">("none");
  const [pin, setPin] = useState("");

  async function resetPin() {
    try {
      await api("users", { method: "PATCH", body: { id: u.id, pin } });
      onMessage({ ok: true, text: `New PIN set for ${u.name}.` });
      setMode("none");
      setPin("");
    } catch (e) {
      onMessage({ ok: false, text: (e as Error).message });
    }
  }
  async function remove() {
    try {
      await api(`users?id=${encodeURIComponent(u.id)}`, { method: "DELETE" });
      onMessage({ ok: true, text: `${u.name}'s account was deleted.` });
      onChanged();
    } catch (e) {
      onMessage({ ok: false, text: (e as Error).message });
    }
  }

  return (
    <li className="stack" style={{ gap: 6 }}>
      <div className="row" style={{ justifyContent: "space-between" }}>
        <span>
          <b>{u.name}</b> <span className="small">@{u.username}</span>
          {u.role === "admin" && <span className="badge" style={{ marginLeft: 6 }}>Admin</span>}
          {self && <span className="small"> (you)</span>}
        </span>
        <span className="small">active {ago(u.lastSeen)}</span>
      </div>
      {mode === "none" && (
        <div className="row" style={{ gap: 14 }}>
          <button className="linkbtn" onClick={() => setMode("pin")}>
            Reset PIN
          </button>
          {!self && (
            <button className="linkbtn" onClick={() => setMode("delete")}>
              Delete
            </button>
          )}
        </div>
      )}
      {mode === "pin" && (
        <div className="row">
          <input
            className="input"
            style={{ flex: "1 1 120px" }}
            inputMode="numeric"
            maxLength={6}
            placeholder="New PIN"
            value={pin}
            onChange={(e) => setPin(e.target.value.replace(/\D/g, ""))}
            aria-label={`New PIN for ${u.name}`}
          />
          <button className="btn small" disabled={pin.length < 4} onClick={resetPin}>
            Save
          </button>
          <button className="btn ghost small" onClick={() => setMode("none")}>
            Cancel
          </button>
        </div>
      )}
      {mode === "delete" && (
        <div className="confirm">
          <span>Delete {u.name} and all their progress? This can't be undone.</span>
          <button className="btn small" onClick={remove}>
            Yes, delete
          </button>
          <button className="btn ghost small" onClick={() => setMode("none")}>
            Cancel
          </button>
        </div>
      )}
    </li>
  );
}
