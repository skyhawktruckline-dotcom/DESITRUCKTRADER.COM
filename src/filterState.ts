import type { VehicleGroupId } from "@/carCategories";

export type FilterState = {
  category: string;
  maxPrice: string;
  location: string;
  /** 2-letter state / province code for the current country ("" = any). Reset whenever the country changes. */
  region: string;
  condition: string;
  /** "all" | "commercial-trucks" | "cars-light". `category` stays the existing commercial type. */
  group: string;
  /** Cars & Light Vehicles body type id ("" = any). */
  bodyType: string;
  make: string;
  model: string;
};

/** Switching group clears the dependent Type / Make / Model choices. */
export const withGroup = (filters: FilterState, group: VehicleGroupId | "all"): FilterState =>
  ({ ...filters, group, category: "all", bodyType: "", make: "", model: "" });
