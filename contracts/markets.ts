// Marketplace countries, regions and seller defaults.
// Billing (Stripe) stays on contracts/regions.ts CountryCode "CA" | "US" only.
// Region codes are marketplace codes (often ISO 3166-2), up to 8 characters.
import { CA_REGIONS, US_REGIONS, type Region } from "./regions";

export type { Region };

export const currencyCodes = ["CAD", "USD", "GBP", "EUR", "INR", "AED", "NZD", "AUD"] as const;
export type CurrencyCode = (typeof currencyCodes)[number];

export const marketCountryCodes = [
  "CA", "US", "GB",
  "AT", "BE", "BG", "HR", "CY", "CZ", "DK", "EE", "FI", "FR", "DE", "GR", "HU", "IE", "IT", "LV", "LT", "LU", "MT", "NL", "PL", "PT", "RO", "SK", "SI", "ES", "SE",
  "IN", "AE", "AU", "NZ",
] as const;
export type MarketCountry = (typeof marketCountryCodes)[number];
export type BrowseCountry = MarketCountry | "ALL";

export type Market = {
  code: MarketCountry;
  name: string;
  /** Optgroup key. Translated in the UI. */
  group: "na" | "uk" | "eu" | "in" | "gulf" | "anz";
  regionLabel: string;
  /** Currency suggested when a seller creates a listing. They can still pick any supported currency. */
  currency: CurrencyCode;
  /** Suggested steering position for a new listing. Existing rows default to LHD in the database. */
  drive: "LHD" | "RHD";
  /** Suggested odometer unit for a new listing. Existing rows default to km. */
  distance: "km" | "mi";
  /** State / province / nation is required on the listing form. */
  regionRequired: boolean;
};

const eu = (code: MarketCountry, name: string, drive: "LHD" | "RHD" = "LHD"): Market => ({
  code, name, group: "eu", regionLabel: "Region", currency: "EUR", drive, distance: "km", regionRequired: false,
});

export const MARKETS: Market[] = [
  { code: "CA", name: "Canada", group: "na", regionLabel: "Province / territory", currency: "CAD", drive: "LHD", distance: "km", regionRequired: true },
  { code: "US", name: "United States", group: "na", regionLabel: "State", currency: "USD", drive: "LHD", distance: "mi", regionRequired: true },
  { code: "GB", name: "United Kingdom", group: "uk", regionLabel: "Nation", currency: "GBP", drive: "RHD", distance: "mi", regionRequired: true },
  eu("AT", "Austria"),
  eu("BE", "Belgium"),
  eu("BG", "Bulgaria"),
  eu("HR", "Croatia"),
  eu("CY", "Cyprus", "RHD"),
  eu("CZ", "Czechia"),
  eu("DK", "Denmark"),
  eu("EE", "Estonia"),
  eu("FI", "Finland"),
  eu("FR", "France"),
  eu("DE", "Germany"),
  eu("GR", "Greece"),
  eu("HU", "Hungary"),
  eu("IE", "Ireland", "RHD"),
  eu("IT", "Italy"),
  eu("LV", "Latvia"),
  eu("LT", "Lithuania"),
  eu("LU", "Luxembourg"),
  eu("MT", "Malta", "RHD"),
  eu("NL", "Netherlands"),
  eu("PL", "Poland"),
  eu("PT", "Portugal"),
  eu("RO", "Romania"),
  eu("SK", "Slovakia"),
  eu("SI", "Slovenia"),
  eu("ES", "Spain"),
  eu("SE", "Sweden"),
  { code: "IN", name: "India", group: "in", regionLabel: "State / territory", currency: "INR", drive: "RHD", distance: "km", regionRequired: true },
  { code: "AE", name: "United Arab Emirates", group: "gulf", regionLabel: "Emirate", currency: "AED", drive: "LHD", distance: "km", regionRequired: true },
  { code: "AU", name: "Australia", group: "anz", regionLabel: "State / territory", currency: "AUD", drive: "RHD", distance: "km", regionRequired: true },
  { code: "NZ", name: "New Zealand", group: "anz", regionLabel: "Region", currency: "NZD", drive: "RHD", distance: "km", regionRequired: true },
];

const MARKET_BY_CODE: Record<string, Market> = Object.fromEntries(MARKETS.map((market) => [market.code, market]));

