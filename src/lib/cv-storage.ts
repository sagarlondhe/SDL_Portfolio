import crypto from "crypto";
import fs from "fs/promises";
import path from "path";
import { del, get, put, type PutBlobResult } from "@vercel/blob";
import type { CvVersionRecord, PublicCvInfo } from "@/types/portfolio";
import { portfolioData } from "@/data/portfolio";

type BlobAccess = "public" | "private";

interface CvManifest {
  versions: CvVersionRecord[];
  updatedAt: string;
}

const MANIFEST_BLOB_PATH = "cv/manifest.json";
const LOCAL_MANIFEST_NAME = "manifest.json";

let cachedBlobAccess: BlobAccess | null = null;

function getBlobToken(): string | null {
  const token = process.env.BLOB_READ_WRITE_TOKEN?.trim();
  return token && token.length > 0 ? token : null;
}

function isProductionServerlessWithoutBlob(): boolean {
  return process.env.VERCEL === "1" && !getBlobToken();
}

function getPreferredBlobAccess(): BlobAccess {
  const configured = process.env.BLOB_ACCESS?.trim().toLowerCase();
  if (configured === "public" || configured === "private") {
    return configured;
  }
  return cachedBlobAccess ?? "private";
}

function getOppositeBlobAccess(access: BlobAccess): BlobAccess {
  return access === "private" ? "public" : "private";
}

function isBlobAccessMismatchError(error: unknown): boolean {
  const message =
    error instanceof Error ? error.message.toLowerCase() : String(error).toLowerCase();
  return (
    message.includes("private store") ||
    message.includes("public store") ||
    message.includes("public access on a private") ||
    message.includes("private access on a public") ||
    (error instanceof Error && error.name === "BlobAccessError")
  );
}

async function putBlobWithAutoAccess(
  pathname: string,
  body: string | Buffer,
  options: {
    token: string;
    contentType: string;
    addRandomSuffix: boolean;
    allowOverwrite?: boolean;
    cacheControlMaxAge?: number;
  }
): Promise<PutBlobResult> {
  const firstAccess = getPreferredBlobAccess();
  try {
    const result = await put(pathname, body, {
      access: firstAccess,
      token: options.token,
      contentType: options.contentType,
      addRandomSuffix: options.addRandomSuffix,
      allowOverwrite: options.allowOverwrite,
      cacheControlMaxAge: options.cacheControlMaxAge,
    });
    cachedBlobAccess = firstAccess;
    return result;
  } catch (error) {
    if (!isBlobAccessMismatchError(error)) {
      throw error;
    }
    const fallbackAccess = getOppositeBlobAccess(firstAccess);
    const result = await put(pathname, body, {
      access: fallbackAccess,
      token: options.token,
      contentType: options.contentType,
      addRandomSuffix: options.addRandomSuffix,
      allowOverwrite: options.allowOverwrite,
      cacheControlMaxAge: options.cacheControlMaxAge,
    });
    cachedBlobAccess = fallbackAccess;
    return result;
  }
}

async function getBlobBufferWithAutoAccess(
  urlOrPathname: string,
  token: string
): Promise<Buffer | null> {
  const firstAccess = getPreferredBlobAccess();

  const fetchWithAccess = async (access: BlobAccess) => {
    const res = await get(urlOrPathname, {
      access,
      useCache: false,
      token,
    });
    if (!res || res.statusCode !== 200 || !res.stream) {
      return null;
    }
    const arrayBuf = await new Response(res.stream).arrayBuffer();
    return Buffer.from(arrayBuf);
  };

  try {
    const buf = await fetchWithAccess(firstAccess);
    if (buf !== null) {
      cachedBlobAccess = firstAccess;
    }
    return buf;
  } catch (error) {
    if (!isBlobAccessMismatchError(error)) {
      throw error;
    }
    const fallbackAccess = getOppositeBlobAccess(firstAccess);
    const buf = await fetchWithAccess(fallbackAccess);
    if (buf !== null) {
      cachedBlobAccess = fallbackAccess;
    }
    return buf;
  }
}

export function getLocalStorageDir(): string {
  const configured = process.env.CV_STORAGE_DIR?.trim();
  return configured
    ? path.resolve(process.cwd(), configured)
    : path.resolve(process.cwd(), "storage", "cv");
}

function getFallbackStaticPdfPath(): string {
  return path.resolve(
    process.cwd(),
    "public",
    portfolioData.resume.fallbackPath.replace(/^\/+/, "")
  );
}

function sortVersionsNewestFirst(versions: CvVersionRecord[]): CvVersionRecord[] {
  return [...versions].sort((a, b) => {
    const dateDiff = b.versionDate.localeCompare(a.versionDate);
    if (dateDiff !== 0) return dateDiff;
    return b.uploadedAt.localeCompare(a.uploadedAt);
  });
}

