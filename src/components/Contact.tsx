"use client";

import { useState, type FormEvent } from "react";
import { motion } from "motion/react";
import {
  AlertCircle,
  Check,
  CheckCircle2,
  Copy,
  ExternalLink,
  Github,
  Linkedin,
  Loader2,
  Mail,
  MapPin,
  Phone,
  Send,
  X,
} from "lucide-react";
import { portfolioData } from "@/data/portfolio";
import { SectionHeading } from "@/components/SectionHeading";

interface FormState {
  fullName: string;
  email: string;
  subject: string;
  message: string;
  website: string; // Honeypot field for spam bots
}

interface FormErrors {
  fullName?: string;
  email?: string;
  subject?: string;
  message?: string;
}

const initialFormState: FormState = {
  fullName: "",
  email: "",
  subject: "",
  message: "",
  website: "",
};

const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

export function Contact() {
  const { personal, contact } = portfolioData;
  const [form, setForm] = useState<FormState>(initialFormState);
  const [errors, setErrors] = useState<FormErrors>({});
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [copiedEmail, setCopiedEmail] = useState(false);
  const [statusMessage, setStatusMessage] = useState<{
    type: "success" | "fallback" | "error";
    text: string;
    mailtoUrl?: string;
  } | null>(null);

  const validate = (): FormErrors => {
    const next: FormErrors = {};
    if (form.fullName.trim().length < 2) {
      next.fullName = "Please enter your full name (at least 2 characters).";
    }
    if (!emailRegex.test(form.email.trim())) {
      next.email = "Please enter a valid email address.";
    }
    if (form.subject.trim().length < 3) {
      next.subject = "Please enter a brief subject (at least 3 characters).";
    }
    if (form.message.trim().length < 10) {
      next.message = "Please enter a message (at least 10 characters).";
    }
    return next;
  };

  const updateField = <K extends keyof FormState>(field: K, value: FormState[K]) => {
    setForm((prev) => ({ ...prev, [field]: value }));
    if (field in errors) {
      setErrors((prev) => ({ ...prev, [field]: undefined }));
    }
  };

  const handleCopyEmail = async () => {
    try {
      await navigator.clipboard.writeText(personal.email);
      setCopiedEmail(true);
      setTimeout(() => setCopiedEmail(false), 2000);
    } catch {
      // Clipboard unavailable
    }
  };

  const handleSubmit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    setStatusMessage(null);

    const validationErrors = validate();
    setErrors(validationErrors);
    if (Object.keys(validationErrors).length > 0) {
      return;
    }

    setIsSubmitting(true);
    try {
      const response = await fetch("/api/contact", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(form),
      });

      const payload = (await response.json()) as {
        delivered?: boolean;
        fallback?: "mailto";
        mailtoUrl?: string;
        message?: string;
        error?: string;
      };

      if (!response.ok) {
        setStatusMessage({
          type: "error",
          text:
            payload.error ||
            "Could not process your request. Please use the direct email link instead.",
        });
        return;
      }

      if (payload.delivered) {
        setStatusMessage({
          type: "success",
          text:
            payload.message ||
            "Thank you! Your message has been sent to Sagar Londhe.",
        });
        setForm(initialFormState);
        setErrors({});
        return;
      }

      setStatusMessage({
        type: "fallback",
        text:
          payload.message ||
          "Direct server email delivery is not configured yet. Click below to open your email app with your message pre-filled.",
        mailtoUrl: payload.mailtoUrl,
      });
    } catch {
      const mailtoFallback = `mailto:${personal.email}?subject=${encodeURIComponent(
        form.subject.trim()
      )}&body=${encodeURIComponent(
        `From: ${form.fullName.trim()} (${form.email.trim()})\n\n${form.message.trim()}`
      )}`;
      setStatusMessage({
        type: "fallback",
        text: "Unable to reach the contact endpoint right now. You can send your message directly using your email client below.",
        mailtoUrl: mailtoFallback,
      });
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <section
      id="contact"
      className="border-t border-[var(--border-subtle)] py-16 sm:py-20"
    >
      <div className="mx-auto max-w-6xl px-4 sm:px-6 lg:px-8">
        <SectionHeading
          eyebrow="Contact"
          title={contact.heading}
          description={contact.subheading}
        />

        <div className="grid gap-8 lg:grid-cols-12">
          {/* Contact Details */}
          <motion.div
            initial={{ opacity: 0, y: 16 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, margin: "-60px" }}
            transition={{ duration: 0.4 }}
            className="space-y-4 lg:col-span-5"
          >
            <div className="surface-card rounded-2xl p-6">
              <h3 className="text-lg font-bold text-[var(--text-main)]">
                Direct Contact Information
              </h3>
              <p className="mt-1.5 text-sm text-[var(--text-secondary)]">
                {contact.responseNote}
              </p>

              <div className="mt-6 space-y-4 text-sm">
                <div className="flex items-center justify-between gap-2 rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-primary)]/70 p-3.5 transition-colors hover:border-[var(--border-strong)]">
                  <a
                    href={`mailto:${personal.email}`}
                    className="flex min-w-0 items-start gap-3.5"
                  >
                    <Mail
                      className="mt-0.5 h-5 w-5 shrink-0 text-[var(--accent-blue)]"
                      aria-hidden="true"
                    />
                    <div className="min-w-0">
                      <p className="text-xs font-medium text-[var(--text-secondary)]">
                        Email
                      </p>
                      <p className="font-semibold text-[var(--text-main)] break-all">
                        {personal.email}
                      </p>
                    </div>
                  </a>

                  <button
                    type="button"
                    onClick={() => void handleCopyEmail()}
                    aria-label="Copy email address"
                    title="Copy email address"
                    className="inline-flex h-8 w-8 shrink-0 items-center justify-center rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-card)] text-[var(--text-secondary)] hover:text-[var(--accent-blue)] cursor-pointer"
                  >
                    {copiedEmail ? (
                      <Check className="h-3.5 w-3.5 text-emerald-500" />
                    ) : (
                      <Copy className="h-3.5 w-3.5" />
                    )}
                  </button>
                </div>

                <a
                  href={`tel:${personal.phone.replace(/\s+/g, "")}`}
                  className="flex items-start gap-3.5 rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-primary)]/70 p-3.5 transition-colors hover:border-[var(--border-strong)]"
                >
                  <Phone
                    className="mt-0.5 h-5 w-5 shrink-0 text-[var(--accent-purple)]"
                    aria-hidden="true"
                  />
                  <div>
                    <p className="text-xs font-medium text-[var(--text-secondary)]">
                      Phone
                    </p>
                    <p className="font-semibold text-[var(--text-main)]">
                      {personal.phone}
                    </p>
                  </div>
                </a>

                <div className="flex items-start gap-3.5 rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-primary)]/70 p-3.5">
                  <MapPin
                    className="mt-0.5 h-5 w-5 shrink-0 text-[var(--accent-blue)]"
                    aria-hidden="true"
                  />
                  <div>
                    <p className="text-xs font-medium text-[var(--text-secondary)]">
                      Location
                    </p>
                    <p className="font-semibold text-[var(--text-main)]">
                      {personal.location}
                    </p>
                  </div>
                </div>
              </div>

              <div className="mt-6 flex flex-wrap gap-3 border-t border-[var(--border-subtle)] pt-5">
                <a
                  href={personal.socials.linkedin}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-2 rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-primary)] px-4 py-2 text-xs font-semibold text-[var(--text-main)] transition-colors hover:border-[var(--border-strong)] hover:text-[var(--accent-blue)]"
                >
                  <Linkedin className="h-4 w-4" aria-hidden="true" />
                  <span>LinkedIn</span>
                </a>
                <a
                  href={personal.socials.github}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-2 rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-primary)] px-4 py-2 text-xs font-semibold text-[var(--text-main)] transition-colors hover:border-[var(--border-strong)] hover:text-[var(--accent-blue)]"
                >
                  <Github className="h-4 w-4" aria-hidden="true" />
                  <span>GitHub</span>
                </a>
              </div>
            </div>
          </motion.div>

          {/* Contact Form */}
          <motion.div
            initial={{ opacity: 0, y: 16 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, margin: "-60px" }}
            transition={{ duration: 0.45, delay: 0.05 }}
            className="lg:col-span-7"
          >
            <form
              onSubmit={handleSubmit}
              noValidate
              className="surface-card rounded-2xl p-6 sm:p-8"
            >
              {/* Honeypot anti-spam field */}
              <div className="hidden" aria-hidden="true">
                <label htmlFor="contact-website">Website</label>
                <input
                  id="contact-website"
                  name="website"
                  type="text"
                  tabIndex={-1}
                  autoComplete="off"
                  value={form.website}
                  onChange={(e) => updateField("website", e.target.value)}
                />
              </div>

              <div className="grid gap-5 sm:grid-cols-2">
                <div>
                  <label
                    htmlFor="contact-fullName"
                    className="block text-sm font-medium text-[var(--text-main)]"
                  >
                    Full Name <span className="text-rose-500">*</span>
                  </label>
                  <input
                    id="contact-fullName"
                    name="fullName"
                    type="text"
                    required
                    maxLength={120}
                    value={form.fullName}
                    onChange={(e) => updateField("fullName", e.target.value)}
                    placeholder="e.g., Priya Sharma"
                    aria-invalid={Boolean(errors.fullName)}
                    aria-describedby={
                      errors.fullName ? "contact-fullName-error" : undefined
                    }
                    className="mt-1.5 w-full rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-primary)] px-4 py-2.5 text-sm text-[var(--text-main)] placeholder:text-[var(--text-secondary)]/60 focus:border-[var(--accent-blue)] focus:outline-none"
                  />
                  {errors.fullName ? (
                    <p
                      id="contact-fullName-error"
                      className="mt-1 text-xs text-rose-500"
                    >
                      {errors.fullName}
                    </p>
                  ) : null}
                </div>

                <div>
                  <label
                    htmlFor="contact-email"
                    className="block text-sm font-medium text-[var(--text-main)]"
                  >
                    Email Address <span className="text-rose-500">*</span>
                  </label>
                  <input
                    id="contact-email"
                    name="email"
                    type="email"
                    required
                    maxLength={160}
                    value={form.email}
                    onChange={(e) => updateField("email", e.target.value)}
                    placeholder="recruiter@company.com"
                    aria-invalid={Boolean(errors.email)}
                    aria-describedby={
                      errors.email ? "contact-email-error" : undefined
                    }
                    className="mt-1.5 w-full rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-primary)] px-4 py-2.5 text-sm text-[var(--text-main)] placeholder:text-[var(--text-secondary)]/60 focus:border-[var(--accent-blue)] focus:outline-none"
                  />
                  {errors.email ? (
                    <p
                      id="contact-email-error"
                      className="mt-1 text-xs text-rose-500"
                    >
                      {errors.email}
                    </p>
                  ) : null}
                </div>
              </div>

              <div className="mt-5">
                <label
                  htmlFor="contact-subject"
                  className="block text-sm font-medium text-[var(--text-main)]"
                >
                  Subject <span className="text-rose-500">*</span>
                </label>
                <input
                  id="contact-subject"
                  name="subject"
                  type="text"
                  required
                  maxLength={180}
                  value={form.subject}
                  onChange={(e) => updateField("subject", e.target.value)}
                  placeholder="Full-Stack Developer Opportunity / Project Inquiry"
                  aria-invalid={Boolean(errors.subject)}
                  aria-describedby={
                    errors.subject ? "contact-subject-error" : undefined
                  }
                  className="mt-1.5 w-full rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-primary)] px-4 py-2.5 text-sm text-[var(--text-main)] placeholder:text-[var(--text-secondary)]/60 focus:border-[var(--accent-blue)] focus:outline-none"
                />
                {errors.subject ? (
                  <p
                    id="contact-subject-error"
                    className="mt-1 text-xs text-rose-500"
                  >
                    {errors.subject}
                  </p>
                ) : null}
              </div>

              <div className="mt-5">
                <div className="flex items-center justify-between">
                  <label
                    htmlFor="contact-message"
                    className="block text-sm font-medium text-[var(--text-main)]"
                  >
                    Message <span className="text-rose-500">*</span>
                  </label>
                  <span className="font-mono-code text-[11px] text-[var(--text-secondary)]">
                    {form.message.length}/4000
                  </span>
                </div>
                <textarea
                  id="contact-message"
                  name="message"
                  rows={5}
                  required
                  maxLength={4000}
                  value={form.message}
                  onChange={(e) => updateField("message", e.target.value)}
                  placeholder="Share role details, project requirements, or interview schedule..."
                  aria-invalid={Boolean(errors.message)}
                  aria-describedby={
                    errors.message ? "contact-message-error" : undefined
                  }
                  className="mt-1.5 w-full resize-y rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-primary)] px-4 py-2.5 text-sm text-[var(--text-main)] placeholder:text-[var(--text-secondary)]/60 focus:border-[var(--accent-blue)] focus:outline-none"
                />
                {errors.message ? (
                  <p
                    id="contact-message-error"
                    className="mt-1 text-xs text-rose-500"
                  >
                    {errors.message}
                  </p>
                ) : null}
              </div>

              {/* Status Feedback */}
              {statusMessage ? (
                <div
                  role="status"
                  className={
                    statusMessage.type === "success"
                      ? "mt-5 flex items-start justify-between gap-3 rounded-xl border border-emerald-500/30 bg-emerald-500/10 p-4 text-sm text-emerald-700 dark:text-emerald-300"
                      : statusMessage.type === "fallback"
                        ? "mt-5 flex items-start justify-between gap-3 rounded-xl border border-[var(--border-strong)] bg-[var(--bg-primary)] p-4 text-sm text-[var(--text-main)]"
                        : "mt-5 flex items-start justify-between gap-3 rounded-xl border border-rose-500/30 bg-rose-500/10 p-4 text-sm text-rose-600 dark:text-rose-300"
                  }
                >
                  <div className="flex flex-1 items-start gap-2.5">
                    {statusMessage.type === "success" ? (
                      <CheckCircle2
                        className="mt-0.5 h-4 w-4 shrink-0"
                        aria-hidden="true"
                      />
                    ) : (
                      <AlertCircle
                        className="mt-0.5 h-4 w-4 shrink-0 text-[var(--accent-blue)]"
                        aria-hidden="true"
                      />
                    )}
                    <div className="space-y-3">
                      <p>{statusMessage.text}</p>
                      {statusMessage.mailtoUrl ? (
                        <a
                          href={statusMessage.mailtoUrl}
                          className="inline-flex items-center gap-2 rounded-lg bg-[var(--accent-blue)] px-3.5 py-2 text-xs font-semibold text-white hover:opacity-95"
                        >
                          <ExternalLink className="h-3.5 w-3.5" aria-hidden="true" />
                          <span>Open Pre-filled Email Draft</span>
                        </a>
                      ) : null}
                    </div>
                  </div>

                  <button
                    type="button"
                    onClick={() => setStatusMessage(null)}
                    aria-label="Dismiss message"
                    title="Dismiss"
                    className="inline-flex h-7 w-7 shrink-0 items-center justify-center rounded-lg opacity-75 transition-opacity hover:bg-black/10 hover:opacity-100 dark:hover:bg-white/10 cursor-pointer"
                  >
                    <X className="h-4 w-4" aria-hidden="true" />
                  </button>
                </div>
              ) : null}

              <div className="mt-6">
                <button
                  type="submit"
                  disabled={isSubmitting}
                  className="inline-flex w-full items-center justify-center gap-2 rounded-xl bg-gradient-to-r from-[var(--accent-blue)] to-[var(--accent-purple)] px-6 py-3 text-sm font-semibold text-white shadow-sm transition-opacity hover:opacity-95 disabled:opacity-60 cursor-pointer sm:w-auto"
                >
                  {isSubmitting ? (
                    <>
                      <Loader2 className="h-4 w-4 animate-spin" aria-hidden="true" />
                      <span>Sending...</span>
                    </>
                  ) : (
                    <>
                      <Send className="h-4 w-4" aria-hidden="true" />
                      <span>Send Message</span>
                    </>
                  )}
                </button>
              </div>
            </form>
          </motion.div>
        </div>
      </div>
    </section>
  );
}
