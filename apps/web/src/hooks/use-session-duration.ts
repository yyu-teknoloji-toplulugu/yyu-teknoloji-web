"use client";

import { useEffect, useState } from "react";

export function formatElapsedDuration(elapsedMs: number): string {
  const totalSeconds = Math.max(0, Math.floor(elapsedMs / 1000));
  const hours = Math.floor(totalSeconds / 3600);
  const minutes = Math.floor((totalSeconds % 3600) / 60);
  const seconds = totalSeconds % 60;

  return [hours, minutes, seconds]
    .map((unit) => String(unit).padStart(2, "0"))
    .join(":");
}

export function useSessionDuration(options: {
  sessionStartedAt: string | null;
  active?: boolean;
}): string {
  const { sessionStartedAt, active = true } = options;
  const [elapsedMs, setElapsedMs] = useState(0);

  useEffect(() => {
    if (!sessionStartedAt) {
      setElapsedMs(0);
      return;
    }

    const startMs = Date.parse(sessionStartedAt);
    if (Number.isNaN(startMs)) {
      setElapsedMs(0);
      return;
    }

    const update = () => {
      setElapsedMs(Math.max(0, Date.now() - startMs));
    };

    update();
    if (!active) return;

    const timer = window.setInterval(update, 1000);
    return () => window.clearInterval(timer);
  }, [sessionStartedAt, active]);

  return formatElapsedDuration(elapsedMs);
}
