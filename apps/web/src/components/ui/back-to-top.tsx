"use client";

import { useInteractionPreferences } from "@/lib/motion/use-interactions";

export function BackToTop() {
  const { reducedMotion } = useInteractionPreferences();

  return (
    <button
      type="button"
      onClick={() =>
        window.scrollTo({
          top: 0,
          behavior: reducedMotion ? "auto" : "smooth",
        })
      }
      className="group inline-flex min-h-[40px] items-center gap-1.5 rounded-full border border-[var(--border-subtle)] bg-[var(--surface)]/50 px-4 py-1.5 text-xs font-medium text-[var(--text-secondary)] transition hover:border-[var(--accent-cyan)] hover:bg-[var(--surface-elevated)] hover:text-[var(--text-primary)] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--accent-cyan)] cursor-pointer"
    >
      <span>Yukarı dön</span>
      <span
        aria-hidden="true"
        className="inline-block transition-transform duration-200 group-hover:-translate-y-[3px]"
      >
        ↑
      </span>
    </button>
  );
}
