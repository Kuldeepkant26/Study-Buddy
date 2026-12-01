import { useState } from "react";
import { api } from "@/lib/api";
import { useSession, type PublicUser } from "@/store/session";
import { APP_NAME } from "@/config";
import { Page } from "@/components/ui";

export default function LoginPage() {
  const { setSession, notice } = useSession();
  const [username, setUsername] = useState("");
  const [pin, setPin] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);

  async function submit(e: React.FormEvent) {
    e.preventDefault();
    setBusy(true);
    setError(null);
    try {
      const r = await api<{ token: string; user: PublicUser }>("login", { method: "POST", body: { username, pin } });
      setSession(r.token, r.user);
    } catch (err) {
      setError(navigator.onLine ? (err as Error).message : "You're offline. Connect to the internet to log in.");
      setPin("");
    } finally {
      setBusy(false);
    }
  }

  return (
    <Page>
      <header className="stack" style={{ gap: 6, paddingTop: "8vh" }}>
        <span className="eyebrow">{APP_NAME}</span>
        <h1 className="hello">
          Hello <span className="wave">👋</span>
        </h1>
        <p className="lead sub">Log in to continue studying.</p>
      </header>

      <form className="card taped stack" onSubmit={submit}>
        <div className="field">
          <label htmlFor="login-user">Username</label>
          <input
            id="login-user"
            className="input"
            value={username}
            onChange={(e) => setUsername(e.target.value)}
            autoComplete="username"
            autoCapitalize="off"
            autoCorrect="off"
            spellCheck={false}
            required
          />
        </div>
        <div className="field">
          <label htmlFor="login-pin">PIN</label>
          <input
            id="login-pin"
            className="input"
            type="password"
            inputMode="numeric"
            pattern="[0-9]*"
            maxLength={6}
            value={pin}
            onChange={(e) => setPin(e.target.value.replace(/\D/g, ""))}
            autoComplete="current-password"
            required
          />
        </div>
        {(error || notice) && <p className="toast no" role="alert">{error ?? notice}</p>}
        <button className="btn" type="submit" disabled={busy || !username.trim() || pin.length < 4} style={{ alignSelf: "flex-start" }}>
          {busy ? "Logging in…" : "Log in →"}
        </button>
      </form>
      <p className="small">Don't have an account? Ask your admin to create one for you.</p>
    </Page>
  );
}
