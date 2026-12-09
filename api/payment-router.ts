import Stripe from "stripe";
import { z } from "zod";
import { and, eq } from "drizzle-orm";
import { TRPCError } from "@trpc/server";
import { authedQuery, createRouter, publicQuery } from "./middleware";
import { getDb } from "./queries/connection";
import { dealerSubscriptions, listingBoosts, listingPayments, listings } from "@db/schema";
import { listingFeeStatuses } from "./lib/fees";
import { env } from "./lib/env";
import { asCountry, countryCodes } from "@contracts/regions";
import {
  ACTIVE_SUBSCRIPTION_STATUSES,
  BOOST_PLANS,
  DEALER_PLAN,
  FEATURED_DEALER_PLAN,
  TRUCK_LISTING_FEE,
  boostPlanIds,
  COUNTRY_PRICING,
  getPricing,
  type SubscriptionKind,
} from "@contracts/pricing";

function stripeClient() {
  if (!env.stripeSecretKey) {
    throw new TRPCError({ code: "PRECONDITION_FAILED", message: "Online payments are not configured yet." });
  }
  return new Stripe(env.stripeSecretKey);
}

const isLive = (status?: string | null) => Boolean(status && (ACTIVE_SUBSCRIPTION_STATUSES as readonly string[]).includes(status));

async function getSubscription(userId: number, kind: SubscriptionKind) {
  const [row] = await getDb()
    .select()
    .from(dealerSubscriptions)
    .where(and(eq(dealerSubscriptions.userId, userId), eq(dealerSubscriptions.kind, kind)))
    .limit(1);
  return row;
}

