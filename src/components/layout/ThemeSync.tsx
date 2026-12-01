import { useEffect, useRef } from "react";
import { useStore } from "@/store/useStore";
import { applyTheme, onSystemModeChange } from "@/lib/themes";

/** Keeps <html> in step with the saved appearance (and with the system setting when mode is "system"). */
export function ThemeSync() {
  const mode = useStore((s) => s.prefs.mode);
  const accent = useStore((s) => s.prefs.accent);
  const mounted = useRef(false);

  useEffect(() => {
    applyTheme(mode, accent, { animate: mounted.current });
    mounted.current = true;
    if (mode !== "system") return;
    return onSystemModeChange(() => applyTheme(mode, accent, { animate: true }));
  }, [mode, accent]);

  return null;
}
