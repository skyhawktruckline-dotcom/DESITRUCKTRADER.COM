import { beforeEach, describe, expect, it } from "vitest";
import { consentRecord } from "@contracts/consent";
import { readConsent, writeConsent } from "../src/lib/consent";

// A stable snapshot is required by useSyncExternalStore. A new object on every
// read made the cookie banner loop after Accept.
beforeEach(() => {
  const store = new Map<string, string>();
  const target = globalThis as { window?: Window; document?: Document };
  target.document = { cookie: "" } as Document;
  target.window = {
    localStorage: {
      getItem: (key: string) => store.get(key) ?? null,
      setItem: (key: string, value: string) => { store.set(key, value); },
      removeItem: (key: string) => { store.delete(key); },
      clear: () => store.clear(),
      key: () => null,
      length: 0,
    },
    dispatchEvent: () => true,
    addEventListener: () => undefined,
    removeEventListener: () => undefined,
  } as unknown as Window;
});

describe("cookie consent snapshot", () => {
  it("returns the same object until the visitor changes their choice", () => {
    expect(readConsent()).toBeNull();
    expect(readConsent()).toBeNull();
    writeConsent(consentRecord("accepted", "2026-12-10T00:00:00.000Z"));
    const first = readConsent();
    expect(readConsent()).toBe(first);
    expect(first?.analytics).toBe(true);
    writeConsent(consentRecord("rejected", "2026-12-10T00:00:01.000Z"));
    const rejected = readConsent();
    expect(rejected).not.toBe(first);
    expect(readConsent()).toBe(rejected);
    expect(rejected?.analytics).toBe(false);
  });
});