export const IN_REGIONS: Region[] = [
  { code: "AP", name: "Andhra Pradesh" },
  { code: "AR", name: "Arunachal Pradesh" },
  { code: "AS", name: "Assam" },
  { code: "BR", name: "Bihar" },
  { code: "CG", name: "Chhattisgarh" },
  { code: "GA", name: "Goa" },
  { code: "GJ", name: "Gujarat" },
  { code: "HR", name: "Haryana" },
  { code: "HP", name: "Himachal Pradesh" },
  { code: "JH", name: "Jharkhand" },
  { code: "KA", name: "Karnataka" },
  { code: "KL", name: "Kerala" },
  { code: "MP", name: "Madhya Pradesh" },
  { code: "MH", name: "Maharashtra" },
  { code: "MN", name: "Manipur" },
  { code: "ML", name: "Meghalaya" },
  { code: "MZ", name: "Mizoram" },
  { code: "NL", name: "Nagaland" },
  { code: "OD", name: "Odisha" },
  { code: "PB", name: "Punjab" },
  { code: "RJ", name: "Rajasthan" },
  { code: "SK", name: "Sikkim" },
  { code: "TN", name: "Tamil Nadu" },
  { code: "TS", name: "Telangana" },
  { code: "TR", name: "Tripura" },
  { code: "UP", name: "Uttar Pradesh" },
  { code: "UT", name: "Uttarakhand" },
  { code: "WB", name: "West Bengal" },
  { code: "AN", name: "Andaman and Nicobar Islands" },
  { code: "CH", name: "Chandigarh" },
  { code: "DH", name: "Dadra and Nagar Haveli and Daman and Diu" },
  { code: "DL", name: "Delhi" },
  { code: "JK", name: "Jammu and Kashmir" },
  { code: "LA", name: "Ladakh" },
  { code: "LD", name: "Lakshadweep" },
  { code: "PY", name: "Puducherry" },
];

export const GB_REGIONS: Region[] = [
  { code: "ENG", name: "England" },
  { code: "SCT", name: "Scotland" },
  { code: "WLS", name: "Wales" },
  { code: "NIR", name: "Northern Ireland" },
];

/** Australia: six states and two territories. */
export const AU_REGIONS: Region[] = [
  { code: "NSW", name: "New South Wales" },
  { code: "VIC", name: "Victoria" },
  { code: "QLD", name: "Queensland" },
  { code: "WA", name: "Western Australia" },
  { code: "SA", name: "South Australia" },
  { code: "TAS", name: "Tasmania" },
  { code: "ACT", name: "Australian Capital Territory" },
  { code: "NT", name: "Northern Territory" },
];

/** New Zealand: the 16 regions. */
export const NZ_REGIONS: Region[] = [
  { code: "NTL", name: "Northland" },
  { code: "AUK", name: "Auckland" },
  { code: "WKO", name: "Waikato" },
  { code: "BOP", name: "Bay of Plenty" },
  { code: "GIS", name: "Gisborne" },
  { code: "HKB", name: "Hawke's Bay" },
  { code: "TKI", name: "Taranaki" },
  { code: "MWT", name: "Manawatū-Whanganui" },
  { code: "WGN", name: "Wellington" },
  { code: "TAS", name: "Tasman" },
  { code: "NSN", name: "Nelson" },
  { code: "MBH", name: "Marlborough" },
  { code: "WTC", name: "West Coast" },
  { code: "CAN", name: "Canterbury" },
  { code: "OTA", name: "Otago" },
  { code: "STL", name: "Southland" },
];

export const AE_REGIONS: Region[] = [
  { code: "DU", name: "Dubai" },
  { code: "AZ", name: "Abu Dhabi" },
  { code: "SH", name: "Sharjah" },
  { code: "AJ", name: "Ajman" },
  { code: "UQ", name: "Umm Al Quwain" },
  { code: "RK", name: "Ras Al Khaimah" },
  { code: "FU", name: "Fujairah" },
];

const r = (code: string, name: string): Region => ({ code, name });

