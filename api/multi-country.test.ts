import { describe, expect, it } from "vitest";
import { asCountry } from "@contracts/regions";
import {
  asMarketCountry,
  currencyForCountry,
  formatListingPlace,
  isValidMarketRegion,
  marketCountryCodes,
} from "@contracts/markets";
import { INDIA_STATE_LANGUAGE, indiaLanguageMapCoversRegions, languagesFor } from "@contracts/languages";
import { convertCurrency, resolveCurrency, STATIC_RATES_PER_CAD } from "@contracts/money";
import { convertDistance, formatOdometer, normalizeDrive, parseUsage } from "@contracts/distance";
import { analyticsAllowed, consentRecord, customConsent, functionalAllowed, parseConsent } from "@contracts/consent";
import { en } from "../src/i18n/en";
import { messagePacks } from "../src/i18n/messagePacks";
import { translate } from "../src/i18n/translate";

describe("markets", () => {
  it("keeps Stripe billing countries as Canada or the United States", () => {
    expect(asCountry("US")).toBe("US");
    expect(asCountry("IN")).toBe("CA");
    expect(asCountry("GB")).toBe("CA");
    expect(asCountry("ALL")).toBe("CA");
    expect(asCountry(undefined)).toBe("CA");
  });

  it("accepts the new markets and treats UK as the United Kingdom", () => {
    expect(asMarketCountry("UK")).toBe("GB");
    expect(asMarketCountry("IN")).toBe("IN");
    expect(asMarketCountry("nope")).toBe("CA");
    expect(marketCountryCodes).toContain("AE");
    expect(marketCountryCodes).toContain("DE");
    expect(marketCountryCodes).toContain("FR");
  });

  it("validates regions per country and requires one for India", () => {
    expect(isValidMarketRegion("IN", "PB")).toBe(true);
    expect(isValidMarketRegion("IN", "TX")).toBe(false);
    expect(isValidMarketRegion("IN", null)).toBe(false);
    expect(isValidMarketRegion("CA", "ON")).toBe(true);
    expect(isValidMarketRegion("DE", null)).toBe(true);
    expect(isValidMarketRegion("DE", "HH")).toBe(true);
    expect(isValidMarketRegion("AE", "DU")).toBe(true);
    expect(isValidMarketRegion("GB", "ENG")).toBe(true);
  });

  it("formats city, region and country without dropping the city", () => {
    expect(formatListingPlace({ city: "Ludhiana", location: "Ludhiana, PB", country: "IN", region: "PB" })).toBe("Ludhiana, Punjab, India");
    expect(formatListingPlace({ location: "Edmonton, AB", country: "CA", region: "AB" })).toBe("Edmonton, Alberta, Canada");
  });
});

describe("money and distance", () => {
  it("defaults existing rows to CAD, kilometres and left-hand drive", () => {
    expect(resolveCurrency({ currency: null, country: "CA" })).toBe("CAD");
    expect(resolveCurrency({ currency: null, country: "US" })).toBe("USD");
    expect(resolveCurrency("USD")).toBe("USD");
    expect(currencyForCountry("GB")).toBe("GBP");
    expect(currencyForCountry("IN")).toBe("INR");
    expect(currencyForCountry("AE")).toBe("AED");
    expect(currencyForCountry("DE")).toBe("EUR");
    expect(normalizeDrive(null)).toBe("LHD");
    expect(normalizeDrive("RHD")).toBe("RHD");
  });

  it("converts through the static rate table and labels the buyer amount separately", () => {
    const usd = convertCurrency(100, "CAD", "USD", STATIC_RATES_PER_CAD);
    expect(usd).toBeCloseTo(70.234, 3);
    const back = convertCurrency(usd, "USD", "CAD", STATIC_RATES_PER_CAD);
    expect(back).toBeCloseTo(100, 3);
    expect(STATIC_RATES_PER_CAD.AED).toBeGreaterThan(2);
  });

  it("converts kilometres and miles and leaves hours alone", () => {
    expect(convertDistance(1.609344, "km", "mi")).toBeCloseTo(1, 5);
    expect(parseUsage("318,000 km")).toEqual({ value: 318000, unit: "km" });
    expect(parseUsage("4,850 hrs")?.unit).toBe("hrs");
    expect(formatOdometer({ value: 10, unit: "km" }, "mi")).toMatch(/mi$/);
    expect(formatOdometer({ value: 12, unit: "hrs" }, "mi")).toBe("12 hrs");
  });
});

describe("languages", () => {
  it("offers English, Hindi and the state language in India", () => {
    expect(indiaLanguageMapCoversRegions()).toBe(true);
    expect(languagesFor("IN", null)).toEqual(["en", "hi", "pa"]);
    expect(languagesFor("IN", "PB")).toEqual(["en", "hi", "pa"]);
    expect(languagesFor("IN", "UP")).toEqual(["en", "hi"]);
    expect(languagesFor("IN", "GJ")).toEqual(["en", "hi", "gu"]);
    expect(languagesFor("IN", "TN")).toEqual(["en", "hi", "ta"]);
    expect(languagesFor("IN", "TS")).toContain("te");
    expect(languagesFor("IN", "AP")).toContain("te");
    expect(languagesFor("IN", "JK")).toContain("ur");
    expect(INDIA_STATE_LANGUAGE.MH).toBe("mr");
    expect(languagesFor("CA")).toEqual(["en", "fr"]);
    expect(languagesFor("US")).toEqual(["en"]);
    expect(languagesFor("GB")).toEqual(["en"]);
    expect(languagesFor("FR")).toEqual(["en", "fr"]);
    expect(languagesFor("DE")).toEqual(["en", "de"]);
    expect(languagesFor("ES")).toEqual(["en", "es"]);
    expect(languagesFor("AE")).toEqual(["en", "ar"]);
    expect(languagesFor("BE")).toEqual(["en", "fr", "de"]);
    expect(languagesFor("PL")).toEqual(["en"]);
  });
});

describe("consent and translations", () => {
  it("does not allow analytics before a stored opt-in", () => {
    expect(analyticsAllowed(null)).toBe(false);
    expect(analyticsAllowed(consentRecord("rejected"))).toBe(false);
    expect(functionalAllowed(consentRecord("rejected"))).toBe(false);
    expect(analyticsAllowed(consentRecord("accepted"))).toBe(true);
    expect(analyticsAllowed(customConsent(false, true))).toBe(false);
    expect(functionalAllowed(customConsent(false, true))).toBe(true);
    expect(parseConsent("not-json")).toBeNull();
  });

  it("falls back to English and translates the chrome in every language", () => {
    expect(translate(undefined, "nav.browse")).toBe(en["nav.browse"]);
    expect(translate({ "nav.browse": "x" }, "filter.country")).toBe(en["filter.country"]);
    for (const [lang, pack] of Object.entries(messagePacks)) {
      for (const key of Object.keys(en) as Array<keyof typeof en>) {
        expect(pack[key], `${lang} ${key}`).toBeTruthy();
      }
      expect(pack["listing.approx"]).toBe("approx.");
      expect(pack["nav.browse"]).not.toBe(en["nav.browse"]);
      expect(translate(pack, "nav.post")).toBe(pack["nav.post"]);
    }
    expect(translate(undefined, "cookie.reject")).toBe("Reject");
  });
});
