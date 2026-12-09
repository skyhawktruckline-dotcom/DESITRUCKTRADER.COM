import { useSyncExternalStore } from "react";

// Prices are hidden until the visitor has submitted the lead form (POST /api/leads).
// The browser remembers that on this device only; it is a UX gate, not a security boundary
// (the Stripe Checkout page always shows the real price before anyone pays).
const KEY = "dtt_pricing_unlocked";
const EVENT = "dtt-pricing-gate";

const read = () => {
  try {
    return window.localStorage.getItem(KEY) === "1";
  } catch {
    return false;
  }
};

function subscribe(callback: () => void) {
  window.addEventListener(EVENT, callback);
  window.addEventListener("storage", callback);
  return () => {
    window.removeEventListener(EVENT, callback);
    window.removeEventListener("storage", callback);
  };
}

export function unlockPricing() {
  try {
    window.localStorage.setItem(KEY, "1");
  } catch {
    // Private mode: unlock for this page view only.
    memoryUnlocked = true;
  }
  window.dispatchEvent(new Event(EVENT));
}

let memoryUnlocked = false;

export function usePricingUnlocked() {
  return useSyncExternalStore(subscribe, () => read() || memoryUnlocked, () => false);
}
