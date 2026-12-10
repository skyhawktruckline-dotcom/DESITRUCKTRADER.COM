import { useSyncExternalStore } from "react";
import { analyticsAllowed, functionalAllowed, parseConsent, type ConsentRecord } from "@contracts/consent";

const KEY = "dtt_cookie_consent";
const EVENT = "dtt-consent";
const OPEN_EVENT = "dtt-cookie-settings";

export function readConsent(): ConsentRecord | null {
  try {
    return parseConsent(window.localStorage.getItem(KEY));
  } catch {
    return null;
  }
}

export function writeConsent(record: ConsentRecord) {
  try {
    window.localStorage.setItem(KEY, JSON.stringify(record));
  } catch {
    // The in-memory listeners still update for this page view.
  }
  document.cookie = `dtt_consent=${record.choice}; Path=/; Max-Age=31536000; SameSite=Lax`;
  window.dispatchEvent(new Event(EVENT));
}

export function openCookieSettings() {
  window.dispatchEvent(new Event(OPEN_EVENT));
}

export function onOpenCookieSettings(callback: () => void) {
  window.addEventListener(OPEN_EVENT, callback);
  return () => window.removeEventListener(OPEN_EVENT, callback);
}

function subscribe(callback: () => void) {
  window.addEventListener(EVENT, callback);
  return () => window.removeEventListener(EVENT, callback);
}

export function useConsent(): ConsentRecord | null {
  return useSyncExternalStore(subscribe, readConsent, () => null);
}

export function analyticsEnabled(): boolean {
  return analyticsAllowed(readConsent());
}

export function functionalCookiesEnabled(): boolean {
  return functionalAllowed(readConsent());
}
