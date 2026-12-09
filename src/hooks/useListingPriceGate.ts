import { useSyncExternalStore } from "react";

// Listing prices are hidden until the visitor leaves a name and a phone number or email (recorded as a lead for the
// seller of the listing they asked about). The unlock is remembered in this browser (localStorage). It is a UX gate,
// not a security boundary: prices are still part of the public API response.
const KEY = "dtt_listing_prices_unlocked";
const EVENT = "dtt-listing-price-gate";
let memoryUnlocked = false;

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

export function unlockListingPrices() {
  try {
    window.localStorage.setItem(KEY, "1");
  } catch {
    memoryUnlocked = true;
  }
  window.dispatchEvent(new Event(EVENT));
}

export function useListingPricesUnlocked() {
  return useSyncExternalStore(subscribe, () => read() || memoryUnlocked, () => false);
}
