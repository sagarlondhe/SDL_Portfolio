import { NextRequest, NextResponse } from "next/server";
import {
  ADMIN_SESSION_COOKIE,
  checkRateLimit,
  createAdminSessionCookieValue,
  getClientIdentifier,
  verifyAdminPasswordToken,
} from "@/lib/admin-auth";
import { jsonError } from "@/lib/api-response";

export async function POST(request: NextRequest) {
  const ip = getClientIdentifier(request);
  const rate = checkRateLimit(`admin-login:${ip}`, 10, 60_000);
  if (!rate.allowed) {
    return jsonError(
      `Too many login attempts. Retry in ${rate.retryAfterSeconds} seconds.`,
      429
    );
  }

  let body: { token?: unknown };
  try {
    body = (await request.json()) as { token?: unknown };
  } catch {
    return jsonError("Invalid JSON request body.", 400);
  }

  const token = typeof body.token === "string" ? body.token : "";
  const auth = verifyAdminPasswordToken(token);
  if (!auth.authorized) {
    return jsonError(auth.error || "Unauthorized", auth.status);
  }

  const cookieValue = createAdminSessionCookieValue(token.trim());
  const response = NextResponse.json({
    success: true,
    data: { authenticated: true },
  });

  response.cookies.set({
    name: ADMIN_SESSION_COOKIE,
    value: cookieValue,
    httpOnly: true,
    sameSite: "lax",
    secure: process.env.NODE_ENV === "production",
    path: "/",
    maxAge: 60 * 60 * 12,
  });

  return response;
}
