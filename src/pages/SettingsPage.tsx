import { useRef, useState } from "react";
import { useStore, exportBackup } from "@/store/useStore";
import { THEMES } from "@/lib/themes";
import { dayKey } from "@/lib/util";
import { APP_NAME } from "@/config";
import { Page, TopBar } from "@/components/ui";
import { AccountSection } from "@/components/AccountSection";

export default function SettingsPage() {
  const { prefs, setPrefs, reset, importData } = useStore();
  const [confirm, setConfirm] = useState(false);
  const [msg, setMsg] = useState<{ ok: boolean; text: string } | null>(null);
  const fileRef = useRef<HTMLInputElement>(null);

  function download() {
    const blob = new Blob([exportBackup()], { type: "application/json" });
    const a = document.createElement("a");
    a.href = URL.createObjectURL(blob);
    a.download = `study-buddy-backup-${dayKey()}.json`;
    a.click();
    URL.revokeObjectURL(a.href);
    setMsg({ ok: true, text: "Backup downloaded. Keep it safe in your files or Drive." });
  }

  async function restore(file: File) {
    const ok = importData(await file.text());
    setMsg(ok ? { ok: true, text: "Progress restored!" } : { ok: false, text: "That file doesn't look like a Study Buddy backup." });
  }

  return (
    <Page>
      <TopBar back={-1} />
      <h1>Settings</h1>

      <AccountSection />

      <section className="stack">
        <div className="field">
          <label htmlFor="name">Your name</label>
          <input id="name" className="input" value={prefs.name} onChange={(e) => setPrefs({ name: e.target.value })} maxLength={30} />
        </div>
      </section>

      <section className="stack">
        <h2 className="sec">Theme</h2>
        <div className="themes">
          {THEMES.map((t) => (
            <button
              key={t.id}
              className="themecard"
              aria-pressed={prefs.theme === t.id}
              onClick={() => setPrefs({ theme: t.id })}
              style={{ background: t.swatches[0], color: t.id === "night" ? "#EEEBFF" : "#2A2850" }}
            >
              <span className="swatches">
                {t.swatches.map((c) => (
                  <i key={c} style={{ background: c }} />
                ))}
              </span>
              {t.label}
            </button>
          ))}
        </div>
        <div className="row">
          <span className="label">Writing style</span>
          <div className="seg" role="group" aria-label="Font">
            <button aria-pressed={prefs.font === "hand"} onClick={() => setPrefs({ font: "hand" })}>
              Handwriting
            </button>
            <button aria-pressed={prefs.font === "neat"} onClick={() => setPrefs({ font: "neat" })}>
              Neat print
            </button>
          </div>
        </div>
        <label className="checkline">
          <input type="checkbox" checked={prefs.showStreak} onChange={(e) => setPrefs({ showStreak: e.target.checked })} />
          Show my day streak on Home
        </label>
      </section>

      <section className="stack">
        <h2 className="sec">Backup</h2>
        <p className="sub">Your progress is saved on this phone and in the cloud. You can also download a copy as a file.</p>
        <div className="row">
          <button className="btn ghost small" onClick={download}>
            ⬇ Download backup
          </button>
          <button className="btn ghost small" onClick={() => fileRef.current?.click()}>
            ⬆ Restore from file
          </button>
          <input
            ref={fileRef}
            type="file"
            accept="application/json,.json"
            hidden
            onChange={(e) => {
              const f = e.target.files?.[0];
              if (f) restore(f);
              e.target.value = "";
            }}
          />
        </div>
        {msg && <p className={`toast ${msg.ok ? "" : "no"}`}>{msg.text}</p>}
      </section>

      <section className="stack">
        <h2 className="sec">Start fresh</h2>
        {!confirm ? (
          <button className="linkbtn" onClick={() => setConfirm(true)}>
            Reset all progress…
          </button>
        ) : (
          <div className="confirm">
            <span>Delete all scores, mistakes and exam dates? This can't be undone.</span>
            <button
              className="btn small"
              onClick={() => {
                reset();
                setConfirm(false);
                setMsg({ ok: true, text: "Progress reset." });
              }}
            >
              Yes, reset
            </button>
            <button className="btn ghost small" onClick={() => setConfirm(false)}>
              Cancel
            </button>
          </div>
        )}
      </section>

      <p className="small">
        {APP_NAME} v{__APP_VERSION__}. Works offline once opened. Add it to your home screen from the browser menu.
      </p>
    </Page>
  );
}
