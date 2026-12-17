"use client";

import { motion } from "motion/react";
import {
  ArrowRight,
  CheckCircle2,
  Code2,
  Download,
  Github,
  Linkedin,
  Mail,
  MapPin,
  Terminal,
} from "lucide-react";
import { portfolioData } from "@/data/portfolio";
import { useLatestCv } from "@/components/CvProvider";

export function Hero() {
  const { personal, hero } = portfolioData;
  const { latestCv } = useLatestCv();

  return (
    <section
      id="home"
      className="relative overflow-hidden border-b border-[var(--border-subtle)] py-16 sm:py-20 lg:py-24"
    >
      {/* Subtle architectural backdrop */}
      <div
        className="bg-subtle-grid pointer-events-none absolute inset-0 opacity-40"
        aria-hidden="true"
      />
      <div
        className="pointer-events-none absolute -top-24 right-0 h-80 w-80 rounded-full bg-[var(--accent-blue)]/10 blur-3xl"
        aria-hidden="true"
      />
      <div
        className="pointer-events-none absolute -bottom-24 left-0 h-80 w-80 rounded-full bg-[var(--accent-purple)]/10 blur-3xl"
        aria-hidden="true"
      />

      <div className="relative mx-auto grid max-w-6xl items-center gap-12 px-4 sm:px-6 lg:grid-cols-12 lg:px-8">
        {/* Left Column */}
        <motion.div
          initial={{ opacity: 0, y: 18 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.5, ease: "easeOut" }}
          className="lg:col-span-7"
        >
          {/* Availability Indicator */}
          <div className="inline-flex items-center gap-2 rounded-full border border-[var(--border-strong)] bg-[var(--bg-card)] px-3.5 py-1.5 text-xs font-medium text-[var(--text-main)] shadow-sm">
            <span className="relative flex h-2 w-2" aria-hidden="true">
              <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-emerald-400 opacity-75" />
              <span className="relative inline-flex h-2 w-2 rounded-full bg-emerald-500" />
            </span>
            <span>{personal.availabilityBadge}</span>
          </div>

          <p className="font-mono-code mt-6 text-xs font-semibold uppercase tracking-[0.2em] text-[var(--accent-blue)]">
            {hero.greeting}
          </p>

          <h1 className="mt-2 text-4xl font-extrabold tracking-tight text-[var(--text-main)] sm:text-5xl lg:text-6xl">
            {personal.name}
          </h1>

          <p className="mt-3 text-lg font-semibold text-[var(--accent-blue)] sm:text-xl">
            {personal.title}
            <span className="text-[var(--text-secondary)] font-normal">
              {" "}
              — MERN Stack &amp; ASP.NET MVC
            </span>
          </p>

          <p className="mt-4 max-w-2xl text-xl font-medium leading-snug text-[var(--text-main)] sm:text-2xl">
            {hero.headline}
          </p>

          <p className="mt-4 max-w-2xl text-base leading-relaxed text-[var(--text-secondary)]">
            {hero.introduction}
          </p>

          {/* Technical Focus Badges */}
          <div className="mt-6 flex flex-wrap gap-2" aria-label="Core Technical Focus">
            {hero.technicalFocus.map((tech) => (
              <span
                key={tech}
                className="font-mono-code rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-card)] px-3 py-1 text-xs font-medium text-[var(--text-main)]"
              >
                {tech}
              </span>
            ))}
          </div>

          {/* CTA Buttons */}
          <div className="mt-8 flex flex-wrap items-center gap-3.5">
            <a
              href="#projects"
              className="inline-flex items-center gap-2 rounded-xl bg-gradient-to-r from-[var(--accent-blue)] to-[var(--accent-purple)] px-5 py-3 text-sm font-semibold text-white shadow-sm transition-opacity hover:opacity-95"
            >
              <span>{hero.primaryCtaLabel}</span>
              <ArrowRight className="h-4 w-4" aria-hidden="true" />
            </a>

            {latestCv ? (
              <a
                href={latestCv.downloadUrl}
                download={latestCv.filename}
                className="inline-flex items-center gap-2 rounded-xl border border-[var(--border-strong)] bg-[var(--bg-card)] px-5 py-3 text-sm font-semibold text-[var(--text-main)] transition-colors hover:border-[var(--accent-blue)] hover:text-[var(--accent-blue)]"
              >
                <Download className="h-4 w-4" aria-hidden="true" />
                <span>{hero.secondaryCtaLabel}</span>
              </a>
            ) : (
              <a
                href="#resume"
                className="inline-flex items-center gap-2 rounded-xl border border-[var(--border-strong)] bg-[var(--bg-card)] px-5 py-3 text-sm font-semibold text-[var(--text-main)] transition-colors hover:border-[var(--accent-blue)] hover:text-[var(--accent-blue)]"
              >
                <Download className="h-4 w-4" aria-hidden="true" />
                <span>{hero.secondaryCtaLabel}</span>
              </a>
            )}

            <a
              href="#contact"
              className="inline-flex items-center gap-2 rounded-xl border border-[var(--border-subtle)] px-5 py-3 text-sm font-semibold text-[var(--text-secondary)] transition-colors hover:border-[var(--border-strong)] hover:text-[var(--text-main)]"
            >
              <span>{hero.tertiaryCtaLabel}</span>
            </a>
          </div>

          {/* Social Links */}
          <div className="mt-7 flex flex-wrap items-center gap-4 text-sm text-[var(--text-secondary)]">
            <a
              href={personal.socials.github}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-2 rounded-lg px-2 py-1 transition-colors hover:text-[var(--text-main)]"
            >
              <Github className="h-4 w-4" aria-hidden="true" />
              <span>GitHub</span>
            </a>
            <a
              href={personal.socials.linkedin}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-2 rounded-lg px-2 py-1 transition-colors hover:text-[var(--text-main)]"
            >
              <Linkedin className="h-4 w-4" aria-hidden="true" />
              <span>LinkedIn</span>
            </a>
            <a
              href={personal.socials.email}
              className="inline-flex items-center gap-2 rounded-lg px-2 py-1 transition-colors hover:text-[var(--text-main)]"
            >
              <Mail className="h-4 w-4" aria-hidden="true" />
              <span>{personal.email}</span>
            </a>
          </div>
        </motion.div>

        {/* Right Column: Developer Architectural Snapshot (No fake photo) */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.55, delay: 0.1, ease: "easeOut" }}
          className="lg:col-span-5"
        >
          <div className="surface-card relative overflow-hidden rounded-2xl p-6 sm:p-7">
            <div className="flex items-center justify-between border-b border-[var(--border-subtle)] pb-4">
              <div className="flex items-center gap-2.5">
                <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-[var(--accent-blue)]/15 text-[var(--accent-blue)]">
                  <Terminal className="h-5 w-5" aria-hidden="true" />
                </div>
                <div>
                  <p className="text-sm font-semibold text-[var(--text-main)]">
                    Developer Snapshot
                  </p>
                  <p className="font-mono-code text-xs text-[var(--text-secondary)]">
                    Profile Summary
                  </p>
                </div>
              </div>
              <span className="font-mono-code rounded-md bg-emerald-500/15 px-2.5 py-1 text-[11px] font-semibold text-emerald-500">
                Immediate Joiner
              </span>
            </div>

            {/* Verified Profile Facts */}
            <div className="mt-5 space-y-3.5">
              <div className="rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-primary)]/70 p-3.5">
                <div className="flex items-center justify-between text-xs text-[var(--text-secondary)]">
                  <span className="font-mono-code">PRIMARY STACK</span>
                  <Code2 className="h-4 w-4 text-[var(--accent-blue)]" aria-hidden="true" />
                </div>
                <p className="mt-1 text-sm font-semibold text-[var(--text-main)]">
                  MERN Stack (React, Node, Express, MongoDB)
                </p>
              </div>

              <div className="rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-primary)]/70 p-3.5">
                <div className="flex items-center justify-between text-xs text-[var(--text-secondary)]">
                  <span className="font-mono-code">ENTERPRISE STACK</span>
                  <CheckCircle2 className="h-4 w-4 text-[var(--accent-purple)]" aria-hidden="true" />
                </div>
                <p className="mt-1 text-sm font-semibold text-[var(--text-main)]">
                  ASP.NET MVC • C# • SQL Server (ICICI Lombard)
                </p>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div className="rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-primary)]/70 p-3.5">
                  <p className="font-mono-code text-[11px] text-[var(--text-secondary)]">
                    OPTIMIZATION
                  </p>
                  <p className="mt-1 text-lg font-bold text-[var(--accent-blue)]">
                    ~20% Faster
                  </p>
                  <p className="text-xs text-[var(--text-secondary)]">
                    API &amp; system gains
                  </p>
                </div>

                <div className="rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-primary)]/70 p-3.5">
                  <p className="font-mono-code text-[11px] text-[var(--text-secondary)]">
                    EDUCATION
                  </p>
                  <p className="mt-1 text-lg font-bold text-[var(--accent-purple)]">
                    8.32 / 10
                  </p>
                  <p className="text-xs text-[var(--text-secondary)]">
                    MCA CGPI (2025)
                  </p>
                </div>
              </div>
            </div>

            <div className="mt-5 flex items-center justify-between border-t border-[var(--border-subtle)] pt-4 text-xs text-[var(--text-secondary)]">
              <span className="inline-flex items-center gap-1.5">
                <MapPin className="h-3.5 w-3.5 text-[var(--accent-blue)]" aria-hidden="true" />
                {personal.location}
              </span>
            </div>
          </div>
        </motion.div>
      </div>
    </section>
  );
}
