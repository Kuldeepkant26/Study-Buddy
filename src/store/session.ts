import { create } from "zustand";
import { persist, createJSONStorage } from "zustand/middleware";
import { localStore } from "./storage";

export interface PublicUser {
  id: string;
  username: string;
  name: string;
  role: "admin" | "student";
  createdAt: number;
  lastSeen: number | null;
}

export type SyncStatus = "idle" | "syncing" | "saved" | "offline" | "error";

interface SessionState {
  token: string | null;
  user: PublicUser | null;
  /** message shown on the login screen, e.g. after the session expired */
  notice: string | null;
  sync: { status: SyncStatus; at: number | null; error?: string };
  setSession: (token: string, user: PublicUser) => void;
  setUser: (user: PublicUser) => void;
  expire: (notice?: string) => void;
  clear: () => void;
  setSync: (status: SyncStatus, error?: string) => void;
}

export const SESSION_KEY = "study-buddy-session";

export const useSession = create<SessionState>()(
  persist(
    (set) => ({
      token: null,
      user: null,
      notice: null,
      sync: { status: "idle", at: null },
      setSession: (token, user) => set({ token, user, notice: null }),
      setUser: (user) => set({ user }),
      expire: (notice = "Your session ended. Please log in again.") => set({ token: null, notice }),
      clear: () => set({ token: null, user: null, notice: null, sync: { status: "idle", at: null } }),
      setSync: (status, error) =>
        set((s) => ({ sync: { status, error, at: status === "saved" ? Date.now() : s.sync.at } })),
    }),
    {
      name: SESSION_KEY,
      storage: createJSONStorage(() => localStore),
      partialize: ({ token, user }) => ({ token, user }),
    },
  ),
);