const EXTRA_REGIONS: Record<string, Region[]> = {
  GB: GB_REGIONS,
  AE: AE_REGIONS,
  IN: IN_REGIONS,
  AU: AU_REGIONS,
  NZ: NZ_REGIONS,
  AT: [r("W", "Vienna"), r("N", "Lower Austria"), r("O", "Upper Austria"), r("ST", "Styria"), r("T", "Tyrol"), r("S", "Salzburg"), r("K", "Carinthia"), r("V", "Vorarlberg"), r("B", "Burgenland")],
  BE: [r("BRU", "Brussels"), r("VLG", "Flanders"), r("WAL", "Wallonia")],
  BG: [r("SOF", "Sofia"), r("VAR", "Varna"), r("PLO", "Plovdiv")],
  HR: [r("ZAG", "Zagreb"), r("SPL", "Split"), r("RIJ", "Rijeka")],
  CY: [r("NIC", "Nicosia"), r("LIM", "Limassol"), r("LAR", "Larnaca")],
  CZ: [r("PRG", "Prague"), r("BRN", "Brno"), r("OST", "Ostrava")],
  DK: [r("CPH", "Copenhagen"), r("AAR", "Aarhus"), r("ODE", "Odense")],
  EE: [r("TLL", "Tallinn"), r("TAR", "Tartu")],
  FI: [r("HEL", "Helsinki"), r("TMP", "Tampere"), r("TKU", "Turku")],
  FR: [r("IDF", "Île-de-France"), r("ARA", "Auvergne-Rhône-Alpes"), r("BFC", "Bourgogne-Franche-Comté"), r("BRE", "Brittany"), r("CVL", "Centre-Val de Loire"), r("COR", "Corsica"), r("GES", "Grand Est"), r("HDF", "Hauts-de-France"), r("NOR", "Normandy"), r("NAQ", "Nouvelle-Aquitaine"), r("OCC", "Occitanie"), r("PDL", "Pays de la Loire"), r("PAC", "Provence-Alpes-Côte d'Azur")],
  DE: [r("BW", "Baden-Württemberg"), r("BY", "Bavaria"), r("BE", "Berlin"), r("BB", "Brandenburg"), r("HB", "Bremen"), r("HH", "Hamburg"), r("HE", "Hesse"), r("MV", "Mecklenburg-Vorpommern"), r("NI", "Lower Saxony"), r("NW", "North Rhine-Westphalia"), r("RP", "Rhineland-Palatinate"), r("SL", "Saarland"), r("SN", "Saxony"), r("ST", "Saxony-Anhalt"), r("SH", "Schleswig-Holstein"), r("TH", "Thuringia")],
  GR: [r("ATH", "Athens"), r("THE", "Thessaloniki"), r("CRE", "Crete")],
  HU: [r("BUD", "Budapest"), r("DEB", "Debrecen"), r("SZE", "Szeged")],
  IE: [r("L", "Leinster"), r("M", "Munster"), r("C", "Connacht"), r("U", "Ulster")],
  IT: [r("LOM", "Lombardy"), r("LAZ", "Lazio"), r("CAM", "Campania"), r("VEN", "Veneto"), r("SIC", "Sicily"), r("EMR", "Emilia-Romagna"), r("PIE", "Piedmont"), r("TOS", "Tuscany"), r("PUG", "Apulia"), r("SAR", "Sardinia")],
  LV: [r("RIX", "Riga"), r("DGV", "Daugavpils")],
  LT: [r("VNO", "Vilnius"), r("KUN", "Kaunas"), r("KLP", "Klaipėda")],
  LU: [r("LUX", "Luxembourg")],
  MT: [r("MLA", "Valletta"), r("GOZ", "Gozo")],
  NL: [r("NH", "North Holland"), r("ZH", "South Holland"), r("UT", "Utrecht"), r("NB", "North Brabant"), r("GE", "Gelderland"), r("LI", "Limburg"), r("OV", "Overijssel"), r("GR", "Groningen"), r("FR", "Friesland"), r("DR", "Drenthe"), r("FL", "Flevoland"), r("ZE", "Zeeland")],
  PL: [r("MZ", "Masovian"), r("MA", "Lesser Poland"), r("SL", "Silesian"), r("WP", "Greater Poland"), r("DS", "Lower Silesian"), r("PM", "Pomeranian"), r("LD", "Łódź"), r("LB", "Lubusz")],
  PT: [r("LIS", "Lisbon"), r("NOR", "Norte"), r("CEN", "Centro"), r("ALG", "Algarve"), r("MAD", "Madeira"), r("AZO", "Azores")],
  RO: [r("BUH", "Bucharest"), r("CLJ", "Cluj-Napoca"), r("TMS", "Timișoara")],
  SK: [r("BTS", "Bratislava"), r("KSC", "Košice")],
  SI: [r("LJU", "Ljubljana"), r("MBX", "Maribor")],
  ES: [r("MD", "Madrid"), r("CT", "Catalonia"), r("AN", "Andalusia"), r("VC", "Valencian Community"), r("PV", "Basque Country"), r("GA", "Galicia"), r("CN", "Canary Islands"), r("IB", "Balearic Islands")],
  SE: [r("STO", "Stockholm"), r("GOT", "Västra Götaland"), r("SKA", "Skåne")],
};

