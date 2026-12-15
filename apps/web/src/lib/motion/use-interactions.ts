"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { microInteractionConfig } from "./interaction-config";

export interface InteractionPreferences {
  reducedMotion: boolean;
  finePointer: boolean;
}

export function useInteractionPreferences(): InteractionPreferences {
  const [prefs, setPrefs] = useState<InteractionPreferences>({
    reducedMotion: false,
    finePointer: false,
  });

  useEffect(() => {
    const reducedQuery = window.matchMedia("(prefers-reduced-motion: reduce)");
    const pointerQuery = window.matchMedia(
      "(hover: hover) and (pointer: fine)",
    );

    function sync() {
      setPrefs({
        reducedMotion: reducedQuery.matches,
        finePointer: pointerQuery.matches,
      });
    }

    sync();
    reducedQuery.addEventListener("change", sync);
    pointerQuery.addEventListener("change", sync);

    return () => {
      reducedQuery.removeEventListener("change", sync);
      pointerQuery.removeEventListener("change", sync);
    };
  }, []);

  return prefs;
}

export function useNavbarScrollState(
  threshold = microInteractionConfig.navbar.scrollThreshold,
  hysteresis = microInteractionConfig.navbar.hysteresis,
): boolean {
  const [scrolled, setScrolled] = useState(false);

  useEffect(() => {
    if (!microInteractionConfig.navbar.dynamicScroll) {
      return;
    }

    let rafId: number | null = null;
    const exitThreshold = Math.max(0, threshold - hysteresis);

    function evaluate() {
      rafId = null;
      const y = window.scrollY;
      setScrolled((prev) => {
        if (!prev && y >= threshold) return true;
        if (prev && y <= exitThreshold) return false;
        return prev;
      });
    }

    function onScroll() {
      if (rafId === null) {
        rafId = window.requestAnimationFrame(evaluate);
      }
    }

    evaluate();
    window.addEventListener("scroll", onScroll, { passive: true });

    return () => {
      window.removeEventListener("scroll", onScroll);
      if (rafId !== null) {
        window.cancelAnimationFrame(rafId);
      }
    };
  }, [threshold, hysteresis]);

  return scrolled;
}

export interface RippleInstance {
  id: number;
  x: number;
  y: number;
  size: number;
}

export function useButtonRipple(
  enabled: boolean,
  duration = microInteractionConfig.ripple.duration,
  maxRipples = microInteractionConfig.ripple.maxRipples,
) {
  const [ripples, setRipples] = useState<RippleInstance[]>([]);
  const nextIdRef = useRef(0);
  const timersRef = useRef<ReturnType<typeof setTimeout>[]>([]);

  useEffect(() => {
    return () => {
      timersRef.current.forEach((t) => clearTimeout(t));
      timersRef.current = [];
    };
  }, []);

  const triggerRipple = useCallback(
    (rect: DOMRect, clientX?: number, clientY?: number) => {
      if (!enabled) return;

      const size = Math.max(rect.width, rect.height) * 2;
      const x =
        clientX !== undefined && clientX > 0
          ? clientX - rect.left
          : rect.width / 2;
      const y =
        clientY !== undefined && clientY > 0
          ? clientY - rect.top
          : rect.height / 2;

      const id = nextIdRef.current++;
      setRipples((prev) => [...prev.slice(-(maxRipples - 1)), { id, x, y, size }]);

      const timer = setTimeout(() => {
        setRipples((prev) => prev.filter((item) => item.id !== id));
      }, duration);
      timersRef.current.push(timer);
    },
    [enabled, duration, maxRipples],
  );

  return { ripples, triggerRipple };
}
