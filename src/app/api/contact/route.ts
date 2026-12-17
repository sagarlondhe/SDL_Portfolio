import { NextRequest, NextResponse } from "next/server";
import { portfolioData } from "@/data/portfolio";
import { checkRateLimit, getClientIdentifier } from "@/lib/admin-auth";
import {
  detectContactProvider,
  sendContactEmail,
  validateContactPayload,
} from "@/lib/contact-mailer";

export const dynamic = "force-dynamic";

export async function GET() {
  const provider = detectContactProvider();
  return NextResponse.json({
    success: true,
    data: {
      configured: provider !== "none",
      provider,
    },
  });
}

export async function POST(request: NextRequest) {
  const clientIp = getClientIdentifier(request);
  const rate = checkRateLimit(`contact:${clientIp}`, 5, 60_000);
  if (!rate.allowed) {
    return NextResponse.json(
      {
        success: false,
        error: `Too many requests. Please wait ${rate.retryAfterSeconds} seconds before trying again.`,
      },
      { status: 429 }
    );
  }

  let rawBody: Record<string, unknown>;
  try {
    rawBody = (await request.json()) as Record<string, unknown>;
  } catch {
    return NextResponse.json(
      { success: false, error: "Invalid JSON payload." },
      { status: 400 }
    );
  }

  const validation = validateContactPayload(rawBody);
  if (!validation.ok) {
    return NextResponse.json(
      { success: false, error: validation.error },
      { status: 400 }
    );
  }

  try {
    const result = await sendContactEmail(
      validation.data,
      portfolioData.personal.email
    );

    if (result.delivered) {
      return NextResponse.json({
        success: true,
        delivered: true,
        provider: result.provider,
        message: result.message,
      });
    }

    return NextResponse.json({
      success: true,
      delivered: false,
      fallback: "mailto",
      provider: result.provider,
      mailtoUrl: result.mailtoUrl,
      message: result.message,
    });
  } catch (error) {
    console.error("[Contact] Email delivery error:", {
      message: error instanceof Error ? error.message : "Unknown delivery failure",
    });
    return NextResponse.json(
      {
        success: false,
        error:
          "Email delivery failed on the server. Please email sdl9764177106@gmail.com directly.",
      },
      { status: 502 }
    );
  }
}
