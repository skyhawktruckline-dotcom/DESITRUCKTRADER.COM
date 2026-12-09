import { z } from "zod";
import { and, eq, inArray } from "drizzle-orm";
import { TRPCError } from "@trpc/server";
import { authedQuery, createRouter, publicQuery } from "./middleware";
import { getDb } from "./queries/connection";
import { businessProfiles, dealerSubscriptions, type BusinessProfile } from "@db/schema";
import { ACTIVE_SUBSCRIPTION_STATUSES } from "@contracts/pricing";
import { businessTypeIds, type BusinessView } from "@contracts/business";
import { countryCodes, isValidRegion } from "@contracts/regions";

const live = (status: string) => (ACTIVE_SUBSCRIPTION_STATUSES as readonly string[]).includes(status);

/** Owner ids (from `ownerIds`) whose "business-storefront" subscription is live (trialing/active/past_due). */
async function liveStorefrontOwners(ownerIds: number[]) {
  if (!ownerIds.length) return new Set<number>();
  const rows = await getDb().select().from(dealerSubscriptions)
    .where(and(inArray(dealerSubscriptions.userId, ownerIds), eq(dealerSubscriptions.kind, "business-storefront")));
  return new Set(rows.filter((row) => live(row.status)).map((row) => row.userId));
}

// Public fields only (no owner id).
const toView = (row: BusinessProfile): BusinessView => ({
  id: row.id, slug: row.slug, name: row.name, businessType: row.businessType, tagline: row.tagline, description: row.description,
  services: row.services, phone: row.phone, email: row.email, website: row.website, address: row.address, city: row.city,
  country: row.country, region: row.region, sample: row.sample,
});

/** A profile is public when it is a clearly labelled sample or its owner pays for the storefront. */
async function publicOnly(rows: BusinessProfile[]) {
  const owners = await liveStorefrontOwners(rows.map((row) => row.ownerId).filter((id): id is number => id != null));
  return rows.filter((row) => row.sample || (row.ownerId != null && owners.has(row.ownerId)));
}

const slugify = (name: string) =>
  name.toLowerCase().normalize("NFKD").replace(/[^\w\s-]/g, "").trim().replace(/[\s_-]+/g, "-").slice(0, 60) || "business";

const optionalText = (max: number) => z.string().trim().max(max).optional().transform((value) => value || null);

const profileInput = z.object({
  name: z.string().trim().min(2).max(120),
  businessType: z.enum(businessTypeIds),
  tagline: optionalText(160),
  description: z.string().trim().min(30).max(3000),
  services: optionalText(1500),
  phone: optionalText(40),
  email: z.string().trim().email().max(320).optional().or(z.literal("")).transform((value) => value || null),
  website: z.string().trim().url().max(255).optional().or(z.literal("")).transform((value) => value || null),
  address: optionalText(200),
  city: z.string().trim().min(2).max(80),
  country: z.enum(countryCodes).default("CA"),
  region: z.string().trim().toUpperCase().length(2),
});

export const businessRouter = createRouter({
  // Parts & Services directory, filtered by country and optionally state/province and business type.
  list: publicQuery
    .input(z.object({ country: z.enum(countryCodes).optional(), region: z.string().length(2).optional(), type: z.enum(businessTypeIds).optional() }).optional())
    .query(async ({ input }) => {
      const rows = await getDb().select().from(businessProfiles).where(and(
        input?.country ? eq(businessProfiles.country, input.country) : undefined,
        input?.region ? eq(businessProfiles.region, input.region.toUpperCase()) : undefined,
        input?.type ? eq(businessProfiles.businessType, input.type) : undefined,
      ));
      // Paying storefronts first, then samples; alphabetical inside each group.
      return (await publicOnly(rows)).sort((a, b) => Number(a.sample) - Number(b.sample) || a.name.localeCompare(b.name)).map(toView);
    }),

  bySlug: publicQuery.input(z.object({ slug: z.string().min(1).max(80) })).query(async ({ input }) => {
    const [row] = await getDb().select().from(businessProfiles).where(eq(businessProfiles.slug, input.slug)).limit(1);
    const visible = row ? await publicOnly([row]) : [];
    if (!visible.length) throw new TRPCError({ code: "NOT_FOUND", message: "Storefront not found." });
    return toView(visible[0]);
  }),

  // The signed-in owner's profile (shown even before the storefront subscription is paid).
  mine: authedQuery.query(async ({ ctx }) => {
    const [row] = await getDb().select().from(businessProfiles).where(eq(businessProfiles.ownerId, ctx.user.id)).limit(1);
    return row ? toView(row) : null;
  }),

  save: authedQuery.input(profileInput).mutation(async ({ ctx, input }) => {
    if (!isValidRegion(input.country, input.region)) {
      throw new TRPCError({ code: "BAD_REQUEST", message: input.country === "US" ? "Choose a valid US state." : "Choose a valid Canadian province or territory." });
    }
    const db = getDb();
    const [existing] = await db.select().from(businessProfiles).where(eq(businessProfiles.ownerId, ctx.user.id)).limit(1);
    if (existing) {
      await db.update(businessProfiles).set(input).where(eq(businessProfiles.id, existing.id));
      return { slug: existing.slug };
    }
    // New profile: a readable, unique slug from the business name.
    const base = slugify(input.name);
    let slug = base;
    for (let attempt = 2; attempt < 50; attempt += 1) {
      const [taken] = await db.select({ id: businessProfiles.id }).from(businessProfiles).where(eq(businessProfiles.slug, slug)).limit(1);
      if (!taken) break;
      slug = `${base}-${attempt}`;
    }
    await db.insert(businessProfiles).values({ ...input, slug, ownerId: ctx.user.id });
    return { slug };
  }),
});
