import { z } from "zod";
import { and, desc, eq, gt, inArray, isNull, or } from "drizzle-orm";
import { TRPCError } from "@trpc/server";
import { createRouter, publicQuery, authedQuery, adminQuery } from "./middleware";
import { getDb } from "./queries/connection";
import { favorites, inquiries, listingPayments, listingPhotos, listings, type Listing } from "@db/schema";
import { publicImageUrl } from "./lib/file-storage";
import type { ListingView } from "@contracts/marketplace";

async function withImages(rows: Listing[], includePayment = false): Promise<(ListingView & { paid?: boolean })[]> {
  if (!rows.length) return [];
  const ids = rows.map((row) => row.id);
  const photos = await getDb().select().from(listingPhotos).where(inArray(listingPhotos.listingId, ids));
  const payments = includePayment
    ? await getDb().select().from(listingPayments).where(inArray(listingPayments.listingId, ids))
    : [];
  return rows.map((row) => ({
    ...row,
    paid: includePayment ? payments.some((payment) => payment.listingId === row.id && payment.status === "paid") : undefined,
    imageUrls: row.sampleImage
      ? [row.sampleImage]
      : photos.filter((photo) => photo.listingId === row.id).map((photo) => publicImageUrl(photo.key)),
  }));
}

const listingInput = z.object({
  title: z.string().trim().min(6).max(180),
  category: z.enum(["trucks", "cars-suvs", "vans-buses", "machinery", "commercial", "other"]),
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
  featured: z.boolean().default(false),
});

export const listingRouter = createRouter({
  list: publicQuery.query(async () => {
    const rows = await getDb()
      .select()
      .from(listings)
      .where(and(eq(listings.status, "active"), or(isNull(listings.expiresAt), gt(listings.expiresAt, new Date()))))
      .orderBy(desc(listings.featured), desc(listings.createdAt));
    return withImages(rows);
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
        sellerPhone: input.sellerPhone || null,
        ownerId: ctx.user.id,
        status: "pending",
      })
      .$returningId();
    await getDb()
      .update(listingPhotos)
      .set({ listingId: id })
      .where(and(eq(listingPhotos.ownerId, ctx.user.id), inArray(listingPhotos.key, input.photoKeys)));
    return { id, status: "pending" as const };
  }),

  activate: adminQuery
    .input(z.object({ id: z.number().int().positive() }))
    .mutation(async ({ input }) => {
      const [listing] = await getDb().select().from(listings).where(eq(listings.id, input.id)).limit(1);
      if (!listing || listing.status !== "pending") throw new TRPCError({ code: "NOT_FOUND", message: "Pending listing not found." });
      const [payment] = await getDb().select().from(listingPayments).where(eq(listingPayments.listingId, input.id)).limit(1);
      if (payment?.status !== "paid") throw new TRPCError({ code: "PRECONDITION_FAILED", message: "The listing fee has not been paid." });
      const expiresAt = new Date(Date.now() + 7 * 24 * 60 * 60 * 1000);
      await getDb().update(listings).set({ status: "active", expiresAt }).where(eq(listings.id, input.id));
      return { ok: true, expiresAt };
    }),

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
});
