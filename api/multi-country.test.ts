import { describe, expect, it } from "vitest";
import { asCountry } from "@contracts/regions";
import {
  AU_REGIONS,
  NZ_REGIONS,
  asMarketCountry,
  buyerCheckCountry,
  currencyForCountry,
  distanceForCountry,
  driveForCountry,
  formatListingPlace,
  isValidMarketRegion,
  marketCountryCodes,
} from "@contracts/markets";
import { INDIA_STATE_LANGUAGE, indiaLanguageMapCoversRegions, languageChoices, languagesFor, resolveUiLanguage } from "@contracts/languages";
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
    expect(asCountry("AU")).toBe("CA");
    expect(asCountry("NZ")).toBe("CA");
    expect(asCountry("IE")).toBe("CA");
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
    expect(marketCountryCodes).toContain("IE");
    expect(marketCountryCodes).toContain("AU");
    expect(marketCountryCodes).toContain("NZ");
    expect(marketCountryCodes).toHaveLength(34);
    expect(new Set(marketCountryCodes).size).toBe(34);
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
    expect(NZ_REGIONS).toHaveLength(16);
    expect(NZ_REGIONS.map((region) => region.name)).toEqual([
      "Northland", "Auckland", "Waikato", "Bay of Plenty", "Gisborne", "Hawke's Bay", "Taranaki",
      "Manawatū-Whanganui", "Wellington", "Tasman", "Nelson", "Marlborough", "West Coast", "Canterbury", "Otago", "Southland",
    ]);
    expect(AU_REGIONS.map((region) => region.code)).toEqual(["NSW", "VIC", "QLD", "WA", "SA", "TAS", "ACT", "NT"]);
    expect(isValidMarketRegion("NZ", "AUK")).toBe(true);
    expect(isValidMarketRegion("NZ", "NSW")).toBe(false);
    expect(isValidMarketRegion("AU", "QLD")).toBe(true);
    expect(isValidMarketRegion("AU", "AUK")).toBe(false);
    expect(isValidMarketRegion("AU", null)).toBe(false);
    expect(buyerCheckCountry("NZ")).toBe("NZ");
    expect(buyerCheckCountry("AU")).toBe("AU");
    expect(buyerCheckCountry("IE")).toBe("IE");
    expect(buyerCheckCountry("CA")).toBeNull();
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
    expect(currencyForCountry("AU")).toBe("AUD");
    expect(currencyForCountry("NZ")).toBe("NZD");
    expect(currencyForCountry("IE")).toBe("EUR");
    expect(driveForCountry("AU")).toBe("RHD");
    expect(driveForCountry("NZ")).toBe("RHD");
    expect(driveForCountry("IE")).toBe("RHD");
    expect(distanceForCountry("AU")).toBe("km");
    expect(distanceForCountry("NZ")).toBe("km");
    expect(normalizeDrive(null)).toBe("LHD");
    expect(normalizeDrive("RHD")).toBe("RHD");
  });

  it("converts through the static rate table and labels the buyer amount separately", () => {
    const usd = convertCurrency(100, "CAD", "USD", STATIC_RATES_PER_CAD);
    expect(usd).toBeCloseTo(70.234, 3);
    const back = convertCurrency(usd, "USD", "CAD", STATIC_RATES_PER_CAD);
    expect(back).toBeCloseTo(100, 3);
    expect(STATIC_RATES_PER_CAD.AED).toBeGreaterThan(2);
    expect(STATIC_RATES_PER_CAD.NZD).toBeGreaterThan(1);
    expect(STATIC_RATES_PER_CAD.AUD).toBeGreaterThan(1);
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
  it("lists English, Punjabi and Hindi first for India, then the state language", () => {
    expect(indiaLanguageMapCoversRegions()).toBe(true);
    expect(languagesFor("IN", null).slice(0, 3)).toEqual(["en", "pa", "hi"]);
    expect(languagesFor("IN")).toEqual(["en", "pa", "hi"]);
    expect(languagesFor("IN", "PB")).toEqual(["en", "pa", "hi"]);
    expect(languagesFor("IN", "UP")).toEqual(["en", "pa", "hi"]);
    expect(languagesFor("IN", "GJ")).toEqual(["en", "pa", "hi", "gu"]);
    expect(languagesFor("IN", "TN")).toEqual(["en", "pa", "hi", "ta"]);
    expect(languagesFor("IN", "TS")).toContain("te");
    expect(languagesFor("IN", "AP")).toContain("te");
    expect(languagesFor("IN", "JK")).toContain("ur");
    expect(INDIA_STATE_LANGUAGE.MH).toBe("mr");
    expect(languageChoices("IN", "MH")).toEqual({ primary: ["en", "pa", "hi"], more: ["mr"] });
    expect(languageChoices("IN", "PB").more).toEqual([]);
  });

  it("offers English, Punjabi and Hindi in diaspora markets and after the local language in Europe", () => {
    for (const country of ["CA", "US", "GB", "AE"] as const) {
      expect(languagesFor(country)).toEqual(expect.arrayContaining(["en", "pa", "hi"]));
    }
    expect(languagesFor("CA")).toEqual(["en", "fr", "pa", "hi"]);
    expect(languagesFor("US")).toEqual(["en", "pa", "hi"]);
    expect(languagesFor("GB")).toEqual(["en", "pa", "hi"]);
    expect(languagesFor("AE")).toEqual(["en", "ar", "pa", "hi"]);
    expect(languagesFor("FR")).toEqual(["en", "fr", "pa", "hi"]);
    expect(languagesFor("DE")).toEqual(["en", "de", "pa", "hi"]);
    expect(languagesFor("ES")).toEqual(["en", "es", "pa", "hi"]);
    expect(languagesFor("BE")).toEqual(["en", "fr", "de", "pa", "hi"]);
    expect(languagesFor("PL")).toEqual(["en", "pa", "hi"]);
    expect(languagesFor("AU")).toEqual(["en", "pa", "hi"]);
    expect(languagesFor("NZ")).toEqual(["en", "pa", "hi"]);
    expect(languagesFor("IE")).toEqual(["en", "pa", "hi"]);
    for (const country of marketCountryCodes) {
      if (country === "IN") continue;
      const langs = languagesFor(country);
      const punjabi = langs.indexOf("pa");
      const hindi = langs.indexOf("hi");
      expect(langs.indexOf("en")).toBeLessThan(punjabi);
      expect(langs.indexOf("en")).toBeLessThan(hindi);
      for (const code of langs) {
        if (code === "pa" || code === "hi") continue;
        expect(langs.indexOf(code)).toBeLessThan(punjabi);
        expect(langs.indexOf(code)).toBeLessThan(hindi);
      }
    }
  });

  it("does not switch the language to Punjabi when the country changes to India", () => {
    expect(resolveUiLanguage("en", "CA")).toBe("en");
    expect(resolveUiLanguage("en", "IN")).toBe("en");
    expect(resolveUiLanguage("en", "IN", "PB")).toBe("en");
    expect(resolveUiLanguage(null, "IN")).toBe("en");
    expect(resolveUiLanguage(undefined, "IN", "GJ")).toBe("en");
    expect(resolveUiLanguage("", "IN")).toBe("en");
    expect(resolveUiLanguage("pa", "IN")).toBe("pa");
    expect(resolveUiLanguage("hi", "IN", "UP")).toBe("hi");
    expect(resolveUiLanguage("fr", "CA")).toBe("fr");
    expect(resolveUiLanguage("pa", "US")).toBe("pa");
    expect(resolveUiLanguage("en", "GB")).toBe("en");
    expect(resolveUiLanguage("ar", "AE")).toBe("ar");
    expect(resolveUiLanguage("fr", "IN")).toBe("en");
    expect(resolveUiLanguage("gu", "IN", "TN")).toBe("en");
    expect(resolveUiLanguage("gu", "IN", "GJ")).toBe("gu");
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
