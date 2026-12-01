import type { StateStorage } from "zustand/middleware";

/**
 * Storage adapter. v1 saves on the device (localStorage).
 *
 * To add cloud sync later (e.g. Supabase), implement this same interface:
 * getItem/setItem/removeItem that read/write a `progress` row for the
 * signed-in user (debounce setItem), and pass it to the store instead.
 * Nothing else in the app needs to change.
 */
export const localStore: StateStorage = {
  getItem: (name) => {
    try {
      return localStorage.getItem(name);
    } catch {
      return null;
    }
  },
  setItem: (name, value) => {
    try {
      localStorage.setItem(name, value);
    } catch {
      /* storage full or blocked: progress just won't persist */
    }
  },
  removeItem: (name) => {
    try {
      localStorage.removeItem(name);
    } catch {
      /* ignore */
    }
  },
};

/** Ask the browser not to evict our data (helps on phones). */
export async function requestPersistence() {
  try {
    if (navigator.storage?.persist && !(await navigator.storage.persisted())) {
      await navigator.storage.persist();
    }
  } catch {
    /* not supported */
  }
}
