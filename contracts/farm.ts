// Farm equipment. Stored as vehicleGroup "farm", category "other", bodyType = one of these ids.
// Engine horsepower and 2WD/4WD are optional columns used for Indian farm listings.

export const FARM_GROUP = "farm" as const;

export const FARM_TYPE_IDS = ["tractor", "combine", "trailer", "other-farm"] as const;
export type FarmTypeId = (typeof FARM_TYPE_IDS)[number];

export const farmTypes: { id: FarmTypeId; label: string }[] = [
  { id: "tractor", label: "Tractors" },
  { id: "combine", label: "Combine harvesters" },
  { id: "trailer", label: "Farm and tractor trailers" },
  { id: "other-farm", label: "Other farm equipment" },
];

export const isFarmType = (id?: string | null): id is FarmTypeId =>
  (FARM_TYPE_IDS as readonly string[]).includes(id ?? "");

export const farmTypeLabel = (id?: string | null) => farmTypes.find((type) => type.id === id)?.label ?? null;

/** Tractor, trailer and other-equipment makes. Harvesters use a shorter list. */
export const TRACTOR_MAKES = [
  "Mahindra",
  "Swaraj",
  "John Deere India",
  "TAFE (Massey Ferguson)",
  "Eicher",
  "Sonalika",
  "New Holland",
  "Escorts Kubota",
  "Farmtrac",
  "Powertrac",
  "Kubota",
  "Preet",
  "Indo Farm",
  "Captain",
  // Also sold in New Zealand, Australia and Ireland. Indian names above stay as they were.
  "John Deere",
  "Massey Ferguson",
  "Case IH",
  "Claas",
  "Fendt",
] as const;

export const HARVESTER_MAKES = ["Preet", "Kartar", "Claas", "Mahindra", "John Deere", "New Holland"] as const;

const tractorModels: Record<string, readonly string[]> = {
  Mahindra: ["265 DI", "275 DI", "475 DI", "575 DI", "575 DI XP Plus", "Arjun Novo", "Yuvo"],
  Swaraj: ["735 FE", "744 FE", "855 FE", "963 FE"],
  "John Deere India": ["5036 D", "5050 D", "5310", "5405", "5075 E"],
  "TAFE (Massey Ferguson)": ["241 DI", "245 DI", "1035 DI", "7250 DI"],
  Eicher: ["188", "380", "485", "551"],
  Sonalika: ["DI 35", "DI 745 III", "Sikander", "Tiger"],
  "Escorts Kubota": ["Euro 45", "Euro 50", "Powertrac 439"],
  Farmtrac: ["45", "60", "Champion"],
  Powertrac: ["425", "439", "445", "Euro 50"],
  Kubota: ["MU4501", "MU5501", "L4508", "M7"],
  "John Deere": ["6120M", "6M", "6R", "7R", "8R"],
  "Massey Ferguson": ["5S.125", "5S", "6S", "7S", "8S"],
  "Case IH": ["Farmall", "Maxxum", "Puma", "Magnum"],
  Claas: ["Arion", "Axion"],
  Fendt: ["700 Vario", "800 Vario", "900 Vario"],
  "New Holland": ["3230", "3600-2", "3630", "3630 TX", "T6", "T7"],
  Preet: ["3549", "4549", "6049"],
  "Indo Farm": ["3048 DI", "3055 DI"],
  Captain: ["120 DI", "250 DI"],
};

const harvesterModels: Record<string, readonly string[]> = {
  Preet: ["849", "987", "987 Star"],
  Kartar: ["4000"],
  Claas: ["Crop Tiger", "Dominator"],
  Mahindra: ["Arjun 605", "Cropmaster"],
  "John Deere": ["W70", "C120"],
  "New Holland": ["TC5.30", "TC 5.80"],
};

export function farmMakes(type?: string | null): readonly string[] {
  if (type === "combine") return HARVESTER_MAKES;
  if (type === "tractor" || type === "trailer" || type === "other-farm") return TRACTOR_MAKES;
  return [...new Set<string>([...TRACTOR_MAKES, ...HARVESTER_MAKES])];
}

export function farmModels(type: string | null | undefined, make: string): readonly string[] {
  const table = type === "combine" ? harvesterModels : tractorModels;
  return table[make] ?? [];
}

/**
 * Farm listings are a normal category in every country. These markets are the ones
 * the tractor suggestions and sample farm listings are written for. Ireland was
 * already a market; New Zealand and Australia use the same farm tab.
 */
export const FARM_MARKETS = ["IN", "NZ", "AU", "IE"] as const;

export const DRIVE_TYPES = ["2WD", "4WD"] as const;
export type DriveType = (typeof DRIVE_TYPES)[number];

export function isDriveType(value: string | null | undefined): value is DriveType {
  return value === "2WD" || value === "4WD";
}
