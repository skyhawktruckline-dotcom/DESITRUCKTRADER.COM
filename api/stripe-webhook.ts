import Stripe from "stripe";
import type { Context } from "hono";
import { eq } from "drizzle-orm";
import { getDb } from "./queries/connection";
import { dealerSubscriptions, listingBoosts, listingPayments, listings } from "@db/schema";
import { env } from "./lib/env";
import { BOOST_PLANS, TRUCK_LISTING_FEE, getPricing, type BoostPlanId, type SubscriptionKind } from "@contracts/pricing";
import { asCountry } from "@contracts/regions";

const KINDS: SubscriptionKind[] = ["dealer-unlimited", "featured-dealer"];
const toDate = (seconds?: number | null) => (seconds ? new Date(seconds * 1000) : null);

async function upsertSubscription(userId: number, kind: SubscriptionKind, sub: Stripe.Subscription, sessionId?: string) {
  // The billing period end moved onto the subscription item in newer Stripe API versions; read either place.
  const periodEnd = (sub as any).current_period_end ?? (sub.items?.data?.[0] as any)?.current_period_end;
  const values = {
    userId,
    kind,
    stripeCustomerId: typeof sub.customer === "string" ? sub.customer : sub.customer?.id,
    stripeSubscriptionId: sub.id,
    stripeCheckoutSessionId: sessionId,
    status: sub.status,
    trialEnd: toDate(sub.trial_end),
    currentPeriodEnd: toDate(periodEnd),
    cancelAtPeriodEnd: Boolean(sub.cancel_at_period_end),
    country: asCountry(sub.metadata?.country),
  };
  await getDb().insert(dealerSubscriptions).values(values).onDuplicateKeyUpdate({
    set: { ...values, stripeCheckoutSessionId: sessionId ?? undefined },
  });
}

async function handleSubscriptionEvent(sub: Stripe.Subscription) {
  const kind = sub.metadata?.kind as SubscriptionKind | undefined;
  const userId = Number(sub.metadata?.userId);
  if (!kind || !KINDS.includes(kind) || !Number.isSafeInteger(userId)) return;
  await upsertSubscription(userId, kind, sub);
}

async function handleCheckoutCompleted(stripe: Stripe, session: Stripe.Checkout.Session) {
  const kind = session.metadata?.kind;

  if (kind === TRUCK_LISTING_FEE.kind) {
    // Commercial truck listing fee: recorded only from this signed webhook. The listing then still waits for owner review.
    const listingId = Number(session.metadata?.listingId ?? session.client_reference_id);
    if (!Number.isSafeInteger(listingId) || session.payment_status !== "paid") return;
    const [payment] = await getDb().select().from(listingPayments).where(eq(listingPayments.stripeCheckoutSessionId, session.id)).limit(1);
    if (!payment || payment.status === "paid") return; // unknown session, or webhook retry
    // The expected amount and currency come from the listing's country, never from the session metadata.
    const [feeListing] = await getDb().select().from(listings).where(eq(listings.id, listingId)).limit(1);
    if (!feeListing) return;
    const price = getPricing(feeListing.country);
    if (
      payment.listingId !== listingId || payment.ownerId !== Number(session.metadata?.ownerId) ||
      payment.amount !== price.truckListingFeeCents || session.amount_total !== price.truckListingFeeCents ||
      session.currency !== price.currency || payment.currency !== price.currency
    ) return;
    await getDb().update(listingPayments).set({
      status: "paid",
      stripePaymentIntentId: typeof session.payment_intent === "string" ? session.payment_intent : session.payment_intent?.id,
      paidAt: new Date(),
    }).where(eq(listingPayments.stripeCheckoutSessionId, session.id));
    return;
  }

  if (kind === "boost") {
    const listingId = Number(session.metadata?.listingId ?? session.client_reference_id);
    if (!Number.isSafeInteger(listingId) || session.payment_status !== "paid") return;
    const [boost] = await getDb().select().from(listingBoosts).where(eq(listingBoosts.stripeCheckoutSessionId, session.id)).limit(1);
    if (!boost || boost.status === "paid") return; // unknown session, or webhook retry
    const plan = BOOST_PLANS[boost.plan as BoostPlanId];
    const [listing] = await getDb().select().from(listings).where(eq(listings.id, listingId)).limit(1);
    if (!listing) return;
    const price = getPricing(listing.country);
    if (
      !plan || boost.listingId !== listingId || boost.ownerId !== Number(session.metadata?.ownerId) ||
      boost.amount !== session.amount_total || price.boostCents[boost.plan as BoostPlanId] !== session.amount_total ||
      session.currency !== price.currency || boost.currency !== price.currency
    ) return;
    // Stack on top of any boost still running; never shorten a permanent (NULL) owner feature.
    const now = Date.now();
    const base = listing.featuredUntil && listing.featuredUntil.getTime() > now ? listing.featuredUntil.getTime() : now;
    await getDb().update(listingBoosts).set({
      status: "paid",
      stripePaymentIntentId: typeof session.payment_intent === "string" ? session.payment_intent : session.payment_intent?.id,
      paidAt: new Date(),
    }).where(eq(listingBoosts.id, boost.id));
    if (!(listing.featured && !listing.featuredUntil)) {
      await getDb().update(listings).set({ featured: true, featuredUntil: new Date(base + plan.days * 86_400_000) }).where(eq(listings.id, listingId));
    }
    return;
  }

  if (kind && KINDS.includes(kind as SubscriptionKind) && session.mode === "subscription") {
    const userId = Number(session.metadata?.userId ?? session.client_reference_id);
    const subId = typeof session.subscription === "string" ? session.subscription : session.subscription?.id;
    if (!Number.isSafeInteger(userId) || !subId) return;
    const sub = await stripe.subscriptions.retrieve(subId);
    await upsertSubscription(userId, kind as SubscriptionKind, sub, session.id);
  }
}

export async function stripeWebhook(c: Context) {
  if (!env.stripeSecretKey || !env.stripeWebhookSecret) return c.json({ error: "Stripe is not configured" }, 503);
  const signature = c.req.header("stripe-signature");
  if (!signature) return c.json({ error: "Missing signature" }, 400);
  const stripe = new Stripe(env.stripeSecretKey);
  let event: Stripe.Event;
  try {
    const body = await c.req.text();
    event = stripe.webhooks.constructEvent(body, signature, env.stripeWebhookSecret);
  } catch {
    return c.json({ error: "Invalid webhook signature" }, 400);
  }

  switch (event.type) {
    case "checkout.session.completed":
      await handleCheckoutCompleted(stripe, event.data.object);
      break;
    case "customer.subscription.created":
    case "customer.subscription.updated":
    case "customer.subscription.deleted":
      await handleSubscriptionEvent(event.data.object);
      break;
  }
  return c.json({ received: true });
}
