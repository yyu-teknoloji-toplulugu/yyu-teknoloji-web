"use client";

import { useCallback, useEffect, useState } from "react";
import type { SoundVolumeLevel } from "@/lib/checkin/checkin-sound-effects";

export const SCANNER_PREFERENCES_STORAGE_KEY = "yyu-checkin-preferences-v1";

export interface ScannerPreferences {
  soundEnabled: boolean;
  vibrationEnabled: boolean;
  soundVolume: SoundVolumeLevel;
}

const DEFAULT_PREFERENCES: ScannerPreferences = {
  soundEnabled: false,
  vibrationEnabled: false,
  soundVolume: "medium",
};

function parseStoredPreferences(raw: string | null): ScannerPreferences {
  if (!raw) return DEFAULT_PREFERENCES;
  try {
    const parsed = JSON.parse(raw) as Partial<ScannerPreferences>;
    const soundVolume: SoundVolumeLevel =
      parsed.soundVolume === "low" ||
      parsed.soundVolume === "medium" ||
      parsed.soundVolume === "high"
        ? parsed.soundVolume
        : "medium";
    return {
      soundEnabled: Boolean(parsed.soundEnabled),
      vibrationEnabled: Boolean(parsed.vibrationEnabled),
      soundVolume,
    };
  } catch {
    return DEFAULT_PREFERENCES;
  }
}

export function useScannerPreferences() {
  const [preferences, setPreferences] =
    useState<ScannerPreferences>(DEFAULT_PREFERENCES);
  const [hydrated, setHydrated] = useState(false);

  useEffect(() => {
    try {
      const stored = window.localStorage.getItem(
        SCANNER_PREFERENCES_STORAGE_KEY,
      );
      setPreferences(parseStoredPreferences(stored));
    } catch {
      // Depolama erişilemiyorsa varsayılanlarla devam et
    } finally {
      setHydrated(true);
    }
  }, []);

  const updatePreferences = useCallback(
    (updater: (prev: ScannerPreferences) => ScannerPreferences) => {
      setPreferences((prev) => {
        const next = updater(prev);
        try {
          window.localStorage.setItem(
            SCANNER_PREFERENCES_STORAGE_KEY,
            JSON.stringify(next),
          );
        } catch {
          // Depolama yazılamazsa sessizce geç
        }
        return next;
      });
    },
    [],
  );

  const setSoundEnabled = useCallback(
    (enabled: boolean) => {
      updatePreferences((prev) => ({ ...prev, soundEnabled: enabled }));
    },
    [updatePreferences],
  );

  const setVibrationEnabled = useCallback(
    (enabled: boolean) => {
      updatePreferences((prev) => ({ ...prev, vibrationEnabled: enabled }));
    },
    [updatePreferences],
  );

  const setSoundVolume = useCallback(
    (soundVolume: SoundVolumeLevel) => {
      updatePreferences((prev) => ({ ...prev, soundVolume }));
    },
    [updatePreferences],
  );

  return {
    preferences,
    hydrated,
    setSoundEnabled,
    setVibrationEnabled,
    setSoundVolume,
  };
}
