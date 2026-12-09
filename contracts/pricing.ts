// Single source of truth for plan pricing, per country. Amounts are in cents of that country's currency.
// Used by the server (Stripe Checkout, which always decides the amount and currency itself) and the client (display text).
import { asCountry, type CountryCode } from "./regions";

export type { CountryCode };

/** One price table per country. The server picks the table from the stored listing's country (or, for dealer
 *  subscriptions, the validated `country` input); the client never sends an amount or a currency. */
export type CountryPricing = {
  currency: "cad" | "usd";
  currencyLabel: "CAD" | "USD";
  /** Prefix used where the country must be unambiguous, e.g. "C$29.90" / "US$29.90". */
  symbol: string;
  /** TRUE = the amounts below are not confirmed yet. The UI shows a visible "placeholder" notice while this is true. */
  placeholder: boolean;
  truckListingFeeCents: number;
  boostCents: { "boost-15": number; "boost-30": number; "boost-60": number };
  dealerUnlimitedCents: number;
  /** Dealer Unlimited billed yearly (same 7-day trial). */
  dealerUnlimitedYearlyCents: number;
  featuredDealerCents: number;
  /** One-week listing promotions (Standard / Banner / Premium), separate from the 15/30/60-day boosts. */
  promoCents: { standard: number; banner: number; premium: number };
  /** Featured business storefront (Parts & Services directory), monthly. */
  storefrontCents: number;
};

export const COUNTRY_PRICING: Record<CountryCode, CountryPricing> = {
  CA: {
    currency: "cad",
    currencyLabel: "CAD",
    symbol: "C$",
    placeholder: false,
    truckListingFeeCents: 2990, // C$29.90
    boostCents: { "boost-15": 5300, "boost-30": 8300, "boost-60": 11300 },
    dealerUnlimitedCents: 9900, // C$99.00. Featured Dealer is a SEPARATE Stripe product/price even though the amount matches.
    dealerUnlimitedYearlyCents: 118800, // C$1,188/year (12 × $99), 7-day trial
    featuredDealerCents: 9900,
    promoCents: { standard: 2900, banner: 2900, premium: 4900 }, // per week
    storefrontCents: 4900, // C$49/month
  },
  // TODO(pricing): PLACEHOLDER USD AMOUNTS. No US prices have been given yet, so these simply mirror the CAD numbers
  // one-for-one in USD. Confirm or replace every number below, then set placeholder to false (that also removes the
  // "placeholder" notice from the pricing section).
  US: {
    currency: "usd",
    currencyLabel: "USD",
    symbol: "US$",
    placeholder: true,
    truckListingFeeCents: 2990, // US$29.90 (placeholder)
    boostCents: { "boost-15": 5300, "boost-30": 8300, "boost-60": 11300 }, // placeholders
    dealerUnlimitedCents: 9900, // placeholder
    dealerUnlimitedYearlyCents: 118800, // placeholder
    featuredDealerCents: 9900, // placeholder
    promoCents: { standard: 2900, banner: 2900, premium: 4900 }, // placeholders
    storefrontCents: 4900, // placeholder
  },
};

export const getPricing = (country: CountryCode | string | null | undefined): CountryPricing => COUNTRY_PRICING[asCountry(country)];

/** "$29.90" (no currency prefix) for amounts shown under a currency label, or "C$29.90" / "US$29.90" with `prefixed`. */
export const formatMoney = (cents: number, country: CountryCode | string | null | undefined = "CA", prefixed = false) => {
  const text = (cents / 100).toLocaleString("en-CA", { minimumFractionDigits: cents % 100 ? 2 : 0, maximumFractionDigits: 2 });
  return `${prefixed ? getPricing(country).symbol : "$"}${text}`;
};

export const BOOST_PLANS = {
  "boost-15": { days: 15, label: "15-day boost" },
  "boost-30": { days: 30, label: "30-day boost" },
  "boost-60": { days: 60, label: "60-day boost" },
} as const;

export type BoostPlanId = keyof typeof BOOST_PLANS;
export const boostPlanIds = Object.keys(BOOST_PLANS) as [BoostPlanId, ...BoostPlanId[]];

// How long a listing stays live after the owner activates it (all listing types).
export const LISTING_DURATION_DAYS = 30;

// Commercial Trucks private sellers pay this one-time fee per listing (Stripe Checkout, mode "payment",
// metadata.kind = "truck-listing-fee"; amount/currency come from COUNTRY_PRICING). Cars & Light Vehicles are free. Active Dealer Unlimited members pay no per-listing fee.
// The server decides whether the fee applies (from the stored vehicleGroup and the seller's subscription), never the client.
export const TRUCK_LISTING_FEE = {
  kind: "truck-listing-fee",
  days: LISTING_DURATION_DAYS,
  label: "Commercial truck listing",
} as const;

export type ListingFeeStatus = "not-required" | "due" | "paid";

export type BillingInterval = "month" | "year";
export const billingIntervals = ["month", "year"] as const;

export const DEALER_PLAN = {
  key: "dealer-unlimited",
  name: "Dealer Unlimited",
  interval: "month",
  // A yearly option is also offered (dealerUnlimitedYearlyCents, same trial).
  intervals: billingIntervals,
  trialDays: 7,
  featuredBoostsPerMonth: 10,
  // Included with the plan: a basic dealer page (logo, inventory showcase, contact info).
  includesDealerPage: true,
} as const;

export const FEATURED_DEALER_PLAN = {
  key: "featured-dealer",
  name: "Featured Dealer",
  interval: "month",
  trialDays: 0,
} as const;

// Featured business storefront: a profile in the Parts & Services directory (tire shops, parts stores, repair shops...).
// Recurring monthly, no trial. The profile is publicly listed only while this subscription is live.
export const STOREFRONT_PLAN = {
  key: "business-storefront",
  name: "Featured Business Storefront",
  interval: "month",
  trialDays: 0,
} as const;

// One-week listing promotions (Stripe Checkout mode "payment", metadata.kind "promo"). These are separate from the
// 15/30/60-day boosts above, which stay unchanged. Each purchase runs for PROMO_DAYS and stacks on a running promotion.
//   standard: Featured badge + top of search results
//   banner:   the listing scrolls in the front-page "featured" banner
//   premium:  both of the above
export const PROMO_DAYS = 7;
export const PROMO_PLANS = {
  standard: { label: "Standard promo", featured: true, banner: false },
  banner: { label: "Banner promo", featured: false, banner: true },
  premium: { label: "Premium promo", featured: true, banner: true },
} as const;
export type PromoTier = keyof typeof PROMO_PLANS;
export const promoTiers = Object.keys(PROMO_PLANS) as [PromoTier, ...PromoTier[]];

export type SubscriptionKind = "dealer-unlimited" | "featured-dealer" | "business-storefront";
export const ACTIVE_SUBSCRIPTION_STATUSES = ["trialing", "active", "past_due"] as const;

