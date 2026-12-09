import { z } from "zod";
import { and, desc, eq, gt, inArray, isNull, or } from "drizzle-orm";
import { TRPCError } from "@trpc/server";
import { createRouter, publicQuery, authedQuery, adminQuery } from "./middleware";
import { getDb } from "./queries/connection";
import { favorites, inquiries, leads, listingLeads, listingPhotos, listings, type Listing } from "@db/schema";
import { publicImageUrl } from "./lib/file-storage";
import { listingFeeStatuses } from "./lib/fees";
import { LISTING_DURATION_DAYS, getPricing } from "@contracts/pricing";
import { MOTORCYCLE_TYPE_IDS } from "@contracts/motorcycles";
import { countryCodes, isValidRegion } from "@contracts/regions";
import type { ListingView } from "@contracts/marketplace";

// A boost lapses when featuredUntil passes. featured with a NULL featuredUntil (owner/sample feature) never lapses.
const isFeatured = (row: Listing) => row.featured && (!row.featuredUntil || row.featuredUntil.getTime() > Date.now());

async function withImages(rows: Listing[], includeFee = false): Promise<ListingView[]> {
  if (!rows.length) return [];
  const fees = includeFee ? await listingFeeStatuses(rows) : undefined;
  const ids = rows.map((row) => row.id);
  const photos = await getDb().select().from(listingPhotos).where(inArray(listingPhotos.listingId, ids));
  return rows.map((row) => ({
    ...row,
    featured: isFeatured(row),
    inBanner: Boolean(row.bannerUntil && row.bannerUntil.getTime() > Date.now()),
    feeStatus: fees?.get(row.id),
    imageUrls: row.sampleImage
      ? [row.sampleImage]
      : photos.filter((photo) => photo.listingId === row.id).map((photo) => publicImageUrl(photo.key)),
  }));
}

const listFilter = z.object({ country: z.enum(countryCodes).optional(), region: z.string().trim().toUpperCase().length(2).optional() }).optional();

const listingInput = z.object({
  title: z.string().trim().min(6).max(180),
  category: z.enum(["trucks", "cars-suvs", "vans-buses", "machinery", "commercial", "other"]),
  // Optional so older clients keep working; normalised in `create` (cars-suvs <=> cars-light).
  vehicleGroup: z.enum(["commercial-trucks", "cars-light", "motorcycles"]).optional(),
  // Country (default Canada) and 2-letter state/province code; the region must belong to the country.
  country: z.enum(countryCodes).default("CA"),
  region: z.string().trim().toUpperCase().length(2),
  // Cars body types, plus motorcycle types (validated against the group in `create`).
  bodyType: z.enum([
    "suv", "sedan", "pickup", "hatchback", "coupe", "convertible", "wagon", "minivan", "van", "ev-hybrid",
    "sport", "sport-touring", "cruiser", "touring", "standard-naked", "adventure-dual-sport", "off-road-dirt", "motocross", "scooter", "trike-three-wheel", "moped", "electric",
  ]).optional(),
  year: z.number().int().min(1900).max(2028),
  make: z.string().trim().min(2).max(80),
  model: z.string().trim().min(1).max(120),
  price: z.number().int().min(1).max(100_000_000),
  usage: z.string().trim().min(1).max(60),
  location: z.string().trim().min(2).max(120),
  condition: z.enum(["used", "new", "certified"]),
  description: z.string().trim().min(30).max(3000),
  sellerName: z.string().trim().min(2).max(120),
  sellerEmail: z.string().trim().email().max(320),
  sellerPhone: z.string().trim().max(40).optional(),
  photoKeys: z.array(z.string().max(512)).min(1).max(8),
});

