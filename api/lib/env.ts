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
  featuredListingPriceCents: Number(process.env.FEATURED_LISTING_PRICE_CENTS ?? 499),
  stripeSecretKey: process.env.STRIPE_SECRET_KEY ?? "",
  stripeWebhookSecret: process.env.STRIPE_WEBHOOK_SECRET ?? "",
};

if (!Number.isInteger(env.featuredListingPriceCents) || env.featuredListingPriceCents < 99 || env.featuredListingPriceCents > 1_000_000) {
  throw new Error("FEATURED_LISTING_PRICE_CENTS must be a whole number from 99 to 1000000.");
}
