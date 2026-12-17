import type { ProjectItem } from "@/types/portfolio";

interface ProjectMockupProps {
  variant: ProjectItem["mockupVariant"];
}

/**
 * Conceptual UI representation for project cards and detail views.
 * Explicitly labeled as an illustrative UI mockup rather than a live screenshot.
 */
export function ProjectMockup({ variant }: ProjectMockupProps) {
  return (
    <div className="relative overflow-hidden rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-primary)] p-3.5">
      {/* Window chrome */}
      <div className="mb-3 flex items-center justify-between border-b border-[var(--border-subtle)] pb-2">
        <div className="flex items-center gap-1.5" aria-hidden="true">
          <span className="h-2.5 w-2.5 rounded-full bg-rose-400/70" />
          <span className="h-2.5 w-2.5 rounded-full bg-amber-400/70" />
          <span className="h-2.5 w-2.5 rounded-full bg-emerald-400/70" />
        </div>
        <span className="font-mono-code text-[10px] uppercase tracking-wider text-[var(--text-secondary)]">
          Conceptual UI Preview
        </span>
      </div>

      {variant === "job-portal" ? (
        <div className="space-y-2.5 text-xs">
          <div className="flex items-center justify-between rounded-lg bg-[var(--bg-card)] px-3 py-2">
            <span className="font-semibold text-[var(--text-main)]">
              Candidate &amp; Employer Portal
            </span>
            <span className="font-mono-code rounded bg-[var(--accent-blue)]/15 px-2 py-0.5 text-[10px] text-[var(--accent-blue)]">
              MERN
            </span>
          </div>
          <div className="grid grid-cols-3 gap-2">
            <div className="rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-card)] p-2">
              <p className="text-[10px] text-[var(--text-secondary)]">Role</p>
              <p className="font-semibold text-[var(--text-main)]">Candidate</p>
              <p className="mt-1 text-[10px] text-[var(--accent-blue)]">
                Resume &amp; Track
              </p>
            </div>
            <div className="rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-card)] p-2">
              <p className="text-[10px] text-[var(--text-secondary)]">Role</p>
              <p className="font-semibold text-[var(--text-main)]">Employer</p>
              <p className="mt-1 text-[10px] text-[var(--accent-purple)]">
                Post &amp; Review
              </p>
            </div>
            <div className="rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-card)] p-2">
              <p className="text-[10px] text-[var(--text-secondary)]">Role</p>
              <p className="font-semibold text-[var(--text-main)]">Admin</p>
              <p className="mt-1 text-[10px] text-emerald-500">Moderation</p>
            </div>
          </div>
        </div>
      ) : null}

      {variant === "hrms" ? (
        <div className="space-y-2.5 text-xs">
          <div className="flex items-center justify-between rounded-lg bg-[var(--bg-card)] px-3 py-2">
            <span className="font-semibold text-[var(--text-main)]">
              RBAC Workforce Console
            </span>
            <span className="font-mono-code rounded bg-[var(--accent-purple)]/15 px-2 py-0.5 text-[10px] text-[var(--accent-purple)]">
              3 Role Dashboards
            </span>
          </div>
          <div className="grid grid-cols-2 gap-2">
            <div className="rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-card)] p-2.5">
              <p className="text-[10px] text-[var(--text-secondary)]">
                Attendance &amp; Leave
              </p>
              <p className="mt-0.5 font-semibold text-[var(--text-main)]">
                Employee Records
              </p>
            </div>
            <div className="rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-card)] p-2.5">
              <p className="text-[10px] text-[var(--text-secondary)]">
                Access Control
              </p>
              <p className="mt-0.5 font-semibold text-[var(--text-main)]">
                Admin • HR • Staff
              </p>
            </div>
          </div>
        </div>
      ) : null}

      {variant === "event-booking" ? (
        <div className="space-y-2.5 text-xs">
          <div className="flex items-center justify-between rounded-lg bg-[var(--bg-card)] px-3 py-2">
            <span className="font-semibold text-[var(--text-main)]">
              Live Seat Reservation
            </span>
            <span className="font-mono-code rounded bg-emerald-500/15 px-2 py-0.5 text-[10px] font-semibold text-emerald-500">
              10:00 Hold Lock
            </span>
          </div>
          <div className="rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-card)] p-2.5">
            <div className="mb-1.5 flex items-center justify-between text-[10px] text-[var(--text-secondary)]">
              <span>Venue Seat Map</span>
              <span>Double-Booking Prevention</span>
            </div>
            <div className="grid grid-cols-6 gap-1.5" aria-hidden="true">
              {["open", "held", "held", "open", "booked", "open"].map(
                (state, i) => (
                  <span
                    key={i}
                    className={
                      state === "held"
                        ? "h-4 rounded bg-[var(--accent-purple)]/70"
                        : state === "booked"
                          ? "h-4 rounded bg-[var(--text-secondary)]/30"
                          : "h-4 rounded border border-[var(--accent-blue)]/50 bg-[var(--accent-blue)]/15"
                    }
                  />
                )
              )}
            </div>
          </div>
        </div>
      ) : null}
    </div>
  );
}
