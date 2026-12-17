"use client";

import { motion } from "motion/react";
import {
  AlertCircle,
  Calendar,
  Download,
  FileText,
  Loader2,
  RefreshCw,
} from "lucide-react";
import { portfolioData } from "@/data/portfolio";
import { useLatestCv } from "@/components/CvProvider";
import { formatDisplayDate, formatFileSize } from "@/lib/utils";

export function Resume() {
  const { resume } = portfolioData;
  const { latestCv, isLoading, error, refreshCv } = useLatestCv();

  return (
    <section
      id="resume"
      className="border-t border-[var(--border-subtle)] py-16 sm:py-20"
    >
      <div className="mx-auto max-w-6xl px-4 sm:px-6 lg:px-8">
        <motion.div
          initial={{ opacity: 0, y: 16 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, margin: "-60px" }}
          transition={{ duration: 0.45 }}
          className="surface-card relative overflow-hidden rounded-3xl p-8 sm:p-10"
        >
          <div
            className="pointer-events-none absolute -right-16 -top-16 h-56 w-56 rounded-full bg-[var(--accent-blue)]/10 blur-3xl"
            aria-hidden="true"
          />

          <div className="relative flex flex-col justify-between gap-8 lg:flex-row lg:items-center">
            <div className="max-w-2xl">
              <span className="font-mono-code inline-flex items-center gap-2 rounded-full border border-[var(--border-strong)] bg-[var(--bg-primary)] px-3.5 py-1 text-xs font-medium uppercase tracking-wider text-[var(--accent-blue)]">
                Resume / CV
              </span>
              <h2 className="mt-4 text-2xl font-bold tracking-tight text-[var(--text-main)] sm:text-3xl">
                {resume.heading}
              </h2>
              <p className="mt-3 text-base leading-relaxed text-[var(--text-secondary)]">
                {resume.description}
              </p>

              {/* Dynamic CV Metadata */}
              <div className="mt-5">
                {isLoading ? (
                  <div className="inline-flex items-center gap-2 text-sm text-[var(--text-secondary)]">
                    <Loader2
                      className="h-4 w-4 animate-spin text-[var(--accent-blue)]"
                      aria-hidden="true"
                    />
                    <span>Checking latest published CV...</span>
                  </div>
                ) : latestCv ? (
                  <div className="flex flex-wrap items-center gap-3 text-xs text-[var(--text-secondary)]">
                    <span className="inline-flex items-center gap-1.5 rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-primary)] px-3 py-1.5 font-medium text-[var(--text-main)]">
                      <FileText
                        className="h-3.5 w-3.5 text-[var(--accent-blue)]"
                        aria-hidden="true"
                      />
                      <span className="font-mono-code">{latestCv.filename}</span>
                    </span>
                    <span className="inline-flex items-center gap-1.5 rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-primary)] px-3 py-1.5">
                      <Calendar
                        className="h-3.5 w-3.5 text-[var(--accent-purple)]"
                        aria-hidden="true"
                      />
                      <span>
                        Updated: {formatDisplayDate(latestCv.versionDate)}
                      </span>
                    </span>
                    {latestCv.fileSize > 0 ? (
                      <span className="font-mono-code rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-primary)] px-3 py-1.5">
                        PDF • {formatFileSize(latestCv.fileSize)}
                      </span>
                    ) : null}
                  </div>
                ) : (
                  <div
                    role="status"
                    className="inline-flex items-start gap-2.5 rounded-xl border border-amber-500/30 bg-amber-500/10 px-4 py-3 text-sm text-amber-700 dark:text-amber-300"
                  >
                    <AlertCircle className="mt-0.5 h-4 w-4 shrink-0" aria-hidden="true" />
                    <div>
                      <p className="font-medium">
                        {error || "No CV is currently published."}
                      </p>
                    </div>
                  </div>
                )}
              </div>
            </div>

            <div className="flex flex-wrap items-center gap-3">
              {latestCv ? (
                <a
                  href={latestCv.downloadUrl}
                  download={latestCv.filename}
                  className="inline-flex items-center justify-center gap-2.5 rounded-xl bg-gradient-to-r from-[var(--accent-blue)] to-[var(--accent-purple)] px-6 py-3.5 text-sm font-semibold text-white shadow-sm transition-opacity hover:opacity-95 w-full sm:w-auto"
                >
                  <Download className="h-4 w-4" aria-hidden="true" />
                  <span>Download CV (PDF)</span>
                </a>
              ) : (
                <button
                  type="button"
                  onClick={() => void refreshCv()}
                  disabled={isLoading}
                  className="inline-flex items-center justify-center gap-2 rounded-xl border border-[var(--border-strong)] bg-[var(--bg-primary)] px-5 py-3 text-sm font-semibold text-[var(--text-main)] transition-colors hover:border-[var(--accent-blue)] cursor-pointer disabled:opacity-60"
                >
                  <RefreshCw className="h-4 w-4" aria-hidden="true" />
                  <span>Retry Loading CV</span>
                </button>
              )}
            </div>
          </div>
        </motion.div>
      </div>
    </section>
  );
}
