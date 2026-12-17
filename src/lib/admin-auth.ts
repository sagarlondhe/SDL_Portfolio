import crypto from "crypto";
import type { NextRequest } from "next/server";

export const ADMIN_SESSION_COOKIE = "sdl_admin_session";
const SESSION_TTL_SECONDS = 60 * 60 * 12; // 12 hours

interface RateBucket {
  count: number;
  resetAt: number;
}

const rateBuckets = new Map<string, RateBucket>();

/**
 * Simple in-memory sliding window rate limiter for sensitive admin/contact endpoints.
 */
export function checkRateLimit(
  key: string,
  maxRequests: number,
  windowMs: number
): { allowed: boolean; retryAfterSeconds: number } {
  const now = Date.now();
  const existing = rateBuckets.get(key);

  if (!existing || existing.resetAt <= now) {
    rateBuckets.set(key, { count: 1, resetAt: now + windowMs });
    return { allowed: true, retryAfterSeconds: 0 };
  }

  if (existing.count >= maxRequests) {
    return {
      allowed: false,
      retryAfterSeconds: Math.max(1, Math.ceil((existing.resetAt - now) / 1000)),
    };
  }

  existing.count += 1;
  return { allowed: true, retryAfterSeconds: 0 };
}

export function getClientIdentifier(request: NextRequest): string {
  const forwarded = request.headers.get("x-forwarded-for");
  if (forwarded) {
    return forwarded.split(",")[0]?.trim() || "unknown";
  }
  return request.headers.get("x-real-ip") || "local";
}

function getConfiguredAdminToken(): string | null {
  const token = process.env.ADMIN_TOKEN?.trim();
  return token && token.length >= 8 ? token : null;
}

function getSessionSecret(adminToken: string): string {
  const explicit = process.env.ADMIN_SESSION_SECRET?.trim();
  if (explicit && explicit.length >= 16) {
    return explicit;
  }
  return crypto
    .createHash("sha256")
    .update(`sdl-admin-session:${adminToken}`)
    .digest("hex");
}

/**
 * Constant-time string comparison using SHA-256 digests so buffer lengths always match.
 */
export function constantTimeMatch(provided: string, expected: string): boolean {
  const a = crypto.createHash("sha256").update(provided).digest();
  const b = crypto.createHash("sha256").update(expected).digest();
  return crypto.timingSafeEqual(a, b);
}

/**
 * Creates a signed HMAC session token for browser admin sessions.
 */
export function createAdminSessionCookieValue(adminToken: string): string {
  const secret = getSessionSecret(adminToken);
  const exp = Math.floor(Date.now() / 1000) + SESSION_TTL_SECONDS;
  const nonce = crypto.randomBytes(12).toString("hex");
  const payload = `${exp}.${nonce}`;
  const sig = crypto
    .createHmac("sha256", secret)
    .update(payload)
    .digest("hex");
  return `${payload}.${sig}`;
}

export function verifyAdminSessionCookieValue(
  cookieValue: string,
  adminToken: string
): boolean {
  const parts = cookieValue.split(".");
  if (parts.length !== 3) return false;

  const [expStr, nonce, sig] = parts;
  if (!expStr || !nonce || !sig) return false;

  const exp = Number(expStr);
  if (!Number.isFinite(exp) || exp < Math.floor(Date.now() / 1000)) {
    return false;
  }

  const secret = getSessionSecret(adminToken);
  const expectedSig = crypto
    .createHmac("sha256", secret)
    .update(`${expStr}.${nonce}`)
    .digest("hex");

  return constantTimeMatch(sig, expectedSig);
}

export interface AdminAuthResult {
  authorized: boolean;
  status: number;
  error?: string;
}

/**
 * Verifies admin authorization via Bearer token (Postman/API) or signed HttpOnly session cookie (Admin UI).
 */
export function authenticateAdminRequest(
  request: NextRequest
): AdminAuthResult {
  const adminToken = getConfiguredAdminToken();
  if (!adminToken) {
    return {
      authorized: false,
      status: 503,
      error:
        "Admin authentication is not configured. Set ADMIN_TOKEN (at least 8 characters) in environment variables.",
    };
  }

  const authHeader = request.headers.get("authorization");
  if (authHeader) {
    const match = authHeader.match(/^Bearer\s+(.+)$/i);
    if (match?.[1] && constantTimeMatch(match[1].trim(), adminToken)) {
      return { authorized: true, status: 200 };
    }
    return {
      authorized: false,
      status: 401,
      error: "Invalid Bearer token.",
    };
  }

  const sessionCookie = request.cookies.get(ADMIN_SESSION_COOKIE)?.value;
  if (sessionCookie && verifyAdminSessionCookieValue(sessionCookie, adminToken)) {
    return { authorized: true, status: 200 };
  }

  return {
    authorized: false,
    status: 401,
    error: "Unauthorized. Provide a valid Bearer token or sign in via /admin/cv.",
  };
}

export function verifyAdminPasswordToken(candidate: string): AdminAuthResult {
  const adminToken = getConfiguredAdminToken();
  if (!adminToken) {
    return {
      authorized: false,
      status: 503,
      error:
        "Admin authentication is not configured. Set ADMIN_TOKEN in environment variables.",
    };
  }
  if (!candidate || !constantTimeMatch(candidate.trim(), adminToken)) {
    return {
      authorized: false,
      status: 401,
      error: "Invalid admin token.",
    };
  }
  return { authorized: true, status: 200 };
}
