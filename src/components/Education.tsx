"use client";

import { motion } from "motion/react";
import { Award, Calendar, GraduationCap, MapPin } from "lucide-react";
import { portfolioData } from "@/data/portfolio";
import { SectionHeading } from "@/components/SectionHeading";

export function Education() {
  const { education } = portfolioData;

  return (
    <section
      id="education"
      className="border-t border-[var(--border-subtle)] py-16 sm:py-20"
    >
      <div className="mx-auto max-w-6xl px-4 sm:px-6 lg:px-8">
        <SectionHeading
          eyebrow="Education"
          title="Academic Background"
          description="Postgraduate foundation in computer science and full-stack software engineering."
        />

        <motion.div
          initial={{ opacity: 0, y: 16 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, margin: "-60px" }}
          transition={{ duration: 0.45 }}
          className="surface-card rounded-2xl p-6 sm:p-8"
        >
          <div className="flex flex-col justify-between gap-6 md:flex-row md:items-center">
            <div className="flex items-start gap-4">
              <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-2xl bg-gradient-to-br from-[var(--accent-blue)] to-[var(--accent-purple)] text-white shadow-sm">
                <GraduationCap className="h-6 w-6" aria-hidden="true" />
              </div>

              <div>
                <h3 className="text-xl font-bold text-[var(--text-main)] sm:text-2xl">
                  {education.degree}
                </h3>
                <p className="mt-1 text-base font-medium text-[var(--accent-blue)]">
                  {education.institution}
                </p>
                <div className="mt-2 flex flex-wrap items-center gap-4 text-sm text-[var(--text-secondary)]">
                  <span className="inline-flex items-center gap-1.5">
                    <MapPin className="h-4 w-4" aria-hidden="true" />
                    {education.location}
                  </span>
                  <span className="inline-flex items-center gap-1.5">
                    <Calendar className="h-4 w-4" aria-hidden="true" />
                    Graduated: {education.graduationDate}
                  </span>
                </div>
              </div>
            </div>

            <div className="inline-flex items-center gap-3 self-start rounded-2xl border border-[var(--border-strong)] bg-[var(--bg-primary)] px-5 py-3.5 md:self-center">
              <Award
                className="h-6 w-6 text-[var(--accent-purple)]"
                aria-hidden="true"
              />
              <div>
                <p className="font-mono-code text-[11px] uppercase tracking-wider text-[var(--text-secondary)]">
                  CGPI Score
                </p>
                <p className="text-xl font-extrabold text-[var(--text-main)]">
                  {education.cgpi}
                </p>
              </div>
            </div>
          </div>

          <ul className="mt-6 space-y-2 border-t border-[var(--border-subtle)] pt-5 text-sm text-[var(--text-secondary)]">
            {education.highlights.map((item, idx) => (
              <li key={idx} className="flex items-start gap-2.5">
                <span
                  className="mt-2 h-1.5 w-1.5 shrink-0 rounded-full bg-[var(--accent-blue)]"
                  aria-hidden="true"
                />
                <span>{item}</span>
              </li>
            ))}
          </ul>
        </motion.div>
      </div>
    </section>
  );
}
