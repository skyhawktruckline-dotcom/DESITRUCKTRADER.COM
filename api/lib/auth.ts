import * as cookie from "cookie";
import { eq } from "drizzle-orm";
import { Session } from "@contracts/constants";
import { users, type User } from "@db/schema";
import { getDb } from "../queries/connection";
import { env } from "./env";
import { verifySessionToken } from "./session";

export async function authenticateRequest(headers: Headers): Promise<User | undefined> {
  const token = cookie.parse(headers.get("cookie") ?? "")[Session.cookieName];
  if (!token) return undefined;
  const userId = await verifySessionToken(token);
  if (!userId) return undefined;
  const [user] = await getDb().select().from(users).where(eq(users.id, userId)).limit(1);
  return user;
}

export function sessionCookie(token: string, headers: Headers) {
  const localhost = /^(localhost|127\.0\.0\.1)(:|$)/.test(headers.get("host") ?? "");
  return cookie.serialize(Session.cookieName, token, {
    httpOnly: true,
    path: "/",
    sameSite: "lax",
    secure: env.isProduction && !localhost,
    maxAge: Session.maxAgeMs / 1000,
  });
}

export function clearSessionCookie() {
  return cookie.serialize(Session.cookieName, "", {
    httpOnly: true,
    path: "/",
    sameSite: "lax",
    secure: env.isProduction,
    maxAge: 0,
  });
}
