import { and, eq, inArray } from "drizzle-orm";
import { getDb } from "../queries/connection";
import { dealerSubscriptions, listingPayments, type Listing } from "@db/schema";
import { ACTIVE_SUBSCRIPTION_STATUSES, type ListingFeeStatus } from "@contracts/pricing";

const live = (status: string) => (ACTIVE_SUBSCRIPTION_STATUSES as readonly string[]).includes(status);

/** User ids (from `userIds`) that currently hold an active or trialing Dealer Unlimited subscription. */
export async function activeDealerIds(userIds: number[]): Promise<Set<number>> {
  if (!userIds.length) return new Set();
  const rows = await getDb()
    .select()
    .from(dealerSubscriptions)
    .where(and(inArray(dealerSubscriptions.userId, userIds), eq(dealerSubscriptions.kind, "dealer-unlimited")));
  return new Set(rows.filter((row) => live(row.status)).map((row) => row.userId));
}

export async function isActiveDealer(userId: number) {
  return (await activeDealerIds([userId])).has(userId);
}

/**
 * Server-side truck listing fee rule. The fee applies to a Commercial Trucks listing unless its owner is an
 * active Dealer Unlimited member. Cars & Light Vehicles and Motorcycles never pay (free like cars). Nothing here reads client-supplied prices or flags.
 */
export async function listingFeeStatuses(rows: Listing[]): Promise<Map<number, ListingFeeStatus>> {
  const result = new Map<number, ListingFeeStatus>();
  const trucks = rows.filter((row) => row.vehicleGroup === "commercial-trucks");
  const dealers = await activeDealerIds([...new Set(trucks.map((row) => row.ownerId).filter((id): id is number => id != null))]);
  const payments = trucks.length
    ? await getDb().select().from(listingPayments).where(inArray(listingPayments.listingId, trucks.map((row) => row.id)))
    : [];
  for (const row of rows) {
    if (row.vehicleGroup !== "commercial-trucks" || row.ownerId == null || row.sampleImage || row.isSample) result.set(row.id, "not-required");
    else if (payments.some((p) => p.listingId === row.id && p.status === "paid")) result.set(row.id, "paid");
    else if (dealers.has(row.ownerId)) result.set(row.id, "not-required");
    else result.set(row.id, "due");
  }
  return result;
}
