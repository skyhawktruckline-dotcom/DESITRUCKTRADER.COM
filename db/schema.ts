import {
  mysqlTable,
  mysqlEnum,
  serial,
  varchar,
  text,
  timestamp,
  bigint,
  int,
  boolean,
  uniqueIndex,
  index,
} from "drizzle-orm/mysql-core";

export const users = mysqlTable("users", {
  id: serial("id").primaryKey(),
  name: varchar("name", { length: 255 }).notNull(),
  email: varchar("email", { length: 320 }).notNull().unique(),
  passwordHash: varchar("passwordHash", { length: 255 }).notNull(),
  role: mysqlEnum("role", ["user", "admin"]).default("user").notNull(),
  createdAt: timestamp("createdAt").defaultNow().notNull(),
  updatedAt: timestamp("updatedAt")
    .defaultNow()
    .notNull()
    .$onUpdate(() => new Date()),
  lastSignInAt: timestamp("lastSignInAt").defaultNow().notNull(),
  // Set when a password is reset. Session cookies issued before this moment are rejected.
  passwordChangedAt: timestamp("passwordChangedAt"),
});

// Password reset tokens. Only the SHA-256 hash of the emailed token is stored. Single use, 30 minute expiry.
export const passwordResetTokens = mysqlTable(
  "password_reset_tokens",
  {
    id: serial("id").primaryKey(),
    userId: bigint("userId", { mode: "number", unsigned: true }).notNull(),
    tokenHash: varchar("tokenHash", { length: 64 }).notNull(),
    expiresAt: timestamp("expiresAt").notNull(),
    usedAt: timestamp("usedAt"),
    createdAt: timestamp("createdAt").defaultNow().notNull(),
    requestIp: varchar("requestIp", { length: 64 }),
  },
  (table) => [
    uniqueIndex("password_reset_tokens_hash_idx").on(table.tokenHash),
    index("password_reset_tokens_user_idx").on(table.userId),
  ],
);
export type PasswordResetToken = typeof passwordResetTokens.$inferSelect;

export const listings = mysqlTable(
  "listings",
  {
    id: serial("id").primaryKey(),
    ownerId: bigint("ownerId", { mode: "number", unsigned: true }),
    title: varchar("title", { length: 180 }).notNull(),
    category: mysqlEnum("category", [
      "trucks",
      "cars-suvs",
      "vans-buses",
      "machinery",
      "commercial",
      "other",
    ]).notNull(),
    // Top-level group. Backward compatible: every existing row defaults to commercial-trucks
    // (migration 0002 moves existing "cars-suvs" rows to cars-light). bodyType is only set for cars-light.
    // "motorcycles" (migration 0004): free for private sellers like cars-light; motorcycles store category "other" and bodyType = motorcycle type.
    vehicleGroup: mysqlEnum("vehicleGroup", ["commercial-trucks", "cars-light", "motorcycles", "farm"]).default("commercial-trucks").notNull(),
    bodyType: varchar("bodyType", { length: 30 }),
    year: int("year").notNull(),
    make: varchar("make", { length: 80 }).notNull(),
    model: varchar("model", { length: 120 }).notNull(),
    price: int("price").notNull(),
    usage: varchar("usage", { length: 60 }).notNull(),
    location: varchar("location", { length: 120 }).notNull(),
    // Country code (default CA) and region code (ON, BC, TX, ENG, PB, ...). `location` stays the legacy free-text line.
    country: varchar("country", { length: 2 }).default("CA").notNull(),
    region: varchar("region", { length: 8 }),
    // Additive listing fields. Null on old rows: city is backfilled from location, and the app treats
    // a null currency as CAD (USD when country is already US), null odometer unit as km, and null drive as LHD.
    city: varchar("city", { length: 120 }),
    currency: varchar("currency", { length: 3 }).default("CAD"),
    odometer: int("odometer"),
    odometerUnit: varchar("odometerUnit", { length: 8 }).default("km"),
    driveSide: varchar("driveSide", { length: 3 }).default("LHD"),
    descriptionLang: varchar("descriptionLang", { length: 12 }),
    // Indian farm listings: engine horsepower and 2WD/4WD. Null for every other listing.
    engineHp: int("engineHp"),
    driveType: varchar("driveType", { length: 8 }),
    condition: mysqlEnum("condition", ["used", "new", "certified"]).default("used").notNull(),
    description: text("description").notNull(),
    sellerName: varchar("sellerName", { length: 120 }).notNull(),
    sellerEmail: varchar("sellerEmail", { length: 320 }).notNull(),
    sellerPhone: varchar("sellerPhone", { length: 40 }),
    status: mysqlEnum("status", ["pending", "active", "sold"]).default("pending").notNull(),
    featured: boolean("featured").default(false).notNull(),
    // Set by a paid boost. A featured listing with a NULL featuredUntil is an owner/sample feature and never lapses.
    featuredUntil: timestamp("featuredUntil"),
    // Set by a paid Banner or Premium promo: the listing scrolls in the front-page featured banner until then.
    bannerUntil: timestamp("bannerUntil"),
    sampleImage: varchar("sampleImage", { length: 255 }),
    // Our own sample rows. Existing listings stay false / null. sampleKey lets startup insert
    // a fixed set of samples once, and skip them after that, without changing other rows.
    isSample: boolean("isSample").default(false).notNull(),
    sampleKey: varchar("sampleKey", { length: 64 }),
    createdAt: timestamp("createdAt").defaultNow().notNull(),
    expiresAt: timestamp("expiresAt"),
  },
  (table) => ({
    statusIdx: index("listings_status_idx").on(table.status),
    ownerIdx: index("listings_owner_idx").on(table.ownerId),
    countryRegionIdx: index("listings_country_region_idx").on(table.country, table.region),
    sampleKeyIdx: uniqueIndex("listings_sample_key_idx").on(table.sampleKey),
  }),
);