async function readLocalManifest(storageDir: string): Promise<CvManifest | null> {
  try {
    const raw = await fs.readFile(path.join(storageDir, LOCAL_MANIFEST_NAME), "utf8");
    const parsed = JSON.parse(raw) as CvManifest;
    return Array.isArray(parsed.versions) ? parsed : null;
  } catch (error) {
    if ((error as NodeJS.ErrnoException).code === "ENOENT") {
      return null;
    }
    throw error;
  }
}

async function writeLocalManifest(
  storageDir: string,
  manifest: CvManifest
): Promise<void> {
  await fs.mkdir(storageDir, { recursive: true });
  const targetPath = path.join(storageDir, LOCAL_MANIFEST_NAME);
  const tmpPath = `${targetPath}.${crypto.randomUUID()}.tmp`;
  await fs.writeFile(tmpPath, JSON.stringify(manifest, null, 2), "utf8");
  await fs.rename(tmpPath, targetPath);
}

async function readBlobManifest(token: string): Promise<CvManifest | null> {
  const buffer = await getBlobBufferWithAutoAccess(MANIFEST_BLOB_PATH, token);
  if (!buffer) return null;

  const parsed = JSON.parse(buffer.toString("utf8")) as CvManifest;
  return Array.isArray(parsed.versions) ? parsed : null;
}

async function writeBlobManifest(
  token: string,
  manifest: CvManifest
): Promise<void> {
  await putBlobWithAutoAccess(
    MANIFEST_BLOB_PATH,
    JSON.stringify(manifest, null, 2),
    {
      token,
      addRandomSuffix: false,
      allowOverwrite: true,
      contentType: "application/json",
      cacheControlMaxAge: 60,
    }
  );
}

/**
 * Seeds initial CV record from the bundled resume PDF only on a fresh store
 * (when no manifest exists yet). Never re-seeds after an admin explicitly deletes all CVs.
 */
async function ensureManifestInitialized(): Promise<CvManifest> {
  const blobToken = getBlobToken();

  if (blobToken) {
    const existing = await readBlobManifest(blobToken);
    if (existing) return existing;

    const fallbackFile = await readBundledFallbackPdf();
    if (!fallbackFile) {
      const empty: CvManifest = { versions: [], updatedAt: new Date().toISOString() };
      await writeBlobManifest(blobToken, empty);
      return empty;
    }

    const seededFilename = portfolioData.resume.fallbackFilename;
    const blob = await putBlobWithAutoAccess(
      `cv/files/${seededFilename}`,
      fallbackFile.buffer,
      {
        token: blobToken,
        addRandomSuffix: true,
        contentType: "application/pdf",
      }
    );

    const record: CvVersionRecord = {
      id: crypto.randomUUID(),
      filename: seededFilename,
      versionDate: portfolioData.resume.fallbackUpdateDate,
      uploadedAt: new Date().toISOString(),
      fileSize: fallbackFile.buffer.length,
      sha256: fallbackFile.sha256,
      storageProvider: "vercel-blob",
      storageKey: blob.url,
      isPublished: true,
    };

    const manifest: CvManifest = {
      versions: [record],
      updatedAt: new Date().toISOString(),
    };
    await writeBlobManifest(blobToken, manifest);
    return manifest;
  }

  // Local persistent filesystem storage
  const storageDir = getLocalStorageDir();
  const existing = await readLocalManifest(storageDir);
  if (existing) return existing;

  const fallbackFile = await readBundledFallbackPdf();
  if (!fallbackFile) {
    const empty: CvManifest = { versions: [], updatedAt: new Date().toISOString() };
    await writeLocalManifest(storageDir, empty);
    return empty;
  }

  const filesDir = path.join(storageDir, "files");
  await fs.mkdir(filesDir, { recursive: true });

  const seededFilename = portfolioData.resume.fallbackFilename;
  const safeStorageKey = `${crypto.randomUUID()}_${seededFilename}`;
  await fs.writeFile(path.join(filesDir, safeStorageKey), fallbackFile.buffer);

  const record: CvVersionRecord = {
    id: crypto.randomUUID(),
    filename: seededFilename,
    versionDate: portfolioData.resume.fallbackUpdateDate,
    uploadedAt: new Date().toISOString(),
    fileSize: fallbackFile.buffer.length,
    sha256: fallbackFile.sha256,
    storageProvider: "local",
    storageKey: safeStorageKey,
    isPublished: true,
  };

  const manifest: CvManifest = {
    versions: [record],
    updatedAt: new Date().toISOString(),
  };
  await writeLocalManifest(storageDir, manifest);
  return manifest;
}

