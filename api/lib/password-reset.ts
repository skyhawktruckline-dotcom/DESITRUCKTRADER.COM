import { createHash, randomBytes } from "node:crypto";
import bcrypt from "bcryptjs";
import { and, eq, gt, isNull } from "drizzle-orm";
import { passwordResetTokens, users } from "@db/schema";
import { getDb } from "../queries/connection";
import { env } from "./env";
import { log } from "./logger";
import { sendMail } from "./mailer";
import { createRateLimiter } from "./ratelimit";

export const RESET_TTL_MS = 30 * 60 * 1000;

// Request endpoint: 5 per IP per 15 minutes, 3 per email per hour. Reset and token-check endpoints: per IP.
export const requestIpLimiter = createRateLimiter(5, 15 * 60 * 1000);
export const requestEmailLimiter = createRateLimiter(3, 60 * 60 * 1000);
export const resetIpLimiter = createRateLimiter(10, 15 * 60 * 1000);

export const hashToken = (token: string) => createHash("sha256").update(token).digest("hex");
const TOKEN_PATTERN = /^[A-Za-z0-9_-]{43}$/; // 32 random bytes, base64url

export const isWellFormedToken = (token: string) => TOKEN_PATTERN.test(token);

function resetEmail(link: string) {
  const text = [
    "Hi,",
    "",
    "We got a request to reset your Desi Truck Trader password. Use this link within 30 minutes:",
    link,
    "",
    "If you didn't ask for this, you can ignore this email. Your password stays the same.",
    "",
    "Desi Truck Trader",
  ].join("\n");
  const html = `<p>Hi,</p><p>We got a request to reset your Desi Truck Trader password. Use this link within 30 minutes:</p><p><a href="${link}">Reset your password</a></p><p>If you didn't ask for this, you can ignore this email. Your password stays the same.</p><p>Desi Truck Trader</p>`;
  return { subject: "Reset your Desi Truck Trader password", text, html };
}

/** Issues a token for the email if an account exists. Never throws and never reveals whether the account exists. */
export async function issueResetToken(email: string, ip: string): Promise<void> {
  try {
    const db = getDb();
    const [user] = await db.select({ id: users.id, email: users.email }).from(users).where(eq(users.email, email)).limit(1);
    if (!user) return;
    const token = randomBytes(32).toString("base64url");
    // A new token invalidates the older ones.
    await db.update(passwordResetTokens).set({ usedAt: new Date() }).where(and(eq(passwordResetTokens.userId, user.id), isNull(passwordResetTokens.usedAt)));
    await db.insert(passwordResetTokens).values({
      userId: user.id,
      tokenHash: hashToken(token),
      expiresAt: new Date(Date.now() + RESET_TTL_MS),
      requestIp: ip,
    });
    const link = `${env.appUrl}/reset-password?token=${token}`;
    const result = await sendMail({ to: user.email, ...resetEmail(link) });
    if (result !== "sent") log.warn("password reset email not delivered", { result });
  } catch (error) {
    log.error("password reset request failed", { error: error instanceof Error ? error.message : "error" });
  }
}

async function findValidToken(token: string) {
  if (!isWellFormedToken(token)) return undefined;
  const [row] = await getDb()
    .select()
    .from(passwordResetTokens)
    .where(and(eq(passwordResetTokens.tokenHash, hashToken(token)), isNull(passwordResetTokens.usedAt), gt(passwordResetTokens.expiresAt, new Date())))
    .limit(1);
  return row;
}

export async function isResetTokenValid(token: string): Promise<boolean> {
  return Boolean(await findValidToken(token));
}

/** Returns true if the password was changed. */
export async function consumeResetToken(token: string, password: string): Promise<boolean> {
  const row = await findValidToken(token);
  if (!row) return false;
  const db = getDb();
  // Claim the token first (single use, safe against two simultaneous submits).
  const claim = await db
    .update(passwordResetTokens)
    .set({ usedAt: new Date() })
    .where(and(eq(passwordResetTokens.id, row.id), isNull(passwordResetTokens.usedAt)));
  const affected = (claim as unknown as [{ affectedRows?: number }])[0]?.affectedRows ?? 0;
  if (affected !== 1) return false;
  const passwordHash = await bcrypt.hash(password, 12);
  const changedAt = new Date(Math.floor(Date.now() / 1000) * 1000);
  await db.update(users).set({ passwordHash, passwordChangedAt: changedAt }).where(eq(users.id, row.userId));
  await db.update(passwordResetTokens).set({ usedAt: new Date() }).where(and(eq(passwordResetTokens.userId, row.userId), isNull(passwordResetTokens.usedAt)));
  return true;
}
