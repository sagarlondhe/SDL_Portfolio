import { NextRequest } from "next/server";
import { authenticateAdminRequest } from "@/lib/admin-auth";
import {
  handleApiError,
  jsonError,
  jsonSuccess,
  sanitizeCvRecordForAdmin,
} from "@/lib/api-response";
import { deleteCvVersion } from "@/lib/cv-storage";

export const dynamic = "force-dynamic";

export async function DELETE(
  request: NextRequest,
  context: { params: Promise<{ id: string }> }
) {
  const auth = authenticateAdminRequest(request);
  if (!auth.authorized) {
    return jsonError(auth.error || "Unauthorized", auth.status);
  }

  try {
    const { id } = await context.params;
    if (!id) {
      return jsonError("CV version ID is required.", 400);
    }
    const result = await deleteCvVersion(id);
    return jsonSuccess(
      { deleted: sanitizeCvRecordForAdmin(result.deleted) },
      200
    );
  } catch (error) {
    return handleApiError(error);
  }
}
