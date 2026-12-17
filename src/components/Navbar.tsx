"use client";

import { useEffect, useState } from "react";
import { Download, Menu, X } from "lucide-react";
import { portfolioData } from "@/data/portfolio";
import { ThemeToggle } from "@/components/ThemeToggle";
import { useLatestCv } from "@/components/CvProvider";
import { cn } from "@/lib/utils";

export function Navbar() {
  const [activeSection, setActiveSection] = useState<string>("home");
  const [isScrolled, setIsScrolled] = useState<boolean>(false);
  const [mobileMenuOpen, setMobileMenuOpen] = useState<boolean>(false);
  const { latestCv } = useLatestCv();

  useEffect(() => {
    const onScroll = () => {
      setIsScrolled(window.scrollY > 12);
    };
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  useEffect(() => {
    const sections = portfolioData.navigation
      .map((item) => document.getElementById(item.id))
      .filter((el): el is HTMLElement => el !== null);

    if (sections.length === 0) return;

    const observer = new IntersectionObserver(
      (entries) => {
        const visible = entries
          .filter((entry) => entry.isIntersecting)
          .sort((a, b) => b.intersectionRatio - a.intersectionRatio);

        if (visible[0]?.target?.id) {
          setActiveSection(visible[0].target.id);
        }
      },
      {
        rootMargin: "-25% 0px -55% 0px",
        threshold: [0.1, 0.25, 0.5],
      }
    );

    sections.forEach((sec) => observer.observe(sec));
    return () => observer.disconnect();
  }, []);

  const handleNavClick = () => {
    setMobileMenuOpen(false);
  };

  return (
    <header
      className={cn(
        "sticky top-0 z-50 w-full transition-all duration-200",
        isScrolled
          ? "border-b border-[var(--border-subtle)] bg-[var(--nav-glass)] backdrop-blur-md"
          : "border-b border-transparent bg-transparent"
      )}
    >
      <div className="mx-auto flex h-16 max-w-6xl items-center justify-between px-4 sm:px-6 lg:px-8">
        {/* Brand Logo */}
        <a
          href="#home"
          className="group inline-flex items-center gap-2.5 text-lg font-bold tracking-tight text-[var(--text-main)]"
          aria-label={`${portfolioData.personal.name} - Back to top`}
        >
          <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-gradient-to-br from-[var(--accent-blue)] to-[var(--accent-purple)] text-sm font-extrabold text-white shadow-sm">
            SL
          </span>
          <span className="hidden sm:inline-block">
            Sagar{" "}
            <span className="text-[var(--accent-blue)] transition-colors group-hover:text-[var(--accent-purple)]">
              Londhe.
            </span>
          </span>
        </a>

        {/* Desktop Links */}
        <nav aria-label="Primary Navigation" className="hidden md:flex items-center gap-1">
          {portfolioData.navigation.map((item) => {
            const isActive = activeSection === item.id;
            return (
              <a
                key={item.id}
                href={item.href}
                className={cn(
                  "rounded-lg px-3 py-2 text-sm font-medium transition-colors",
                  isActive
                    ? "bg-[var(--bg-card)] text-[var(--accent-blue)]"
                    : "text-[var(--text-secondary)] hover:text-[var(--text-main)]"
                )}
                aria-current={isActive ? "page" : undefined}
              >
                {item.label}
              </a>
            );
          })}
        </nav>

        {/* Right Actions */}
        <div className="flex items-center gap-2.5">
          <ThemeToggle />

          {latestCv ? (
            <a
              href={latestCv.downloadUrl}
              download={latestCv.filename}
              className="hidden sm:inline-flex items-center gap-2 rounded-xl bg-gradient-to-r from-[var(--accent-blue)] to-[var(--accent-purple)] px-4 py-2.5 text-sm font-semibold text-white shadow-sm transition-opacity hover:opacity-95"
            >
              <Download className="h-4 w-4" aria-hidden="true" />
              <span>Resume</span>
            </a>
          ) : (
            <a
              href="#resume"
              className="hidden sm:inline-flex items-center gap-2 rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-card)] px-4 py-2.5 text-sm font-semibold text-[var(--text-main)] transition-colors hover:border-[var(--border-strong)]"
            >
              <Download className="h-4 w-4" aria-hidden="true" />
              <span>Resume</span>
            </a>
          )}

          {/* Mobile Menu Toggle */}
          <button
            type="button"
            onClick={() => setMobileMenuOpen((prev) => !prev)}
            className="inline-flex h-10 w-10 items-center justify-center rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-card)] text-[var(--text-main)] md:hidden cursor-pointer"
            aria-expanded={mobileMenuOpen}
            aria-controls="mobile-nav-drawer"
            aria-label={mobileMenuOpen ? "Close navigation menu" : "Open navigation menu"}
          >
            {mobileMenuOpen ? (
              <X className="h-5 w-5" aria-hidden="true" />
            ) : (
              <Menu className="h-5 w-5" aria-hidden="true" />
            )}
          </button>
        </div>
      </div>

      {/* Mobile Drawer */}
      {mobileMenuOpen ? (
        <div
          id="mobile-nav-drawer"
          className="border-t border-[var(--border-subtle)] bg-[var(--bg-primary)] px-4 pb-5 pt-3 md:hidden"
        >
          <nav aria-label="Mobile Navigation" className="flex flex-col gap-1">
            {portfolioData.navigation.map((item) => {
              const isActive = activeSection === item.id;
              return (
                <a
                  key={item.id}
                  href={item.href}
                  onClick={handleNavClick}
                  className={cn(
                    "rounded-xl px-3.5 py-2.5 text-sm font-medium transition-colors",
                    isActive
                      ? "bg-[var(--bg-card)] text-[var(--accent-blue)]"
                      : "text-[var(--text-secondary)] hover:bg-[var(--bg-card)] hover:text-[var(--text-main)]"
                  )}
                >
                  {item.label}
                </a>
              );
            })}
          </nav>

          <div className="mt-3 border-t border-[var(--border-subtle)] pt-3">
            {latestCv ? (
              <a
                href={latestCv.downloadUrl}
                download={latestCv.filename}
                onClick={handleNavClick}
                className="flex w-full items-center justify-center gap-2 rounded-xl bg-gradient-to-r from-[var(--accent-blue)] to-[var(--accent-purple)] px-4 py-2.5 text-sm font-semibold text-white"
              >
                <Download className="h-4 w-4" aria-hidden="true" />
                <span>Download Resume</span>
              </a>
            ) : (
              <a
                href="#resume"
                onClick={handleNavClick}
                className="flex w-full items-center justify-center gap-2 rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-card)] px-4 py-2.5 text-sm font-semibold text-[var(--text-main)]"
              >
                <Download className="h-4 w-4" aria-hidden="true" />
                <span>View Resume Section</span>
              </a>
            )}
          </div>
        </div>
      ) : null}
    </header>
  );
}
