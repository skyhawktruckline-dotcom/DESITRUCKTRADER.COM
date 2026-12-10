import { useSyncExternalStore } from "react";
import { asBrowseCountry, type BrowseCountry } from "@contracts/markets";

// The visitor's browse country (Canada by default, or ALL). Shareable via ?country= and remembered on this device.
const KEY = "dtt_country";
const EVENT = "dtt-country";
const PARAM = "country";
const REGION_KEY = "dtt_region";
const REGION_EVENT = "dtt-region";
const REGION_PARAM = "region";

let current: BrowseCountry | null = null;
let currentRegion: string | null = null;

function readCountry(): BrowseCountry {
  try {
    const fromUrl = new URLSearchParams(window.location.search).get(PARAM);
    if (fromUrl) return asBrowseCountry(fromUrl);
    const stored = window.localStorage.getItem(KEY);
    if (stored) return asBrowseCountry(stored);
  } catch {
    // Private mode: fall through to the default.
  }
  return "CA";
}

function readRegion(): string {
  try {
    const fromUrl = new URLSearchParams(window.location.search).get(REGION_PARAM);
    if (fromUrl) return fromUrl.toUpperCase();
    return (window.localStorage.getItem(REGION_KEY) ?? "").toUpperCase();
  } catch {
    return "";
  }
}

function writeCountry(country: BrowseCountry) {
  try {
    window.localStorage.setItem(KEY, country);
  } catch {
    // The URL parameter and in-memory value still apply.
  }
  const url = new URL(window.location.href);
  if (url.searchParams.get(PARAM) !== country) {
    url.searchParams.set(PARAM, country);
    window.history.replaceState(window.history.state, "", url);
  }
}

function writeRegion(region: string) {
  try {
    if (region) window.localStorage.setItem(REGION_KEY, region);
    else window.localStorage.removeItem(REGION_KEY);
  } catch {
    // Ignore storage failures.
  }
  const url = new URL(window.location.href);
  if (region) url.searchParams.set(REGION_PARAM, region);
  else url.searchParams.delete(REGION_PARAM);
  window.history.replaceState(window.history.state, "", url);
}

function countrySnapshot(): BrowseCountry {
  if (current === null) {
    current = readCountry();
    writeCountry(current);
  }
  return current;
}

function regionSnapshot(): string {
  if (currentRegion === null) {
    currentRegion = readRegion();
    writeRegion(currentRegion);
  }
  return currentRegion;
}

export function setBrowseRegion(region: string) {
  const next = region.trim().toUpperCase();
  if (next === currentRegion) return;
  currentRegion = next;
  writeRegion(next);
  window.dispatchEvent(new Event(REGION_EVENT));
}

export function setCountry(country: BrowseCountry) {
  if (country === current) return;
  current = country;
  writeCountry(country);
  currentRegion = "";
  writeRegion("");
  window.dispatchEvent(new Event(REGION_EVENT));
  window.dispatchEvent(new Event(EVENT));
}

function subscribeCountry(callback: () => void) {
  const onStorage = (event: StorageEvent) => {
    if (event.key === KEY && event.newValue) {
      current = asBrowseCountry(event.newValue);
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

function subscribeRegion(callback: () => void) {
  const onStorage = (event: StorageEvent) => {
    if (event.key === REGION_KEY) {
      currentRegion = (event.newValue ?? "").toUpperCase();
      callback();
    }
  };
  window.addEventListener(REGION_EVENT, callback);
  window.addEventListener("storage", onStorage);
  return () => {
    window.removeEventListener(REGION_EVENT, callback);
    window.removeEventListener("storage", onStorage);
  };
}

/** Browse country, including "ALL". Defaults to Canada. */
export function useCountry(): [BrowseCountry, (country: BrowseCountry) => void] {
  const country = useSyncExternalStore(subscribeCountry, countrySnapshot, () => "CA" as BrowseCountry);
  return [country, setCountry];
}

/** State / province used by the India language list and the listing filter. */
export function useBrowseRegion(): [string, (region: string) => void] {
  const region = useSyncExternalStore(subscribeRegion, regionSnapshot, () => "");
  return [region, setBrowseRegion];
}
