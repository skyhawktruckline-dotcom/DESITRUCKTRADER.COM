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
});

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
    year: int("year").notNull(),
    make: varchar("make", { length: 80 }).notNull(),
    model: varchar("model", { length: 120 }).notNull(),
    price: int("price").notNull(),
    usage: varchar("usage", { length: 60 }).notNull(),
    location: varchar("location", { length: 120 }).notNull(),
    condition: mysqlEnum("condition", ["used", "new", "certified"]).default("used").notNull(),
    description: text("description").notNull(),
    sellerName: varchar("sellerName", { length: 120 }).notNull(),
    sellerEmail: varchar("sellerEmail", { length: 320 }).notNull(),
    sellerPhone: varchar("sellerPhone", { length: 40 }),
    status: mysqlEnum("status", ["pending", "active", "sold"]).default("pending").notNull(),
    featured: boolean("featured").default(false).notNull(),
    sampleImage: varchar("sampleImage", { length: 255 }),
    createdAt: timestamp("createdAt").defaultNow().notNull(),
    expiresAt: timestamp("expiresAt"),
  },
  (table) => ({
    statusIdx: index("listings_status_idx").on(table.status),
    ownerIdx: index("listings_owner_idx").on(table.ownerId),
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

export type User = typeof users.$inferSelect;
export type InsertUser = typeof users.$inferInsert;
export type Listing = typeof listings.$inferSelect;
export type InsertListing = typeof listings.$inferInsert;
