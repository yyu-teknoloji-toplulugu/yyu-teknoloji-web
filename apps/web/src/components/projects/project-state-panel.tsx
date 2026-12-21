"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useTransition } from "react";

interface ProjectStatePanelProps {
  variant: "empty" | "error";
  title: string;
  description: string;
  resetHref?: string;
  resetLabel?: string;
  backHref?: string;
  backLabel?: string;
  showRetry?: boolean;
}

export function ProjectStatePanel({
  variant,
  title,
  description,
  resetHref,
  resetLabel = "Filtreleri Temizle",
  backHref,
  backLabel = "Tüm Projelere Dön",
  showRetry = variant === "error",
}: ProjectStatePanelProps) {
  const router = useRouter();
  const [isPending, startTransition] = useTransition();

  const handleRetry = () => {
    startTransition(() => {
      router.refresh();
    });
  };

  const isError = variant === "error";

  return (
    <div
      role={isError ? "alert" : "status"}
      className={`flex flex-col items-center justify-center rounded-2xl border px-6 py-12 text-center sm:px-10 sm:py-14 ${
        isError
          ? "border-red-500/30 bg-red-500/[0.06]"
          : "border-[var(--border-subtle)] bg-[var(--surface)]/80"
      }`}
    >
      <div
        aria-hidden="true"
        className={`mb-4 flex h-12 w-12 items-center justify-center rounded-2xl border ${
          isError
            ? "border-red-500/35 bg-red-500/15 text-red-300"
            : "border-[var(--accent-cyan)]/35 bg-[var(--accent-cyan)]/10 text-[var(--accent-cyan)]"
        }`}
      >
        {isError ? (
          <svg
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            strokeWidth="1.8"
            className="h-6 w-6"
          >
            <path
              strokeLinecap="round"
              strokeLinejoin="round"
              d="M12 9v4m0 4h.01M10.29 3.86 1.82 18a2 2 0 0 0 1.71 3h16.94a2 2 0 0 0 1.71-3L13.71 3.86a2 2 0 0 0-3.42 0Z"
            />
          </svg>
        ) : (
          <svg
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            strokeWidth="1.8"
            className="h-6 w-6"
          >
            <path
              strokeLinecap="round"
              strokeLinejoin="round"
              d="M3 7a2 2 0 0 1 2-2h4l2 2h8a2 2 0 0 1 2 2v8a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V7Z"
            />
          </svg>
        )}
      </div>

      <h2 className="font-[var(--font-heading)] text-lg font-semibold text-[var(--text-primary)] sm:text-xl">
        {title}
      </h2>
      <p className="mt-2 max-w-lg text-sm leading-relaxed text-[var(--text-secondary)]">
        {description}
      </p>

      <div className="mt-6 flex flex-wrap items-center justify-center gap-3">
        {showRetry ? (
          <button
            type="button"
            onClick={handleRetry}
            disabled={isPending}
            className="inline-flex min-h-[44px] items-center justify-center rounded-full bg-[var(--accent-primary)] px-5 text-sm font-semibold text-white transition hover:brightness-110 disabled:cursor-not-allowed disabled:opacity-60 cursor-pointer"
          >
            {isPending ? "Yenileniyor..." : "Tekrar Dene"}
          </button>
        ) : null}

        {resetHref ? (
          <Link
            href={resetHref}
            className="inline-flex min-h-[44px] items-center justify-center rounded-full border border-[var(--accent-cyan)]/45 bg-[var(--accent-cyan)]/10 px-5 text-sm font-semibold text-[var(--accent-cyan)] transition hover:bg-[var(--accent-cyan)]/20"
          >
            {resetLabel}
          </Link>
        ) : null}

        {backHref ? (
          <Link
            href={backHref}
            className="inline-flex min-h-[44px] items-center justify-center rounded-full border border-[var(--border-subtle)] bg-[var(--bg-secondary)] px-5 text-sm font-medium text-[var(--text-primary)] transition hover:border-[var(--accent-cyan)]"
          >
            {backLabel}
          </Link>
        ) : null}
      </div>
    </div>
  );
}
