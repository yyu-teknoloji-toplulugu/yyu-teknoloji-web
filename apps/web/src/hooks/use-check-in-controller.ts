"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { useAdminAuth } from "@/components/admin/admin-auth-provider";
import { useCameraStream } from "@/hooks/use-camera-stream";
import { useCheckInSessionStats } from "@/hooks/use-check-in-session-stats";
import { useQrScanner } from "@/hooks/use-qr-scanner";
import { hasPermission } from "@/lib/admin/permissions";
import { checkInParticipant } from "@/lib/api/admin-checkin";
import { validateDecodedQrStructure } from "@/lib/checkin/qr-format";
import type { CheckInResult, ScannerState } from "@/types/checkin-admin";

export type CheckInSubmissionSource = "CAMERA" | "MANUAL";

const RESULT_AUTO_CLEAR_MS = 45000;

export function useCheckInController(options: {
  eventId: string;
  eventStatus: string;
  enableLiveCamera: boolean;
}) {
  const { eventId, eventStatus, enableLiveCamera } = options;
  const { session } = useAdminAuth();

  const [isPaused, setIsPaused] = useState(false);
  const [isManualOpen, setIsManualOpen] = useState(false);
  const [isStatsDrawerOpen, setIsStatsDrawerOpen] = useState(false);
  const [isProcessing, setIsProcessing] = useState(false);
  const [checkInResult, setCheckInResult] = useState<CheckInResult | null>(
    null,
  );
  const [isParticipantMasked, setIsParticipantMasked] = useState(false);

  const targetFrameRef = useRef<HTMLDivElement | null>(null);
  const isSubmittingRef = useRef(false);
  const controllerEpochRef = useRef(0);

  const isAuthorizedForCheckIn =
    Boolean(session) &&
    hasPermission(session?.user.role, "events:checkin") &&
    eventStatus !== "CANCELLED";

  const isAuthorizedForCamera = enableLiveCamera && isAuthorizedForCheckIn;

  const {
    stats: sessionStats,
    startSessionIfNeeded,
    recordVerificationResult,
    resetStats: resetSessionStats,
  } = useCheckInSessionStats({
    eventId,
    operatorId: session?.user.id ?? null,
    isDemo: Boolean(session?.isDemo),
  });

  const {
    videoRef,
    cameraState,
    errorMessage: cameraErrorMessage,
    devices,
    torchSupported,
    torchEnabled,
    isSwitching,
    isMirrored,
    startCamera,
    stopCamera,
    switchCamera,
    toggleTorch,
  } = useCameraStream({
    enabled: isAuthorizedForCamera,
    onCameraStopped: () => {
      setIsPaused(false);
    },
  });

  const isCameraActive = cameraState === "CAMERA_READY";

  const submitCheckInCandidate = useCallback(
    async (
      rawValue: string,
      source: CheckInSubmissionSource,
    ): Promise<CheckInResult | null> => {
      if (isSubmittingRef.current) return null;
      if (source === "CAMERA" && !enableLiveCamera) return null;

      if (!session || !hasPermission(session.user.role, "events:checkin")) {
        const unauthResult: CheckInResult = {
          ok: false,
          outcome: "UNAUTHORIZED",
          message: "Oturumunuz sona erdi veya yetkiniz bulunmuyor.",
          isMockData: false,
        };
        setCheckInResult(unauthResult);
        return unauthResult;
      }

      if (eventStatus === "CANCELLED") {
        const cancelledEventResult: CheckInResult = {
          ok: false,
          outcome: "VALIDATION_ERROR",
          message: "İptal edilmiş etkinlik için yoklama alınamaz.",
          isMockData: Boolean(session.isDemo),
        };
        setCheckInResult(cancelledEventResult);
        return cancelledEventResult;
      }

      const trimmed = rawValue.trim();
      const validation = validateDecodedQrStructure(trimmed, eventId);
      if (!validation.valid) {
        const invalidResult: CheckInResult = {
          ok: false,
          outcome:
            validation.status === "EVENT_MISMATCH"
              ? "WRONG_EVENT"
              : "INVALID_TICKET",
          message: validation.guidanceMessage,
          isMockData: Boolean(session.isDemo),
        };
        setCheckInResult(invalidResult);
        recordVerificationResult(invalidResult, source);
        return invalidResult;
      }

      isSubmittingRef.current = true;
      setIsProcessing(true);
      const epoch = controllerEpochRef.current;

      try {
        const result = await checkInParticipant({
          role: session.user.role,
          isDemo: session.isDemo,
          accessToken: session.accessToken,
          eventId,
          qrToken: trimmed,
        });

        if (controllerEpochRef.current !== epoch) return null;
        setCheckInResult(result);
        recordVerificationResult(result, source);

        if (result.outcome === "UNAUTHORIZED") {
          stopCamera();
        }
        return result;
      } finally {
        if (controllerEpochRef.current === epoch) {
          isSubmittingRef.current = false;
          setIsProcessing(false);
        }
      }
    },
    [
      enableLiveCamera,
      eventId,
      eventStatus,
      recordVerificationResult,
      session,
      stopCamera,
    ],
  );

  const handleCandidateDetected = useCallback(
    async (rawToken: string) => {
      if (!enableLiveCamera || isSubmittingRef.current || isManualOpen) return;
      await submitCheckInCandidate(rawToken, "CAMERA");
    },
    [enableLiveCamera, isManualOpen, submitCheckInCandidate],
  );

  const {
    decoderEngine,
    decoderError,
    guidanceMessage,
    detectedSummary,
    clearDetection,
    resetAllTemporaryState,
  } = useQrScanner({
    videoRef,
    targetFrameRef,
    eventId,
    isCameraActive,
    isPaused: isPaused || isManualOpen || isStatsDrawerOpen,
    isLocked:
      isProcessing ||
      Boolean(checkInResult) ||
      isManualOpen ||
      isStatsDrawerOpen,
    isMirrored,
    onCandidateDetected: (rawToken) => {
      void handleCandidateDetected(rawToken);
    },
  });

  // Sekme arka plana alındığında taramayı duraklat (geri dönüldüğünde açık devam et)
  useEffect(() => {
    if (!enableLiveCamera) return;
    const handleVisibility = () => {
      if (document.hidden && isCameraActive) {
        setIsPaused(true);
      }
    };
    document.addEventListener("visibilitychange", handleVisibility);
    return () =>
      document.removeEventListener("visibilitychange", handleVisibility);
  }, [enableLiveCamera, isCameraActive]);

  // Etkinlik değiştiğinde tüm geçici veriyi ve aktif işlemleri sıfırla
  useEffect(() => {
    controllerEpochRef.current += 1;
    isSubmittingRef.current = false;
    setIsProcessing(false);
    setCheckInResult(null);
    setIsParticipantMasked(false);
    setIsPaused(false);
    setIsManualOpen(false);
    resetAllTemporaryState();
  }, [eventId, resetAllTemporaryState]);

  // Oturum kapanırsa veya yetki kaybedilirse kamerayı ve hassas sonucu temizle
  useEffect(() => {
    if (!enableLiveCamera) return;
    if (!session || !hasPermission(session.user.role, "events:checkin")) {
      controllerEpochRef.current += 1;
      isSubmittingRef.current = false;
      setIsProcessing(false);
      setCheckInResult(null);
      setIsParticipantMasked(false);
      setIsManualOpen(false);
      stopCamera();
      resetAllTemporaryState();
    }
  }, [enableLiveCamera, session, stopCamera, resetAllTemporaryState]);

  // Hareketsizlik sonrası katılımcı detaylarını gizle; sonucu operatör onayı olmadan kapatma
  useEffect(() => {
    setIsParticipantMasked(false);
    if (!checkInResult?.data?.attendee) return;
    const timer = window.setTimeout(() => {
      setIsParticipantMasked(true);
    }, RESULT_AUTO_CLEAR_MS);
    return () => window.clearTimeout(timer);
  }, [checkInResult]);

  const handleStartCamera = useCallback(() => {
    if (!isAuthorizedForCamera) return;
    startSessionIfNeeded();
    setIsPaused(false);
    setCheckInResult(null);
    setIsParticipantMasked(false);
    resetAllTemporaryState();
    void startCamera();
  }, [
    isAuthorizedForCamera,
    resetAllTemporaryState,
    startCamera,
    startSessionIfNeeded,
  ]);

  const handleSetManualOpen = useCallback(
    (open: boolean) => {
      if (open) {
        startSessionIfNeeded();
      }
      setIsManualOpen(open);
    },
    [startSessionIfNeeded],
  );

  const handlePauseOrResume = useCallback(() => {
    if (isProcessing) return;
    setIsPaused((prev) => !prev);
  }, [isProcessing]);

  const handleStopCamera = useCallback(() => {
    controllerEpochRef.current += 1;
    isSubmittingRef.current = false;
    setIsProcessing(false);
    setCheckInResult(null);
    setIsParticipantMasked(false);
    stopCamera();
    resetAllTemporaryState();
  }, [stopCamera, resetAllTemporaryState]);

  const handleSwitchCamera = useCallback(() => {
    if (isProcessing) return;
    setCheckInResult(null);
    setIsParticipantMasked(false);
    clearDetection();
    void switchCamera();
  }, [isProcessing, clearDetection, switchCamera]);

  const handleResetForNextScan = useCallback(() => {
    if (isProcessing) return;
    setCheckInResult(null);
    setIsParticipantMasked(false);
    clearDetection();
  }, [isProcessing, clearDetection]);

  const effectiveState: ScannerState = (() => {
    if (decoderError) return "CAMERA_ERROR";
    if (isProcessing) return "PROCESSING";
    if (checkInResult) {
      switch (checkInResult.outcome) {
        case "SUCCESS":
          return "SUCCESS";
        case "ALREADY_CHECKED_IN":
          return "ALREADY_CHECKED_IN";
        case "WRONG_EVENT":
          return "WRONG_EVENT";
        case "CANCELLED_REGISTRATION":
          return "CANCELLED_REGISTRATION";
        case "NETWORK_ERROR":
          return "NETWORK_ERROR";
        case "UNAUTHORIZED":
          return "UNAUTHORIZED";
        case "VALIDATION_ERROR":
          return "VALIDATION_ERROR";
        default:
          return "INVALID_TICKET";
      }
    }
    if (cameraState === "CAMERA_READY") {
      if (detectedSummary) return "QR_DETECTED";
      return isPaused ? "PAUSED" : "SCANNING";
    }
    return cameraState;
  })();

  return {
    videoRef,
    targetFrameRef,
    effectiveState,
    isCameraActive,
    isPaused,
    isManualOpen,
    setIsManualOpen: handleSetManualOpen,
    isStatsDrawerOpen,
    setIsStatsDrawerOpen,
    isProcessing,
    isAuthorizedForCamera,
    isAuthorizedForCheckIn,
    isDemoMode: Boolean(session?.isDemo),
    sessionStats,
    resetSessionStats,
    cameraErrorMessage: decoderError ?? cameraErrorMessage,
    devices,
    torchSupported,
    torchEnabled,
    isSwitching,
    isMirrored,
    decoderEngine,
    guidanceMessage,
    checkInResult,
    isParticipantMasked,
    submitCheckInCandidate,
    handleStartCamera,
    handlePauseOrResume,
    handleStopCamera,
    handleSwitchCamera,
    handleToggleTorch: toggleTorch,
    handleResetForNextScan,
  };
}