export const listingRouter = createRouter({
  // Public listings, optionally filtered by country and/or state/province (2-letter code).
  list: publicQuery.input(listFilter).query(async ({ input }) => {
    const rows = await getDb()
      .select()
      .from(listings)
      .where(and(
        eq(listings.status, "active"),
        or(isNull(listings.expiresAt), gt(listings.expiresAt, new Date())),
        input?.country ? eq(listings.country, input.country) : undefined,
        input?.region ? eq(listings.region, input.region) : undefined,
      ))
      .orderBy(desc(listings.createdAt));
    const views = await withImages(rows);
    // Featured (boosted) listings first; newest first within each group (sort is stable).
    return views.sort((a, b) => Number(b.featured) - Number(a.featured));
  }),

  mine: authedQuery.query(async ({ ctx }) => {
    const rows = await getDb()
      .select()
      .from(listings)
      .where(eq(listings.ownerId, ctx.user.id))
      .orderBy(desc(listings.createdAt));
    return withImages(rows, true);
  }),

  reviewQueue: adminQuery.query(async () => {
    const rows = await getDb()
      .select()
      .from(listings)
      .where(eq(listings.status, "pending"))
      .orderBy(desc(listings.createdAt));
    return withImages(rows, true);
  }),

  create: authedQuery.input(listingInput).mutation(async ({ ctx, input }) => {
    // Cars & Light Vehicles always use the existing "cars-suvs" category; Motorcycles use "other" (and vehicleGroup "motorcycles");
    // everything else is a commercial-trucks listing.
    if (!isValidRegion(input.country, input.region)) {
      throw new TRPCError({ code: "BAD_REQUEST", message: input.country === "US" ? "Choose a valid US state." : "Choose a valid Canadian province or territory." });
    }
    const isMoto = input.vehicleGroup === "motorcycles";
    const motoType = Boolean(input.bodyType && (MOTORCYCLE_TYPE_IDS as readonly string[]).includes(input.bodyType));
    const isLight = !isMoto && (input.vehicleGroup === "cars-light" || input.category === "cars-suvs");
    if (input.bodyType && (isMoto ? !motoType : motoType)) {
      throw new TRPCError({ code: "BAD_REQUEST", message: "The chosen type does not belong to this vehicle category." });
    }
    const ownedPhotos = await getDb()
      .select()
      .from(listingPhotos)
      .where(
        and(
          eq(listingPhotos.ownerId, ctx.user.id),
          inArray(listingPhotos.key, input.photoKeys),
        ),
      );
    if (ownedPhotos.length !== input.photoKeys.length || ownedPhotos.some((photo) => photo.listingId)) {
      throw new TRPCError({ code: "BAD_REQUEST", message: "One or more photos are invalid." });
    }
    const [{ id }] = await getDb()
      .insert(listings)
      .values({
        ...input,
        ...(isMoto
          ? { category: "other" as const, vehicleGroup: "motorcycles" as const, bodyType: input.bodyType ?? null }
          : isLight ? { category: "cars-suvs" as const, vehicleGroup: "cars-light" as const, bodyType: input.bodyType ?? null } : { vehicleGroup: "commercial-trucks" as const, bodyType: null }),
        sellerPhone: input.sellerPhone || null,
        ownerId: ctx.user.id,
        status: "pending",
      })
      .$returningId();
    await getDb()
      .update(listingPhotos)
      .set({ listingId: id })
      .where(and(eq(listingPhotos.ownerId, ctx.user.id), inArray(listingPhotos.key, input.photoKeys)));
    // Tell the client whether a fee is due. This is computed from the stored vehicleGroup and the seller's
    // subscription, so it cannot be influenced by the client.
    const [created] = await getDb().select().from(listings).where(eq(listings.id, id)).limit(1);
    const feeStatus = (await listingFeeStatuses([created])).get(id) ?? "not-required";
    return { id, status: "pending" as const, feeDue: feeStatus === "due", feeCents: getPricing(created.country).truckListingFeeCents, currency: getPricing(created.country).currency };
  }),

  activate: adminQuery
    .input(z.object({ id: z.number().int().positive() }))
    .mutation(async ({ input }) => {
      const [listing] = await getDb().select().from(listings).where(eq(listings.id, input.id)).limit(1);
      if (!listing || listing.status !== "pending") throw new TRPCError({ code: "NOT_FOUND", message: "Pending listing not found." });
      // A Commercial Trucks listing cannot go live until its fee is webhook-confirmed (or the seller is an active dealer).
      const feeStatus = (await listingFeeStatuses([listing])).get(listing.id);
      if (feeStatus === "due") throw new TRPCError({ code: "PRECONDITION_FAILED", message: "The commercial truck listing fee has not been paid." });
      const expiresAt = new Date(Date.now() + LISTING_DURATION_DAYS * 24 * 60 * 60 * 1000);
      await getDb().update(listings).set({ status: "active", expiresAt }).where(eq(listings.id, input.id));
      return { ok: true, expiresAt };
    }),

  // Owner-only: leads captured by the pricing gate (POST /api/leads).
  leads: adminQuery.query(async () => getDb().select().from(leads).orderBy(desc(leads.createdAt)).limit(500)),

  markSold: authedQuery
    .input(z.object({ id: z.number().int().positive() }))
    .mutation(async ({ ctx, input }) => {
      const [listing] = await getDb().select().from(listings).where(eq(listings.id, input.id)).limit(1);
      if (!listing || listing.ownerId !== ctx.user.id) throw new TRPCError({ code: "FORBIDDEN" });
      await getDb().update(listings).set({ status: "sold" }).where(eq(listings.id, input.id));
      return { ok: true };
    }),

  toggleFavorite: authedQuery
    .input(z.object({ listingId: z.number().int().positive() }))
    .mutation(async ({ ctx, input }) => {
      const [existing] = await getDb()
        .select()
        .from(favorites)
        .where(and(eq(favorites.userId, ctx.user.id), eq(favorites.listingId, input.listingId)))
        .limit(1);
      if (existing) {
        await getDb().delete(favorites).where(eq(favorites.id, existing.id));
        return { saved: false };
      }
      await getDb().insert(favorites).values({ userId: ctx.user.id, listingId: input.listingId });
      return { saved: true };
    }),

  favoriteIds: authedQuery.query(async ({ ctx }) => {
    const rows = await getDb().select().from(favorites).where(eq(favorites.userId, ctx.user.id));
    return rows.map((row) => row.listingId);
  }),

  sellerInquiries: authedQuery.query(async ({ ctx }) => {
    return getDb()
      .select({
        id: inquiries.id,
        listingId: inquiries.listingId,
        listingTitle: listings.title,
        name: inquiries.name,
        email: inquiries.email,
        message: inquiries.message,
        createdAt: inquiries.createdAt,
      })
      .from(inquiries)
      .innerJoin(listings, eq(inquiries.listingId, listings.id))
      .where(eq(listings.ownerId, ctx.user.id))
      .orderBy(desc(inquiries.createdAt));
  }),

  inquire: publicQuery
    .input(
      z.object({
        listingId: z.number().int().positive(),
        name: z.string().trim().min(2).max(120),
        email: z.string().trim().email().max(320),
        message: z.string().trim().min(10).max(1500),
      }),
    )
    .mutation(async ({ input }) => {
      const [listing] = await getDb()
        .select()
        .from(listings)
        .where(and(eq(listings.id, input.listingId), eq(listings.status, "active")))
        .limit(1);
      if (!listing) throw new TRPCError({ code: "NOT_FOUND" });
      await getDb().insert(inquiries).values(input);
      return { ok: true };
    }),

  // Listing price gate: a visitor leaves a name and a phone number or email to see prices. Recorded as a lead for that
  // listing's seller (shown in the seller dashboard). The browser then remembers the unlock (localStorage).
  requestPrice: publicQuery
    .input(
      z.object({
        listingId: z.number().int().positive(),
        name: z.string().trim().min(2).max(120),
        phone: z.string().trim().max(40).optional(),
        email: z.string().trim().max(320).optional(),
      }).refine((value) => (value.phone && value.phone.replace(/\D/g, "").length >= 7) || (value.email && z.string().email().safeParse(value.email).success), {
        message: "Enter a phone number or an email address.",
      }),
    )
    .mutation(async ({ input }) => {
      const [listing] = await getDb()
        .select()
        .from(listings)
        .where(and(eq(listings.id, input.listingId), eq(listings.status, "active")))
        .limit(1);
      if (!listing) throw new TRPCError({ code: "NOT_FOUND" });
      await getDb().insert(listingLeads).values({ listingId: input.listingId, name: input.name, phone: input.phone || null, email: input.email || null });
      return { ok: true };
    }),

  // Seller: price requests on my listings.
  priceLeads: authedQuery.query(async ({ ctx }) => {
    return getDb()
      .select({
        id: listingLeads.id,
        listingId: listingLeads.listingId,
        listingTitle: listings.title,
        name: listingLeads.name,
        phone: listingLeads.phone,
        email: listingLeads.email,
        createdAt: listingLeads.createdAt,
      })
      .from(listingLeads)
      .innerJoin(listings, eq(listingLeads.listingId, listings.id))
      .where(eq(listings.ownerId, ctx.user.id))
      .orderBy(desc(listingLeads.createdAt))
      .limit(500);
  }),
});