export const listingPhotos = mysqlTable(
  "listing_photos",
  {
    id: serial("id").primaryKey(),
    key: varchar("key", { length: 512 }).notNull().unique(),
    ownerId: bigint("ownerId", { mode: "number", unsigned: true }).notNull(),
    listingId: bigint("listingId", { mode: "number", unsigned: true }),
    fileName: varchar("fileName", { length: 255 }).notNull(),
    size: int("size").notNull(),
    createdAt: timestamp("createdAt").defaultNow().notNull(),
  },
  (table) => ({
    listingIdx: index("photos_listing_idx").on(table.listingId),
    ownerIdx: index("photos_owner_idx").on(table.ownerId),
  }),
);

export const favorites = mysqlTable(
  "favorites",
  {
    id: serial("id").primaryKey(),
    userId: bigint("userId", { mode: "number", unsigned: true }).notNull(),
    listingId: bigint("listingId", { mode: "number", unsigned: true }).notNull(),
    createdAt: timestamp("createdAt").defaultNow().notNull(),
  },
  (table) => ({
    userListingUnique: uniqueIndex("favorite_user_listing").on(table.userId, table.listingId),
  }),
);

export const inquiries = mysqlTable("inquiries", {
  id: serial("id").primaryKey(),
  listingId: bigint("listingId", { mode: "number", unsigned: true }).notNull(),
  name: varchar("name", { length: 120 }).notNull(),
  email: varchar("email", { length: 320 }).notNull(),
  message: text("message").notNull(),
  createdAt: timestamp("createdAt").defaultNow().notNull(),
});

export const listingPayments = mysqlTable(
  "listing_payments",
  {
    id: serial("id").primaryKey(),
    listingId: bigint("listingId", { mode: "number", unsigned: true }).notNull().unique(),
    ownerId: bigint("ownerId", { mode: "number", unsigned: true }).notNull(),
    stripeCheckoutSessionId: varchar("stripeCheckoutSessionId", { length: 255 }).notNull().unique(),
    stripePaymentIntentId: varchar("stripePaymentIntentId", { length: 255 }),
    amount: int("amount").notNull(),
    currency: varchar("currency", { length: 3 }).notNull(),
    status: mysqlEnum("status", ["pending", "paid", "refunded"]).default("pending").notNull(),
    paidAt: timestamp("paidAt"),
    createdAt: timestamp("createdAt").defaultNow().notNull(),
  },
  (table) => ({
    ownerIdx: index("payments_owner_idx").on(table.ownerId),
  }),
);

