"use client";

import { useEffect } from "react";
import { scrollMotionConfig } from "./scroll-config";
import { useInteractionPreferences } from "./use-interactions";

/**
 * Görünür dekoratif arka plan katmanlarına hafif scroll parallax (--parallax-y) uygular.
 * Mobilde ve prefers-reduced-motion durumunda devre dışıdır.
 */
export function useScrollParallax(
  sectionRef: React.RefObject<HTMLElement | null>,
  targetRef: React.RefObject<HTMLElement | null>,
  maxMovementPx = scrollMotionConfig.parallax.maximumMovement,
  enabled = true,
) {
  const { reducedMotion } = useInteractionPreferences();

  useEffect(() => {
    const section = sectionRef.current;
    const target = targetRef.current;
    if (
      !section ||
      !target ||
      !enabled ||
      !scrollMotionConfig.enabled ||
      !scrollMotionConfig.parallax.enabled ||
      reducedMotion
    ) {
      if (target) {
        target.style.setProperty("--parallax-y", "0px");
      }
      return;
    }

    if (
      !scrollMotionConfig.parallax.mobileEnabled &&
      window.innerWidth < 1024
    ) {
      target.style.setProperty("--parallax-y", "0px");
      return;
    }

    let isVisible = false;
    let rafId: number | null = null;

    const update = () => {
      rafId = null;
      if (!isVisible) return;
      const rect = section.getBoundingClientRect();
      const vh = window.innerHeight || 1;
      const progress = Math.max(
        -1,
        Math.min(1, (rect.top + rect.height / 2 - vh / 2) / vh),
      );
      const offset = (-progress * maxMovementPx).toFixed(2);
      target.style.setProperty("--parallax-y", `${offset}px`);
    };

    const schedule = () => {
      if (rafId === null && isVisible) {
        rafId = window.requestAnimationFrame(update);
      }
    };

    const observer = new IntersectionObserver(
      ([entry]) => {
        isVisible = Boolean(entry?.isIntersecting);
        if (isVisible) schedule();
      },
      { threshold: 0 },
    );
    observer.observe(section);

    window.addEventListener("scroll", schedule, { passive: true });
    window.addEventListener("resize", schedule, { passive: true });

    return () => {
      observer.disconnect();
      window.removeEventListener("scroll", schedule);
      window.removeEventListener("resize", schedule);
      if (rafId !== null) window.cancelAnimationFrame(rafId);
    };
  }, [sectionRef, targetRef, maxMovementPx, enabled, reducedMotion]);
}
