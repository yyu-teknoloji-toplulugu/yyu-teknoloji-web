"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import type { CheckInSubmissionSource } from "@/hooks/use-check-in-controller";
import type { CheckInOutcomeCode, CheckInResult } from "@/types/checkin-admin";

export interface SessionActivityItem {
  id: string;
  outcome: CheckInOutcomeCode;
  label: string;
  source: CheckInSubmissionSource;
  timestamp: string;
}

export interface CheckInSessionStats {
  sessionStartedAt: string | null;
  totalVerificationAttempts: number;
  successfulCheckIns: number;
  duplicateCheckIns: number;
  invalidTickets: number;
  wrongEventTickets: number;
  cancelledRegistrations: number;
  uncertainNetworkResults: number;
  cameraAttempts: number;
  manualAttempts: number;
  lastSuccessfulCheckInAt: string | null;
  recentActivity: SessionActivityItem[];
}

export const INITIAL_SESSION_STATS: CheckInSessionStats = {
  sessionStartedAt: null,
  totalVerificationAttempts: 0,
  successfulCheckIns: 0,
  duplicateCheckIns: 0,
  invalidTickets: 0,
  wrongEventTickets: 0,
  cancelledRegistrations: 0,
  uncertainNetworkResults: 0,
  cameraAttempts: 0,
  manualAttempts: 0,
  lastSuccessfulCheckInAt: null,
  recentActivity: [],
};

const MAX_RECENT_ACTIVITY = 10;

function getActivityLabel(outcome: CheckInOutcomeCode): string {
  switch (outcome) {
    case "SUCCESS":
      return "Giriş onaylandı";
    case "ALREADY_CHECKED_IN":
      return "Daha önce kullanılmış bilet";
    case "INVALID_TICKET":
      return "Geçersiz bilet";
    case "WRONG_EVENT":
      return "Yanlış etkinlik bileti";
    case "CANCELLED_REGISTRATION":
      return "İptal edilmiş kayıt";
    case "NETWORK_ERROR":
      return "Sonuç doğrulanamadı";
    case "UNAUTHORIZED":
      return "Yetki / oturum hatası";
    case "VALIDATION_ERROR":
    default:
      return "Doğrulama hatası";
  }
}

export function reduceSessionStats(
  prev: CheckInSessionStats,
  result: CheckInResult,
  source: CheckInSubmissionSource,
  nowIso: string,
  activityId: string,
): CheckInSessionStats {
  if (result.outcome === "UNAUTHORIZED" || result.outcome === "VALIDATION_ERROR") {
    return prev;
  }

  const next: CheckInSessionStats = {
    ...prev,
    sessionStartedAt: prev.sessionStartedAt ?? nowIso,
    totalVerificationAttempts: prev.totalVerificationAttempts + 1,
    cameraAttempts: prev.cameraAttempts + (source === "CAMERA" ? 1 : 0),
    manualAttempts: prev.manualAttempts + (source === "MANUAL" ? 1 : 0),
    recentActivity: [
      {
        id: activityId,
        outcome: result.outcome,
        label: getActivityLabel(result.outcome),
        source,
        timestamp: nowIso,
      },
      ...prev.recentActivity,
    ].slice(0, MAX_RECENT_ACTIVITY),
  };

  switch (result.outcome) {
    case "SUCCESS":
      next.successfulCheckIns += 1;
      next.lastSuccessfulCheckInAt = nowIso;
      break;
    case "ALREADY_CHECKED_IN":
      next.duplicateCheckIns += 1;
      break;
    case "INVALID_TICKET":
      next.invalidTickets += 1;
      break;
    case "WRONG_EVENT":
      next.wrongEventTickets += 1;
      break;
    case "CANCELLED_REGISTRATION":
      next.cancelledRegistrations += 1;
      break;
    case "NETWORK_ERROR":
      next.uncertainNetworkResults += 1;
      break;
  }

  return next;
}

export function useCheckInSessionStats(options: {
  eventId: string;
  operatorId?: string | null;
  isDemo?: boolean;
}) {
  const { eventId, operatorId = null, isDemo = false } = options;
  const [stats, setStats] = useState<CheckInSessionStats>(INITIAL_SESSION_STATS);
  const lastRecordedResultRef = useRef<CheckInResult | null>(null);
  const activitySeqRef = useRef(0);

  // Etkinlik, operatör veya demo/gerçek mod değiştiğinde oturum istatistiklerini izole et
  useEffect(() => {
    lastRecordedResultRef.current = null;
    setStats(INITIAL_SESSION_STATS);
  }, [eventId, operatorId, isDemo]);

  const startSessionIfNeeded = useCallback(() => {
    setStats((prev) => {
      if (prev.sessionStartedAt) return prev;
      return {
        ...prev,
        sessionStartedAt: new Date().toISOString(),
      };
    });
  }, []);

  const recordVerificationResult = useCallback(
    (result: CheckInResult, source: CheckInSubmissionSource) => {
      if (lastRecordedResultRef.current === result) return;
      lastRecordedResultRef.current = result;

      const nowIso = new Date().toISOString();
      activitySeqRef.current += 1;
      const activityId = `act-${activitySeqRef.current}`;

      setStats((prev) =>
        reduceSessionStats(prev, result, source, nowIso, activityId),
      );
    },
    [],
  );

  const resetStats = useCallback(() => {
    lastRecordedResultRef.current = null;
    setStats(INITIAL_SESSION_STATS);
  }, []);

  return {
    stats,
    startSessionIfNeeded,
    recordVerificationResult,
    resetStats,
  };
}
