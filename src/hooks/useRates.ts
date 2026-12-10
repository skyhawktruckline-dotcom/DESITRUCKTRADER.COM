import { useSyncExternalStore } from "react";
import { getActiveRates, refreshRates, STATIC_RATES_PER_CAD, type CurrencyCode } from "@contracts/money";

const EVENT = "dtt-rates";
let started = false;

function ensure() {
  if (started || typeof window === "undefined") return;
  started = true;
  void refreshRates().then(() => window.dispatchEvent(new Event(EVENT)));
}

function subscribe(callback: () => void) {
  ensure();
  window.addEventListener(EVENT, callback);
  return () => window.removeEventListener(EVENT, callback);
}

/** Rates per 1 CAD. Starts from the static table and updates if the free Frankfurter feed responds. */
export function useRates(): Record<CurrencyCode, number> {
  return useSyncExternalStore(subscribe, getActiveRates, () => STATIC_RATES_PER_CAD);
}
