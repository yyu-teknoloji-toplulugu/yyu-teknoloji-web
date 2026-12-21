"use client";

import { useCallback, useEffect, useState } from "react";
import {
  type BackgroundQuality,
  technologyBackgroundConfig,
} from "./background-config";
import { useInteractionPreferences } from "./use-interactions";

export type ResolvedQuality = "high" | "medium" | "low" | "reduced";

export function useBackgroundQuality(
  overrideQuality: BackgroundQuality = technologyBackgroundConfig.quality,
  forcedReducedMotion = false,
): {
  quality: ResolvedQuality;
  viewportBucket: "desktop" | "tablet" | "mobile";
  finePointer: boolean;
} {
  const { reducedMotion, finePointer } = useInteractionPreferences();
  const [viewportBucket, setViewportBucket] = useState<
    "desktop" | "tablet" | "mobile"
  >("mobile");
  const [lowHardware, setLowHardware] = useState(false);
  const [constrainedNetwork, setConstrainedNetwork] = useState(false);

  useEffect(() => {
    function syncViewport() {
      const w = window.innerWidth;
      if (w < 768) setViewportBucket("mobile");
      else if (w < 1024) setViewportBucket("tablet");
      else setViewportBucket("desktop");
    }

    syncViewport();
    window.addEventListener("resize", syncViewport, { passive: true });

    if (
      typeof navigator !== "undefined" &&
      typeof navigator.hardwareConcurrency === "number" &&
      navigator.hardwareConcurrency <= 4
    ) {
      setLowHardware(true);
    }

    const connection = (
      navigator as Navigator & {
        connection?: { saveData?: boolean; effectiveType?: string };
      }
    ).connection;
    if (
      connection?.saveData ||
      connection?.effectiveType === "slow-2g" ||
      connection?.effectiveType === "2g"
    ) {
      setConstrainedNetwork(true);
    }

    return () => window.removeEventListener("resize", syncViewport);
  }, []);

  if (
    forcedReducedMotion ||
    constrainedNetwork ||
    (technologyBackgroundConfig.respectReducedMotion && reducedMotion) ||
    overrideQuality === "reduced"
  ) {
    return { quality: "reduced", viewportBucket, finePointer };
  }

  if (overrideQuality !== "auto") {
    return { quality: overrideQuality, viewportBucket, finePointer };
  }

  if (viewportBucket === "mobile") {
    return { quality: "low", viewportBucket, finePointer };
  }

  if (viewportBucket === "tablet" || lowHardware) {
    return { quality: "medium", viewportBucket, finePointer };
  }

  return { quality: "high", viewportBucket, finePointer };
}

export function useBackgroundUserPause() {
  const [pausedByUser, setPausedByUser] = useState(false);

  useEffect(() => {
    try {
      const saved = window.localStorage.getItem(
        technologyBackgroundConfig.storageKey,
      );
      if (saved === "1") {
        setPausedByUser(true);
      }
    } catch {
      // localStorage erişilemezse sessizce devam et
    }
  }, []);

  const togglePause = useCallback(() => {
    setPausedByUser((prev) => {
      const next = !prev;
      try {
        window.localStorage.setItem(
          technologyBackgroundConfig.storageKey,
          next ? "1" : "0",
        );
      } catch {
        // sessizce geç
      }
      return next;
    });
  }, []);

  return { pausedByUser, togglePause };
}
