/**
 * Offline-first sync between this device and MongoDB.
 *
 * - Progress is always saved on the device first (localStorage), so the app works offline.
 * - Every change is pushed to /api/progress a moment later (debounced).
 * - On start/login we pull: whichever copy changed last wins (last-write-wins).
 * - If the server has a newer copy (another device), it replaces the local one.
 */
import { api, ApiError, isNetworkError } from "./api";
import { currentData, useStore } from "@/store/useStore";
import { useSession } from "@/store/session";

const PUSH_DELAY = 1500;
const RETRY_EVERY = 60_000;

let timer: ReturnType<typeof setTimeout> | undefined;
let retry: ReturnType<typeof setInterval> | undefined;
let unsub: (() => void) | undefined;
let pushing: Promise<void> | null = null;
let dirty = false;
let applying = false;

interface Remote {
  data: unknown;
  updatedAt: number;
}

const uid = () => useSession.getState().user?.id ?? null;
const status = useSession.getState().setSync;

function applyRemote(r: Remote, owner: string) {
  applying = true;
  useStore.getState().applyRemote(r.data, owner, r.updatedAt);
  applying = false;
  dirty = false;
}

function hasProgress() {
  const s = useStore.getState();
  return Object.keys(s.stats).length > 0 || s.exams.length > 0 || Object.keys(s.best).length > 0;
}

async function pull() {
  const owner = uid();
  if (!owner) return;
  status("syncing");
  try {
    const remote = await api<Remote>("progress");
    const local = useStore.getState();
    if (local.owner !== owner) {
      // this device holds someone else's data, or data from before logging in
      if (remote.data) applyRemote(remote, owner);
      else if (local.owner === null && hasProgress()) {
        useStore.setState({ owner, updatedAt: Date.now() }); // keep progress made before login
        return push();
      } else {
        useStore.getState().clearAll();
        applying = true;
        useStore.setState({ owner, updatedAt: 0 });
        applying = false;
        const name = useSession.getState().user?.name;
        if (name) useStore.getState().setPrefs({ name });
        return push();
      }
    } else if (remote.updatedAt > local.updatedAt) {
      applyRemote(remote, owner);
    } else if (local.updatedAt > remote.updatedAt) {
      return push();
    }
    status("saved");
  } catch (e) {
    status(isNetworkError(e) ? "offline" : "error", (e as Error).message);
  }
}

export function push(opts: { keepalive?: boolean } = {}): Promise<void> {
  const owner = uid();
  if (!owner || useStore.getState().owner !== owner) return Promise.resolve();
  if (pushing) {
    dirty = true;
    return pushing;
  }
  dirty = false;
  status("syncing");
  const { updatedAt } = useStore.getState();
  pushing = api("progress", { method: "PUT", body: { data: currentData(), updatedAt }, keepalive: opts.keepalive })
    .then(() => status("saved"))
    .catch((e) => {
      if (e instanceof ApiError && e.status === 409 && e.body) {
        applyRemote(e.body as unknown as Remote, owner); // another device saved newer progress
        status("saved");
      } else {
        dirty = true;
        status(isNetworkError(e) ? "offline" : "error", (e as Error).message);
      }
    })
    .finally(() => {
      pushing = null;
      if (dirty && navigator.onLine) schedule();
    });
  return pushing;
}

function schedule() {
  dirty = true;
  clearTimeout(timer);
  timer = setTimeout(() => push(), PUSH_DELAY);
}

const onOnline = () => (dirty ? push() : pull());
const onHide = () => {
  if (document.visibilityState === "hidden" && dirty) {
    clearTimeout(timer);
    push({ keepalive: true });
  }
};

export function startSync() {
  stopSync();
  unsub = useStore.subscribe((s, prev) => {
    if (!applying && s.updatedAt !== prev.updatedAt && s.owner === uid()) schedule();
  });
  window.addEventListener("online", onOnline);
  document.addEventListener("visibilitychange", onHide);
  retry = setInterval(() => dirty && navigator.onLine && push(), RETRY_EVERY);
  return pull();
}

export function stopSync() {
  unsub?.();
  unsub = undefined;
  clearTimeout(timer);
  clearInterval(retry);
  window.removeEventListener("online", onOnline);
  document.removeEventListener("visibilitychange", onHide);
}

/**
 * Save what's pending, then wipe this device and end the session.
 * Returns false (and does nothing) if unsaved progress couldn't reach the server,
 * unless `force` is set.
 */
export async function logout(force = false): Promise<boolean> {
  clearTimeout(timer);
  if (pushing) await pushing;
  clearTimeout(timer);
  if (dirty) await push();
  clearTimeout(timer);
  if (dirty && !force) return false;
  stopSync();
  useStore.getState().clearAll();
  useSession.getState().clear();
  return true;
}
