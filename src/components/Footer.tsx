import { Github, Linkedin, Mail } from "lucide-react";
import { portfolioData } from "@/data/portfolio";

export function Footer() {
  const { personal, navigation, footer } = portfolioData;
  const currentYear = new Date().getFullYear();

  return (
    <footer className="border-t border-[var(--border-subtle)] bg-[var(--bg-card)]/60 py-10">
      <div className="mx-auto max-w-6xl px-4 sm:px-6 lg:px-8">
        <div className="flex flex-col justify-between gap-6 md:flex-row md:items-center">
          <div>
            <p className="text-lg font-bold text-[var(--text-main)]">
              {personal.name}
            </p>
            <p className="text-sm font-medium text-[var(--accent-blue)]">
              {personal.title}
            </p>
            <p className="mt-1 max-w-md text-xs text-[var(--text-secondary)]">
              {footer.tagline}
            </p>
          </div>

          <nav aria-label="Footer Navigation" className="flex flex-wrap gap-4 text-sm">
            {navigation.map((item) => (
              <a
                key={item.id}
                href={item.href}
                className="text-[var(--text-secondary)] transition-colors hover:text-[var(--text-main)]"
              >
                {item.label}
              </a>
            ))}
            {/* <Link
              href="/admin/cv"
              className="text-[var(--text-secondary)] transition-colors hover:text-[var(--text-main)]"
            >
              CV Admin
            </Link> */}
          </nav>

          <div className="flex items-center gap-3">
            <a
              href={personal.socials.github}
              target="_blank"
              rel="noopener noreferrer"
              aria-label="GitHub profile"
              className="inline-flex h-9 w-9 items-center justify-center rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-primary)] text-[var(--text-secondary)] transition-colors hover:border-[var(--border-strong)] hover:text-[var(--text-main)]"
            >
              <Github className="h-4 w-4" aria-hidden="true" />
            </a>
            <a
              href={personal.socials.linkedin}
              target="_blank"
              rel="noopener noreferrer"
              aria-label="LinkedIn profile"
              className="inline-flex h-9 w-9 items-center justify-center rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-primary)] text-[var(--text-secondary)] transition-colors hover:border-[var(--border-strong)] hover:text-[var(--text-main)]"
            >
              <Linkedin className="h-4 w-4" aria-hidden="true" />
            </a>
            <a
              href={personal.socials.email}
              aria-label="Send email"
              className="inline-flex h-9 w-9 items-center justify-center rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-primary)] text-[var(--text-secondary)] transition-colors hover:border-[var(--border-strong)] hover:text-[var(--text-main)]"
            >
              <Mail className="h-4 w-4" aria-hidden="true" />
            </a>
          </div>
        </div>

        <div className="mt-8 border-t border-[var(--border-subtle)] pt-6 text-center text-xs text-[var(--text-secondary)] sm:text-left">
          <p>© {currentYear} {personal.name}. All rights reserved.</p>
        </div>
      </div>
    </footer>
  );
}