// Paid, optional "boost" (featured placement) for a listing: 15, 30 or 60 days.
export const listingBoosts = mysqlTable(
  "listing_boosts",
  {
    id: serial("id").primaryKey(),
    listingId: bigint("listingId", { mode: "number", unsigned: true }).notNull(),
    ownerId: bigint("ownerId", { mode: "number", unsigned: true }).notNull(),
    plan: varchar("plan", { length: 20 }).notNull(),
    days: int("days").notNull(),
    stripeCheckoutSessionId: varchar("stripeCheckoutSessionId", { length: 255 }).notNull().unique(),
    stripePaymentIntentId: varchar("stripePaymentIntentId", { length: 255 }),
    amount: int("amount").notNull(),
    currency: varchar("currency", { length: 3 }).notNull(),
    status: mysqlEnum("status", ["pending", "paid", "refunded"]).default("pending").notNull(),
    paidAt: timestamp("paidAt"),
    createdAt: timestamp("createdAt").defaultNow().notNull(),
  },
  (table) => ({
    listingIdx: index("boosts_listing_idx").on(table.listingId),
    ownerIdx: index("boosts_owner_idx").on(table.ownerId),
  }),
);

// Recurring monthly Stripe subscriptions, one row per user per kind:
//   "dealer-unlimited": 7-day trial, then C$99/month
//   "featured-dealer":  C$99/month add-on, only for active Dealer Unlimited members
export const dealerSubscriptions = mysqlTable(
  "dealer_subscriptions",
  {
    id: serial("id").primaryKey(),
    userId: bigint("userId", { mode: "number", unsigned: true }).notNull(),
    kind: varchar("kind", { length: 30 }).notNull(),
    // "month" or "year" (Dealer Unlimited can be billed yearly; the other kinds are monthly).
    billingInterval: varchar("billingInterval", { length: 10 }).default("month").notNull(),
    // Country the subscription was started for ("CA" | "US"); decides the currency. Featured Dealer always follows the dealer plan's country
    // because a Stripe customer cannot hold subscriptions in two currencies.
    country: varchar("country", { length: 2 }).default("CA").notNull(),
    stripeCustomerId: varchar("stripeCustomerId", { length: 255 }),
    stripeSubscriptionId: varchar("stripeSubscriptionId", { length: 255 }).unique(),
    stripeCheckoutSessionId: varchar("stripeCheckoutSessionId", { length: 255 }),
    // Stripe subscription status: trialing, active, past_due, canceled, unpaid, incomplete, ...
    status: varchar("status", { length: 30 }).default("pending").notNull(),
    trialEnd: timestamp("trialEnd"),
    currentPeriodEnd: timestamp("currentPeriodEnd"),
    cancelAtPeriodEnd: boolean("cancelAtPeriodEnd").default(false).notNull(),
    createdAt: timestamp("createdAt").defaultNow().notNull(),
    updatedAt: timestamp("updatedAt")
      .defaultNow()
      .notNull()
      .$onUpdate(() => new Date()),
  },
  (table) => ({
    userKindUnique: uniqueIndex("dealer_subs_user_kind").on(table.userId, table.kind),
  }),
);

// Pricing-gate leads: a visitor must submit this form before plan prices are shown.
export const leads = mysqlTable(
  "leads",
  {
    id: serial("id").primaryKey(),
    type: mysqlEnum("type", ["private", "dealer"]).notNull(),
    name: varchar("name", { length: 120 }).notNull(),
    email: varchar("email", { length: 320 }).notNull(),
    phone: varchar("phone", { length: 40 }).notNull(),
    company: varchar("company", { length: 160 }),
    source: varchar("source", { length: 60 }),
    createdAt: timestamp("createdAt").defaultNow().notNull(),
  },
  (table) => ({
    emailIdx: index("leads_email_idx").on(table.email),
  }),
);

