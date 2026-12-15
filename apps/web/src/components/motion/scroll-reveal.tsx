"use client";

import type { CSSProperties } from "react";
import { useEffect, useRef, useState } from "react";
import { scrollMotionConfig } from "@/lib/motion/scroll-config";
import { useInteractionPreferences } from "@/lib/motion/use-interactions";

export type ScrollRevealVariant =
  | "fade"
  | "fade-up"
  | "fade-down"
  | "slide-left"
  | "slide-right"
  | "scale-in"
  | "mask-reveal"
  | "stagger"
  | "line-reveal";

interface ScrollRevealProps {
  children: React.ReactNode;
  variant?: ScrollRevealVariant;
  duration?: number;
  delay?: number;
  distance?: number;
  easing?: string;
  threshold?: number;
  rootMargin?: string;
  once?: boolean;
  stagger?: number;
  disabled?: boolean;
  className?: string;
}

export function ScrollReveal({
  children,
  variant = "fade-up",
  duration,
  delay = 0,
  distance,
  easing = "cubic-bezier(0.16, 1, 0.3, 1)",
  threshold = scrollMotionConfig.reveal.threshold,
  rootMargin = scrollMotionConfig.reveal.rootMargin,
  once = scrollMotionConfig.reveal.once,
  stagger = 0,
  disabled = false,
  className = "",
}: ScrollRevealProps) {
  const ref = useRef<HTMLDivElement>(null);
  const { reducedMotion } = useInteractionPreferences();
  const [phase, setPhase] = useState<"ssr" | "armed" | "revealed">("ssr");
  const [isMobile, setIsMobile] = useState(false);

  useEffect(() => {
    setIsMobile(window.innerWidth < 768);
  }, []);

  const isDisabled =
    disabled ||
    !scrollMotionConfig.enabled ||
    (scrollMotionConfig.respectReducedMotion && reducedMotion);

  useEffect(() => {
    const el = ref.current;
    if (!el || isDisabled) {
      setPhase("revealed");
      return;
    }

    const rect = el.getBoundingClientRect();
    // Hızlı kaydırma, ilk ekranda görünürlük veya anchor hedefi durumunda hemen göster
    if (rect.top < window.innerHeight * 0.96 || window.location.hash) {
      setPhase("revealed");
      return;
    }

    setPhase("armed");

    let safetyTimer: ReturnType<typeof setTimeout> | null = setTimeout(() => {
      setPhase("revealed");
    }, 2200);

    const observer = new IntersectionObserver(
      ([entry]) => {
        if (!entry) return;
        if (entry.isIntersecting || entry.boundingClientRect.top < window.innerHeight) {
          setPhase("revealed");
          if (safetyTimer) {
            clearTimeout(safetyTimer);
            safetyTimer = null;
          }
          if (once) {
            observer.disconnect();
          }
        } else if (!once) {
          setPhase("armed");
        }
      },
      { threshold, rootMargin },
    );

    observer.observe(el);

    return () => {
      observer.disconnect();
      if (safetyTimer) clearTimeout(safetyTimer);
    };
  }, [isDisabled, threshold, rootMargin, once]);

  const resolvedDuration =
    duration ??
    (isMobile
      ? scrollMotionConfig.reveal.mobileDuration
      : scrollMotionConfig.reveal.desktopDuration);

  const resolvedDistance =
    distance ??
    (isMobile
      ? scrollMotionConfig.reveal.mobileDistance
      : scrollMotionConfig.reveal.desktopDistance);

  const effectiveDelay = Math.min(
    delay + stagger,
    scrollMotionConfig.stagger.maximumDelay,
  );

  const getHiddenTransform = (): string => {
    switch (variant) {
      case "fade":
        return "none";
      case "fade-down":
        return `translate3d(0, -${resolvedDistance}px, 0)`;
      case "slide-left":
        return `translate3d(${resolvedDistance}px, 0, 0)`;
      case "slide-right":
        return `translate3d(-${resolvedDistance}px, 0, 0)`;
      case "scale-in":
        return `translate3d(0, ${Math.min(resolvedDistance, 20)}px, 0) scale(0.985)`;
      case "line-reveal":
        return "scaleX(0)";
      case "mask-reveal":
      case "fade-up":
      case "stagger":
      default:
        return `translate3d(0, ${resolvedDistance}px, 0)`;
    }
  };

  const style: CSSProperties =
    phase === "ssr" || isDisabled
      ? {}
      : phase === "armed"
        ? {
            opacity: 0,
            transform: getHiddenTransform(),
            transformOrigin:
              variant === "line-reveal" ? "left center" : undefined,
          }
        : {
            opacity: 1,
            transform: variant === "line-reveal" ? "scaleX(1)" : "none",
            transformOrigin:
              variant === "line-reveal" ? "left center" : undefined,
            transition: `opacity ${resolvedDuration}ms ${easing} ${effectiveDelay}ms, transform ${resolvedDuration}ms ${easing} ${effectiveDelay}ms`,
          };

  return (
    <div
      ref={ref}
      style={style}
      onFocusCapture={() => setPhase("revealed")}
      className={`${variant === "mask-reveal" ? "overflow-hidden" : ""} ${className}`}
    >
      {children}
    </div>
  );
}
