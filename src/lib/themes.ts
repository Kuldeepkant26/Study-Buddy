/**
 * Appearance = a mode (light / dark / system) + an accent colour.
 * The colour values live in src/styles/index.css; this file lists the choices
 * and applies them to <html>. index.html has a tiny copy of the same logic
 * that runs before the first paint, so keep the two in step.
 */

export const MODES = ["light", "dark", "system"] as const;
export type ThemeMode = (typeof MODES)[number];

/** swatch / swatchDark = the accent's colour in light / dark mode (same values as index.css) */
export const ACCENTS = [
  { id: "indigo", label: "Indigo", swatch: "oklch(0.511 0.23 276.966)", swatchDark: "oklch(0.673 0.182 276.935)" },
  { id: "violet", label: "Violet", swatch: "oklch(0.541 0.281 293.009)", swatchDark: "oklch(0.702 0.183 293.541)" },
  { id: "blue", label: "Blue", swatch: "oklch(0.546 0.245 262.881)", swatchDark: "oklch(0.707 0.165 254.624)" },
  { id: "emerald", label: "Emerald", swatch: "oklch(0.508 0.118 165.612)", swatchDark: "oklch(0.765 0.177 163.223)" },
  { id: "rose", label: "Rose", swatch: "oklch(0.586 0.253 17.585)", swatchDark: "oklch(0.712 0.194 13.428)" },
  { id: "graphite", label: "Graphite", swatch: "oklch(0.21 0.006 285.885)", swatchDark: "oklch(0.92 0.004 286.32)" },
] as const;
export type AccentId = (typeof ACCENTS)[number]["id"];

export const DEFAULT_MODE: ThemeMode = "system";
export const DEFAULT_ACCENT: AccentId = "indigo";

/** Page background per mode, for the browser/phone status bar (meta theme-color). */
const STATUS_BAR = { light: "#f7f8fa", dark: "#0c0d10" } as const;

export const isMode = (v: unknown): v is ThemeMode => MODES.includes(v as ThemeMode);
export const isAccent = (v: unknown): v is AccentId => ACCENTS.some((a) => a.id === v);

const darkQuery = () => window.matchMedia?.("(prefers-color-scheme: dark)");

export function resolveMode(mode: ThemeMode): "light" | "dark" {
  if (mode !== "system") return mode;
  return darkQuery()?.matches ? "dark" : "light";
}

/** Call `fn` whenever the system light/dark setting changes. Returns an unsubscribe function. */
export function onSystemModeChange(fn: () => void): () => void {
  const q = darkQuery();
  q?.addEventListener("change", fn);
  return () => q?.removeEventListener("change", fn);
}

/** Apply mode + accent to <html>. With `animate`, the old and new themes crossfade. */
export function applyTheme(mode: ThemeMode, accent: AccentId, { animate = false } = {}) {
  const root = document.documentElement;
  const resolved = resolveMode(mode);
  const dark = resolved === "dark";
  if (root.classList.contains("dark") === dark && root.dataset.accent === accent) return;

  const update = () => {
    root.classList.toggle("dark", dark);
    root.dataset.accent = accent;
    document.querySelector('meta[name="theme-color"]')?.setAttribute("content", STATUS_BAR[resolved]);
  };

  const reduceMotion = window.matchMedia?.("(prefers-reduced-motion: reduce)").matches;
  if (!animate || reduceMotion) return update();
  if (typeof document.startViewTransition === "function") {
    document.startViewTransition(update);
    return;
  }
  root.classList.add("theme-fade");
  update();
  window.setTimeout(() => root.classList.remove("theme-fade"), 400);
}
