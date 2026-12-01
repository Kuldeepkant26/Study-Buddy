import { useState } from "react";
import { logout } from "@/lib/sync";

/**
 * Logging out first saves progress to the cloud. If that fails (e.g. offline),
 * `unsaved` turns true so the UI can ask before logging out anyway with `run(true)`.
 */
export function useLogout() {
  const [busy, setBusy] = useState(false);
  const [unsaved, setUnsaved] = useState(false);

  async function run(force = false) {
    setBusy(true);
    const done = await logout(force);
    setBusy(false);
    setUnsaved(!done);
  }

  return { run, busy, unsaved, dismiss: () => setUnsaved(false) };
}
