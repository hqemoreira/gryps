"use client";
import { useCallback, useEffect, useSyncExternalStore } from "react";

export type Lang = "en" | "fi";

const STORAGE_KEY = "gryps-lang";
const listeners = new Set<() => void>();

function emitLangChange() {
  listeners.forEach((listener) => listener());
}

function readStoredLang(): Lang {
  try {
    const stored = localStorage.getItem(STORAGE_KEY);
    if (stored === "fi" || stored === "en") return stored;
  } catch {
    /* private mode / blocked storage */
  }
  return "en";
}

function subscribeLang(onStoreChange: () => void) {
  listeners.add(onStoreChange);
  const onStorage = (event: StorageEvent) => {
    if (event.key === STORAGE_KEY || event.key === null) onStoreChange();
  };
  window.addEventListener("storage", onStorage);
  return () => {
    listeners.delete(onStoreChange);
    window.removeEventListener("storage", onStorage);
  };
}

/** Persist EN/FI across refresh and routes — same pattern as theme. */
export function useLang(defaultLang: Lang = "en"): [Lang, (lang: Lang) => void] {
  const lang = useSyncExternalStore(subscribeLang, readStoredLang, () => defaultLang);

  useEffect(() => {
    document.documentElement.lang = lang === "fi" ? "fi" : "en";
  }, [lang]);

  const setLang = useCallback((next: Lang) => {
    try {
      localStorage.setItem(STORAGE_KEY, next);
    } catch {
      /* ignore */
    }
    emitLangChange();
  }, []);

  return [lang, setLang];
}
