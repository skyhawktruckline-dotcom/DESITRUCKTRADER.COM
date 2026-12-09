import * as jose from "jose";
import { env } from "./env";

const algorithm = "HS256";
const secret = () => new TextEncoder().encode(env.sessionSecret);

export async function signSessionToken(userId: number): Promise<string> {
  return new jose.SignJWT({ sub: String(userId) })
    .setProtectedHeader({ alg: algorithm })
    .setIssuedAt()
    .setExpirationTime("30d")
    .sign(secret());
}

export async function verifySessionToken(token: string): Promise<number | null> {
  return (await verifySessionClaims(token))?.userId ?? null;
}

/** Like verifySessionToken, but also returns the issued-at time (seconds), used to cut off sessions after a password reset. */
export async function verifySessionClaims(token: string): Promise<{ userId: number; issuedAt: number } | null> {
  try {
    const { payload } = await jose.jwtVerify(token, secret(), { algorithms: [algorithm] });
    const userId = Number(payload.sub);
    if (!Number.isSafeInteger(userId) || userId <= 0) return null;
    return { userId, issuedAt: typeof payload.iat === "number" ? payload.iat : 0 };
  } catch {
    return null;
  }
}
