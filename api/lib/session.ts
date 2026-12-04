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
  try {
    const { payload } = await jose.jwtVerify(token, secret(), { algorithms: [algorithm] });
    const userId = Number(payload.sub);
    return Number.isSafeInteger(userId) && userId > 0 ? userId : null;
  } catch {
    return null;
  }
}
