import { NextRequest } from "next/server";
import { authenticateAdminRequest } from "@/lib/admin-auth";
import {
  handleApiError,
  jsonError,
  jsonSuccess,
  sanitizeCvRecordForAdmin,
} from "@/lib/api-response";
import { listCvHistory } from "@/lib/cv-storage";

export const dynamic = "force-dynamic";

export async function GET(request: NextRequest) {
  const auth = authenticateAdminRequest(request);
  if (!auth.authorized) {
    return jsonError(auth.error || "Unauthorized", auth.status);
  }

  try {
    const history = await listCvHistory();
    return jsonSuccess(history.map(sanitizeCvRecordForAdmin), 200);
  } catch (error) {
    return handleApiError(error);
  }
}
