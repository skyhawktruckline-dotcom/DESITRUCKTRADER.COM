import "dotenv/config";

function required(name: string): string {
  const value = process.env[name];
  if (!value) throw new Error(`Missing required environment variable: ${name}`);
  return value;
}

const nodeEnv = process.env.NODE_ENV ?? "development";

export const env = {
  isProduction: nodeEnv === "production",
  databaseUrl: required("DATABASE_URL"),
  sessionSecret: required("SESSION_SECRET"),
  appUrl: (process.env.APP_URL ?? "http://localhost:3000").replace(/\/$/, ""),
  uploadDir: process.env.UPLOAD_DIR ?? "./data/uploads",
  adminRegistrationCode: process.env.ADMIN_REGISTRATION_CODE ?? "",
  seedSamples: process.env.SEED_SAMPLE_LISTINGS === "true",
  adminEmails: (process.env.ADMIN_EMAILS ?? "")
    .split(",")
    .map((email) => email.trim().toLowerCase())
    .filter(Boolean),
  // Optional: existing Stripe Prices (price_...) instead of the inline prices from contracts/pricing.ts, one per country.
  // Canada (CAD): STRIPE_PRICE_DEALER_UNLIMITED / STRIPE_PRICE_FEATURED_DEALER. United States (USD): the *_US variants.
  // Each Price must be recurring monthly in that country's currency (trial days are still applied by the app).
  stripePrices: {
    CA: {
      dealerUnlimited: process.env.STRIPE_PRICE_DEALER_UNLIMITED ?? "",
      dealerUnlimitedYearly: process.env.STRIPE_PRICE_DEALER_UNLIMITED_YEARLY ?? "",
      featuredDealer: process.env.STRIPE_PRICE_FEATURED_DEALER ?? "",
      storefront: process.env.STRIPE_PRICE_STOREFRONT ?? "",
    },
    US: {
      dealerUnlimited: process.env.STRIPE_PRICE_DEALER_UNLIMITED_US ?? "",
      dealerUnlimitedYearly: process.env.STRIPE_PRICE_DEALER_UNLIMITED_YEARLY_US ?? "",
      featuredDealer: process.env.STRIPE_PRICE_FEATURED_DEALER_US ?? "",
      storefront: process.env.STRIPE_PRICE_STOREFRONT_US ?? "",
    },
  },
  stripeSecretKey: process.env.STRIPE_SECRET_KEY ?? "",
  stripeWebhookSecret: process.env.STRIPE_WEBHOOK_SECRET ?? "",
};

