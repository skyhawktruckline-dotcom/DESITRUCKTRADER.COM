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

  logout: publicQuery.mutation(({ ctx }) => {
    ctx.resHeaders.append("set-cookie", clearSessionCookie());
    return { success: true };
  }),
});
