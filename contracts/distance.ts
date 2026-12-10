// Odometer display. Sellers store the number in the unit they entered.
// Buyers can switch kilometres and miles. Hours (machinery) are not converted.
const KM_PER_MILE = 1.609344;

export type DistanceUnit = "km" | "mi";
export type OdometerUnit = "km" | "mi" | "hrs";

export function normalizeOdometerUnit(value: string | null | undefined): OdometerUnit {
  const unit = String(value ?? "").trim().toLowerCase();
  if (unit === "mi" || unit === "mile" || unit === "miles") return "mi";
  if (unit.startsWith("h")) return "hrs";
  return "km";
}

export function convertDistance(value: number, from: DistanceUnit, to: DistanceUnit): number {
  if (!Number.isFinite(value) || from === to) return value;
  return from === "km" ? value / KM_PER_MILE : value * KM_PER_MILE;
}

export function parseUsage(usage: string | null | undefined): { value: number; unit: OdometerUnit } | null {
  if (!usage) return null;
  const match = usage.replace(/,/g, "").trim().match(/^(\d+(?:\.\d+)?)\s*(km|kilometres|kilometers|mi|mile|miles|hrs|hr|hours|hour)?$/i);
  if (!match) return null;
  const value = Number(match[1]);
  if (!Number.isFinite(value)) return null;
  return { value, unit: normalizeOdometerUnit(match[2] ?? "km") };
}

export function listingOdometer(listing: { odometer?: number | null; odometerUnit?: string | null; usage?: string | null }): { value: number; unit: OdometerUnit } | null {
  if (listing.odometer != null && Number.isFinite(Number(listing.odometer))) {
    return { value: Number(listing.odometer), unit: normalizeOdometerUnit(listing.odometerUnit) };
  }
  return parseUsage(listing.usage);
}

export function formatOdometer(reading: { value: number; unit: OdometerUnit } | null, display: DistanceUnit, fallback = ""): string {
  if (!reading) return fallback;
  if (reading.unit === "hrs") return `${Math.round(reading.value).toLocaleString("en-CA")} hrs`;
  const converted = convertDistance(reading.value, reading.unit, display);
  return `${Math.round(converted).toLocaleString("en-CA")} ${display}`;
}

export function normalizeDrive(value: string | null | undefined): "LHD" | "RHD" {
  return String(value ?? "").trim().toUpperCase() === "RHD" ? "RHD" : "LHD";
}
