import nodemailer from "nodemailer";

export type ContactProvider = "smtp" | "resend" | "web3forms" | "none";

export interface ValidatedContactInput {
  fullName: string;
  email: string;
  subject: string;
  message: string;
  honeypot?: string;
}

export interface ContactSendResult {
  delivered: boolean;
  provider: ContactProvider;
  mailtoUrl?: string;
  message: string;
}

const EMAIL_REGEX = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

/**
 * Escapes HTML special characters to prevent HTML injection in email templates.
 */
export function escapeHtml(value: string): string {
  return value
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&#39;");
}

/**
 * Validates and normalizes incoming contact form payloads.
 */
export function validateContactPayload(
  raw: Record<string, unknown>
):
  | { ok: true; data: ValidatedContactInput }
  | { ok: false; error: string } {
  const fullName =
    typeof raw.fullName === "string" ? raw.fullName.trim() : "";
  const email = typeof raw.email === "string" ? raw.email.trim() : "";
  const subject = typeof raw.subject === "string" ? raw.subject.trim() : "";
  const message = typeof raw.message === "string" ? raw.message.trim() : "";
  const honeypot =
    typeof raw.website === "string" ? raw.website.trim() : "";

  if (honeypot.length > 0) {
    return { ok: false, error: "Spam check failed." };
  }
  if (fullName.length < 2 || fullName.length > 120) {
    return {
      ok: false,
      error: "Full Name must be between 2 and 120 characters.",
    };
  }
  if (!EMAIL_REGEX.test(email) || email.length > 160) {
    return { ok: false, error: "Please provide a valid email address." };
  }
  if (subject.length < 3 || subject.length > 180) {
    return {
      ok: false,
      error: "Subject must be between 3 and 180 characters.",
    };
  }
  if (message.length < 10 || message.length > 4000) {
    return {
      ok: false,
      error: "Message must be between 10 and 4000 characters.",
    };
  }

  return {
    ok: true,
    data: { fullName, email, subject, message },
  };
}

/**
 * Detects which server-side email delivery provider is configured.
 */
export function detectContactProvider(): ContactProvider {
  const smtpUser = process.env.SMTP_USER?.trim();
  const smtpPass = process.env.SMTP_PASS?.trim();
  if (smtpUser && smtpPass) {
    return "smtp";
  }

  const resendKey = process.env.RESEND_API_KEY?.trim();
  if (resendKey) {
    return "resend";
  }

  const web3formsKey = process.env.WEB3FORMS_ACCESS_KEY?.trim();
  if (web3formsKey) {
    return "web3forms";
  }

  return "none";
}

function buildHtmlEmail(input: ValidatedContactInput): string {
  const safeName = escapeHtml(input.fullName);
  const safeEmail = escapeHtml(input.email);
  const safeSubject = escapeHtml(input.subject);
  const safeMessage = escapeHtml(input.message).replace(/\r?\n/g, "<br />");

  return `
  <div style="font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif; max-width: 600px; margin: 0 auto; padding: 24px; background: #f8fafc; color: #172033; border-radius: 12px; border: 1px solid #e2e8f0;">
    <h2 style="margin: 0 0 16px; color: #2563eb;">New Portfolio Inquiry</h2>
    <p style="margin: 6px 0;"><strong>From:</strong> ${safeName} (${safeEmail})</p>
    <p style="margin: 6px 0;"><strong>Subject:</strong> ${safeSubject}</p>
    <hr style="margin: 16px 0; border: none; border-top: 1px solid #cbd5e1;" />
    <div style="white-space: normal; line-height: 1.6; color: #334155;">${safeMessage}</div>
  </div>`;
}

export function buildMailtoFallback(
  toEmail: string,
  input: ValidatedContactInput
): string {
  return `mailto:${toEmail}?subject=${encodeURIComponent(
    `[Portfolio] ${input.subject}`
  )}&body=${encodeURIComponent(
    `Name: ${input.fullName}\nEmail: ${input.email}\n\n${input.message}`
  )}`;
}

