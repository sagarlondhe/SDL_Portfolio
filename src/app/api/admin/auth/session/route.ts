import { NextRequest } from "next/server";
import { authenticateAdminRequest } from "@/lib/admin-auth";
import { jsonError, jsonSuccess } from "@/lib/api-response";

export const dynamic = "force-dynamic";

export async function GET(request: NextRequest) {
  const auth = authenticateAdminRequest(request);
  if (!auth.authorized) {
    return jsonError(auth.error || "Unauthorized", auth.status);
  }
  return jsonSuccess({ authenticated: true }, 200);
}
