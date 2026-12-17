"use client";

import { useEffect, useRef } from "react";
import type { ScannerPreferences } from "@/hooks/use-scanner-preferences";
import {
  cancelCheckInVibration,
  triggerCheckInVibration,
} from "@/lib/checkin/checkin-haptics";
import { playCheckInSound } from "@/lib/checkin/checkin-sound-effects";
import type { CheckInResult } from "@/types/checkin-admin";

export function useCheckInFeedback(options: {
  checkInResult: CheckInResult | null;
  isProcessing: boolean;
  preferences: ScannerPreferences;
}) {
  const { checkInResult, isProcessing, preferences } = options;
  const lastTriggeredResultRef = useRef<CheckInResult | null>(null);

  useEffect(() => {
    if (isProcessing || !checkInResult) {
      if (!checkInResult) {
        lastTriggeredResultRef.current = null;
      }
      return;
    }

    // Aynı sonuç nesnesi için geri bildirimi yalnızca bir kez tetikle
    if (lastTriggeredResultRef.current === checkInResult) return;
    lastTriggeredResultRef.current = checkInResult;

    if (preferences.soundEnabled) {
      void playCheckInSound(checkInResult.outcome, preferences.soundVolume);
    }

    if (preferences.vibrationEnabled) {
      triggerCheckInVibration(checkInResult.outcome);
    }
  }, [checkInResult, isProcessing, preferences]);

  useEffect(() => {
    return () => {
      cancelCheckInVibration();
    };
  }, []);
}
