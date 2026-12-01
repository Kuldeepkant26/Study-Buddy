import { useState } from "react";
import { ArrowRight, BookOpen, CalendarDays, Eye, EyeOff, LoaderCircle, NotebookPen, Timer, type LucideIcon } from "lucide-react";
import { api } from "@/lib/api";
import { useSession, type PublicUser } from "@/store/session";
import { Alert, Button, Field, Input } from "@/components/ui";
import { Logo } from "@/components/layout/Logo";

const FEATURES: { icon: LucideIcon; title: string; text: string }[] = [
  { icon: BookOpen, title: "Notes & flashcards", text: "Every chapter, summarised for quick revision." },
  { icon: Timer, title: "Timed mock tests", text: "Practise under real exam conditions." },
  { icon: NotebookPen, title: "Smart mistake review", text: "Wrong answers come back until they stick." },
  { icon: CalendarDays, title: "Exam planner", text: "A day-by-day plan built around your weak spots." },
];

export default function LoginPage() {
  const { setSession, notice } = useSession();
  const [username, setUsername] = useState("");
  const [pin, setPin] = useState("");
  const [showPin, setShowPin] = useState(false);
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
    <div className="grid min-h-dvh lg:grid-cols-[1.1fr_1fr]">
      <aside className="relative hidden overflow-hidden bg-[#0b0c10] p-12 text-white lg:flex lg:flex-col lg:justify-between">
        <div className="pointer-events-none absolute -top-40 -left-32 size-[34rem] rounded-full bg-primary/35 blur-[120px]" aria-hidden="true" />
        <div className="pointer-events-none absolute -right-40 -bottom-48 size-[30rem] rounded-full bg-primary/20 blur-[120px]" aria-hidden="true" />
        <div
          className="pointer-events-none absolute inset-0 opacity-[0.07] [background-image:linear-gradient(to_right,white_1px,transparent_1px),linear-gradient(to_bottom,white_1px,transparent_1px)] [background-size:48px_48px] [mask-image:radial-gradient(ellipse_at_center,black_30%,transparent_75%)]"
          aria-hidden="true"
        />

        <Logo className="relative" />

        <div className="relative max-w-md space-y-10">
          <div className="space-y-4">
            <h2 className="text-4xl leading-tight font-semibold tracking-tight">Your exam prep, organised.</h2>
            <p className="text-lg text-white/60">Notes, practice and mock tests for every chapter, with progress that follows you across devices.</p>
          </div>
          <ul className="grid gap-5">
            {FEATURES.map((f) => (
              <li key={f.title} className="flex gap-4">
                <span className="grid size-10 shrink-0 place-items-center rounded-xl bg-white/[0.07] ring-1 ring-white/10">
                  <f.icon className="size-5 text-white/90" aria-hidden="true" />
                </span>
                <div>
                  <p className="font-medium">{f.title}</p>
                  <p className="text-sm text-white/55">{f.text}</p>
                </div>
              </li>
            ))}
          </ul>
        </div>

        <p className="relative text-sm text-white/40">Class 11 · RBSE</p>
      </aside>

      <main className="flex items-center justify-center px-6 py-12 pt-[max(3rem,env(safe-area-inset-top))]">
        <div className="w-full max-w-sm animate-enter space-y-8">
          <Logo className="lg:hidden" markClassName="size-9" />
          <div className="space-y-2">
            <h1 className="text-2xl font-semibold tracking-tight">Welcome back</h1>
            <p className="text-[15px] text-muted-foreground">Log in with your username and PIN to continue studying.</p>
          </div>

          <form className="space-y-5" onSubmit={submit}>
            <Field label="Username" htmlFor="login-user">
              <Input
                id="login-user"
                className="h-11"
                value={username}
                onChange={(e) => setUsername(e.target.value)}
                autoComplete="username"
                autoCapitalize="off"
                autoCorrect="off"
                spellCheck={false}
                placeholder="your.username"
                required
              />
            </Field>
            <Field label="PIN" htmlFor="login-pin">
              <div className="relative">
                <Input
                  id="login-pin"
                  className="h-11 pr-11 tracking-widest"
                  type={showPin ? "text" : "password"}
                  inputMode="numeric"
                  pattern="[0-9]*"
                  maxLength={6}
                  value={pin}
                  onChange={(e) => setPin(e.target.value.replace(/\D/g, ""))}
                  autoComplete="current-password"
                  placeholder="••••"
                  required
                />
                <button
                  type="button"
                  onClick={() => setShowPin(!showPin)}
                  className="absolute top-1/2 right-1.5 grid size-8 -translate-y-1/2 place-items-center rounded-md text-muted-foreground transition-colors hover:bg-foreground/[0.06] hover:text-foreground"
                  aria-label={showPin ? "Hide PIN" : "Show PIN"}
                >
                  {showPin ? <EyeOff className="size-4" /> : <Eye className="size-4" />}
                </button>
              </div>
            </Field>

            {(error || notice) && <Alert tone="danger">{error ?? notice}</Alert>}

            <Button type="submit" size="lg" className="w-full" disabled={busy || !username.trim() || pin.length < 4}>
              {busy ? <LoaderCircle className="animate-spin" /> : null}
              {busy ? "Logging in…" : "Log in"}
              {!busy && <ArrowRight />}
            </Button>
          </form>

          <p className="text-center text-sm text-muted-foreground">Don't have an account? Ask your admin to create one for you.</p>
        </div>
      </main>
    </div>
  );
}
