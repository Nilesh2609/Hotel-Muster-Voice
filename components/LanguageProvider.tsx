"use client";

import { createContext, useContext, useEffect, useSyncExternalStore, type ReactNode } from "react";
import { copies, defaultLang, type Copy, type Lang } from "@/lib/copy";

// The viewer's UI language, remembered in this browser only (a per-viewer preference,
// not shared data). Pages prerender in German; a saved "en" applies right after load.
const STORAGE_KEY = "rennschuh-lang";
const CHANGE_EVENT = "rennschuh-lang-change";
let unsavedLang: Lang | null = null; // used when the browser blocks storage

function readLang(): Lang {
  if (unsavedLang) return unsavedLang;
  try {
    const saved = localStorage.getItem(STORAGE_KEY);
    return saved === "en" || saved === "de" ? saved : defaultLang;
  } catch {
    return unsavedLang ?? defaultLang; // storage blocked (private mode etc.)
  }
}

function subscribe(onChange: () => void) {
  window.addEventListener(CHANGE_EVENT, onChange);
  window.addEventListener("storage", onChange); // other tabs
  return () => {
    window.removeEventListener(CHANGE_EVENT, onChange);
    window.removeEventListener("storage", onChange);
  };
}

export function setLang(lang: Lang) {
  try {
    localStorage.setItem(STORAGE_KEY, lang);
  } catch {
    unsavedLang = lang; // not saved, but still switch for this visit
  }
  window.dispatchEvent(new Event(CHANGE_EVENT));
}

const LangContext = createContext<Lang>(defaultLang);

export function LanguageProvider({ children }: { children: ReactNode }) {
  const lang = useSyncExternalStore(subscribe, readLang, () => defaultLang);

  // Screen readers pick the right pronunciation from <html lang>.
  useEffect(() => {
    document.documentElement.lang = lang;
  }, [lang]);

  return <LangContext.Provider value={lang}>{children}</LangContext.Provider>;
}

export function useLang(): Lang {
  return useContext(LangContext);
}

/** All UI strings in the viewer's language. */
export function useCopy(): Copy {
  return copies[useLang()];
}
