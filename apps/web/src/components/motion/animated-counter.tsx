"use client";

import { useEffect, useRef, useState } from "react";
import { scrollMotionConfig } from "@/lib/motion/scroll-config";
import { useInteractionPreferences } from "@/lib/motion/use-interactions";

interface AnimatedCounterProps {
  value: number;
  suffix?: string;
  decimals?: number;
  duration?: number;
}

export function AnimatedCounter({
  value,
  suffix = "",
  decimals = 0,
  duration,
}: AnimatedCounterProps) {
  const { reducedMotion } = useInteractionPreferences();
  const ref = useRef<HTMLSpanElement>(null);
  const [displayValue, setDisplayValue] = useState(value);
  const hasAnimatedRef = useRef(false);

  const formattedFinal = new Intl.NumberFormat("tr-TR", {
    minimumFractionDigits: decimals,
    maximumFractionDigits: decimals,
  }).format(value);

  useEffect(() => {
    const el = ref.current;
    if (
      !el ||
      !scrollMotionConfig.counters.enabled ||
      reducedMotion ||
      hasAnimatedRef.current
    ) {
      setDisplayValue(value);
      return;
    }

    let rafId: number | null = null;

    const startCount = () => {
      if (hasAnimatedRef.current) return;
      hasAnimatedRef.current = true;

      const totalDuration =
        duration ??
        (value <= 10
          ? scrollMotionConfig.counters.smallValueDuration
          : scrollMotionConfig.counters.duration);
      const startTime = performance.now();

      const step = (now: number) => {
        const progress = Math.min(1, (now - startTime) / totalDuration);
        const eased = 1 - Math.pow(1 - progress, 3);
        const current = Number((value * eased).toFixed(decimals));
        setDisplayValue(current);

        if (progress < 1) {
          rafId = window.requestAnimationFrame(step);
        } else {
          setDisplayValue(value);
        }
      };

      setDisplayValue(0);
      rafId = window.requestAnimationFrame(step);
    };

    const observer = new IntersectionObserver(
      ([entry]) => {
        if (entry?.isIntersecting) {
          startCount();
          observer.disconnect();
        }
      },
      { threshold: 0.2 },
    );

    observer.observe(el);

    return () => {
      observer.disconnect();
      if (rafId !== null) window.cancelAnimationFrame(rafId);
    };
  }, [value, decimals, duration, reducedMotion]);

  const formattedCurrent = new Intl.NumberFormat("tr-TR", {
    minimumFractionDigits: decimals,
    maximumFractionDigits: decimals,
  }).format(displayValue);

  return (
    <span
      ref={ref}
      aria-label={`${formattedFinal}${suffix}`}
      className="tabular-nums"
    >
      <span aria-hidden="true">
        {formattedCurrent}
        {suffix}
      </span>
    </span>
  );
}
