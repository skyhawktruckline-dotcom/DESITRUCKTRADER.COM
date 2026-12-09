import bcrypt from "bcryptjs";
import { timingSafeEqual } from "node:crypto";
import { z } from "zod";
import { eq } from "drizzle-orm";
import { TRPCError } from "@trpc/server";
import { users, type User } from "@db/schema";
import { getDb } from "./queries/connection";
import { createRouter, publicQuery } from "./middleware";
import { clearSessionCookie, sessionCookie } from "./lib/auth";
import { signSessionToken } from "./lib/session";
import { env } from "./lib/env";
import { consumeResetToken, isResetTokenValid, issueResetToken, requestEmailLimiter, requestIpLimiter, resetIpLimiter } from "./lib/password-reset";
import { clientIp } from "./lib/ratelimit";

const credentials = z.object({
  email: z.string().trim().email().max(320).transform((email) => email.toLowerCase()),
  password: z.string().min(10).max(72),
});
const registration = credentials.extend({
  name: z.string().trim().min(2).max(120),
  adminCode: z.string().max(200).optional(),
});

function validAdminCode(code: string | undefined) {
  const expected = Buffer.from(env.adminRegistrationCode);
  const supplied = Buffer.from(code ?? "");
  return expected.length > 0 && expected.length === supplied.length && timingSafeEqual(expected, supplied);
}

function publicUser(user: User) {
  return { id: user.id, name: user.name, email: user.email, role: user.role, createdAt: user.createdAt };
}

async function createSession(ctx: { req: Request; resHeaders: Headers }, user: User) {
  const token = await signSessionToken(user.id);
  ctx.resHeaders.append("set-cookie", sessionCookie(token, ctx.req.headers));
  return publicUser(user);
}

const resetPassword = z.object({
  token: z.string().max(200),
  password: credentials.shape.password,
});

const TOO_MANY = "Too many attempts. Please wait a while and try again.";
const RESET_FAILED = "This reset link is invalid or has expired. Request a new one.";

export const authRouter = createRouter({
  me: publicQuery.query(({ ctx }) => ctx.user ? publicUser(ctx.user) : null),

  register: publicQuery.input(registration).mutation(async ({ ctx, input }) => {
    const [existing] = await getDb().select({ id: users.id }).from(users).where(eq(users.email, input.email)).limit(1);
    if (existing) throw new TRPCError({ code: "CONFLICT", message: "An account already exists for this email. Sign in instead." });
    const passwordHash = await bcrypt.hash(input.password, 12);
    const role = env.adminEmails.includes(input.email) && validAdminCode(input.adminCode) ? "admin" : "user";
    const [{ id }] = await getDb().insert(users).values({ name: input.name, email: input.email, passwordHash, role }).$returningId();
    const [user] = await getDb().select().from(users).where(eq(users.id, id)).limit(1);
    return createSession(ctx, user);
  }),

  login: publicQuery.input(credentials).mutation(async ({ ctx, input }) => {
    const [user] = await getDb().select().from(users).where(eq(users.email, input.email)).limit(1);
    if (!user || !(await bcrypt.compare(input.password, user.passwordHash))) {
      throw new TRPCError({ code: "UNAUTHORIZED", message: "Email or password is incorrect." });
    }
    await getDb().update(users).set({ lastSignInAt: new Date() }).where(eq(users.id, user.id));
    return createSession(ctx, user);
  }),

  // Always answers the same way, whether or not an account exists, so it can't be used to find accounts.
  requestPasswordReset: publicQuery.input(z.object({ email: credentials.shape.email })).mutation(({ ctx, input }) => {
    const ip = clientIp(ctx.req.headers);
    if (!requestIpLimiter.hit(ip) || !requestEmailLimiter.hit(input.email)) {
      throw new TRPCError({ code: "TOO_MANY_REQUESTS", message: TOO_MANY });
    }
    // Work continues after the reply so the response time is the same for every email.
    void issueResetToken(input.email, ip);
    return { ok: true };
  }),

  checkResetToken: publicQuery.input(z.object({ token: z.string().max(200) })).query(async ({ ctx, input }) => {
    if (!resetIpLimiter.hit(clientIp(ctx.req.headers))) throw new TRPCError({ code: "TOO_MANY_REQUESTS", message: TOO_MANY });
    return { valid: await isResetTokenValid(input.token) };
  }),

  resetPassword: publicQuery.input(resetPassword).mutation(async ({ ctx, input }) => {
    if (!resetIpLimiter.hit(clientIp(ctx.req.headers))) throw new TRPCError({ code: "TOO_MANY_REQUESTS", message: TOO_MANY });
    if (!(await consumeResetToken(input.token, input.password))) throw new TRPCError({ code: "BAD_REQUEST", message: RESET_FAILED });
    return { success: true };
  }),

  logout: publicQuery.mutation(({ ctx }) => {
    ctx.resHeaders.append("set-cookie", clearSessionCookie());
    return { success: true };
  }),
});
