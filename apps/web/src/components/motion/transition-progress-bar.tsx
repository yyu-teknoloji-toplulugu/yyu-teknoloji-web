"use client";

import { usePageTransition } from "./page-transition-provider";

export function TransitionProgressBar() {
  const { phase } = usePageTransition();

  if (phase === "idle") {
    return null;
  }

  const isCompleting = phase === "completing";

  return (
    <div
      aria-hidden="true"
      className="pointer-events-none fixed inset-x-0 top-0 z-50 h-[2.5px] overflow-hidden"
    >
      <div
        className="h-full w-full origin-left transition-all ease-out"
        style={{
          background:
            "linear-gradient(90deg, var(--accent-primary), var(--accent-cyan), var(--accent-mint))",
          boxShadow: "0 0 12px rgba(34, 211, 238, 0.55)",
          transform: isCompleting ? "scaleX(1)" : "scaleX(0.76)",
          opacity: isCompleting ? 0 : 1,
          transitionDuration: isCompleting ? "240ms" : "700ms",
        }}
      />
    </div>
  );
}
