"use client";

import Link from "next/link";

interface ProjectsErrorProps {
  reset: () => void;
}

export default function ProjectsError({ reset }: ProjectsErrorProps) {
  return (
    <main className="mx-auto flex min-h-[65vh] max-w-2xl flex-col items-center justify-center px-4 pt-28 pb-20 text-center sm:px-6">
      <div
        role="alert"
        className="w-full rounded-2xl border border-red-500/30 bg-red-500/[0.06] p-8"
      >
        <span className="font-mono text-xs font-semibold uppercase tracking-[0.14em] text-red-300">
          Bir Hata Oluştu
        </span>
        <h1 className="mt-3 font-[var(--font-heading)] text-2xl font-bold text-[var(--text-primary)]">
          Projeler sayfası yüklenirken bir sorun yaşandı.
        </h1>
        <p className="mt-2 text-sm leading-relaxed text-[var(--text-secondary)]">
          Lütfen bağlantınızı kontrol edip tekrar deneyin veya ana sayfaya
          dönün.
        </p>
        <div className="mt-6 flex flex-wrap items-center justify-center gap-3">
          <button
            type="button"
            onClick={() => reset()}
            className="inline-flex min-h-[44px] items-center justify-center rounded-full bg-[var(--accent-primary)] px-6 text-sm font-semibold text-white transition hover:brightness-110 cursor-pointer"
          >
            Tekrar Dene
          </button>
          <Link
            href="/"
            className="inline-flex min-h-[44px] items-center justify-center rounded-full border border-[var(--border-subtle)] bg-[var(--surface)] px-6 text-sm font-medium text-[var(--text-primary)] transition hover:border-[var(--accent-cyan)]"
          >
            Ana Sayfaya Dön
          </Link>
        </div>
      </div>
    </main>
  );
}
