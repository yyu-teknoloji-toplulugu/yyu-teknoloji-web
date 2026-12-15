"use client";

import { useEffect, useRef, useState } from "react";
import { useInteractionPreferences } from "@/lib/motion/use-interactions";

interface EventCountdownProps {
  start: string;
}

export function EventCountdown({ start }: EventCountdownProps) {
  const { reducedMotion } = useInteractionPreferences();
  const containerRef = useRef<HTMLDivElement>(null);
  const [seconds, setSeconds] = useState<number | null>(null);
  const [inView, setInView] = useState(true);

  useEffect(() => {
    const el = containerRef.current;
    if (!el) return;
    const observer = new IntersectionObserver(
      ([entry]) => {
        if (entry) setInView(entry.isIntersecting);
      },
      { threshold: 0.1 },
    );
    observer.observe(el);
    return () => observer.disconnect();
  }, []);

  useEffect(() => {
    const target = Date.parse(start);

    function update() {
      const remaining = Math.ceil((target - Date.now()) / 1000);
      setSeconds(remaining);
      if (remaining <= 0) {
        clearInterval(timer);
      }
    }

    const timer = setInterval(update, 1000);
    update();

    return () => clearInterval(timer);
  }, [start]);

  if (seconds !== null && seconds <= 0) {
    return (
      <div className="rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-primary)] px-4 py-3 font-mono text-xs text-[var(--accent-mint)]">
        Başlangıç zamanı geçti
      </div>
    );
  }

  const days =
    seconds === null ? "--" : String(Math.floor(seconds / 86400)).padStart(2, "0");
  const hours =
    seconds === null
      ? "--"
      : String(Math.floor(seconds / 3600) % 24).padStart(2, "0");
  const minutes =
    seconds === null
      ? "--"
      : String(Math.floor(seconds / 60) % 60).padStart(2, "0");
  const secs = seconds === null ? "--" : String(seconds % 60).padStart(2, "0");

  const units = [
    { label: "GÜN", value: days },
    { label: "SAAT", value: hours },
    { label: "DAKİKA", value: minutes },
    { label: "SANİYE", value: secs },
  ];

  const animateDigits = !reducedMotion && inView && seconds !== null;

  return (
    <div ref={containerRef} className="grid grid-cols-4 gap-2 font-mono">
      {units.map((unit) => (
        <div
          key={unit.label}
          className="overflow-hidden rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-primary)] px-2 py-2.5 text-center"
        >
          <div
            key={animateDigits ? `${unit.label}-${unit.value}` : unit.label}
            className={`text-lg sm:text-xl font-bold tabular-nums text-[var(--accent-mint)] ${
              animateDigits ? "yyu-digit-flip" : ""
            }`}
          >
            {unit.value}
          </div>
          <div className="text-[10px] tracking-wider text-[var(--text-muted)]">
            {unit.label}
          </div>
        </div>
      ))}
    </div>
  );
}
