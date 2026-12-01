import { useRef, useState, type CSSProperties } from "react";
import { Check, Download, Monitor, Moon, Sun, Upload } from "lucide-react";
import { useStore, exportBackup } from "@/store/useStore";
import { ACCENTS, type ThemeMode } from "@/lib/themes";
import { dayKey } from "@/lib/util";
import { APP_NAME } from "@/config";
import { cn } from "@/lib/cn";
import { Alert, Button, Field, Input, Segmented, Switch } from "@/components/ui";
import { Page, PageHeader } from "@/components/layout/Page";
import { LogoMark } from "@/components/layout/Logo";
import { AccountSection } from "@/components/settings/AccountSection";
import { SettingsSection } from "@/components/settings/SettingsSection";

const MODE_OPTIONS: { value: ThemeMode; label: string; icon: typeof Sun }[] = [
  { value: "light", label: "Light", icon: Sun },
  { value: "dark", label: "Dark", icon: Moon },
  { value: "system", label: "System", icon: Monitor },
];

export default function SettingsPage() {
  const { prefs, setPrefs, importData } = useStore();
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
    setMsg(ok ? { ok: true, text: "Progress restored." } : { ok: false, text: "That file doesn't look like a Study Buddy backup." });
  }

  return (
    <Page>
      <PageHeader title="Settings" description="Manage your profile, appearance, account and backups." />

      <div className="space-y-8">
        <SettingsSection title="Profile" description="How the app greets you.">
          <Field label="Your name" htmlFor="name">
            <Input id="name" value={prefs.name} onChange={(e) => setPrefs({ name: e.target.value })} maxLength={30} className="sm:max-w-sm" />
          </Field>
        </SettingsSection>

        <SettingsSection title="Appearance" description="Choose a colour mode and accent. Changes apply instantly and sync to your other devices.">
          <div className="space-y-2.5">
            <p className="text-sm font-medium">Mode</p>
            <Segmented label="Colour mode" value={prefs.mode} onChange={(mode) => setPrefs({ mode })} options={MODE_OPTIONS} className="flex w-full sm:inline-flex sm:w-auto" />
          </div>

          <div className="space-y-2.5">
            <p className="text-sm font-medium">Accent colour</p>
            <div role="radiogroup" aria-label="Accent colour" className="flex flex-wrap gap-3">
              {ACCENTS.map((a) => {
                const active = prefs.accent === a.id;
                return (
                  <button
                    key={a.id}
                    type="button"
                    role="radio"
                    aria-checked={active}
                    aria-label={a.label}
                    title={a.label}
                    onClick={() => setPrefs({ accent: a.id })}
                    className={cn(
                      "grid size-9 place-items-center rounded-full bg-(--sw) ring-offset-2 ring-offset-card transition-[box-shadow,transform] duration-200 hover:scale-105 dark:bg-(--sw-dark)",
                      active ? "ring-2 ring-foreground/70" : "ring-1 ring-black/10 dark:ring-white/15",
                    )}
                    style={{ "--sw": a.swatch, "--sw-dark": a.swatchDark } as CSSProperties}
                  >
                    <Check
                      className={cn("size-4 text-white transition-[opacity,transform] duration-200 dark:text-black/80", active ? "scale-100 opacity-100" : "scale-50 opacity-0")}
                      aria-hidden="true"
                    />
                  </button>
                );
              })}
            </div>
          </div>

          <div className="h-px bg-border" />
          <Switch id="show-streak" label="Show day streak" description="Display your study streak on the dashboard." checked={prefs.showStreak} onChange={(v) => setPrefs({ showStreak: v })} />
        </SettingsSection>

        <AccountSection />

        <SettingsSection title="Backup" description="Progress is saved on this device and in the cloud. You can also keep a copy as a file.">
          <div className="flex flex-wrap gap-2">
            <Button variant="outline" onClick={download}>
              <Download /> Download backup
            </Button>
            <Button variant="outline" onClick={() => fileRef.current?.click()}>
              <Upload /> Restore from file
            </Button>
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
          {msg && <Alert tone={msg.ok ? "success" : "danger"}>{msg.text}</Alert>}
        </SettingsSection>

        <SettingsSection title="About">
          <div className="flex items-center gap-3">
            <LogoMark className="size-10" />
            <div>
              <p className="font-medium">
                {APP_NAME} <span className="text-sm font-normal text-muted-foreground">v{__APP_VERSION__}</span>
              </p>
              <p className="text-sm text-muted-foreground">Works offline once opened. Add it to your home screen from the browser menu.</p>
            </div>
          </div>
        </SettingsSection>
      </div>
    </Page>
  );
}
