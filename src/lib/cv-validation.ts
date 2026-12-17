import crypto from "crypto";
import path from "path";

const CV_FILENAME_REGEX =
  /^Sagar_MERN_Stack_CV_(\d{2})_([A-Z][a-z]{2})_(\d{4})\.pdf$/;

const MONTH_INDEX: Record<string, number> = {
  Jan: 0,
  Feb: 1,
  Mar: 2,
  Apr: 3,
  May: 4,
  Jun: 5,
  Jul: 6,
  Aug: 7,
  Sep: 8,
  Oct: 9,
  Nov: 10,
  Dec: 11,
};

export interface ValidatedCvFilename {
  filename: string;
  versionDate: string; // ISO YYYY-MM-DD
}

/**
 * Returns the maximum allowed CV upload size in bytes (configurable via CV_MAX_FILE_SIZE_MB).
 */
export function getMaxCvFileSizeBytes(): number {
  const raw = process.env.CV_MAX_FILE_SIZE_MB;
  const mb = raw ? Number(raw) : 5;
  const safeMb = Number.isFinite(mb) && mb > 0 && mb <= 50 ? mb : 5;
  return Math.floor(safeMb * 1024 * 1024);
}

/**
 * Prevents path traversal and validates the strict CV naming convention:
 * Sagar_MERN_Stack_CV_DD_MMM_YYYY.pdf (e.g., Sagar_MERN_Stack_CV_16_Dec_2026.pdf)
 */
export function validateCvFilename(
  rawFilename: string
): { ok: true; data: ValidatedCvFilename } | { ok: false; error: string } {
  if (!rawFilename || typeof rawFilename !== "string") {
    return { ok: false, error: "Filename is required." };
  }

  // Reject path traversal attempts or directory separators explicitly
  if (
    rawFilename.includes("/") ||
    rawFilename.includes("\\") ||
    rawFilename.includes("..") ||
    rawFilename.includes("\0")
  ) {
    return {
      ok: false,
      error: "Invalid filename: path separators or traversal sequences are not allowed.",
    };
  }

  const baseName = path.basename(rawFilename.trim());
  const match = baseName.match(CV_FILENAME_REGEX);
  if (!match) {
    return {
      ok: false,
      error:
        "Filename must follow Sagar_MERN_Stack_CV_DD_MMM_YYYY.pdf (example: Sagar_MERN_Stack_CV_16_Dec_2026.pdf).",
    };
  }

  const day = Number(match[1]);
  const monthAbbr = match[2];
  const year = Number(match[3]);
  const monthIndex = MONTH_INDEX[monthAbbr];

  if (monthIndex === undefined) {
    return {
      ok: false,
      error: `Invalid month '${monthAbbr}'. Use 3-letter title-case month abbreviation (Jan–Dec).`,
    };
  }

  if (year < 2020 || year > 2100) {
    return {
      ok: false,
      error: "CV filename year must be between 2020 and 2100.",
    };
  }

  // Verify calendar validity (e.g., reject Feb 30 or Apr 31)
  const dateObj = new Date(Date.UTC(year, monthIndex, day));
  if (
    dateObj.getUTCFullYear() !== year ||
    dateObj.getUTCMonth() !== monthIndex ||
    dateObj.getUTCDate() !== day
  ) {
    return {
      ok: false,
      error: `Invalid calendar date in filename: ${match[1]} ${monthAbbr} ${match[3]}.`,
    };
  }

  const mm = String(monthIndex + 1).padStart(2, "0");
  const dd = String(day).padStart(2, "0");

  return {
    ok: true,
    data: {
      filename: baseName,
      versionDate: `${year}-${mm}-${dd}`,
    },
  };
}

/**
 * Validates PDF MIME type, size limit, and %PDF- magic bytes.
 */
export function validatePdfBuffer(
  buffer: Buffer,
  mimeType: string | undefined,
  maxBytes = getMaxCvFileSizeBytes()
): { ok: true; sha256: string } | { ok: false; error: string; status: number } {
  if (buffer.length === 0) {
    return { ok: false, error: "Uploaded file is empty.", status: 400 };
  }

  if (buffer.length > maxBytes) {
    const maxMb = (maxBytes / (1024 * 1024)).toFixed(1);
    return {
      ok: false,
      error: `File exceeds the maximum allowed size of ${maxMb} MB.`,
      status: 413,
    };
  }

  if (
    mimeType &&
    mimeType !== "application/pdf" &&
    mimeType !== "application/x-pdf" &&
    mimeType !== "application/octet-stream"
  ) {
    return {
      ok: false,
      error: `Unsupported file type '${mimeType}'. Only PDF files (application/pdf) are allowed.`,
      status: 415,
    };
  }

  // Verify PDF magic header (%PDF-)
  const header = buffer.subarray(0, 5).toString("ascii");
  if (header !== "%PDF-") {
    return {
      ok: false,
      error: "Invalid PDF content. The uploaded file does not have a valid PDF signature.",
      status: 400,
    };
  }

  const sha256 = crypto.createHash("sha256").update(buffer).digest("hex");
  return { ok: true, sha256 };
}
