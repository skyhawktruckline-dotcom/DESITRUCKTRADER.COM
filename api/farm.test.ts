import { describe, expect, it } from "vitest";
import { farmMakes, farmModels, isDriveType, isFarmType } from "@contracts/farm";

describe("farm vehicles", () => {
  it("lists tractors, combines, trailers and other equipment", () => {
    expect(isFarmType("tractor")).toBe(true);
    expect(isFarmType("combine")).toBe(true);
    expect(isFarmType("trailer")).toBe(true);
    expect(isFarmType("other-farm")).toBe(true);
    expect(isFarmType("suv")).toBe(false);
  });

  it("suggests Indian tractor brands and a shorter harvester list", () => {
    const tractors = farmMakes("tractor");
    expect(tractors).toEqual(expect.arrayContaining(["Mahindra", "Swaraj", "John Deere India", "TAFE (Massey Ferguson)", "Eicher", "Sonalika", "New Holland", "Escorts Kubota", "Farmtrac", "Powertrac", "Kubota", "Preet", "Indo Farm", "Captain"]));
    expect(tractors).not.toContain("Kartar");
    expect(farmMakes("combine")).toEqual(["Preet", "Kartar", "Claas", "Mahindra", "John Deere", "New Holland"]);
    expect(farmModels("tractor", "Mahindra")).toContain("575 DI");
    expect(farmModels("combine", "Kartar").length).toBeGreaterThan(0);
  });

  it("accepts only 2WD and 4WD as the optional drive type", () => {
    expect(isDriveType("4WD")).toBe(true);
    expect(isDriveType("2WD")).toBe(true);
    expect(isDriveType("LHD")).toBe(false);
    expect(isDriveType(null)).toBe(false);
  });
});