export const paymentRouter = createRouter({
  // Public price list for one country (display only; the server always charges the amounts in contracts/pricing.ts).
  pricing: publicQuery.input(z.object({ country: z.enum(countryCodes).optional() }).optional()).query(({ input }) => ({
    country: asCountry(input?.country),
    prices: getPricing(input?.country),
    all: COUNTRY_PRICING,
    truckListingFee: TRUCK_LISTING_FEE,
    boosts: Object.entries(BOOST_PLANS).map(([id, plan]) => ({ id, ...plan })),
    dealer: DEALER_PLAN,
    featuredDealer: FEATURED_DEALER_PLAN,
  })),

  // The signed-in user's dealer subscriptions.
  dealerStatus: authedQuery.query(async ({ ctx }) => {
    const [dealer, featured] = await Promise.all([
      getSubscription(ctx.user.id, "dealer-unlimited"),
      getSubscription(ctx.user.id, "featured-dealer"),
    ]);
    const view = (row?: typeof dealer) =>
      row ? { country: asCountry(row.country), status: row.status, active: isLive(row.status), trialEnd: row.trialEnd, currentPeriodEnd: row.currentPeriodEnd, cancelAtPeriodEnd: row.cancelAtPeriodEnd } : null;
    return { dealer: view(dealer), featuredDealer: view(featured) };
  }),

  // One-time commercial truck listing fee (C$29.90 in Canada; US placeholder) (Checkout mode "payment", metadata.kind "truck-listing-fee") for a Commercial Trucks listing.
  // The amount and whether it applies are decided here from the stored listing, never from the request.
  createTruckListingCheckout: authedQuery
    .input(z.object({ listingId: z.number().int().positive() }))
    .mutation(async ({ ctx, input }) => {
      const [listing] = await getDb().select().from(listings)
        .where(and(eq(listings.id, input.listingId), eq(listings.ownerId, ctx.user.id))).limit(1);
      if (!listing || listing.status !== "pending") throw new TRPCError({ code: "NOT_FOUND", message: "Listing not found." });
      const feeStatus = (await listingFeeStatuses([listing])).get(listing.id);
      if (feeStatus === "paid") return { url: null, alreadyPaid: true };
      if (feeStatus !== "due") throw new TRPCError({ code: "BAD_REQUEST", message: "No listing fee is due for this listing." });

      // Currency and amount come from the stored listing country (CA = CAD, US = USD).
      const price = getPricing(listing.country);
      const stripe = stripeClient();
      const session = await stripe.checkout.sessions.create({
        mode: "payment",
        line_items: [{
          quantity: 1,
          price_data: {
            currency: price.currency,
            unit_amount: price.truckListingFeeCents, // CA 2990 = C$29.90; US value is a placeholder, see COUNTRY_PRICING
            product_data: { name: `${TRUCK_LISTING_FEE.label}, ${TRUCK_LISTING_FEE.days} days: ${listing.title}`, description: `${TRUCK_LISTING_FEE.days}-day listing on Desi Truck Trader` },
          },
        }],
        customer_email: ctx.user.email ?? listing.sellerEmail,
        client_reference_id: String(listing.id),
        metadata: { kind: TRUCK_LISTING_FEE.kind, listingId: String(listing.id), ownerId: String(ctx.user.id) },
        success_url: `${env.appUrl}/dashboard?payment=success&listing=${listing.id}&fee=1`,
        cancel_url: `${env.appUrl}/dashboard?payment=cancelled&listing=${listing.id}`,
        expires_at: Math.floor(Date.now() / 1000) + 30 * 60,
      });
      await getDb().insert(listingPayments).values({
        listingId: listing.id,
        ownerId: ctx.user.id,
        stripeCheckoutSessionId: session.id,
        amount: price.truckListingFeeCents,
        currency: price.currency,
        status: "pending",
      }).onDuplicateKeyUpdate({ set: { stripeCheckoutSessionId: session.id, amount: price.truckListingFeeCents, currency: price.currency, status: "pending" } });
      if (!session.url) throw new TRPCError({ code: "INTERNAL_SERVER_ERROR", message: "Stripe did not return a checkout URL." });
      return { url: session.url, alreadyPaid: false };
    }),

  // One-time payment (Checkout mode "payment") for a 15/30/60-day featured boost on one listing.
  createBoostCheckout: authedQuery
    .input(z.object({ listingId: z.number().int().positive(), plan: z.enum(boostPlanIds) }))
    .mutation(async ({ ctx, input }) => {
      const [listing] = await getDb().select().from(listings)
        .where(and(eq(listings.id, input.listingId), eq(listings.ownerId, ctx.user.id))).limit(1);
      if (!listing || listing.status === "sold") throw new TRPCError({ code: "NOT_FOUND", message: "Listing not found." });
      const plan = BOOST_PLANS[input.plan];
      const price = getPricing(listing.country);
      const amountCents = price.boostCents[input.plan];

      const stripe = stripeClient();
      const session = await stripe.checkout.sessions.create({
        mode: "payment",
        line_items: [{
          quantity: 1,
          price_data: {
            currency: price.currency,
            unit_amount: amountCents,
            product_data: { name: `${plan.days}-day featured boost: ${listing.title}`, description: `Top of search results and a Featured badge for ${plan.days} days` },
          },
        }],
        customer_email: ctx.user.email ?? listing.sellerEmail,
        client_reference_id: String(listing.id),
        metadata: { kind: "boost", listingId: String(listing.id), ownerId: String(ctx.user.id), plan: input.plan },
        success_url: `${env.appUrl}/dashboard?payment=success&listing=${listing.id}`,
        cancel_url: `${env.appUrl}/dashboard?payment=cancelled&listing=${listing.id}`,
        expires_at: Math.floor(Date.now() / 1000) + 30 * 60,
      });
      await getDb().insert(listingBoosts).values({
        listingId: listing.id,
        ownerId: ctx.user.id,
        plan: input.plan,
        days: plan.days,
        stripeCheckoutSessionId: session.id,
        amount: amountCents,
        currency: price.currency,
        status: "pending",
      });
      if (!session.url) throw new TRPCError({ code: "INTERNAL_SERVER_ERROR", message: "Stripe did not return a checkout URL." });
      return { url: session.url };
    }),

  // Dealer Unlimited: recurring monthly subscription after a 7-day free trial. The country picks the currency and the server-side
  // price table (CA = C$99.00/month; US = placeholder USD amount); the client only sends the country code, never an amount.
  createDealerCheckout: authedQuery.input(z.object({ country: z.enum(countryCodes).default("CA") }).optional()).mutation(async ({ ctx, input }) => {
    const country = asCountry(input?.country);
    const price = getPricing(country);
    const existing = await getSubscription(ctx.user.id, "dealer-unlimited");
    if (isLive(existing?.status)) throw new TRPCError({ code: "CONFLICT", message: "You already have Dealer Unlimited." });
    const stripe = stripeClient();
    const session = await stripe.checkout.sessions.create({
      mode: "subscription",
      line_items: [
        env.stripePrices[country].dealerUnlimited
          ? { price: env.stripePrices[country].dealerUnlimited, quantity: 1 }
          : {
              quantity: 1,
              price_data: {
                currency: price.currency,
                unit_amount: price.dealerUnlimitedCents, // CA 9900 = C$99.00 (Dealer Unlimited; Featured Dealer is a separate Stripe product/price)
                recurring: { interval: DEALER_PLAN.interval },
                product_data: {
                  name: DEALER_PLAN.name,
                  metadata: { plan: DEALER_PLAN.key },
                  description: "Unlimited listings, dealer page, 10 featured boosts per month",
                },
              },
            },
      ],
      subscription_data: {
        trial_period_days: DEALER_PLAN.trialDays,
        metadata: { kind: "dealer-unlimited", userId: String(ctx.user.id), country },
      },
      customer_email: ctx.user.email,
      client_reference_id: String(ctx.user.id),
      metadata: { kind: "dealer-unlimited", userId: String(ctx.user.id), country },
      success_url: `${env.appUrl}/dashboard?dealer=success`,
      cancel_url: `${env.appUrl}/dashboard?dealer=cancelled`,
    });
    if (!session.url) throw new TRPCError({ code: "INTERNAL_SERVER_ERROR", message: "Stripe did not return a checkout URL." });
    return { url: session.url };
  }),

  // Featured Dealer add-on: recurring monthly (CA C$99.00; US placeholder), only for active Dealer Unlimited members. No trial.
  // It always uses the country (and so the currency) of the member's Dealer Unlimited subscription: Stripe customers cannot mix currencies.
  createFeaturedDealerCheckout: authedQuery.mutation(async ({ ctx }) => {
    const dealer = await getSubscription(ctx.user.id, "dealer-unlimited");
    if (!dealer || !isLive(dealer.status)) {
      throw new TRPCError({ code: "PRECONDITION_FAILED", message: "Featured Dealer is an add-on for Dealer Unlimited members." });
    }
    const country = asCountry(dealer.country);
    const price = getPricing(country);
    const existing = await getSubscription(ctx.user.id, "featured-dealer");
    if (isLive(existing?.status)) throw new TRPCError({ code: "CONFLICT", message: "You already have Featured Dealer." });
    const stripe = stripeClient();
    const session = await stripe.checkout.sessions.create({
      mode: "subscription",
      line_items: [
        env.stripePrices[country].featuredDealer
          ? { price: env.stripePrices[country].featuredDealer, quantity: 1 }
          : {
              quantity: 1,
              price_data: {
                currency: price.currency,
                unit_amount: price.featuredDealerCents, // CA 9900 = C$99.00
                recurring: { interval: FEATURED_DEALER_PLAN.interval },
                product_data: {
                  name: FEATURED_DEALER_PLAN.name,
                  metadata: { plan: FEATURED_DEALER_PLAN.key },
                  description: "Premium placement, larger logo and search priority for your dealer page",
                },
              },
            },
      ],
      subscription_data: { metadata: { kind: "featured-dealer", userId: String(ctx.user.id), country } },
      customer_email: ctx.user.email,
      client_reference_id: String(ctx.user.id),
      metadata: { kind: "featured-dealer", userId: String(ctx.user.id), country },
      success_url: `${env.appUrl}/dashboard?dealer=success`,
      cancel_url: `${env.appUrl}/dashboard?dealer=cancelled`,
    });
    if (!session.url) throw new TRPCError({ code: "INTERNAL_SERVER_ERROR", message: "Stripe did not return a checkout URL." });
    return { url: session.url };
  }),

  // Stripe-hosted page to cancel or update a subscription. Needs the Customer portal enabled in the Stripe dashboard.
  createBillingPortal: authedQuery.mutation(async ({ ctx }) => {
    const sub = (await getSubscription(ctx.user.id, "dealer-unlimited")) ?? (await getSubscription(ctx.user.id, "featured-dealer"));
    if (!sub?.stripeCustomerId) throw new TRPCError({ code: "NOT_FOUND", message: "No subscription found." });
    const portal = await stripeClient().billingPortal.sessions.create({
      customer: sub.stripeCustomerId,
      return_url: `${env.appUrl}/dashboard`,
    });
    return { url: portal.url };
  }),
});
