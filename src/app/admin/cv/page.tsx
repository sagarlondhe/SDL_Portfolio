"use client";

import { useCallback, useEffect, useState, type FormEvent } from "react";
import Link from "next/link";
import {
  AlertCircle,
  ArrowLeft,
  CheckCircle2,
  Download,
  FileText,
  Loader2,
  Lock,
  LogOut,
  RefreshCw,
  ShieldCheck,
  Trash2,
  Upload,
  X,
} from "lucide-react";
import { ThemeToggle } from "@/components/ThemeToggle";
import { formatDisplayDate, formatFileSize } from "@/lib/utils";

interface AdminCvRecord {
  id: string;
  filename: string;
  versionDate: string;
  uploadedAt: string;
  fileSize: number;
  storageProvider: "local" | "vercel-blob";
  isPublished: boolean;
}

export default function AdminCvPage() {
  const [authChecked, setAuthChecked] = useState(false);
  const [authenticated, setAuthenticated] = useState(false);
  const [tokenInput, setTokenInput] = useState("");
  const [authError, setAuthError] = useState<string | null>(null);
  const [authLoading, setAuthLoading] = useState(false);

  const [history, setHistory] = useState<AdminCvRecord[]>([]);
  const [historyLoading, setHistoryLoading] = useState(false);
  const [selectedFile, setSelectedFile] = useState<File | null>(null);
  const [publishImmediately, setPublishImmediately] = useState(true);
  const [uploading, setUploading] = useState(false);
  const [actionId, setActionId] = useState<string | null>(null);
  const [feedback, setFeedback] = useState<{
    type: "success" | "error";
    text: string;
  } | null>(null);

  const fetchHistory = useCallback(async () => {
    setHistoryLoading(true);
    try {
      const res = await fetch("/api/admin/cv/history", { cache: "no-store" });
      const payload = (await res.json()) as {
        data?: AdminCvRecord[];
        error?: string;
      };
      if (!res.ok || !payload.data) {
        setFeedback({
          type: "error",
          text: payload.error || "Unable to load CV history.",
        });
        return;
      }
      setHistory(payload.data);
    } catch {
      setFeedback({
        type: "error",
        text: "Network error while loading CV version history.",
      });
    } finally {
      setHistoryLoading(false);
    }
  }, []);

  useEffect(() => {
    const checkSession = async () => {
      try {
        const res = await fetch("/api/admin/auth/session", { cache: "no-store" });
        if (res.ok) {
          setAuthenticated(true);
          await fetchHistory();
        } else {
          setAuthenticated(false);
        }
      } catch {
        setAuthenticated(false);
      } finally {
        setAuthChecked(true);
      }
    };
    void checkSession();
  }, [fetchHistory]);

  const handleLogin = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    setAuthError(null);
    setAuthLoading(true);
    try {
      const res = await fetch("/api/admin/auth/login", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ token: tokenInput }),
      });
      const payload = (await res.json()) as { error?: string };
      if (!res.ok) {
        setAuthError(payload.error || "Authentication failed.");
        return;
      }
      setTokenInput("");
      setAuthenticated(true);
      setFeedback(null);
      await fetchHistory();
    } catch {
      setAuthError("Network error while verifying admin token.");
    } finally {
      setAuthLoading(false);
    }
  };

  const handleLogout = async () => {
    await fetch("/api/admin/auth/logout", { method: "POST" }).catch(() => undefined);
    setAuthenticated(false);
    setHistory([]);
    setFeedback(null);
  };

  const handleUpload = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    setFeedback(null);
    if (!selectedFile) {
      setFeedback({
        type: "error",
        text: "Please select a PDF file matching Sagar_MERN_Stack_CV_DD_MMM_YYYY.pdf.",
      });
      return;
    }

    setUploading(true);
    try {
      const formData = new FormData();
      formData.append("file", selectedFile);
      formData.append("publish", String(publishImmediately));

      const res = await fetch("/api/admin/cv/upload", {
        method: "POST",
        body: formData,
      });
      const payload = (await res.json()) as {
        data?: AdminCvRecord;
        error?: string;
      };

      if (!res.ok || !payload.data) {
        setFeedback({
          type: "error",
          text: payload.error || "CV upload failed.",
        });
        return;
      }

      setFeedback({
        type: "success",
        text: `Uploaded '${payload.data.filename}'${
          payload.data.isPublished ? " and published as active CV." : "."
        }`,
      });
      setSelectedFile(null);
      const fileInput = document.getElementById(
        "cv-file-input"
      ) as HTMLInputElement | null;
      if (fileInput) fileInput.value = "";
      await fetchHistory();
    } catch {
      setFeedback({
        type: "error",
        text: "Network error during CV upload.",
      });
    } finally {
      setUploading(false);
    }
  };

  const handlePublish = async (id: string, filename: string) => {
    setFeedback(null);
    setActionId(id);
    try {
      const res = await fetch(`/api/admin/cv/${id}/publish`, {
        method: "PATCH",
      });
      const payload = (await res.json()) as { error?: string };
      if (!res.ok) {
        setFeedback({
          type: "error",
          text: payload.error || "Failed to publish CV version.",
        });
        return;
      }
      setFeedback({
        type: "success",
        text: `'${filename}' is now the active published CV.`,
      });
      await fetchHistory();
    } catch {
      setFeedback({
        type: "error",
        text: "Network error while publishing CV version.",
      });
    } finally {
      setActionId(null);
    }
  };

  const handleDelete = async (id: string, filename: string) => {
    if (!window.confirm(`Delete CV version '${filename}'? This cannot be undone.`)) {
      return;
    }
    setFeedback(null);
    setActionId(id);
    try {
      const res = await fetch(`/api/admin/cv/${id}`, {
        method: "DELETE",
      });
      const payload = (await res.json()) as { error?: string };
      if (!res.ok) {
        setFeedback({
          type: "error",
          text: payload.error || "Failed to delete CV version.",
        });
        return;
      }
      setFeedback({
        type: "success",
        text: `Deleted '${filename}'.`,
      });
      await fetchHistory();
    } catch {
      setFeedback({
        type: "error",
        text: "Network error while deleting CV version.",
      });
    } finally {
      setActionId(null);
    }
  };

  const activePublished = history.find((item) => item.isPublished);

  return (
    <div className="min-h-screen bg-[var(--bg-primary)] text-[var(--text-main)]">
      {/* Top Bar */}
      <header className="border-b border-[var(--border-subtle)] bg-[var(--nav-glass)] backdrop-blur-md">
        <div className="mx-auto flex h-16 max-w-5xl items-center justify-between px-4 sm:px-6">
          <div className="flex items-center gap-3">
            <Link
              href="/"
              className="inline-flex items-center gap-2 rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-card)] px-3 py-2 text-xs font-semibold text-[var(--text-main)] transition-colors hover:border-[var(--border-strong)]"
            >
              <ArrowLeft className="h-4 w-4" aria-hidden="true" />
              <span>Portfolio</span>
            </Link>
            <h1 className="text-base font-bold sm:text-lg">
              CV Management Console
            </h1>
          </div>

          <div className="flex items-center gap-2.5">
            <ThemeToggle />
            {authenticated ? (
              <button
                type="button"
                onClick={handleLogout}
                className="inline-flex items-center gap-2 rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-card)] px-3.5 py-2 text-xs font-semibold text-[var(--text-main)] transition-colors hover:border-rose-500/40 hover:text-rose-500 cursor-pointer"
              >
                <LogOut className="h-4 w-4" aria-hidden="true" />
                <span>Sign Out</span>
              </button>
            ) : null}
          </div>
        </div>
      </header>

      <main className="mx-auto max-w-5xl px-4 py-10 sm:px-6">
        {!authChecked ? (
          <div className="flex items-center justify-center py-20 text-sm text-[var(--text-secondary)]">
            <Loader2 className="mr-2 h-5 w-5 animate-spin text-[var(--accent-blue)]" />
            <span>Checking admin session...</span>
          </div>
        ) : !authenticated ? (
          <div className="mx-auto max-w-md">
            <form
              onSubmit={handleLogin}
              className="surface-card rounded-2xl p-6 sm:p-8"
            >
              <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-[var(--accent-blue)]/15 text-[var(--accent-blue)]">
                <Lock className="h-5 w-5" aria-hidden="true" />
              </div>
              <h2 className="mt-4 text-xl font-bold">Admin Sign In</h2>
              <p className="mt-1.5 text-sm text-[var(--text-secondary)]">
                Enter your configured <code className="font-mono-code">ADMIN_TOKEN</code>{" "}
                to manage and publish portfolio CV versions.
              </p>

              <div className="mt-5">
                <label
                  htmlFor="admin-token"
                  className="block text-sm font-medium"
                >
                  Admin Token
                </label>
                <input
                  id="admin-token"
                  type="password"
                  required
                  value={tokenInput}
                  onChange={(e) => setTokenInput(e.target.value)}
                  placeholder="Enter ADMIN_TOKEN"
                  className="mt-1.5 w-full rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-primary)] px-4 py-2.5 text-sm focus:border-[var(--accent-blue)] focus:outline-none"
                />
              </div>

              {authError ? (
                <div
                  role="alert"
                  className="mt-4 flex items-start justify-between gap-2 rounded-xl border border-rose-500/30 bg-rose-500/10 p-3 text-xs text-rose-500"
                >
                  <div className="flex flex-1 items-start gap-2">
                    <AlertCircle className="mt-0.5 h-4 w-4 shrink-0" aria-hidden="true" />
                    <span>{authError}</span>
                  </div>
                  <button
                    type="button"
                    onClick={() => setAuthError(null)}
                    aria-label="Dismiss error"
                    title="Dismiss"
                    className="inline-flex h-6 w-6 shrink-0 items-center justify-center rounded-md opacity-75 transition-opacity hover:bg-black/10 hover:opacity-100 dark:hover:bg-white/10 cursor-pointer"
                  >
                    <X className="h-3.5 w-3.5" aria-hidden="true" />
                  </button>
                </div>
              ) : null}

              <button
                type="submit"
                disabled={authLoading}
                className="mt-6 inline-flex w-full items-center justify-center gap-2 rounded-xl bg-gradient-to-r from-[var(--accent-blue)] to-[var(--accent-purple)] px-5 py-2.5 text-sm font-semibold text-white cursor-pointer disabled:opacity-60"
              >
                {authLoading ? (
                  <Loader2 className="h-4 w-4 animate-spin" />
                ) : (
                  <ShieldCheck className="h-4 w-4" />
                )}
                <span>Sign In</span>
              </button>
            </form>
          </div>
        ) : (
          <div className="space-y-8">
            {/* Active CV Summary Banner */}
            <section className="surface-card rounded-2xl p-6">
              <div className="flex flex-wrap items-center justify-between gap-4">
                <div>
                  <p className="font-mono-code text-xs uppercase tracking-wider text-[var(--accent-blue)]">
                    Public Portfolio Status
                  </p>
                  {activePublished ? (
                    <div className="mt-1.5">
                      <h2 className="text-lg font-bold">
                        Active CV:{" "}
                        <span className="font-mono-code text-[var(--accent-blue)]">
                          {activePublished.filename}
                        </span>
                      </h2>
                      <p className="mt-0.5 text-xs text-[var(--text-secondary)]">
                        Version Date: {formatDisplayDate(activePublished.versionDate)} •{" "}
                        {formatFileSize(activePublished.fileSize)} • Provider:{" "}
                        {activePublished.storageProvider}
                      </p>
                    </div>
                  ) : (
                    <p className="mt-1.5 text-sm text-amber-500">
                      No CV is currently published. Visitors will see a graceful
                      unavailable message until a version is published.
                    </p>
                  )}
                </div>

                {activePublished ? (
                  <a
                    href="/api/cv/download"
                    download={activePublished.filename}
                    className="inline-flex items-center gap-2 rounded-xl border border-[var(--border-strong)] bg-[var(--bg-primary)] px-4 py-2.5 text-xs font-semibold hover:border-[var(--accent-blue)]"
                  >
                    <Download className="h-4 w-4 text-[var(--accent-blue)]" />
                    <span>Test Public Download</span>
                  </a>
                ) : null}
              </div>
            </section>

            {/* Upload Form */}
            <section className="surface-card rounded-2xl p-6">
              <h2 className="text-lg font-bold">Upload New CV Version</h2>
              <p className="mt-1 text-sm text-[var(--text-secondary)]">
                Required filename format:{" "}
                <code className="font-mono-code rounded bg-[var(--bg-primary)] px-2 py-0.5 text-xs text-[var(--accent-blue)]">
                  Sagar_MERN_Stack_CV_DD_MMM_YYYY.pdf
                </code>{" "}
                (example: <code>Sagar_MERN_Stack_CV_16_Dec_2026.pdf</code>).
              </p>

              <form onSubmit={handleUpload} className="mt-5 space-y-4">
                <div>
                  <label
                    htmlFor="cv-file-input"
                    className="block text-sm font-medium"
                  >
                    Select PDF File
                  </label>
                  <input
                    id="cv-file-input"
                    type="file"
                    accept="application/pdf,.pdf"
                    onChange={(e) =>
                      setSelectedFile(e.target.files?.[0] ?? null)
                    }
                    className="mt-1.5 block w-full rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-primary)] px-3.5 py-2.5 text-sm file:mr-4 file:rounded-lg file:border-0 file:bg-[var(--accent-blue)]/15 file:px-3 file:py-1.5 file:text-xs file:font-semibold file:text-[var(--accent-blue)]"
                  />
                </div>

                <label className="inline-flex items-center gap-2.5 text-sm cursor-pointer">
                  <input
                    type="checkbox"
                    checked={publishImmediately}
                    onChange={(e) => setPublishImmediately(e.target.checked)}
                    className="h-4 w-4 rounded accent-[var(--accent-blue)]"
                  />
                  <span>
                    Publish immediately after validation (replaces current public CV)
                  </span>
                </label>

                {feedback ? (
                  <div
                    role="status"
                    className={
                      feedback.type === "success"
                        ? "flex items-start justify-between gap-3 rounded-xl border border-emerald-500/30 bg-emerald-500/10 p-3.5 text-sm text-emerald-600 dark:text-emerald-300"
                        : "flex items-start justify-between gap-3 rounded-xl border border-rose-500/30 bg-rose-500/10 p-3.5 text-sm text-rose-600 dark:text-rose-300"
                    }
                  >
                    <div className="flex flex-1 items-start gap-2.5">
                      {feedback.type === "success" ? (
                        <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0" aria-hidden="true" />
                      ) : (
                        <AlertCircle className="mt-0.5 h-4 w-4 shrink-0" aria-hidden="true" />
                      )}
                      <span>{feedback.text}</span>
                    </div>
                    <button
                      type="button"
                      onClick={() => setFeedback(null)}
                      aria-label="Dismiss message"
                      title="Dismiss"
                      className="inline-flex h-7 w-7 shrink-0 items-center justify-center rounded-lg opacity-75 transition-opacity hover:bg-black/10 hover:opacity-100 dark:hover:bg-white/10 cursor-pointer"
                    >
                      <X className="h-4 w-4" aria-hidden="true" />
                    </button>
                  </div>
                ) : null}

                <button
                  type="submit"
                  disabled={uploading}
                  className="inline-flex items-center gap-2 rounded-xl bg-gradient-to-r from-[var(--accent-blue)] to-[var(--accent-purple)] px-5 py-2.5 text-sm font-semibold text-white cursor-pointer disabled:opacity-60"
                >
                  {uploading ? (
                    <Loader2 className="h-4 w-4 animate-spin" />
                  ) : (
                    <Upload className="h-4 w-4" />
                  )}
                  <span>{uploading ? "Uploading..." : "Upload CV"}</span>
                </button>
              </form>
            </section>

            {/* History Table */}
            <section className="surface-card rounded-2xl p-6">
              <div className="flex items-center justify-between gap-4">
                <h2 className="text-lg font-bold">CV Version History</h2>
                <button
                  type="button"
                  onClick={() => void fetchHistory()}
                  disabled={historyLoading}
                  className="inline-flex items-center gap-1.5 rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-primary)] px-3 py-1.5 text-xs font-semibold hover:border-[var(--border-strong)] cursor-pointer"
                >
                  <RefreshCw
                    className={`h-3.5 w-3.5 ${historyLoading ? "animate-spin" : ""}`}
                  />
                  <span>Refresh</span>
                </button>
              </div>

              {history.length === 0 ? (
                <p className="mt-6 text-sm text-[var(--text-secondary)]">
                  No CV versions stored yet. Upload a PDF above to get started.
                </p>
              ) : (
                <div className="mt-5 space-y-3">
                  {history.map((item) => (
                    <div
                      key={item.id}
                      className="flex flex-col justify-between gap-4 rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-primary)]/75 p-4 sm:flex-row sm:items-center"
                    >
                      <div className="flex items-start gap-3">
                        <FileText className="mt-0.5 h-5 w-5 shrink-0 text-[var(--accent-blue)]" />
                        <div>
                          <div className="flex flex-wrap items-center gap-2">
                            <span className="font-mono-code text-sm font-semibold">
                              {item.filename}
                            </span>
                            {item.isPublished ? (
                              <span className="rounded-md bg-emerald-500/15 px-2 py-0.5 text-[11px] font-semibold text-emerald-500">
                                Published
                              </span>
                            ) : (
                              <span className="rounded-md bg-[var(--bg-card)] px-2 py-0.5 text-[11px] text-[var(--text-secondary)] border border-[var(--border-subtle)]">
                                Private Archive
                              </span>
                            )}
                          </div>
                          <p className="mt-1 text-xs text-[var(--text-secondary)]">
                            CV Date: {formatDisplayDate(item.versionDate)} • Uploaded:{" "}
                            {formatDisplayDate(item.uploadedAt)} •{" "}
                            {formatFileSize(item.fileSize)} • {item.storageProvider}
                          </p>
                        </div>
                      </div>

                      <div className="flex items-center gap-2">
                        {!item.isPublished ? (
                          <button
                            type="button"
                            disabled={actionId === item.id}
                            onClick={() => void handlePublish(item.id, item.filename)}
                            className="inline-flex items-center gap-1.5 rounded-lg bg-[var(--accent-blue)] px-3 py-1.5 text-xs font-semibold text-white hover:opacity-95 cursor-pointer disabled:opacity-60"
                          >
                            <CheckCircle2 className="h-3.5 w-3.5" />
                            <span>Publish</span>
                          </button>
                        ) : null}

                        <button
                          type="button"
                          disabled={actionId === item.id}
                          onClick={() => void handleDelete(item.id, item.filename)}
                          className="inline-flex items-center gap-1.5 rounded-lg border border-rose-500/30 bg-rose-500/10 px-3 py-1.5 text-xs font-semibold text-rose-500 hover:bg-rose-500/20 cursor-pointer disabled:opacity-60"
                        >
                          <Trash2 className="h-3.5 w-3.5" />
                          <span>Delete</span>
                        </button>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </section>
          </div>
        )}
      </main>
    </div>
  );
}