async function saveManifest(manifest: CvManifest): Promise<void> {
  const blobToken = getBlobToken();
  manifest.updatedAt = new Date().toISOString();
  if (blobToken) {
    await writeBlobManifest(blobToken, manifest);
  } else {
    await writeLocalManifest(getLocalStorageDir(), manifest);
  }
}

async function readBundledFallbackPdf(): Promise<{
  buffer: Buffer;
  sha256: string;
} | null> {
  try {
    const buffer = await fs.readFile(getFallbackStaticPdfPath());
    const sha256 = crypto.createHash("sha256").update(buffer).digest("hex");
    return { buffer, sha256 };
  } catch {
    return null;
  }
}

export class CvStorageError extends Error {
  status: number;
  constructor(message: string, status = 500) {
    super(message);
    this.status = status;
  }
}

/**
 * Returns public metadata for the single currently published CV.
 * Falls back gracefully to the bundled resume PDF if storage is temporarily unavailable.
 */
export async function getPublishedCvInfo(): Promise<PublicCvInfo | null> {
  try {
    const manifest = await ensureManifestInitialized();
    const published = manifest.versions.find((v) => v.isPublished);
    if (!published) {
      return null;
    }

    return {
      filename: published.filename,
      versionDate: published.versionDate,
      uploadedAt: published.uploadedAt,
      fileSize: published.fileSize,
      downloadUrl: "/api/cv/download",
      source: "managed",
    };
  } catch (error) {
    console.error("[CV] Storage read unavailable, using bundled fallback:", {
      message: error instanceof Error ? error.message : "Unknown error",
    });
    const fallback = await readBundledFallbackPdf();
    if (!fallback) return null;

    return {
      filename: portfolioData.resume.fallbackFilename,
      versionDate: portfolioData.resume.fallbackUpdateDate,
      uploadedAt: portfolioData.resume.fallbackUpdateDate,
      fileSize: fallback.buffer.length,
      downloadUrl: portfolioData.resume.fallbackPath,
      source: "fallback",
    };
  }
}

/**
 * Reads the binary PDF buffer for the single currently published CV.
 */
export async function getPublishedCvFile(): Promise<{
  filename: string;
  buffer: Buffer;
} | null> {
  try {
    const manifest = await ensureManifestInitialized();
    const published = manifest.versions.find((v) => v.isPublished);
    if (!published) {
      return null;
    }

    if (published.storageProvider === "vercel-blob") {
      const blobToken = getBlobToken();
      if (!blobToken) {
        throw new Error("BLOB_READ_WRITE_TOKEN missing during download");
      }
      const buffer = await getBlobBufferWithAutoAccess(
        published.storageKey,
        blobToken
      );
      if (!buffer) {
        throw new Error("Published CV blob object not found in store");
      }
      return {
        filename: published.filename,
        buffer,
      };
    }

    const filePath = path.join(
      getLocalStorageDir(),
      "files",
      path.basename(published.storageKey)
    );
    const buffer = await fs.readFile(filePath);
    return {
      filename: published.filename,
      buffer,
    };
  } catch (error) {
    console.error("[CV] Download storage error, attempting bundled fallback:", {
      message: error instanceof Error ? error.message : "Unknown error",
    });
    const fallback = await readBundledFallbackPdf();
    if (!fallback) return null;
    return {
      filename: portfolioData.resume.fallbackFilename,
      buffer: fallback.buffer,
    };
  }
}

/**
 * Admin: returns all historical CV versions sorted newest first.
 */
export async function listCvHistory(): Promise<CvVersionRecord[]> {
  if (isProductionServerlessWithoutBlob()) {
    throw new CvStorageError(
      "Persistent storage is not configured for serverless production. Set BLOB_READ_WRITE_TOKEN.",
      503
    );
  }
  const manifest = await ensureManifestInitialized();
  return sortVersionsNewestFirst(manifest.versions);
}

/**
 * Admin: uploads and stores a validated CV PDF, preventing duplicates.
 * Publishes the new version only after storage succeeds.
 */
