"use client";

import { useEffect } from "react";
import { motion, AnimatePresence } from "motion/react";
import { CheckCircle2, ExternalLink, Github, Info, X } from "lucide-react";
import type { ProjectItem } from "@/types/portfolio";
import { ProjectMockup } from "@/components/ProjectMockup";

interface ProjectDetailsProps {
  project: ProjectItem | null;
  onClose: () => void;
}

export function ProjectDetails({ project, onClose }: ProjectDetailsProps) {
  useEffect(() => {
    if (!project) return;
    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") {
        onClose();
      }
    };
    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    window.addEventListener("keydown", handleKeyDown);
    return () => {
      document.body.style.overflow = previousOverflow;
      window.removeEventListener("keydown", handleKeyDown);
    };
  }, [project, onClose]);

  return (
    <AnimatePresence>
      {project ? (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center p-4 sm:p-6"
          role="dialog"
          aria-modal="true"
          aria-labelledby="project-modal-title"
        >
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={onClose}
            className="fixed inset-0 bg-black/65 backdrop-blur-sm"
            aria-hidden="true"
          />

          <motion.div
            initial={{ opacity: 0, scale: 0.96, y: 12 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.96, y: 12 }}
            transition={{ duration: 0.2 }}
            className="relative z-10 max-h-[90vh] w-full max-w-2xl overflow-y-auto rounded-2xl border border-[var(--border-strong)] bg-[var(--bg-card)] p-6 shadow-2xl sm:p-8"
          >
            <div className="flex items-start justify-between gap-4">
              <div>
                <span className="font-mono-code text-xs font-semibold uppercase tracking-wider text-[var(--accent-blue)]">
                  {project.category} • {project.stackLabel}
                </span>
                <h3
                  id="project-modal-title"
                  className="mt-1.5 text-2xl font-bold text-[var(--text-main)]"
                >
                  {project.title}
                </h3>
              </div>

              <button
                type="button"
                onClick={onClose}
                aria-label="Close project details"
                className="inline-flex h-9 w-9 shrink-0 items-center justify-center rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-primary)] text-[var(--text-secondary)] transition-colors hover:text-[var(--text-main)] cursor-pointer"
              >
                <X className="h-4 w-4" aria-hidden="true" />
              </button>
            </div>

            <div className="mt-5">
              <ProjectMockup variant={project.mockupVariant} />
            </div>

            <div className="mt-6 space-y-5 text-sm leading-relaxed">
              <div>
                <h4 className="font-semibold text-[var(--text-main)]">
                  Overview
                </h4>
                <p className="mt-1 text-[var(--text-secondary)]">
                  {project.overview}
                </p>
              </div>

              <div>
                <h4 className="font-semibold text-[var(--text-main)]">
                  Problem Being Addressed
                </h4>
                <p className="mt-1 text-[var(--text-secondary)]">
                  {project.problemStatement}
                </p>
              </div>

              <div>
                <h4 className="font-semibold text-[var(--text-main)]">
                  My Contribution
                </h4>
                <p className="mt-1 text-[var(--text-secondary)]">
                  {project.contribution}
                </p>
              </div>

              <div>
                <h4 className="font-semibold text-[var(--text-main)]">
                  Key Features
                </h4>
                <ul className="mt-2 grid gap-2 sm:grid-cols-2">
                  {project.features.map((feature) => (
                    <li
                      key={feature}
                      className="flex items-start gap-2 text-[var(--text-secondary)]"
                    >
                      <CheckCircle2
                        className="mt-0.5 h-4 w-4 shrink-0 text-[var(--accent-blue)]"
                        aria-hidden="true"
                      />
                      <span>{feature}</span>
                    </li>
                  ))}
                </ul>
              </div>

              <div>
                <h4 className="font-semibold text-[var(--text-main)]">
                  Technology Stack
                </h4>
                <div className="mt-2 flex flex-wrap gap-2">
                  {project.technologies.map((tech) => (
                    <span
                      key={tech}
                      className="font-mono-code rounded-md border border-[var(--border-subtle)] bg-[var(--bg-primary)] px-2.5 py-1 text-xs text-[var(--text-main)]"
                    >
                      {tech}
                    </span>
                  ))}
                </div>
              </div>
            </div>

            {/* Project Links or Honest Placeholder */}
            <div className="mt-6 border-t border-[var(--border-subtle)] pt-5">
              {project.liveDemoUrl || project.githubUrl ? (
                <div className="flex flex-wrap gap-3">
                  {project.liveDemoUrl ? (
                    <a
                      href={project.liveDemoUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex items-center gap-2 rounded-xl bg-gradient-to-r from-[var(--accent-blue)] to-[var(--accent-purple)] px-4 py-2.5 text-sm font-semibold text-white"
                    >
                      <ExternalLink className="h-4 w-4" aria-hidden="true" />
                      <span>Live Demo</span>
                    </a>
                  ) : null}
                  {project.githubUrl ? (
                    <a
                      href={project.githubUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex items-center gap-2 rounded-xl border border-[var(--border-strong)] bg-[var(--bg-primary)] px-4 py-2.5 text-sm font-semibold text-[var(--text-main)]"
                    >
                      <Github className="h-4 w-4" aria-hidden="true" />
                      <span>GitHub Repository</span>
                    </a>
                  ) : null}
                </div>
              ) : (
                <div className="flex items-start gap-2.5 rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-primary)] p-3.5 text-xs text-[var(--text-secondary)]">
                  <Info
                    className="mt-0.5 h-4 w-4 shrink-0 text-[var(--accent-blue)]"
                    aria-hidden="true"
                  />
                  <div>
                    <p className="font-semibold text-[var(--text-main)]">
                      Demo &amp; Source Links Pending Publication
                    </p>
                    <p className="mt-0.5">{project.linkNote}</p>
                  </div>
                </div>
              )}
            </div>
          </motion.div>
        </div>
      ) : null}
    </AnimatePresence>
  );
}
