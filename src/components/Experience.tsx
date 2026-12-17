"use client";

import { motion } from "motion/react";
import { Briefcase, Calendar, MapPin, TrendingUp } from "lucide-react";
import { portfolioData } from "@/data/portfolio";
import { SectionHeading } from "@/components/SectionHeading";

export function Experience() {
  return (
    <section
      id="experience"
      className="border-t border-[var(--border-subtle)] py-16 sm:py-20"
    >
      <div className="mx-auto max-w-6xl px-4 sm:px-6 lg:px-8">
        <SectionHeading
          eyebrow="Professional Experience"
          title="My Professional Journey"
          description="Chronological industry experience across MERN Stack SaaS platforms, freelance full-stack delivery, and enterprise ASP.NET MVC deployments."
        />

        <div className="relative space-y-8 before:absolute before:left-4 before:top-2 before:h-[calc(100%-1rem)] before:w-px before:bg-[var(--border-strong)] sm:before:left-6">
          {portfolioData.experience.map((item, index) => (
            <motion.article
              key={item.id}
              initial={{ opacity: 0, y: 18 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true, margin: "-60px" }}
              transition={{ duration: 0.4, delay: index * 0.06 }}
              className="relative pl-12 sm:pl-16"
            >
              {/* Timeline marker */}
              <div
                className="absolute left-1.5 top-6 flex h-5 w-5 items-center justify-center rounded-full border-2 border-[var(--accent-blue)] bg-[var(--bg-primary)] sm:left-3.5"
                aria-hidden="true"
              >
                <span className="h-2 w-2 rounded-full bg-[var(--accent-purple)]" />
              </div>

              <div className="surface-card rounded-2xl p-6 sm:p-7">
                <div className="flex flex-wrap items-start justify-between gap-4">
                  <div>
                    <div className="flex flex-wrap items-center gap-2.5">
                      <span className="font-mono-code rounded-md bg-[var(--accent-blue)]/12 px-2.5 py-1 text-[11px] font-semibold uppercase tracking-wide text-[var(--accent-blue)]">
                        {item.type}
                      </span>
                      <span className="inline-flex items-center gap-1.5 text-xs font-medium text-[var(--text-secondary)]">
                        <Calendar className="h-3.5 w-3.5" aria-hidden="true" />
                        {item.duration}
                      </span>
                    </div>

                    <h3 className="mt-2.5 text-xl font-bold text-[var(--text-main)]">
                      {item.role}
                    </h3>

                    <div className="mt-1 flex flex-wrap items-center gap-x-4 gap-y-1 text-sm text-[var(--text-secondary)]">
                      <span className="inline-flex items-center gap-1.5 font-medium text-[var(--text-main)]">
                        <Briefcase
                          className="h-4 w-4 text-[var(--accent-purple)]"
                          aria-hidden="true"
                        />
                        {item.company}
                      </span>
                      {item.location ? (
                        <span className="inline-flex items-center gap-1">
                          <MapPin className="h-3.5 w-3.5" aria-hidden="true" />
                          {item.location}
                        </span>
                      ) : null}
                    </div>
                  </div>

                  {/* Measurable Achievements */}
                  {item.metrics && item.metrics.length > 0 ? (
                    <div className="flex flex-wrap gap-2">
                      {item.metrics.map((metric) => (
                        <span
                          key={metric}
                          className="inline-flex items-center gap-1.5 rounded-lg border border-emerald-500/25 bg-emerald-500/10 px-3 py-1 text-xs font-semibold text-emerald-600 dark:text-emerald-400"
                        >
                          <TrendingUp className="h-3.5 w-3.5" aria-hidden="true" />
                          {metric}
                        </span>
                      ))}
                    </div>
                  ) : null}
                </div>

                {/* Responsibilities */}
                <ul className="mt-5 space-y-2 text-sm leading-relaxed text-[var(--text-secondary)]">
                  {item.highlights.map((bullet, idx) => (
                    <li key={idx} className="flex items-start gap-2.5">
                      <span
                        className="mt-2 h-1.5 w-1.5 shrink-0 rounded-full bg-[var(--accent-blue)]"
                        aria-hidden="true"
                      />
                      <span>{bullet}</span>
                    </li>
                  ))}
                </ul>

                {/* Tech tags */}
                <div className="mt-5 flex flex-wrap gap-2 border-t border-[var(--border-subtle)] pt-4">
                  {item.stack.map((tech) => (
                    <span
                      key={tech}
                      className="font-mono-code rounded-md border border-[var(--border-subtle)] bg-[var(--bg-primary)]/70 px-2.5 py-1 text-xs text-[var(--text-secondary)]"
                    >
                      {tech}
                    </span>
                  ))}
                </div>
              </div>
            </motion.article>
          ))}
        </div>
      </div>
    </section>
  );
}
