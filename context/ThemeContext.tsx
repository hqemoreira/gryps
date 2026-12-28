"use client";
import { createContext, useContext, useEffect, useSyncExternalStore } from "react";

// Accent colors below are the same brand hues in both themes, but the DARK
// values (tuned for near-black surfaces) fail WCAG AA when reused as text on
// LIGHT mode's near-white surfaces — verified against --surface/--bg/--surface2,
// see contrast-check.js. LIGHT accent values are deliberately darker variants
// of the same hue, each ≥4.5:1 on all three light surfaces.
const DARK: Record<string, string> = {
  "--bg": "#070B12",
  "--surface": "#0B1220",
  "--surface2": "#111827",
  "--surface-elevated": "#0E1628",
  "--border": "#1E293B",
  "--border2": "#253347",
  "--text": "#F7FAFC",
  "--text-muted": "#64748B",
  "--text-dim": "#334155",
  "--accent-blue": "#4FA8FF",
  "--accent-cyan": "#6EE7F9",
  "--accent-green": "#2ED47A",
  "--accent-amber": "#D97706",
  "--accent-red": "#EF4444",
  "--aurora-1": "#63E2C0",
  "--aurora-2": "#8B8FE8",
  "--aurora-gradient": "linear-gradient(90deg, #63E2C0, #8B8FE8)",
  "--glow-aurora":
    "radial-gradient(circle at 78% 8%, rgba(99, 226, 192, 0.14) 0%, transparent 42%), radial-gradient(circle at 88% 28%, rgba(139, 143, 232, 0.10) 0%, transparent 48%)",
  "--shadow-card": "0 8px 32px rgba(0, 0, 0, 0.35)",
  "--cta-gradient": "linear-gradient(135deg, #4FA8FF 0%, #6EE7F9 100%)",
  "--mark-g-top": "#FFFFFF",
  "--mark-g-hi": "#E4EEFA",
  "--mark-g-mid": "#B3D1F8",
  "--mark-g-bot": "#5A9FFD",
  "--mark-g-rim": "#6CAAFD",
  "--mark-bar-l": "#D6E9FF",
  "--mark-bar-r": "#98C5FC",
  "--mark-line": "#4995ED",
  "--mark-line-mid": "#6FC2F7",
  "--mark-line-head": "#9FE2FD",
  "--mark-flash": "#E6F7FF",
  "--mark-node-core": "#E0F6FC",
  "--mark-node-mid": "#8FDCFD",
  "--mark-node-edge": "#74C0FB",
};
const LIGHT: Record<string, string> = {
  "--bg": "#F4F6F9",
  "--surface": "#FFFFFF",
  "--surface2": "#EEF1F6",
  "--surface-elevated": "#FFFFFF",
  "--border": "#DDE2EC",
  "--border2": "#C8D0DE",
  "--text": "#0B1220",
  "--text-muted": "#5A6A84",
  "--text-dim": "#586886",
  "--accent-blue": "#0B5FBF",
  "--accent-cyan": "#0B7680",
  "--accent-green": "#146B3E",
  "--accent-amber": "#9A4508",
  "--accent-red": "#C41E1E",
  "--aurora-1": "#2A9A7A",
  "--aurora-2": "#5B5FA8",
  "--aurora-gradient": "linear-gradient(90deg, #2A9A7A, #5B5FA8)",
  "--glow-aurora":
    "radial-gradient(circle at 78% 8%, rgba(42, 154, 122, 0.10) 0%, transparent 42%), radial-gradient(circle at 88% 28%, rgba(91, 95, 168, 0.08) 0%, transparent 48%)",
  "--shadow-card": "0 8px 28px rgba(11, 18, 32, 0.08)",
  "--cta-gradient": "linear-gradient(135deg, #0B5FBF 0%, #0B7680 100%)",
  "--mark-g-top": "#9CC0EE",
  "--mark-g-hi": "#85B0E8",
  "--mark-g-mid": "#4F8AD6",
  "--mark-g-bot": "#0B5FBF",
  "--mark-g-rim": "#2F74CC",
  "--mark-bar-l": "#6FA2E2",
  "--mark-bar-r": "#2A6FCB",
  "--mark-line": "#0B5FBF",
  "--mark-line-mid": "#1F7AD6",
  "--mark-line-head": "#2F8FE8",
  "--mark-flash": "#8FD0FF",
  "--mark-node-core": "#D6ECFF",
  "--mark-node-mid": "#5AA8EE",
  "--mark-node-edge": "#1F7AD6",
};

const STORAGE_KEY = "gryps-theme";
const themeListeners = new Set<() => void>();

function emitThemeChange() {
  themeListeners.forEach((listener) => listener());
}

function readDarkPreference(): boolean {
  try {
    return localStorage.getItem(STORAGE_KEY) !== "light";
  } catch {
    return true;
  }
}

function subscribeTheme(onStoreChange: () => void) {
  themeListeners.add(onStoreChange);
  const onStorage = (event: StorageEvent) => {
    if (event.key === STORAGE_KEY || event.key === null) onStoreChange();
  };
  window.addEventListener("storage", onStorage);
  return () => {
    themeListeners.delete(onStoreChange);
    window.removeEventListener("storage", onStorage);
  };
}

type ThemeContextValue = { dark: boolean; toggleDark: () => void };
const ThemeContext = createContext<ThemeContextValue | null>(null);

export function ThemeProvider({ children }: { children: React.ReactNode }) {
  const dark = useSyncExternalStore(subscribeTheme, readDarkPreference, () => true);

  // Apply CSS variables whenever theme changes
  useEffect(() => {
    const vars = dark ? DARK : LIGHT;
    Object.entries(vars).forEach(([k, v]) => document.documentElement.style.setProperty(k, v));
  }, [dark]);

  return (
    <ThemeContext.Provider
      value={{
        dark,
        toggleDark: () => {
          try {
            localStorage.setItem(STORAGE_KEY, dark ? "light" : "dark");
          } catch {
            /* ignore */
          }
          emitThemeChange();
        },
      }}
    >
      {children}
    </ThemeContext.Provider>
  );
}

export function useTheme() {
  const ctx = useContext(ThemeContext);
  if (!ctx) throw new Error("useTheme must be used within ThemeProvider");
  return ctx;
}
