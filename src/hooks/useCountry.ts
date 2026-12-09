import { useSyncExternalStore } from "react";
import { COUNTRIES, DEFAULT_COUNTRY, asCountry, type CountryCode } from "@contracts/regions";

// The visitor's country (Canada by default). It filters listings, dealers and pricing, and is kept in two places next to
// the existing filterState: the `?country=CA|US` URL parameter (shareable links; wins on first load) and localStorage
// (remembered on this device). Both are written whenever the choice changes.
const KEY = "dtt_country";
const EVENT = "dtt-country";
const PARAM = "country";

let current: CountryCode | null = null;

function readInitial(): CountryCode {
  try {
    const fromUrl = new URLSearchParams(window.location.search).get(PARAM);
    if (fromUrl && COUNTRIES.some((c) => c.code === fromUrl.toUpperCase())) return asCountry(fromUrl.toUpperCase());
    const stored = window.localStorage.getItem(KEY);
    if (stored) return asCountry(stored);
  } catch {
    // Private mode: fall through to the default.
  }
  return DEFAULT_COUNTRY;
}

function snapshot(): CountryCode {
  if (current === null) {
    current = readInitial();
    writeBoth(current);
  }
  return current;
}

function writeBoth(country: CountryCode) {
  try {
    window.localStorage.setItem(KEY, country);
  } catch {
    // Ignore: the URL parameter and in-memory value still apply.
  }
  const url = new URL(window.location.href);
  if (url.searchParams.get(PARAM) !== country) {
    url.searchParams.set(PARAM, country);
    window.history.replaceState(window.history.state, "", url);
  }
}

export function setCountry(country: CountryCode) {
  if (country === current) return;
  current = country;
  writeBoth(country);
  window.dispatchEvent(new Event(EVENT));
}

function subscribe(callback: () => void) {
  const onStorage = (event: StorageEvent) => {
    if (event.key === KEY && event.newValue) {
      current = asCountry(event.newValue);
      callback();
    }
  };
  window.addEventListener(EVENT, callback);
  window.addEventListener("storage", onStorage);
  return () => {
    window.removeEventListener(EVENT, callback);
    window.removeEventListener("storage", onStorage);
  };
}

/** [country, setCountry] for the global country choice. */
export function useCountry(): [CountryCode, (country: CountryCode) => void] {
  const country = useSyncExternalStore(subscribe, snapshot, () => DEFAULT_COUNTRY);
  return [country, setCountry];
}
