"use client";

import { motion } from "motion/react";
import { ArrowUpRight, ExternalLink } from "lucide-react";
import type { ProjectItem } from "@/types/portfolio";
import { ProjectMockup } from "@/components/ProjectMockup";

interface ProjectCardProps {
  project: ProjectItem;
  index: number;
  onSelect: (project: ProjectItem) => void;
}

export function ProjectCard({ project, index, onSelect }: ProjectCardProps) {
  return (
    <motion.article
      initial={{ opacity: 0, y: 18 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, margin: "-60px" }}
      transition={{ duration: 0.4, delay: index * 0.08 }}
      className="surface-card flex flex-col justify-between rounded-2xl p-6"
    >
      <div>
        <ProjectMockup variant={project.mockupVariant} />

        <div className="mt-5 flex items-center justify-between gap-2">
          <span className="font-mono-code text-xs font-semibold uppercase tracking-wider text-[var(--accent-blue)]">
            {project.category}
          </span>
          <span className="rounded-md bg-[var(--bg-primary)] px-2.5 py-0.5 text-[11px] font-medium text-[var(--text-secondary)] border border-[var(--border-subtle)]">
            {project.stackLabel}
          </span>
        </div>

        <h3 className="mt-2.5 text-xl font-bold text-[var(--text-main)]">
          {project.title}
        </h3>

        <p className="mt-2 text-sm leading-relaxed text-[var(--text-secondary)]">
          {project.shortDescription}
        </p>

        <div className="mt-4 flex flex-wrap gap-1.5">
          {project.technologies.map((tech) => (
            <span
              key={tech}
              className="font-mono-code rounded-md border border-[var(--border-subtle)] bg-[var(--bg-primary)]/75 px-2.5 py-1 text-[11px] text-[var(--text-main)]"
            >
              {tech}
            </span>
          ))}
        </div>
      </div>

        <div className="mt-6 flex flex-wrap items-center gap-2.5 border-t border-[var(--border-subtle)] pt-4">
          <button
            type="button"
            onClick={() => onSelect(project)}
            className="inline-flex flex-1 items-center justify-center gap-2 rounded-xl bg-[var(--bg-primary)] px-4 py-2.5 text-sm font-semibold text-[var(--text-main)] border border-[var(--border-strong)] transition-colors hover:bg-[var(--accent-blue)] hover:text-white cursor-pointer"
          >
            <span>View Details</span>
            <ArrowUpRight className="h-4 w-4" aria-hidden="true" />
          </button>

          {project.liveDemoUrl ? (
            <a
              href={project.liveDemoUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center justify-center gap-1.5 rounded-xl bg-gradient-to-r from-[var(--accent-blue)] to-[var(--accent-purple)] px-4 py-2.5 text-sm font-semibold text-white shadow-sm transition-opacity hover:opacity-95"
            >
              <ExternalLink className="h-4 w-4" aria-hidden="true" />
              <span>Live Demo</span>
            </a>
          ) : null}
        </div>
    </motion.article>
  );
}
