// Seller listing currencies and approximate buyer conversions.
// Rates are units of that currency for 1 Canadian dollar.
// USD, GBP, EUR, INR, NZD and AUD are a static snapshot of Frankfurter (ECB) on 2026-12-09.
// AED is not published by the ECB; it is derived from the UAE dirham's peg of 3.6725 per 1 USD.
// Live refresh uses the same no-key Frankfurter endpoint and falls back to this table.
import { currencyCodes, currencyForCountry, isCurrency, type CurrencyCode } from "./markets";

export type { CurrencyCode };
export { currencyCodes, isCurrency };

export const RATE_AS_OF = "2026-12-09";
export const RATE_SOURCE = "Frankfurter (ECB) for USD, GBP, EUR, INR, NZD and AUD; AED from the USD peg. Approximate only.";

export const STATIC_RATES_PER_CAD: Record<CurrencyCode, number> = {
  CAD: 1,
  USD: 0.70234,
  GBP: 0.53831,
  EUR: 0.64554,
  INR: 64.967,
  AED: 2.57934,
  NZD: 1.2935,
  AUD: 1.0656,
};

const USD_AED_PEG = 3.6725;

export function convertCurrency(amount: number, from: CurrencyCode, to: CurrencyCode, rates: Record<CurrencyCode, number> = STATIC_RATES_PER_CAD): number {
  if (!Number.isFinite(amount)) return 0;
  if (from === to) return amount;
  const fromRate = rates[from];
  const toRate = rates[to];
  if (!fromRate || !toRate) return amount;
  return (amount / fromRate) * toRate;
}

const MONEY_LOCALE: Record<CurrencyCode, string> = {
  CAD: "en-CA",
  USD: "en-US",
  GBP: "en-GB",
  EUR: "en-IE",
  INR: "en-IN",
  AED: "en-AE",
  NZD: "en-NZ",
  AUD: "en-AU",
};

export function formatMoneyAmount(amount: number, currency: CurrencyCode, maximumFractionDigits = 0): string {
  return new Intl.NumberFormat(MONEY_LOCALE[currency], {
    style: "currency",
    currency,
    maximumFractionDigits,
    minimumFractionDigits: 0,
  }).format(amount);
}

/** Prefer an explicit listing currency. Otherwise use the country's usual currency. Unknown values become CAD. */
export function resolveCurrency(input: { currency?: string | null; country?: string | null } | string | null | undefined): CurrencyCode {
  if (typeof input === "string" || input == null) {
    const code = String(input ?? "").trim().toUpperCase();
    if (isCurrency(code)) return code;
    return currencyForCountry(code || "CA");
  }
  const code = String(input.currency ?? "").trim().toUpperCase();
  if (isCurrency(code)) return code;
  return currencyForCountry(input.country);
}

let activeRates: Record<CurrencyCode, number> = { ...STATIC_RATES_PER_CAD };

export function getActiveRates(): Record<CurrencyCode, number> {
  return activeRates;
}

/** Best-effort refresh. Never throws. AED stays on the peg. Static rates remain if the request fails. */
export async function refreshRates(fetchImpl: typeof fetch = fetch): Promise<Record<CurrencyCode, number>> {
  try {
    const response = await fetchImpl("https://api.frankfurter.dev/v1/latest?base=CAD&symbols=USD,GBP,EUR,INR,NZD,AUD");
    if (!response.ok) return activeRates;
    const body = await response.json() as { rates?: Partial<Record<CurrencyCode, number>> };
    const rates = body.rates ?? {};
    const usd = typeof rates.USD === "number" ? rates.USD : STATIC_RATES_PER_CAD.USD;
    activeRates = {
      ...STATIC_RATES_PER_CAD,
      USD: usd,
      GBP: typeof rates.GBP === "number" ? rates.GBP : STATIC_RATES_PER_CAD.GBP,
      EUR: typeof rates.EUR === "number" ? rates.EUR : STATIC_RATES_PER_CAD.EUR,
      INR: typeof rates.INR === "number" ? rates.INR : STATIC_RATES_PER_CAD.INR,
      NZD: typeof rates.NZD === "number" ? rates.NZD : STATIC_RATES_PER_CAD.NZD,
      AUD: typeof rates.AUD === "number" ? rates.AUD : STATIC_RATES_PER_CAD.AUD,
      AED: Math.round(usd * USD_AED_PEG * 100000) / 100000,
      CAD: 1,
    };
  } catch {
    // Keep the static table.
  }
  return activeRates;
}
