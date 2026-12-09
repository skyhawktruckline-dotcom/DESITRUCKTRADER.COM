import type { Context } from "hono";
import { z } from "zod";
import { getDb } from "./queries/connection";
import { leads } from "@db/schema";

const baseLead = z
  .object({
    type: z.enum(["private", "dealer"]),
    name: z.string().trim().min(2).max(120),
    email: z.string().trim().email().max(320),
    phone: z.string().trim().min(7).max(40).regex(/^[0-9+()\-.\s]+$/, "Enter a valid phone number"),
    company: z.string().trim().max(160).optional(),
    source: z.string().trim().max(60).optional(),
    website: z.string().optional(), // honeypot: real visitors leave this empty
  })
  .refine((v) => v.type !== "dealer" || (v.company && v.company.length >= 2), {
    message: "Company is required for dealers",
    path: ["company"],
  });

// The pricing form sends `type`; also accept the older `sellerType` name.
const leadInput = z.preprocess((raw) => {
  if (raw && typeof raw === "object" && !("type" in raw) && "sellerType" in raw) {
    return { ...raw, type: (raw as { sellerType: unknown }).sellerType };
  }
  return raw;
}, baseLead);

// Tiny in-memory limiter (per instance): 10 submissions per IP per 10 minutes.
const hits = new Map<string, number[]>();
function limited(ip: string) {
  const now = Date.now();
  const recent = (hits.get(ip) ?? []).filter((t) => now - t < 10 * 60_000);
  recent.push(now);
  hits.set(ip, recent);
  return recent.length > 10;
}

// POST /api/leads: store a pricing-gate lead. Public endpoint; no payment or secret is involved.
export async function createLead(c: Context) {
  const ip = c.req.header("x-forwarded-for")?.split(",")[0]?.trim() || "unknown";
  if (limited(ip)) return c.json({ error: "Too many requests. Please try again later." }, 429);
  let body: unknown;
  try {
    body = await c.req.json();
  } catch {
    return c.json({ error: "Invalid JSON" }, 400);
  }
  const parsed = leadInput.safeParse(body);
  if (!parsed.success) {
    return c.json({ error: parsed.error.issues[0]?.message ?? "Invalid lead", field: parsed.error.issues[0]?.path[0] }, 400);
  }
  const { website, company, source, ...rest } = parsed.data;
  if (website) return c.json({ ok: true }); // bot: pretend success, store nothing
  await getDb().insert(leads).values({ ...rest, company: company || null, source: source || null });
  return c.json({ ok: true });
}
