import { NextResponse } from "next/server";
import { getPublishedCvFile } from "@/lib/cv-storage";
import { handleApiError, jsonError } from "@/lib/api-response";

export const dynamic = "force-dynamic";

export async function GET() {
  try {
    const file = await getPublishedCvFile();
    if (!file) {
      return jsonError("No published CV is currently available for download.", 404);
    }

    return new NextResponse(new Uint8Array(file.buffer), {
      status: 200,
      headers: {
        "Content-Type": "application/pdf",
        "Content-Disposition": `attachment; filename="${file.filename}"`,
        "Content-Length": String(file.buffer.length),
        "Cache-Control": "no-store, max-age=0",
        "X-Content-Type-Options": "nosniff",
      },
    });
  } catch (error) {
    return handleApiError(error);
  }
}
