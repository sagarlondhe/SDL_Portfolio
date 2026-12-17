import crypto from "crypto";
import fs from "fs/promises";
import path from "path";
import { del, list, put } from "@vercel/blob";
import type { CvVersionRecord, PublicCvInfo } from "@/types/portfolio";
import { portfolioData } from "@/data/portfolio";

interface CvManifest {
  versions: CvVersionRecord[];
  updatedAt: string;
}

const MANIFEST_BLOB_PATH = "cv/manifest.json";
const LOCAL_MANIFEST_NAME = "manifest.json";

function getBlobToken(): string | null {
  const token = process.env.BLOB_READ_WRITE_TOKEN?.trim();
  return token && token.length > 0 ? token : null;
}

function isProductionServerlessWithoutBlob(): boolean {
  return process.env.VERCEL === "1" && !getBlobToken();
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
  const result = await list({ prefix: MANIFEST_BLOB_PATH, limit: 5, token });
  const manifestBlob = result.blobs.find((b) => b.pathname === MANIFEST_BLOB_PATH);
  if (!manifestBlob) return null;

  const cacheBuster = manifestBlob.uploadedAt
    ? `?v=${new Date(manifestBlob.uploadedAt).getTime()}`
    : `?v=${Date.now()}`;
  const response = await fetch(`${manifestBlob.url}${cacheBuster}`, {
    cache: "no-store",
  });
  if (!response.ok) {
    throw new Error(`Failed to fetch CV manifest (${response.status})`);
  }
  const parsed = (await response.json()) as CvManifest;
  return Array.isArray(parsed.versions) ? parsed : null;
}

async function writeBlobManifest(
  token: string,
  manifest: CvManifest
): Promise<void> {
  // Delete old manifest blob before writing updated version to ensure clean state
  const existing = await list({ prefix: MANIFEST_BLOB_PATH, limit: 5, token });
  const oldUrls = existing.blobs
    .filter((b) => b.pathname === MANIFEST_BLOB_PATH)
    .map((b) => b.url);
  if (oldUrls.length > 0) {
    await del(oldUrls, { token });
  }

  await put(MANIFEST_BLOB_PATH, JSON.stringify(manifest, null, 2), {
    access: "public",
    addRandomSuffix: false,
    contentType: "application/json",
    cacheControlMaxAge: 0,
    token,
  });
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
    const blob = await put(`cv/files/${seededFilename}`, fallbackFile.buffer, {
      access: "public",
      addRandomSuffix: true,
      contentType: "application/pdf",
      token: blobToken,
    });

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
      const response = await fetch(published.storageKey, { cache: "no-store" });
      if (!response.ok) {
        throw new Error(`Blob download failed (${response.status})`);
      }
      const arrayBuf = await response.arrayBuffer();
      return {
        filename: published.filename,
        buffer: Buffer.from(arrayBuf),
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
    const blob = await put(`cv/files/${params.filename}`, params.buffer, {
      access: "public",
      addRandomSuffix: true,
      contentType: "application/pdf",
      token: blobToken,
    });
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
