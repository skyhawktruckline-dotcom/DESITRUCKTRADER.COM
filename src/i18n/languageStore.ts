import { useSyncExternalStore } from "react";
import { isLangCode, type LangCode } from "@contracts/languages";

// The visitor's own choice. Only the language menu writes this key, so a country change cannot replace it.
const LANG_KEY = "dtt_lang";
const LANG_EVENT = "dtt-lang";

let preferred: LangCode | null = null;

function readPreferred(): LangCode {
  try {
    const stored = window.localStorage.getItem(LANG_KEY) ?? "";
    if (isLangCode(stored)) return stored;
  } catch {
    // Ignore storage failures.
  }
  return "en";
}

export function preferredSnapshot(): LangCode {
  if (preferred === null) preferred = readPreferred();
  return preferred;
}

export function setLanguage(lang: LangCode) {
  preferred = lang;
  try { window.localStorage.setItem(LANG_KEY, lang); } catch { /* ignore */ }
  window.dispatchEvent(new Event(LANG_EVENT));
}

export function subscribeLanguage(callback: () => void) {
  window.addEventListener(LANG_EVENT, callback);
  return () => window.removeEventListener(LANG_EVENT, callback);
}

export function usePreferredLanguage(): LangCode {
  return useSyncExternalStore(subscribeLanguage, preferredSnapshot, () => "en");
}
