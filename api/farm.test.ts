import { describe, expect, it } from "vitest";
import { FARM_MARKETS, farmMakes, farmModels, isDriveType, isFarmType } from "@contracts/farm";
import { getVehicleModels } from "../src/vehicleCatalog";
import { carCatalog } from "../src/carCategories";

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
    expect(farmModels("tractor", "John Deere")).toContain("6120M");
    expect(farmModels("tractor", "Massey Ferguson")).toContain("5S.125");
    expect(farmModels("tractor", "Kubota")).toContain("M7");
    expect(farmModels("tractor", "Case IH").length).toBeGreaterThan(0);
    expect(farmModels("tractor", "Fendt").length).toBeGreaterThan(0);
    expect(farmModels("tractor", "Claas").length).toBeGreaterThan(0);
    expect(farmModels("tractor", "New Holland")).toEqual(expect.arrayContaining(["T6", "T7"]));
    expect(FARM_MARKETS).toEqual(expect.arrayContaining(["IN", "NZ", "AU", "IE"]));
    expect(getVehicleModels("trucks", "Isuzu")).toEqual(expect.arrayContaining(["FVZ", "FVZ 1400", "D-Max"]));
    expect(getVehicleModels("trucks", "Kenworth")).toContain("T610");
    expect(getVehicleModels("trucks", "Hino").length).toBeGreaterThan(0);
    expect(getVehicleModels("trucks", "Fuso")).toContain("Canter");
    expect(getVehicleModels("trucks", "Mack").length).toBeGreaterThan(0);
    expect(getVehicleModels("trucks", "Volvo")).toContain("FH");
    expect(getVehicleModels("trucks", "Scania")).toContain("R450");
    expect(getVehicleModels("trucks", "DAF")).toContain("XF");
    expect(getVehicleModels("trucks", "Mercedes-Benz")).toContain("Actros");
    expect(getVehicleModels("trucks", "Iveco").length).toBeGreaterThan(0);
    expect(getVehicleModels("trucks", "UD")).toContain("Quester");
    expect(getVehicleModels("trucks", "Toyota")).toContain("Hilux");
    expect(getVehicleModels("trucks", "Ford")).toContain("Ranger");
    expect(getVehicleModels("trucks", "Mitsubishi")).toContain("Triton");
    expect(carCatalog.Toyota?.pickup).toContain("Hilux");
    expect(carCatalog.Ford?.pickup).toContain("Ranger");
    expect(carCatalog.Isuzu?.pickup).toContain("D-Max");
    expect(carCatalog.Mitsubishi?.pickup).toContain("Triton");
  });

  it("accepts only 2WD and 4WD as the optional drive type", () => {
    expect(isDriveType("4WD")).toBe(true);
    expect(isDriveType("2WD")).toBe(true);
    expect(isDriveType("LHD")).toBe(false);
    expect(isDriveType(null)).toBe(false);
  });
});