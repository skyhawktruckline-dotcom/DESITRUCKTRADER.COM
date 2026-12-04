import Stripe from "stripe";
import type { Context } from "hono";
import { eq } from "drizzle-orm";
import { getDb } from "./queries/connection";
import { listingPayments } from "@db/schema";
import { env } from "./lib/env";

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

  if (event.type === "checkout.session.completed") {
    const session = event.data.object;
    const listingId = Number(session.metadata?.listingId ?? session.client_reference_id);
    if (!Number.isSafeInteger(listingId) || session.payment_status !== "paid") return c.json({ received: true });
    const [payment] = await getDb().select().from(listingPayments).where(eq(listingPayments.stripeCheckoutSessionId, session.id)).limit(1);
    if (!payment || payment.listingId !== listingId || payment.ownerId !== Number(session.metadata?.ownerId) || payment.amount !== session.amount_total || session.currency !== payment.currency) {
      return c.json({ received: true });
    }
    await getDb().update(listingPayments).set({
      status: "paid",
      stripePaymentIntentId: typeof session.payment_intent === "string" ? session.payment_intent : session.payment_intent?.id,
      paidAt: new Date(),
    }).where(eq(listingPayments.stripeCheckoutSessionId, session.id));
  }
  return c.json({ received: true });
}
