import Stripe from "stripe";
import { z } from "zod";
import { and, eq } from "drizzle-orm";
import { TRPCError } from "@trpc/server";
import { authedQuery, createRouter, publicQuery } from "./middleware";
import { getDb } from "./queries/connection";
import { listingPayments, listings } from "@db/schema";
import { env } from "./lib/env";

function stripeClient() {
  if (!env.stripeSecretKey) {
    throw new TRPCError({ code: "PRECONDITION_FAILED", message: "Online payments are not configured yet." });
  }
  return new Stripe(env.stripeSecretKey);
}

export const paymentRouter = createRouter({
  pricing: publicQuery.query(() => ({ basicCents: 99, featuredCents: env.featuredListingPriceCents })),

  createCheckout: authedQuery
    .input(z.object({ listingId: z.number().int().positive(), featured: z.boolean().optional() }))
    .mutation(async ({ ctx, input }) => {
      let [listing] = await getDb().select().from(listings)
        .where(and(eq(listings.id, input.listingId), eq(listings.ownerId, ctx.user.id))).limit(1);
      if (!listing || listing.status !== "pending") throw new TRPCError({ code: "NOT_FOUND", message: "Listing not found." });
      const [existing] = await getDb().select().from(listingPayments).where(eq(listingPayments.listingId, listing.id)).limit(1);
      if (existing?.status === "paid") return { url: null, alreadyPaid: true };
      if (input.featured && !listing.featured) {
        await getDb().update(listings).set({ featured: true }).where(eq(listings.id, listing.id));
        listing = { ...listing, featured: true };
      }
      const amount = listing.featured ? env.featuredListingPriceCents : 99;

      const stripe = stripeClient();
      const session = await stripe.checkout.sessions.create({
        mode: "payment",
        line_items: [{
          quantity: 1,
          price_data: {
            currency: "cad",
            unit_amount: amount,
            product_data: { name: `${listing.featured ? "Featured" : "Standard"} 7-day listing: ${listing.title}`, description: listing.featured ? "Seven days with rotating main-page featured placement" : "One week of advertising on Desi Truck Trader" },
          },
        }],
        customer_email: ctx.user.email ?? listing.sellerEmail,
        client_reference_id: String(listing.id),
        metadata: { listingId: String(listing.id), ownerId: String(ctx.user.id) },
        success_url: `${env.appUrl}/dashboard?payment=success&listing=${listing.id}`,
        cancel_url: `${env.appUrl}/dashboard?payment=cancelled&listing=${listing.id}`,
        expires_at: Math.floor(Date.now() / 1000) + 30 * 60,
      });
      await getDb().insert(listingPayments).values({
        listingId: listing.id,
        ownerId: ctx.user.id,
        stripeCheckoutSessionId: session.id,
        amount,
        currency: "cad",
        status: "pending",
      }).onDuplicateKeyUpdate({ set: { stripeCheckoutSessionId: session.id, amount, status: "pending" } });
      if (!session.url) throw new TRPCError({ code: "INTERNAL_SERVER_ERROR", message: "Stripe did not return a checkout URL." });
      return { url: session.url, alreadyPaid: false };
    }),
});
