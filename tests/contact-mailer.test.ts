import assert from "node:assert/strict";
import test from "node:test";
import {
  buildMailtoFallback,
  detectContactProvider,
  escapeHtml,
  validateContactPayload,
} from "../src/lib/contact-mailer.ts";

test("validateContactPayload validates fields and blocks honeypot spam", () => {
  const valid = validateContactPayload({
    fullName: "Priya Sharma",
    email: "priya@company.com",
    subject: "Full-Stack Role",
    message: "We would like to schedule an interview next week.",
  });
  assert.equal(valid.ok, true);

  const spam = validateContactPayload({
    fullName: "Bot",
    email: "bot@spam.com",
    subject: "Hello",
    message: "This is automated spam message.",
    website: "https://spam.example",
  });
  assert.equal(spam.ok, false);

  const badEmail = validateContactPayload({
    fullName: "Priya",
    email: "not-an-email",
    subject: "Hello",
    message: "Valid length message here.",
  });
  assert.equal(badEmail.ok, false);
});

test("escapeHtml escapes HTML injection characters", () => {
  assert.equal(
    escapeHtml('<script>alert("xss")</script> & \'test\''),
    "&lt;script&gt;alert(&quot;xss&quot;)&lt;/script&gt; &amp; &#39;test&#39;"
  );
});

test("detectContactProvider selects smtp, resend, web3forms, or none", () => {
  const orig = { ...process.env };
  try {
    delete process.env.SMTP_USER;
    delete process.env.SMTP_PASS;
    delete process.env.RESEND_API_KEY;
    delete process.env.WEB3FORMS_ACCESS_KEY;
    assert.equal(detectContactProvider(), "none");

    process.env.WEB3FORMS_ACCESS_KEY = "w3f-key";
    assert.equal(detectContactProvider(), "web3forms");

    process.env.RESEND_API_KEY = "re_test_key";
    assert.equal(detectContactProvider(), "resend");

    process.env.SMTP_USER = "user@gmail.com";
    process.env.SMTP_PASS = "app-pass";
    assert.equal(detectContactProvider(), "smtp");
  } finally {
    process.env = orig;
  }
});

test("buildMailtoFallback generates encoded mailto URI", () => {
  const url = buildMailtoFallback("sdl9764177106@gmail.com", {
    fullName: "Priya Sharma",
    email: "priya@company.com",
    subject: "Interview",
    message: "Let's connect.",
  });
  assert.ok(url.startsWith("mailto:sdl9764177106@gmail.com?subject="));
  assert.ok(url.includes("Priya%20Sharma"));
});