/** Flag shown beside the country name in the header and filters. */
export const MARKET_FLAGS: Record<MarketCountry, string> = {
  CA: "🇨🇦", US: "🇺🇸", GB: "🇬🇧",
  AT: "🇦🇹", BE: "🇧🇪", BG: "🇧🇬", HR: "🇭🇷", CY: "🇨🇾", CZ: "🇨🇿", DK: "🇩🇰", EE: "🇪🇪", FI: "🇫🇮", FR: "🇫🇷", DE: "🇩🇪", GR: "🇬🇷", HU: "🇭🇺", IE: "🇮🇪", IT: "🇮🇹", LV: "🇱🇻", LT: "🇱🇹", LU: "🇱🇺", MT: "🇲🇹", NL: "🇳🇱", PL: "🇵🇱", PT: "🇵🇹", RO: "🇷🇴", SK: "🇸🇰", SI: "🇸🇮", ES: "🇪🇸", SE: "🇸🇪",
  IN: "🇮🇳", AE: "🇦🇪", AU: "🇦🇺", NZ: "🇳🇿",
};

export const marketOptionLabel = (market: { code: MarketCountry; name: string }): string =>
  `${MARKET_FLAGS[market.code]} ${market.name}`;

/** Countries with a short "before you buy" note. Informational only. */
export const buyerCheckCountry = (country: string | null | undefined): "NZ" | "AU" | "IE" | null => {
  const code = String(country ?? "").trim().toUpperCase();
  if (code === "NZ" || code === "AU" || code === "IE") return code;
  return null;
};

export const isCurrency = (value: string): value is CurrencyCode => (currencyCodes as readonly string[]).includes(value);
export const isMarketCountry = (value: string): value is MarketCountry => (marketCountryCodes as readonly string[]).includes(value);

/** Unknown values become Canada so older links and empty fields keep working. "UK" is accepted as the United Kingdom. */
export const asMarketCountry = (value: unknown): MarketCountry => {
  const code = String(value ?? "").trim().toUpperCase();
  if (code === "UK") return "GB";
  return isMarketCountry(code) ? code : "CA";
};

export const asBrowseCountry = (value: unknown): BrowseCountry => {
  const code = String(value ?? "").trim().toUpperCase();
  if (code === "ALL") return "ALL";
  if (!code) return "CA";
  return asMarketCountry(code);
};

export const marketByCode = (country: string | null | undefined): Market => MARKET_BY_CODE[asMarketCountry(country)] ?? MARKETS[0];
export const marketCountryName = (country: string | null | undefined): string => marketByCode(country).name;
export const currencyForCountry = (country: string | null | undefined): CurrencyCode => marketByCode(country).currency;
export const driveForCountry = (country: string | null | undefined): "LHD" | "RHD" => marketByCode(country).drive;
export const distanceForCountry = (country: string | null | undefined): "km" | "mi" => marketByCode(country).distance;
export const regionRequired = (country: string | null | undefined): boolean => marketByCode(country).regionRequired;
export const regionLabelForMarket = (country: string | null | undefined): string => marketByCode(country).regionLabel;

export const regionsForMarket = (country: string | null | undefined): Region[] => {
  const code = asMarketCountry(country);
  if (code === "US") return US_REGIONS;
  if (code === "CA") return CA_REGIONS;
  return EXTRA_REGIONS[code] ?? [];
};

export const isValidMarketRegion = (country: string | null | undefined, region: string | null | undefined): boolean => {
  if (!region) return !regionRequired(country);
  return regionsForMarket(country).some((item) => item.code === region.toUpperCase());
};

export const marketRegionName = (country: string | null | undefined, region?: string | null): string => {
  if (!region) return "";
  return regionsForMarket(country).find((item) => item.code === region.toUpperCase())?.name ?? region;
};

export function formatListingPlace(listing: { city?: string | null; location?: string | null; country?: string | null; region?: string | null }): string {
  const country = asMarketCountry(listing.country ?? "CA");
  const fromLocation = (listing.location ?? "").split(",")[0]?.trim() ?? "";
  const city = (listing.city ?? "").trim() || fromLocation;
  const region = marketRegionName(country, listing.region);
  const countryName = marketCountryName(country);
  const parts = [city, region, countryName].filter((part, index, all) => part && all.findIndex((item) => item.toLowerCase() === part.toLowerCase()) === index);
  return parts.join(", ") || listing.location || countryName;
}
