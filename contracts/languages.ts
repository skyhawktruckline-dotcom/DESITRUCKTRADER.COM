// Language offers for each marketplace country, and the India state → language map.
// Edit this file to change which languages a country or Indian state shows.
// UI strings for these languages live in src/i18n. Missing keys fall back to English.
import { IN_REGIONS, type MarketCountry } from "./markets";

export const langCodes = [
  "en", "fr", "de", "es", "ar",
  "hi", "pa", "gu", "mr", "ta", "kn", "ml", "bn", "te", "or", "as", "ur", "kok", "ne",
] as const;
export type LangCode = (typeof langCodes)[number];

export const LANGUAGE_NAMES: Record<LangCode, string> = {
  en: "English",
  fr: "Français",
  de: "Deutsch",
  es: "Español",
  ar: "العربية",
  hi: "हिन्दी",
  pa: "ਪੰਜਾਬੀ",
  gu: "ગુજરાતી",
  mr: "मराठी",
  ta: "தமிழ்",
  kn: "ಕನ್ನಡ",
  ml: "മലയാളം",
  bn: "বাংলা",
  te: "తెలుగు",
  or: "ଓଡ଼ିଆ",
  as: "অসমীয়া",
  ur: "اردو",
  kok: "कोंकणी",
  ne: "नेपाली",
};

/** Right-to-left languages. Urdu uses the Arabic script and is RTL as well. */
export const RTL_LANGS: ReadonlySet<LangCode> = new Set(["ar", "ur"]);

/**
 * Extra language for an Indian state or union territory, besides English, Punjabi
 * and Hindi, which India always offers first. `null` means no further language
 * (Hindi-belt states, and states whose official language is already one of those three).
 *
 * Codes match contracts/markets.ts IN_REGIONS.
 * States without a bundled translation (Manipuri, Khasi, Mizo, and similar) use null
 * so the selector does not advertise a language the interface cannot switch into.
 */
export const INDIA_STATE_LANGUAGE: Record<string, LangCode | null> = {
  AP: "te", // Andhra Pradesh — Telugu
  AR: null, // Arunachal Pradesh — English is official; Hindi is already listed
  AS: "as", // Assam — Assamese
  BR: null, // Bihar — Hindi
  CG: null, // Chhattisgarh — Hindi
  GA: "kok", // Goa — Konkani
  GJ: "gu", // Gujarat — Gujarati
  HR: null, // Haryana — Hindi
  HP: null, // Himachal Pradesh — Hindi
  JH: null, // Jharkhand — Hindi
  KA: "kn", // Karnataka — Kannada
  KL: "ml", // Kerala — Malayalam
  MP: null, // Madhya Pradesh — Hindi
  MH: "mr", // Maharashtra — Marathi
  MN: null, // Manipur — Meitei is not bundled; English + Hindi
  ML: null, // Meghalaya — English / Khasi / Garo; English + Hindi
  MZ: null, // Mizoram — Mizo is not bundled; English + Hindi
  NL: null, // Nagaland — English
  OD: "or", // Odisha — Odia
  PB: "pa", // Punjab — Punjabi (Gurmukhi)
  RJ: null, // Rajasthan — Hindi
  SK: "ne", // Sikkim — Nepali
  TN: "ta", // Tamil Nadu — Tamil
  TS: "te", // Telangana — Telugu
  TR: "bn", // Tripura — Bengali
  UP: null, // Uttar Pradesh — Hindi
  UT: null, // Uttarakhand — Hindi
  WB: "bn", // West Bengal — Bengali
  AN: null, // Andaman and Nicobar Islands
  CH: "pa", // Chandigarh — Punjabi
  DH: "gu", // Dadra and Nagar Haveli and Daman and Diu — Gujarati
  DL: null, // Delhi — Hindi
  JK: "ur", // Jammu and Kashmir — Urdu
  LA: null, // Ladakh — Hindi and English
  LD: "ml", // Lakshadweep — Malayalam
  PY: "ta", // Puducherry — Tamil
};

