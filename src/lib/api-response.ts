import { NextResponse } from "next/server";
import { BlobError } from "@vercel/blob";
import { CvStorageError } from "@/lib/cv-storage";
import type { CvVersionRecord } from "@/types/portfolio";

export function jsonSuccess<T>(data: T, status = 200) {
  return NextResponse.json({ success: true, data }, { status });
}

export function jsonError(message: string, status = 400) {
  return NextResponse.json({ success: false, error: message }, { status });
}

export function handleApiError(error: unknown) {
  if (error instanceof CvStorageError) {
    return jsonError(error.message, error.status);
  }

  if (error instanceof BlobError) {
    console.error("[Vercel Blob Error]:", {
      name: error.name,
      message: error.message,
    });

    if (
      error.name === "BlobStoreNotFoundError" ||
      error.name === "BlobStoreSuspendedError" ||
      error.name === "BlobServiceNotAvailable"
    ) {
      return jsonError(
        `Blob storage unavailable (${error.name}). Verify your Vercel Blob store and BLOB_READ_WRITE_TOKEN.`,
        503
      );
    }
    if (error.name === "BlobAccessError" || error.name === "BlobClientTokenExpiredError") {
      return jsonError(
        `Blob access error (${error.name}). Verify BLOB_READ_WRITE_TOKEN permissions in Vercel.`,
        403
      );
    }
    if (error.name === "BlobFileTooLargeError") {
      return jsonError("File exceeds Vercel Blob size limit.", 413);
    }
    if (error.name === "BlobServiceRateLimited") {
      return jsonError("Blob storage is rate-limited. Please retry shortly.", 429);
    }
    return jsonError(`Blob storage operation failed: ${error.message}`, 502);
  }

  console.error("[API Error]:", {
    name: error instanceof Error ? error.name : "Unknown",
    message: error instanceof Error ? error.message : "Unexpected error",
  });
  return jsonError("An unexpected server error occurred.", 500);
}

/**
 * Strips internal storage keys before returning admin version records.
 */
export function sanitizeCvRecordForAdmin(record: CvVersionRecord) {
  return {
    id: record.id,
    filename: record.filename,
    versionDate: record.versionDate,
    uploadedAt: record.uploadedAt,
    fileSize: record.fileSize,
    storageProvider: record.storageProvider,
    isPublished: record.isPublished,
  };
}
