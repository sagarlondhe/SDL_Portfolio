"use client";

import { motion } from "motion/react";
import {
  Database,
  Layout,
  Server,
  ShieldCheck,
  Sparkles,
  Wrench,
  type LucideIcon,
} from "lucide-react";
import { portfolioData } from "@/data/portfolio";
import { SectionHeading } from "@/components/SectionHeading";
import type { SkillCategory } from "@/types/portfolio";

const categoryIconMap: Record<SkillCategory["iconName"], LucideIcon> = {
  layout: Layout,
  server: Server,
  database: Database,
  shield: ShieldCheck,
  wrench: Wrench,
  sparkles: Sparkles,
};

export function Skills() {
  return (
    <section
      id="skills"
      className="border-t border-[var(--border-subtle)] py-16 sm:py-20"
    >
      <div className="mx-auto max-w-6xl px-4 sm:px-6 lg:px-8">
        <SectionHeading
          eyebrow="Technical Skills"
          title="Technologies & Tools I Work With"
          description="Practical full-stack capabilities verified through production work, enterprise deployments, and full-stack project delivery."
        />

        <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
          {portfolioData.skills.map((category, index) => {
            const Icon = categoryIconMap[category.iconName];
            return (
              <motion.article
                key={category.id}
                initial={{ opacity: 0, y: 18 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true, margin: "-60px" }}
                transition={{ duration: 0.4, delay: index * 0.05 }}
                className="surface-card flex flex-col rounded-2xl p-6"
              >
                <div className="flex items-start gap-3.5">
                  <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-gradient-to-br from-[var(--accent-blue)]/15 to-[var(--accent-purple)]/15 text-[var(--accent-blue)]">
                    <Icon className="h-5 w-5" aria-hidden="true" />
                  </div>
                  <div>
                    <h3 className="text-lg font-bold text-[var(--text-main)]">
                      {category.title}
                    </h3>
                    <p className="mt-1 text-xs leading-relaxed text-[var(--text-secondary)]">
                      {category.description}
                    </p>
                  </div>
                </div>

                <ul className="mt-5 flex flex-wrap gap-2" aria-label={category.title}>
                  {category.skills.map((skill) => (
                    <li
                      key={skill}
                      className="rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-primary)]/75 px-3 py-1.5 text-xs font-medium text-[var(--text-main)]"
                    >
                      {skill}
                    </li>
                  ))}
                </ul>
              </motion.article>
            );
          })}
        </div>
      </div>
    </section>
  );
}