const COUNTRY_LANGUAGES: Record<Exclude<MarketCountry, "IN">, readonly LangCode[]> = {
  CA: ["en", "fr"],
  US: ["en"],
  GB: ["en"],
  IE: ["en"],
  FR: ["en", "fr"],
  BE: ["en", "fr", "de"],
  LU: ["en", "fr", "de"],
  DE: ["en", "de"],
  AT: ["en", "de"],
  ES: ["en", "es"],
  AE: ["en", "ar"],
  BG: ["en"],
  HR: ["en"],
  CY: ["en"],
  CZ: ["en"],
  DK: ["en"],
  EE: ["en"],
  FI: ["en"],
  GR: ["en"],
  HU: ["en"],
  IT: ["en"],
  LV: ["en"],
  LT: ["en"],
  MT: ["en"],
  NL: ["en"],
  PL: ["en"],
  PT: ["en"],
  RO: ["en"],
  SK: ["en"],
  SI: ["en"],
  SE: ["en"],
  // English, then Punjabi and Hindi (added for every market). Māori (mi) is official in
  // New Zealand, but the interface only ships a language when a full string pack exists.
  AU: ["en"],
  NZ: ["en"],
};

const uniq = (codes: Array<LangCode | null | undefined>): LangCode[] => {
  const seen = new Set<LangCode>();
  const out: LangCode[] = [];
  for (const code of codes) {
    if (!code || seen.has(code)) continue;
    seen.add(code);
    out.push(code);
  }
  return out;
};

/** English, then Punjabi, then Hindi. India's primary menu, and added on every other market. */
export const INDIA_PRIMARY_LANGS: readonly LangCode[] = ["en", "pa", "hi"];

export const isLangCode = (value: string): value is LangCode => (langCodes as readonly string[]).includes(value);

/**
 * Languages offered for the browse country.
 * India: English, Punjabi and Hindi first, then that state's language when it has another one.
 * Every other market keeps its own list (English and the local language first) and then Punjabi and Hindi.
 * "ALL" offers the languages named for the target markets so a visitor can still switch.
 * The visitor's saved language is never changed here.
 */
export function languagesFor(country: MarketCountry | "ALL", region?: string | null): LangCode[] {
  if (country === "ALL") return ["en", "fr", "de", "es", "hi", "pa", "ar"];
  if (country === "IN") {
    const extra = region ? INDIA_STATE_LANGUAGE[region.toUpperCase()] ?? null : null;
    return uniq(["en", "pa", "hi", extra]);
  }
  return uniq([...(COUNTRY_LANGUAGES[country] ?? ["en"]), "pa", "hi"]);
}

/**
 * Split for the language control.
 * India shows English, Punjabi and Hindi as the primary buttons. A state language
 * that is not already one of those three follows under "More languages".
 * Other countries show one list: their own languages first, then Punjabi and Hindi.
 */
export function languageChoices(
  country: MarketCountry | "ALL",
  region?: string | null,
): { primary: LangCode[]; more: LangCode[] } {
  const offered = languagesFor(country, region);
  if (country !== "IN") return { primary: offered, more: [] };
  const primary = INDIA_PRIMARY_LANGS.filter((code) => offered.includes(code));
  const more = offered.filter((code) => !INDIA_PRIMARY_LANGS.includes(code));
  return { primary, more };
}

/**
 * Language to render. The saved choice wins when that market offers it.
 * Choosing India does not switch anyone to Punjabi; an empty or unknown value stays English.
 */
export function resolveUiLanguage(
  stored: string | null | undefined,
  country: MarketCountry | "ALL",
  region?: string | null,
): LangCode {
  if (stored && isLangCode(stored) && languagesFor(country, region).includes(stored)) return stored;
  return "en";
}

/** Every Indian region in the market list has an entry in the state-language map. */
export const indiaLanguageMapCoversRegions = (): boolean =>
  IN_REGIONS.every((region) => Object.prototype.hasOwnProperty.call(INDIA_STATE_LANGUAGE, region.code));
