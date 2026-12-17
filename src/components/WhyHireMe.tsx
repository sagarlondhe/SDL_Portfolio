"use client";

import { motion } from "motion/react";
import {
  Briefcase,
  Bug,
  Gauge,
  Layers,
  Plug,
  RefreshCw,
  type LucideIcon,
} from "lucide-react";
import { portfolioData } from "@/data/portfolio";
import { SectionHeading } from "@/components/SectionHeading";
import type { StrengthItem } from "@/types/portfolio";

const strengthIcons: Record<StrengthItem["iconName"], LucideIcon> = {
  layers: Layers,
  briefcase: Briefcase,
  plug: Plug,
  gauge: Gauge,
  bug: Bug,
  refresh: RefreshCw,
};

export function WhyHireMe() {
  return (
    <section
      id="why-hire-me"
      className="border-t border-[var(--border-subtle)] py-16 sm:py-20"
    >
      <div className="mx-auto max-w-6xl px-4 sm:px-6 lg:px-8">
        <SectionHeading
          eyebrow="Strengths"
          title="Why Work With Me?"
          description="Practical engineering habits, measurable performance outcomes, and experience across startup SaaS and enterprise environments."
        />

        <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
          {portfolioData.whyHireMe.map((item, index) => {
            const Icon = strengthIcons[item.iconName];
            return (
              <motion.div
                key={item.id}
                initial={{ opacity: 0, y: 16 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true, margin: "-60px" }}
                transition={{ duration: 0.4, delay: index * 0.05 }}
                className="surface-card rounded-2xl p-6"
              >
                <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-[var(--accent-purple)]/15 text-[var(--accent-purple)]">
                  <Icon className="h-5 w-5" aria-hidden="true" />
                </div>
                <h3 className="mt-4 text-lg font-bold text-[var(--text-main)]">
                  {item.title}
                </h3>
                <p className="mt-2 text-sm leading-relaxed text-[var(--text-secondary)]">
                  {item.description}
                </p>
              </motion.div>
            );
          })}
        </div>
      </div>
    </section>
  );
}
