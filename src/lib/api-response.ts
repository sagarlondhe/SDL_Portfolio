import { NextResponse } from "next/server";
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
  console.error("[API Error]:", {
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
