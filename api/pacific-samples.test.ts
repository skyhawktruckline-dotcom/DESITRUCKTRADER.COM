import { describe, expect, it } from "vitest";
import { PACIFIC_SAMPLES, missingPacificSamples } from "@contracts/pacificSamples";

describe("pacific sample listings", () => {
  it("inserts each New Zealand, Australia and Ireland sample once, keyed by sampleKey", () => {
    const keys = PACIFIC_SAMPLES.map((sample) => sample.sampleKey);
    expect(new Set(keys).size).toBe(keys.length);
    expect(missingPacificSamples([])).toHaveLength(PACIFIC_SAMPLES.length);
    expect(missingPacificSamples([keys[0]]).map((sample) => sample.sampleKey)).not.toContain(keys[0]);
    expect(missingPacificSamples(keys)).toEqual([]);
    expect(missingPacificSamples([null, undefined, keys[1]]).some((sample) => sample.sampleKey === keys[1])).toBe(false);

    const byCountry = (country: string) => PACIFIC_SAMPLES.filter((sample) => sample.country === country);
    expect(byCountry("NZ").length).toBeGreaterThanOrEqual(2);
    expect(byCountry("AU").length).toBeGreaterThanOrEqual(2);
    expect(byCountry("IE").length).toBeGreaterThanOrEqual(2);

    for (const sample of PACIFIC_SAMPLES) {
      expect(sample.isSample).toBe(true);
      expect(sample.status).toBe("active");
      expect(sample.sellerEmail.endsWith("@example.com")).toBe(true);
      expect(sample.description.toLowerCase()).toContain("sample listing");
      expect(sample.driveSide).toBe("RHD");
    }

    expect(PACIFIC_SAMPLES.find((sample) => sample.sampleKey === "sample-nz-isuzu-fvz-auckland")).toMatchObject({
      country: "NZ", region: "AUK", currency: "NZD", make: "Isuzu", model: "FVZ 1400", city: "Auckland",
    });
    expect(PACIFIC_SAMPLES.find((sample) => sample.sampleKey === "sample-nz-jd-6120m-canterbury")).toMatchObject({
      country: "NZ", region: "CAN", currency: "NZD", vehicleGroup: "farm", model: "6120M",
    });
    expect(PACIFIC_SAMPLES.find((sample) => sample.sampleKey === "sample-au-kenworth-t610-brisbane")).toMatchObject({
      country: "AU", region: "QLD", currency: "AUD", make: "Kenworth", model: "T610", city: "Brisbane",
    });
    expect(PACIFIC_SAMPLES.find((sample) => sample.sampleKey === "sample-au-hilux-sr5-perth")).toMatchObject({
      country: "AU", region: "WA", currency: "AUD", model: "Hilux SR5", city: "Perth",
    });
    expect(PACIFIC_SAMPLES.find((sample) => sample.sampleKey === "sample-au-kubota-m7-wagga")).toMatchObject({
      country: "AU", region: "NSW", currency: "AUD", vehicleGroup: "farm", model: "M7",
    });
    expect(PACIFIC_SAMPLES.find((sample) => sample.sampleKey === "sample-ie-scania-r450-cork")).toMatchObject({
      country: "IE", region: "M", currency: "EUR", make: "Scania", model: "R450", city: "Cork",
    });
    expect(PACIFIC_SAMPLES.find((sample) => sample.sampleKey === "sample-ie-mf-5s-tipperary")).toMatchObject({
      country: "IE", region: "M", currency: "EUR", vehicleGroup: "farm", model: "5S.125", city: "Tipperary",
    });
  });
});