// Paid one-week promotion for a listing (Standard / Banner / Premium). See PROMO_PLANS in contracts/pricing.ts.
export const listingPromotions = mysqlTable(
  "listing_promotions",
  {
    id: serial("id").primaryKey(),
    listingId: bigint("listingId", { mode: "number", unsigned: true }).notNull(),
    ownerId: bigint("ownerId", { mode: "number", unsigned: true }).notNull(),
    tier: varchar("tier", { length: 20 }).notNull(),
    days: int("days").notNull(),
    stripeCheckoutSessionId: varchar("stripeCheckoutSessionId", { length: 255 }).notNull().unique(),
    stripePaymentIntentId: varchar("stripePaymentIntentId", { length: 255 }),
    amount: int("amount").notNull(),
    currency: varchar("currency", { length: 3 }).notNull(),
    status: mysqlEnum("status", ["pending", "paid", "refunded"]).default("pending").notNull(),
    paidAt: timestamp("paidAt"),
    createdAt: timestamp("createdAt").defaultNow().notNull(),
  },
  (table) => ({
    listingIdx: index("promotions_listing_idx").on(table.listingId),
    ownerIdx: index("promotions_owner_idx").on(table.ownerId),
  }),
);

// Parts & Services directory: one storefront profile per business owner (tire shops, parts stores, repair shops...).
// Shown publicly only while the owner's "business-storefront" subscription is live.
export const businessProfiles = mysqlTable(
  "business_profiles",
  {
    id: serial("id").primaryKey(),
    // NULL for sample storefronts (seed). MySQL allows several NULLs in a UNIQUE column.
    ownerId: bigint("ownerId", { mode: "number", unsigned: true }).unique(),
    slug: varchar("slug", { length: 80 }).notNull().unique(),
    name: varchar("name", { length: 120 }).notNull(),
    businessType: varchar("businessType", { length: 30 }).notNull(),
    tagline: varchar("tagline", { length: 160 }),
    description: text("description").notNull(),
    services: text("services"),
    phone: varchar("phone", { length: 40 }),
    email: varchar("email", { length: 320 }),
    website: varchar("website", { length: 255 }),
    address: varchar("address", { length: 200 }),
    city: varchar("city", { length: 80 }).notNull(),
    country: varchar("country", { length: 2 }).default("CA").notNull(),
    region: varchar("region", { length: 2 }).notNull(),
    // Sample/demo storefronts (seed) are shown without a subscription and are clearly labelled.
    sample: boolean("sample").default(false).notNull(),
    createdAt: timestamp("createdAt").defaultNow().notNull(),
    updatedAt: timestamp("updatedAt").defaultNow().notNull().$onUpdate(() => new Date()),
  },
  (table) => ({
    countryRegionIdx: index("business_country_region_idx").on(table.country, table.region),
  }),
);

// Listing price requests: a visitor gives a name and a phone or email to see listing prices; the seller sees the lead.
export const listingLeads = mysqlTable(
  "listing_leads",
  {
    id: serial("id").primaryKey(),
    listingId: bigint("listingId", { mode: "number", unsigned: true }).notNull(),
    name: varchar("name", { length: 120 }).notNull(),
    phone: varchar("phone", { length: 40 }),
    email: varchar("email", { length: 320 }),
    createdAt: timestamp("createdAt").defaultNow().notNull(),
  },
  (table) => ({
    listingIdx: index("listing_leads_listing_idx").on(table.listingId),
  }),
);

export type BusinessProfile = typeof businessProfiles.$inferSelect;
export type User = typeof users.$inferSelect;
export type InsertUser = typeof users.$inferInsert;
export type Listing = typeof listings.$inferSelect;
export type InsertListing = typeof listings.$inferInsert;
