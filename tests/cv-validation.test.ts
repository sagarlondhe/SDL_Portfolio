import assert from "node:assert/strict";
import test from "node:test";
import {
  validateCvFilename,
  validatePdfBuffer,
} from "../src/lib/cv-validation.ts";
import {
  constantTimeMatch,
  createAdminSessionCookieValue,
  verifyAdminSessionCookieValue,
} from "../src/lib/admin-auth.ts";

test("validateCvFilename accepts valid Sagar_MERN_Stack_CV_DD_MMM_YYYY.pdf", () => {
  const result = validateCvFilename("Sagar_MERN_Stack_CV_16_Dec_2026.pdf");
  assert.equal(result.ok, true);
  if (result.ok) {
    assert.equal(result.data.filename, "Sagar_MERN_Stack_CV_16_Dec_2026.pdf");
    assert.equal(result.data.versionDate, "2026-12-16");
  }
});

test("validateCvFilename rejects invalid calendar dates, wrong naming, and path traversal", () => {
  assert.equal(validateCvFilename("Sagar_MERN_Stack_CV_30_Feb_2026.pdf").ok, false);
  assert.equal(validateCvFilename("resume.pdf").ok, false);
  assert.equal(
    validateCvFilename("../Sagar_MERN_Stack_CV_16_Dec_2026.pdf").ok,
    false
  );
  assert.equal(
    validateCvFilename("sub/Sagar_MERN_Stack_CV_16_Dec_2026.pdf").ok,
    false
  );
});

test("validatePdfBuffer verifies PDF magic bytes, MIME type, and size limit", () => {
  const validPdf = Buffer.from("%PDF-1.4\n1 0 obj\n<<>>\nendobj\n%%EOF", "ascii");
  const okRes = validatePdfBuffer(validPdf, "application/pdf", 1024);
  assert.equal(okRes.ok, true);

  const nonPdf = Buffer.from("MZ-fake-executable-bytes", "ascii");
  const badSig = validatePdfBuffer(nonPdf, "application/pdf", 1024);
  assert.equal(badSig.ok, false);
  if (!badSig.ok) assert.equal(badSig.status, 400);

  const badMime = validatePdfBuffer(validPdf, "text/plain", 1024);
  assert.equal(badMime.ok, false);
  if (!badMime.ok) assert.equal(badMime.status, 415);

  const oversized = validatePdfBuffer(validPdf, "application/pdf", 10);
  assert.equal(oversized.ok, false);
  if (!oversized.ok) assert.equal(oversized.status, 413);
});

test("admin auth constantTimeMatch and HMAC session cookies", () => {
  assert.equal(constantTimeMatch("secret-token-123", "secret-token-123"), true);
  assert.equal(constantTimeMatch("secret-token-123", "wrong-token"), false);

  const token = "super-secret-admin-token-2026";
  const cookie = createAdminSessionCookieValue(token);
  assert.equal(verifyAdminSessionCookieValue(cookie, token), true);
  assert.equal(verifyAdminSessionCookieValue(cookie, "different-token"), false);
  assert.equal(verifyAdminSessionCookieValue("tampered.cookie.value", token), false);
});
