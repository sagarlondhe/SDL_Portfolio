import { NextRequest } from "next/server";
import {
  authenticateAdminRequest,
  checkRateLimit,
  getClientIdentifier,
} from "@/lib/admin-auth";
import {
  handleApiError,
  jsonError,
  jsonSuccess,
  sanitizeCvRecordForAdmin,
} from "@/lib/api-response";
import { uploadAndStoreCv } from "@/lib/cv-storage";
import { validateCvFilename, validatePdfBuffer } from "@/lib/cv-validation";

export const dynamic = "force-dynamic";

export async function POST(request: NextRequest) {
  const auth = authenticateAdminRequest(request);
  if (!auth.authorized) {
    return jsonError(auth.error || "Unauthorized", auth.status);
  }

  const ip = getClientIdentifier(request);
  const rate = checkRateLimit(`admin-upload:${ip}`, 15, 60_000);
  if (!rate.allowed) {
    return jsonError(
      `Upload rate limit exceeded. Retry in ${rate.retryAfterSeconds} seconds.`,
      429
    );
  }

  try {
    const contentType = request.headers.get("content-type") || "";
    if (!contentType.includes("multipart/form-data")) {
      return jsonError(
        "Request must use multipart/form-data with a 'file' field.",
        400
      );
    }

    const formData = await request.formData();
    const fileEntry = formData.get("file");

    if (!(fileEntry instanceof File)) {
      return jsonError("Missing PDF file in 'file' form field.", 400);
    }

    const filenameResult = validateCvFilename(fileEntry.name);
    if (!filenameResult.ok) {
      return jsonError(filenameResult.error, 400);
    }

    const arrayBuffer = await fileEntry.arrayBuffer();
    const buffer = Buffer.from(arrayBuffer);

    const pdfValidation = validatePdfBuffer(buffer, fileEntry.type);
    if (!pdfValidation.ok) {
      return jsonError(pdfValidation.error, pdfValidation.status);
    }

    const publishField = formData.get("publish");
    const publishImmediately =
      publishField === null ? true : String(publishField).toLowerCase() !== "false";

    const stored = await uploadAndStoreCv({
      filename: filenameResult.data.filename,
      versionDate: filenameResult.data.versionDate,
      buffer,
      sha256: pdfValidation.sha256,
      publishImmediately,
    });

    return jsonSuccess(sanitizeCvRecordForAdmin(stored), 201);
  } catch (error) {
    return handleApiError(error);
  }
}
