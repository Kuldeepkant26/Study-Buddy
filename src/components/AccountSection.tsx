import { useState } from "react";
import { Link } from "react-router-dom";
import { api } from "@/lib/api";
import { logout, push } from "@/lib/sync";
import { useSession } from "@/store/session";

const SYNC_TEXT = {
  idle: "Not synced yet",
  syncing: "Saving…",
  saved: "Saved to cloud",
  offline: "Offline. Progress is saved on this phone and will upload when you're back online.",
  error: "Couldn't save to cloud",
} as const;

export function AccountSection() {
  const { user, sync } = useSession();
  const [pinForm, setPinForm] = useState(false);
  const [cur, setCur] = useState("");
  const [next, setNext] = useState("");
  const [msg, setMsg] = useState<{ ok: boolean; text: string } | null>(null);
  const [unsaved, setUnsaved] = useState(false);
  const [busy, setBusy] = useState(false);
  if (!user) return null;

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

  async function doLogout(force = false) {
    setBusy(true);
    const done = await logout(force);
    setBusy(false);
    if (!done) setUnsaved(true);
  }

  return (
    <section className="stack">
      <h2 className="sec">Account</h2>
      <p>
        Logged in as <b>{user.name}</b> <span className="small">@{user.username}</span>
        {user.role === "admin" && <span className="badge" style={{ marginLeft: 6 }}>Admin</span>}
      </p>
      <p className="small">
        ☁️ {SYNC_TEXT[sync.status]}
        {sync.status === "saved" && sync.at ? ` · ${new Date(sync.at).toLocaleTimeString("en-IN", { hour: "numeric", minute: "2-digit" })}` : ""}
        {sync.status === "error" && sync.error ? `: ${sync.error}` : ""}
        {(sync.status === "error" || sync.status === "offline") && (
          <>
            {" "}
            <button className="linkbtn" onClick={() => push()}>
              Try again
            </button>
          </>
        )}
      </p>
      <div className="row">
        {user.role === "admin" && (
          <Link className="btn small" to="/admin">
            👥 Manage users
          </Link>
        )}
        <button className="btn ghost small" onClick={() => setPinForm(!pinForm)}>
          Change PIN
        </button>
        <button className="btn ghost small" onClick={() => doLogout()} disabled={busy}>
          {busy ? "Saving…" : "Log out"}
        </button>
      </div>
      {pinForm && (
        <form className="row" onSubmit={changePin} style={{ alignItems: "flex-end" }}>
          <div className="field" style={{ flex: "1 1 120px" }}>
            <label htmlFor="pin-cur">Current PIN</label>
            <input id="pin-cur" className="input" type="password" inputMode="numeric" maxLength={6} value={cur} onChange={(e) => setCur(e.target.value.replace(/\D/g, ""))} />
          </div>
          <div className="field" style={{ flex: "1 1 120px" }}>
            <label htmlFor="pin-new">New PIN</label>
            <input id="pin-new" className="input" type="password" inputMode="numeric" maxLength={6} value={next} onChange={(e) => setNext(e.target.value.replace(/\D/g, ""))} />
          </div>
          <button className="btn small" type="submit" disabled={cur.length < 4 || next.length < 4}>
            Save PIN
          </button>
        </form>
      )}
      {unsaved && (
        <div className="confirm">
          <span>Some progress hasn't reached the cloud yet (you may be offline). Logging out now will lose it on this phone.</span>
          <button className="btn small" onClick={() => doLogout(true)}>
            Log out anyway
          </button>
          <button className="btn ghost small" onClick={() => setUnsaved(false)}>
            Stay logged in
          </button>
        </div>
      )}
      {msg && <p className={`toast ${msg.ok ? "" : "no"}`}>{msg.text}</p>}
    </section>
  );
}
