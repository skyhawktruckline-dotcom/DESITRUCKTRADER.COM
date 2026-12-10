import { categories, type CategoryId } from "@contracts/marketplace";
import { getVehicleMakes, getVehicleModels } from "@/vehicleCatalog";

/**
 * Top-level vehicle groups. Existing commercial listings and the existing
 * `vehicleCatalog` (trucks / vans-buses / machinery / commercial / other) stay
 * exactly as they were and live under "Commercial Trucks". The new
 * "Cars & Light Vehicles" group has its own Type -> Make -> Model data below.
 */
export const vehicleGroups = [
  { id: "commercial-trucks", label: "Commercial Trucks", shortLabel: "Commercial Trucks", typeLabel: "Type" },
  { id: "cars-light", label: "Cars & Light Vehicles", shortLabel: "Cars & Light Vehicles", typeLabel: "Body type" },
  { id: "motorcycles", label: "Motorcycles", shortLabel: "Motorcycles", typeLabel: "Motorcycle type" },
  { id: "farm", label: "Farm vehicles", shortLabel: "Farm", typeLabel: "Equipment" },
] as const;

export type VehicleGroupId = (typeof vehicleGroups)[number]["id"];
export const DEFAULT_VEHICLE_GROUP: VehicleGroupId = "commercial-trucks";

/** The existing DB `category` value that every Cars & Light Vehicles listing uses. */
export const CARS_LIGHT_CATEGORY: CategoryId = "cars-suvs";

/** Group for a stored listing. Old rows (no vehicleGroup) derive it from `category`. */
export function groupOfListing(listing: { category: string; vehicleGroup?: string | null }): VehicleGroupId {
  if (listing.vehicleGroup === "cars-light" || listing.vehicleGroup === "commercial-trucks" || listing.vehicleGroup === "motorcycles" || listing.vehicleGroup === "farm") return listing.vehicleGroup;
  return listing.category === CARS_LIGHT_CATEGORY ? "cars-light" : DEFAULT_VEHICLE_GROUP;
}

/**
 * Body types / vehicle types, mirroring the filters used by AutoTrader.ca
 * (SUVs & Crossovers, Trucks, Sedans, Coupes, Minivans, Hatchbacks,
 * Convertibles, Station wagons), Kijiji Autos, CarGurus.ca and Clutch.ca (which add Van),
 * plus an Electric / Hybrid type (Kijiji "Eco-friendly cars", fuel filters elsewhere).
 */
export const carTypes = [
  { id: "suv", label: "SUV / Crossover" },
  { id: "sedan", label: "Sedan" },
  { id: "pickup", label: "Pickup Truck (light-duty)" },
  { id: "hatchback", label: "Hatchback" },
  { id: "coupe", label: "Coupe" },
  { id: "convertible", label: "Convertible" },
  { id: "wagon", label: "Wagon" },
  { id: "minivan", label: "Minivan" },
  { id: "van", label: "Cargo / Passenger Van" },
  { id: "ev-hybrid", label: "Electric / Hybrid" },
] as const;

export type CarTypeId = (typeof carTypes)[number]["id"];
export const carTypeLabel = (id?: string | null) => carTypes.find((type) => type.id === id)?.label;

type CarCatalog = Record<string, Partial<Record<CarTypeId, readonly string[]>>>;

