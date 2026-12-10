import { useSyncExternalStore } from "react";
import { isCurrency, type CurrencyCode } from "@contracts/money";
import type { DistanceUnit } from "@contracts/distance";

const CURRENCY_KEY = "dtt_display_currency";
const DISTANCE_KEY = "dtt_distance_unit";
const EVENT = "dtt-prefs";

let currency: CurrencyCode | null = null;
let distance: DistanceUnit | null = null;

function readCurrency(): CurrencyCode {
  try {
    const stored = window.localStorage.getItem(CURRENCY_KEY) ?? "";
    if (isCurrency(stored)) return stored;
  } catch {
    // Ignore.
  }
  return "CAD";
}

function readDistance(): DistanceUnit {
  try {
    return window.localStorage.getItem(DISTANCE_KEY) === "mi" ? "mi" : "km";
  } catch {
    return "km";
  }
}

function emit() {
  window.dispatchEvent(new Event(EVENT));
}

function currencySnapshot(): CurrencyCode {
  if (currency === null) currency = readCurrency();
  return currency;
}

function distanceSnapshot(): DistanceUnit {
  if (distance === null) distance = readDistance();
  return distance;
}

export function setDisplayCurrency(next: CurrencyCode) {
  currency = next;
  try { window.localStorage.setItem(CURRENCY_KEY, next); } catch { /* ignore */ }
  emit();
}

export function setDistanceUnit(next: DistanceUnit) {
  distance = next;
  try { window.localStorage.setItem(DISTANCE_KEY, next); } catch { /* ignore */ }
  emit();
}

function subscribe(callback: () => void) {
  window.addEventListener(EVENT, callback);
  return () => window.removeEventListener(EVENT, callback);
}

export function useDisplayCurrency(): [CurrencyCode, (currency: CurrencyCode) => void] {
  const value = useSyncExternalStore(subscribe, currencySnapshot, () => "CAD" as CurrencyCode);
  return [value, setDisplayCurrency];
}

export function useDistanceUnit(): [DistanceUnit, (unit: DistanceUnit) => void] {
  const value = useSyncExternalStore(subscribe, distanceSnapshot, () => "km" as DistanceUnit);
  return [value, setDistanceUnit];
}