export async function uploadAndStoreCv(params: {
  filename: string;
  versionDate: string;
  buffer: Buffer;
  sha256: string;
  publishImmediately: boolean;
}): Promise<CvVersionRecord> {
  if (isProductionServerlessWithoutBlob()) {
    throw new CvStorageError(
      "Cannot upload CV in serverless production without persistent storage. Set BLOB_READ_WRITE_TOKEN.",
      503
    );
  }

  const manifest = await ensureManifestInitialized();

  const duplicateByName = manifest.versions.find(
    (v) => v.filename.toLowerCase() === params.filename.toLowerCase()
  );
  if (duplicateByName) {
    throw new CvStorageError(
      `A CV with filename '${params.filename}' already exists.`,
      409
    );
  }

  const duplicateByHash = manifest.versions.find(
    (v) => v.sha256 === params.sha256
  );
  if (duplicateByHash) {
    throw new CvStorageError(
      `Duplicate file content detected (matches existing version '${duplicateByHash.filename}').`,
      409
    );
  }

  const blobToken = getBlobToken();
  const id = crypto.randomUUID();
  let storageProvider: CvVersionRecord["storageProvider"] = "local";
  let storageKey = "";

  if (blobToken) {
    const blob = await putBlobWithAutoAccess(
      `cv/files/${params.filename}`,
      params.buffer,
      {
        token: blobToken,
        addRandomSuffix: true,
        contentType: "application/pdf",
      }
    );
    storageProvider = "vercel-blob";
    storageKey = blob.url;
  } else {
    const filesDir = path.join(getLocalStorageDir(), "files");
    await fs.mkdir(filesDir, { recursive: true });
    const safeKey = `${id}_${path.basename(params.filename)}`;
    await fs.writeFile(path.join(filesDir, safeKey), params.buffer);
    storageProvider = "local";
    storageKey = safeKey;
  }

  try {
    if (params.publishImmediately) {
      manifest.versions = manifest.versions.map((v) => ({
        ...v,
        isPublished: false,
      }));
    }

    const newRecord: CvVersionRecord = {
      id,
      filename: params.filename,
      versionDate: params.versionDate,
      uploadedAt: new Date().toISOString(),
      fileSize: params.buffer.length,
      sha256: params.sha256,
      storageProvider,
      storageKey,
      isPublished: params.publishImmediately,
    };

    manifest.versions.push(newRecord);
    await saveManifest(manifest);

    console.info("[CV] Uploaded CV version:", {
      id: newRecord.id,
      filename: newRecord.filename,
      published: newRecord.isPublished,
      provider: newRecord.storageProvider,
    });

    return newRecord;
  } catch (error) {
    // Roll back stored binary if manifest persistence fails
    if (storageProvider === "vercel-blob" && blobToken) {
      await del(storageKey, { token: blobToken }).catch(() => undefined);
    } else if (storageProvider === "local") {
      await fs
        .unlink(path.join(getLocalStorageDir(), "files", storageKey))
        .catch(() => undefined);
    }
    throw error;
  }
}

/**
 * Admin: sets exactly one CV version as published.
 */
export async function publishCvVersion(id: string): Promise<CvVersionRecord> {
  if (isProductionServerlessWithoutBlob()) {
    throw new CvStorageError(
      "Persistent storage is not configured. Set BLOB_READ_WRITE_TOKEN.",
      503
    );
  }

  const manifest = await ensureManifestInitialized();
  const target = manifest.versions.find((v) => v.id === id);
  if (!target) {
    throw new CvStorageError(`CV version '${id}' not found.`, 404);
  }

  manifest.versions = manifest.versions.map((v) => ({
    ...v,
    isPublished: v.id === id,
  }));

  await saveManifest(manifest);
  const updated = manifest.versions.find((v) => v.id === id)!;

  console.info("[CV] Published CV version:", {
    id: updated.id,
    filename: updated.filename,
  });

  return updated;
}

/**
 * Admin: deletes a CV version and removes its stored binary.
 */
export async function deleteCvVersion(id: string): Promise<{ deleted: CvVersionRecord }> {
  if (isProductionServerlessWithoutBlob()) {
    throw new CvStorageError(
      "Persistent storage is not configured. Set BLOB_READ_WRITE_TOKEN.",
      503
    );
  }

  const manifest = await ensureManifestInitialized();
  const index = manifest.versions.findIndex((v) => v.id === id);
  if (index === -1) {
    throw new CvStorageError(`CV version '${id}' not found.`, 404);
  }

  const [removed] = manifest.versions.splice(index, 1);
  await saveManifest(manifest);

  const blobToken = getBlobToken();
  if (removed.storageProvider === "vercel-blob" && blobToken) {
    await del(removed.storageKey, { token: blobToken }).catch((err) => {
      console.error("[CV] Failed to delete blob object:", {
        id: removed.id,
        message: err instanceof Error ? err.message : "Unknown error",
      });
    });
  } else if (removed.storageProvider === "local") {
    const filePath = path.join(
      getLocalStorageDir(),
      "files",
      path.basename(removed.storageKey)
    );
    await fs.unlink(filePath).catch(() => undefined);
  }

  console.info("[CV] Deleted CV version:", {
    id: removed.id,
    filename: removed.filename,
  });

  return { deleted: removed };
}