// Common makes sold in Canada with their popular models per body type. Sellers
// can always choose "Other / not listed" and type an uncommon make or model.
export const carCatalog: CarCatalog = {
  Acura: { suv: ["ADX", "MDX", "RDX", "ZDX"], sedan: ["ILX", "Integra", "TLX"], "ev-hybrid": ["ZDX"] },
  Audi: {
    suv: ["Q3", "Q4 e-tron", "Q5", "Q7", "Q8", "SQ5"],
    sedan: ["A3", "A4", "A6", "A8", "S4", "S5 Sportback"],
    coupe: ["A5", "RS 5", "TT"],
    convertible: ["A5 Cabriolet", "TT Roadster"],
    wagon: ["A4 Allroad", "A6 Allroad", "RS 6 Avant"],
    hatchback: ["A1", "A3 Sportback", "A5 Sportback"],
    "ev-hybrid": ["e-tron", "e-tron GT", "Q4 e-tron", "Q8 e-tron"],
  },
  BMW: {
    suv: ["X1", "X2", "X3", "X4", "X5", "X6", "X7", "XM"],
    sedan: ["2 Series Gran Coupe", "3 Series", "5 Series", "7 Series", "M3", "M5"],
    coupe: ["2 Series", "4 Series", "8 Series", "M2", "M4"],
    convertible: ["2 Series Convertible", "4 Series Convertible", "Z4"],
    hatchback: ["1 Series"],
    wagon: ["3 Series Touring"],
    "ev-hybrid": ["i4", "i5", "i7", "iX", "iX1", "X5 xDrive50e"],
  },
  Buick: { suv: ["Enclave", "Encore", "Encore GX", "Envision", "Envista"], sedan: ["LaCrosse", "Regal", "Verano"], hatchback: ["Regal Sportback"] },
  Cadillac: {
    suv: ["Escalade", "Escalade ESV", "XT4", "XT5", "XT6"],
    sedan: ["CT4", "CT5", "CT6", "CTS", "XTS"],
    coupe: ["ATS Coupe", "CTS Coupe"],
    "ev-hybrid": ["Lyriq", "Optiq", "Vistiq", "Escalade IQ"],
  },
  Chevrolet: {
    suv: ["Blazer", "Equinox", "Suburban", "Tahoe", "Terrain", "Traverse", "Trailblazer", "Trax"],
    sedan: ["Cruze", "Impala", "Malibu", "Sonic"],
    pickup: ["Colorado", "Silverado 1500"],
    hatchback: ["Spark", "Sonic Hatchback", "Cruze Hatchback"],
    coupe: ["Camaro", "Corvette"],
    convertible: ["Camaro Convertible", "Corvette Convertible"],
    van: ["Express 2500", "Express 3500", "City Express"],
    "ev-hybrid": ["Blazer EV", "Bolt EUV", "Bolt EV", "Equinox EV", "Silverado EV", "Volt"],
  },
  Chrysler: { sedan: ["200", "300"], minivan: ["Grand Caravan", "Pacifica", "Town & Country", "Voyager"], "ev-hybrid": ["Pacifica Hybrid"] },
  Dodge: {
    suv: ["Durango", "Journey", "Hornet"],
    sedan: ["Charger", "Dart"],
    coupe: ["Challenger"],
    minivan: ["Grand Caravan"],
    van: ["Grand Caravan Cargo", "ProMaster"],
    "ev-hybrid": ["Hornet R/T PHEV"],
  },
  Ford: {
    suv: ["Bronco", "Bronco Sport", "EcoSport", "Edge", "Escape", "Expedition", "Explorer", "Flex"],
    sedan: ["Fiesta", "Focus", "Fusion", "Taurus"],
    pickup: ["F-150", "F-150 Lightning", "Maverick", "Ranger"],
    hatchback: ["Fiesta", "Focus"],
    coupe: ["Mustang"],
    convertible: ["Mustang Convertible"],
    minivan: ["Transit Connect Wagon"],
    van: ["E-Series", "Transit 150", "Transit 250", "Transit 350", "Transit Connect"],
    "ev-hybrid": ["C-Max Hybrid", "Escape Hybrid", "Escape PHEV", "F-150 Hybrid", "F-150 Lightning", "Fusion Hybrid", "Maverick Hybrid", "Mustang Mach-E", "E-Transit"],
  },
  Genesis: { suv: ["GV60", "GV70", "GV80", "GV80 Coupe"], sedan: ["G70", "G80", "G90"], "ev-hybrid": ["Electrified G80", "GV60", "GV70 Electrified"] },
  GMC: {
    suv: ["Acadia", "Terrain", "Yukon", "Yukon XL"],
    pickup: ["Canyon", "Sierra 1500"],
    van: ["Savana 2500", "Savana 3500"],
    "ev-hybrid": ["Hummer EV", "Sierra EV"],
  },
  Honda: {
    suv: ["CR-V", "HR-V", "Passport", "Pilot", "Prologue"],
    sedan: ["Accord", "Civic", "Clarity", "Insight"],
    hatchback: ["Civic Hatchback", "Fit"],
    coupe: ["Civic Coupe", "Accord Coupe", "CR-Z"],
    pickup: ["Ridgeline"],
    minivan: ["Odyssey"],
    "ev-hybrid": ["Accord Hybrid", "Civic Hybrid", "Clarity", "CR-V Hybrid", "Insight", "Prologue"],
  },
  Hyundai: {
    suv: ["Kona", "Palisade", "Santa Fe", "Tucson", "Venue"],
    sedan: ["Accent", "Elantra", "Sonata", "Ioniq 6"],
    hatchback: ["Elantra GT", "Veloster", "Accent Hatchback"],
    coupe: ["Genesis Coupe", "Veloster"],
    pickup: ["Santa Cruz"],
    "ev-hybrid": ["Elantra Hybrid", "Ioniq", "Ioniq 5", "Ioniq 6", "Kona Electric", "Santa Fe Hybrid", "Sonata Hybrid", "Tucson Hybrid", "Tucson Plug-in Hybrid"],
  },
  Infiniti: { suv: ["QX50", "QX55", "QX60", "QX80"], sedan: ["Q50", "Q70", "G37"], coupe: ["Q60", "G37 Coupe"] },
  Isuzu: { pickup: ["D-Max"] },
  Jaguar: { suv: ["E-Pace", "F-Pace"], sedan: ["XE", "XF", "XJ"], coupe: ["F-Type"], convertible: ["F-Type Convertible"], "ev-hybrid": ["I-Pace"] },
  Jeep: {
    suv: ["Cherokee", "Compass", "Grand Cherokee", "Grand Cherokee L", "Grand Wagoneer", "Patriot", "Renegade", "Wagoneer", "Wrangler"],
    pickup: ["Gladiator"],
    "ev-hybrid": ["Grand Cherokee 4xe", "Wrangler 4xe"],
  },
  Kia: {
    suv: ["Carnival", "EV9", "Seltos", "Sorento", "Soul", "Sportage", "Telluride"],
    sedan: ["Forte", "K4", "K5", "Optima", "Rio", "Stinger"],
    hatchback: ["Forte5", "Rio5", "Soul"],
    coupe: ["Forte Koup"],
    minivan: ["Carnival", "Sedona"],
    "ev-hybrid": ["EV6", "EV9", "Niro", "Niro EV", "Optima Hybrid", "Sorento Hybrid", "Sportage Hybrid", "Soul EV"],
  },
  "Land Rover": {
    suv: ["Defender", "Discovery", "Discovery Sport", "Range Rover", "Range Rover Evoque", "Range Rover Sport", "Range Rover Velar"],
    "ev-hybrid": ["Range Rover PHEV", "Range Rover Sport PHEV"],
  },
  Lexus: {
    suv: ["GX", "LX", "NX", "RX", "TX", "UX"],
    sedan: ["ES", "GS", "IS", "LS"],
    coupe: ["LC", "RC"],
    convertible: ["LC Convertible", "IS Convertible"],
    "ev-hybrid": ["ES Hybrid", "NX Hybrid", "RX Hybrid", "RZ", "UX Hybrid"],
  },
  Lincoln: { suv: ["Aviator", "Corsair", "MKC", "MKT", "MKX", "Nautilus", "Navigator"], sedan: ["Continental", "MKS", "MKZ"], "ev-hybrid": ["Aviator Grand Touring", "Corsair Grand Touring", "MKZ Hybrid"] },
  Mazda: {
    suv: ["CX-3", "CX-30", "CX-5", "CX-50", "CX-70", "CX-90", "CX-9"],
    sedan: ["Mazda3", "Mazda6"],
    hatchback: ["Mazda2", "Mazda3 Sport"],
    convertible: ["MX-5 Miata"],
    wagon: ["Mazda5", "Mazda6 Wagon"],
    "ev-hybrid": ["CX-90 PHEV", "MX-30"],
  },
  "Mercedes-Benz": {
    suv: ["EQB", "G-Class", "GLA", "GLB", "GLC", "GLE", "GLS"],
    sedan: ["A-Class", "C-Class", "CLA", "E-Class", "S-Class"],
    coupe: ["C-Class Coupe", "CLS", "E-Class Coupe", "AMG GT"],
    convertible: ["C-Class Cabriolet", "E-Class Cabriolet", "SL"],
    wagon: ["C-Class Wagon", "E-Class Wagon"],
    hatchback: ["B-Class"],
    van: ["Metris", "Sprinter 1500", "Sprinter 2500", "Sprinter 3500"],
    "ev-hybrid": ["EQB", "EQE", "EQS", "GLC 350e", "GLE 450e"],
  },
  MINI: { hatchback: ["Cooper", "Cooper S", "John Cooper Works"], suv: ["Countryman", "Clubman"], convertible: ["Cooper Convertible"], wagon: ["Clubman"], "ev-hybrid": ["Cooper SE", "Countryman SE"] },
  Mitsubishi: { suv: ["Eclipse Cross", "Outlander", "Outlander Sport", "RVR"], sedan: ["Lancer"], hatchback: ["Mirage"], pickup: ["Triton", "L200"], "ev-hybrid": ["Outlander PHEV"] },
  Nissan: {
    suv: ["Armada", "Juke", "Kicks", "Murano", "Pathfinder", "Qashqai", "Rogue", "X-Trail"],
    sedan: ["Altima", "Maxima", "Sentra", "Versa"],
    pickup: ["Frontier", "Titan", "Titan XD"],
    hatchback: ["Versa Note", "Micra", "Leaf"],
    coupe: ["370Z", "Z"],
    van: ["NV200", "NV1500", "NV2500", "NV3500"],
    minivan: ["Quest"],
    "ev-hybrid": ["Ariya", "Leaf", "Rogue Hybrid"],
  },
  Porsche: {
    suv: ["Cayenne", "Macan"],
    sedan: ["Panamera", "Taycan"],
    coupe: ["718 Cayman", "911", "Cayman"],
    convertible: ["718 Boxster", "911 Cabriolet"],
    wagon: ["Taycan Cross Turismo", "Taycan Sport Turismo"],
    "ev-hybrid": ["Cayenne E-Hybrid", "Macan Electric", "Panamera E-Hybrid", "Taycan"],
  },
  Ram: { pickup: ["1500", "Dakota"], van: ["ProMaster 1500", "ProMaster 2500", "ProMaster 3500", "ProMaster City"], suv: ["Ramcharger"] },
  Rivian: { pickup: ["R1T"], suv: ["R1S"], van: ["EDV"], "ev-hybrid": ["R1S", "R1T"] },
  Subaru: {
    suv: ["Ascent", "Crosstrek", "Forester", "Outback", "Solterra", "Tribeca"],
    sedan: ["Impreza", "Legacy", "WRX"],
    hatchback: ["Impreza Hatchback", "Crosstrek"],
    coupe: ["BRZ"],
    wagon: ["Outback", "WRX Sportswagon", "Legacy Wagon"],
    "ev-hybrid": ["Crosstrek Hybrid", "Forester Hybrid", "Solterra"],
  },
  Tesla: { sedan: ["Model 3", "Model S"], suv: ["Model X", "Model Y"], pickup: ["Cybertruck"], hatchback: ["Model S"], "ev-hybrid": ["Cybertruck", "Model 3", "Model S", "Model X", "Model Y"] },
  Toyota: {
    suv: ["4Runner", "C-HR", "Corolla Cross", "Grand Highlander", "Highlander", "Land Cruiser", "RAV4", "Sequoia", "Venza"],
    sedan: ["Avalon", "Camry", "Corolla", "Yaris"],
    pickup: ["Hilux", "Hilux SR5", "Tacoma", "Tundra"],
    hatchback: ["Corolla Hatchback", "Matrix", "Prius", "Yaris Hatchback"],
    coupe: ["GR86", "GR Supra", "86"],
    minivan: ["Sienna"],
    van: ["Hiace", "Proace City"],
    "ev-hybrid": ["bZ4X", "Camry Hybrid", "Corolla Hybrid", "Corolla Cross Hybrid", "Highlander Hybrid", "Prius", "Prius Prime", "RAV4 Hybrid", "RAV4 Prime", "Sienna Hybrid", "Tundra Hybrid"],
  },
  Volkswagen: {
    suv: ["Atlas", "Atlas Cross Sport", "Taos", "Tiguan", "Touareg", "ID.4"],
    sedan: ["Arteon", "Jetta", "Passat"],
    hatchback: ["Beetle", "Golf", "GTI", "Golf R"],
    convertible: ["Beetle Convertible", "Eos"],
    wagon: ["Golf SportWagen", "Golf Alltrack", "Jetta SportWagen"],
    minivan: ["Routan"],
    van: ["Transporter", "ID.Buzz"],
    "ev-hybrid": ["e-Golf", "ID.4", "ID.Buzz"],
  },
  Volvo: {
    suv: ["XC40", "XC60", "XC90", "EX30", "EX90", "V60 Cross Country"],
    sedan: ["S60", "S90"],
    wagon: ["V60", "V90", "V90 Cross Country"],
    hatchback: ["C30"],
    "ev-hybrid": ["C40 Recharge", "EX30", "EX90", "XC40 Recharge", "XC60 Recharge", "XC90 Recharge"],
  },
};

const byName = (a: string, b: string) => a.localeCompare(b, undefined, { numeric: true });

/** Makes that have at least one model for the given body type (all makes when no type is chosen). */
export function getCarMakes(type?: string): string[] {
  return Object.keys(carCatalog)
    .filter((make) => !type || (carCatalog[make][type as CarTypeId]?.length ?? 0) > 0)
    .sort(byName);
}

/** Models for a make, filtered by body type (all of the make's models when no type is chosen). */
export function getCarModels(type: string | undefined, make: string): string[] {
  const entry = carCatalog[make];
  if (!entry) return [];
  const lists = type ? [entry[type as CarTypeId] ?? []] : Object.values(entry);
  return [...new Set(lists.flatMap((list) => [...(list ?? [])]))].sort(byName);
}

/** Types inside the commercial group: the existing categories, minus the one that now lives under Cars & Light Vehicles. */
export const commercialTypeOptions = categories.filter((category) => category.id !== "all" && category.id !== CARS_LIGHT_CATEGORY);

/** Commercial-group helpers: thin wrappers over the untouched truck/equipment catalog. */
export const commercialMakes = (category: CategoryId) => getVehicleMakes(category);
export const commercialModels = (category: CategoryId, make: string) => getVehicleModels(category, make);
