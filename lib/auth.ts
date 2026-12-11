// Server-only admin auth: one password (ADMIN_PASSWORD) and an HMAC-signed
// session cookie (signed with ADMIN_SESSION_SECRET). Never import from client code.

import { createHash, createHmac, timingSafeEqual } from "crypto";
import { cookies } from "next/headers";
import { NextResponse, type NextRequest } from "next/server";
import { getRedis } from "@/lib/redis";

export const SESSION_COOKIE = "admin_session";
export const SESSION_MAX_AGE = 60 * 60 * 24 * 7; // 7 days, in seconds

const LOGIN_MAX_FAILURES = 10;
const LOGIN_WINDOW_SECONDS = 15 * 60;

/** Returns a message describing missing config, or null when auth is ready. */
export function authConfigError(): string | null {
  if (!process.env.ADMIN_PASSWORD) return "ADMIN_PASSWORD is not set.";
  const secret = process.env.ADMIN_SESSION_SECRET;
  if (!secret || secret.length < 32) {
    return "ADMIN_SESSION_SECRET must be set to a random string of at least 32 characters.";
  }
  return null;
}

function sign(payload: string): string {
  return createHmac("sha256", process.env.ADMIN_SESSION_SECRET!).update(payload).digest("base64url");
}

function safeEqual(a: string, b: string): boolean {
  // Hash first so both buffers have equal length and length doesn't leak.
  const ha = createHash("sha256").update(a).digest();
  const hb = createHash("sha256").update(b).digest();
  return timingSafeEqual(ha, hb);
}

export function checkPassword(input: unknown): boolean {
  const expected = process.env.ADMIN_PASSWORD;
  if (!expected || typeof input !== "string") return false;
  return safeEqual(input, expected);
}

/** Token format: v1.<expiresAtUnixSeconds>.<hmac> */
export function createSessionToken(): string {
  const payload = `v1.${Math.floor(Date.now() / 1000) + SESSION_MAX_AGE}`;
  return `${payload}.${sign(payload)}`;
}

export function verifySessionToken(token: string | undefined): boolean {
  if (!token || authConfigError()) return false;
  const parts = token.split(".");
  if (parts.length !== 3 || parts[0] !== "v1") return false;
  const expiresAt = Number(parts[1]);
  if (!Number.isInteger(expiresAt) || expiresAt <= Date.now() / 1000) return false;
  return safeEqual(parts[2], sign(`${parts[0]}.${parts[1]}`));
}

export function setSessionCookie(res: NextResponse) {
  res.cookies.set(SESSION_COOKIE, createSessionToken(), {
    httpOnly: true,
    secure: true,
    sameSite: "strict",
    path: "/",
    maxAge: SESSION_MAX_AGE,
  });
}

export function clearSessionCookie(res: NextResponse) {
  res.cookies.set(SESSION_COOKIE, "", {
    httpOnly: true,
    secure: true,
    sameSite: "strict",
    path: "/",
    maxAge: 0,
  });
}

/** For server components (the /admin page). */
export async function isAuthenticated(): Promise<boolean> {
  const store = await cookies();
  return verifySessionToken(store.get(SESSION_COOKIE)?.value);
}

/**
 * Guard for every write route. Returns an error response to send back, or
 * null if the request is from a logged-in admin.
 */
export function requireAdmin(req: NextRequest): NextResponse | null {
  // Defense in depth on top of SameSite=strict: reject cross-site origins.
  const origin = req.headers.get("origin");
  if (origin) {
    let originHost: string | null = null;
    try {
      originHost = new URL(origin).host;
    } catch {}
    if (originHost !== req.headers.get("host")) {
      return NextResponse.json({ error: "Forbidden." }, { status: 403 });
    }
  }
  if (!verifySessionToken(req.cookies.get(SESSION_COOKIE)?.value)) {
    return NextResponse.json({ error: "Not logged in." }, { status: 401 });
  }
  return null;
}

// ─── Login brute-force protection (uses Redis when available) ────────────────

function clientIp(req: NextRequest): string {
  return req.headers.get("x-forwarded-for")?.split(",")[0]?.trim() || "unknown";
}

function failuresKey(req: NextRequest) {
  return `portfolio:login-failures:${clientIp(req)}`;
}

export async function isLoginRateLimited(req: NextRequest): Promise<boolean> {
  const redis = getRedis();
  if (!redis) return false;
  try {
    const count = await redis.get<number>(failuresKey(req));
    return (count ?? 0) >= LOGIN_MAX_FAILURES;
  } catch {
    return false;
  }
}

export async function recordLoginFailure(req: NextRequest) {
  const redis = getRedis();
  if (!redis) return;
  try {
    const key = failuresKey(req);
    const count = await redis.incr(key);
    if (count === 1) await redis.expire(key, LOGIN_WINDOW_SECONDS);
  } catch {}
}

export async function clearLoginFailures(req: NextRequest) {
  const redis = getRedis();
  if (!redis) return;
  try {
    await redis.del(failuresKey(req));
  } catch {}
}