/**
 * Dispatches contact message using configured SMTP, Resend, or Web3Forms,
 * or returns a transparent mailto fallback if no provider is configured.
 */
export async function sendContactEmail(
  input: ValidatedContactInput,
  defaultRecipientEmail: string
): Promise<ContactSendResult> {
  const provider = detectContactProvider();
  const toEmail = process.env.CONTACT_TO_EMAIL?.trim() || defaultRecipientEmail;
  const plainText = `New portfolio inquiry\n\nFrom: ${input.fullName} <${input.email}>\nSubject: ${input.subject}\n\n${input.message}`;
  const htmlBody = buildHtmlEmail(input);

  if (provider === "smtp") {
    const host = process.env.SMTP_HOST?.trim() || "smtp.gmail.com";
    const port = Number(process.env.SMTP_PORT?.trim() || "465");
    const secure =
      process.env.SMTP_SECURE?.trim() !== undefined &&
      process.env.SMTP_SECURE.trim() !== ""
        ? process.env.SMTP_SECURE.trim().toLowerCase() === "true"
        : port === 465;
    const user = process.env.SMTP_USER!.trim();
    const pass = process.env.SMTP_PASS!.replace(/\s+/g, "");
    const from =
      process.env.CONTACT_FROM_EMAIL?.trim() || `Portfolio Contact <${user}>`;

    const transporter = nodemailer.createTransport({
      host,
      port,
      secure,
      auth: { user, pass },
    });

    await transporter.sendMail({
      from,
      to: toEmail,
      replyTo: `${input.fullName} <${input.email}>`,
      subject: `[Portfolio Contact] ${input.subject}`,
      text: plainText,
      html: htmlBody,
    });

    return {
      delivered: true,
      provider: "smtp",
      message: "Thank you! Your message has been sent directly to Sagar Londhe.",
    };
  }

  if (provider === "resend") {
    const apiKey = process.env.RESEND_API_KEY!.trim();
    const fromEmail =
      process.env.CONTACT_FROM_EMAIL?.trim() ||
      "Portfolio Contact <onboarding@resend.dev>";

    const response = await fetch("https://api.resend.com/emails", {
      method: "POST",
      headers: {
        Authorization: `Bearer ${apiKey}`,
        "Content-Type": "application/json",
      },
      body: JSON.stringify({
        from: fromEmail,
        to: [toEmail],
        reply_to: input.email,
        subject: `[Portfolio Contact] ${input.subject}`,
        text: plainText,
        html: htmlBody,
      }),
    });

    if (!response.ok) {
      throw new Error(`Resend returned HTTP ${response.status}`);
    }

    return {
      delivered: true,
      provider: "resend",
      message: "Thank you! Your message has been sent directly to Sagar Londhe.",
    };
  }

  if (provider === "web3forms") {
    const accessKey = process.env.WEB3FORMS_ACCESS_KEY!.trim();
    const response = await fetch("https://api.web3forms.com/submit", {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        Accept: "application/json",
      },
      body: JSON.stringify({
        access_key: accessKey,
        name: input.fullName,
        email: input.email,
        subject: `[Portfolio Contact] ${input.subject}`,
        message: input.message,
      }),
    });

    if (!response.ok) {
      throw new Error(`Web3Forms returned HTTP ${response.status}`);
    }

    return {
      delivered: true,
      provider: "web3forms",
      message: "Thank you! Your message has been sent directly to Sagar Londhe.",
    };
  }

  return {
    delivered: false,
    provider: "none",
    mailtoUrl: buildMailtoFallback(toEmail, input),
    message:
      "Server email delivery is not configured yet (set SMTP_USER/SMTP_PASS, RESEND_API_KEY, or WEB3FORMS_ACCESS_KEY). Click below to send via your email app.",
  };
}
