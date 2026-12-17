"use client";

import { motion } from "motion/react";
import { Award, Building2, Code, GraduationCap } from "lucide-react";
import { portfolioData } from "@/data/portfolio";
import { SectionHeading } from "@/components/SectionHeading";

const highlightIcons = [GraduationCap, Award, Code, Building2];

export function About() {
  const { about } = portfolioData;

  return (
    <section id="about" className="py-16 sm:py-20">
      <div className="mx-auto max-w-6xl px-4 sm:px-6 lg:px-8">
        <SectionHeading eyebrow={about.heading} title={about.subheading} />

        <div className="grid gap-10 lg:grid-cols-12 lg:items-start">
          {/* Narrative */}
          <motion.div
            initial={{ opacity: 0, y: 16 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, margin: "-80px" }}
            transition={{ duration: 0.45 }}
            className="surface-card rounded-2xl p-6 sm:p-8 lg:col-span-7"
          >
            <div className="space-y-4 text-base leading-relaxed text-[var(--text-secondary)]">
              {about.paragraphs.map((paragraph, index) => (
                <p key={index}>{paragraph}</p>
              ))}
            </div>
          </motion.div>

          {/* Highlights Grid */}
          <div className="grid gap-4 sm:grid-cols-2 lg:col-span-5">
            {about.highlights.map((item, idx) => {
              const Icon = highlightIcons[idx % highlightIcons.length];
              return (
                <motion.div
                  key={item.label}
                  initial={{ opacity: 0, y: 16 }}
                  whileInView={{ opacity: 1, y: 0 }}
                  viewport={{ once: true, margin: "-60px" }}
                  transition={{ duration: 0.4, delay: idx * 0.06 }}
                  className="surface-card rounded-2xl p-5"
                >
                  <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-[var(--accent-blue)]/12 text-[var(--accent-blue)]">
                    <Icon className="h-5 w-5" aria-hidden="true" />
                  </div>
                  <p className="font-mono-code mt-4 text-xs uppercase tracking-wider text-[var(--text-secondary)]">
                    {item.label}
                  </p>
                  <h3 className="mt-1 text-lg font-bold text-[var(--text-main)]">
                    {item.value}
                  </h3>
                  <p className="mt-1 text-xs leading-relaxed text-[var(--text-secondary)]">
                    {item.description}
                  </p>
                </motion.div>
              );
            })}
          </div>
        </div>
      </div>
    </section>
  );
}
