import { useSyncExternalStore } from "react";
import { analyticsAllowed, functionalAllowed, parseConsent, type ConsentRecord } from "@contracts/consent";

const KEY = "dtt_cookie_consent";
const EVENT = "dtt-consent";
const OPEN_EVENT = "dtt-cookie-settings";

// useSyncExternalStore requires the same snapshot object until the store changes.
// Parsing JSON on every read made Accept (and any saved choice) loop until React crashed.
let snapshotRaw: string | null = null;
let snapshot: ConsentRecord | null = null;
let snapshotReady = false;

function storedRaw(): string | null {
  try {
    return window.localStorage.getItem(KEY);
  } catch {
    return null;
  }
}

export function readConsent(): ConsentRecord | null {
  const raw = storedRaw();
  if (snapshotReady && raw === snapshotRaw) return snapshot;
  snapshotRaw = raw;
  snapshot = parseConsent(raw);
  snapshotReady = true;
  return snapshot;
}

export function writeConsent(record: ConsentRecord) {
  const raw = JSON.stringify(record);
  snapshot = record;
  snapshotRaw = raw;
  snapshotReady = true;
  try {
    window.localStorage.setItem(KEY, raw);
  } catch {
    // The in-memory snapshot still updates for this page view.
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
