"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import {
  createQrDecoderSession,
  type QrDecoderEngine,
  type QrDecoderSession,
} from "@/lib/checkin/qr-decoder";
import {
  validateDecodedQrStructure,
  type LocalQrValidationResult,
} from "@/lib/checkin/qr-format";
import {
  calculateQrSourceCrop,
  type QrSourceCrop,
} from "@/lib/checkin/qr-geometry";
import {
  DUPLICATE_SCAN_COOLDOWN_MS,
  SCAN_INTERVAL_MS,
} from "@/lib/checkin/scanner-config";

export interface DetectedQrSummary {
  validation: LocalQrValidationResult;
  engine: QrDecoderEngine;
  detectedAtIso: string;
}

interface UseQrScannerOptions {
  videoRef: React.RefObject<HTMLVideoElement | null>;
  targetFrameRef?: React.RefObject<HTMLDivElement | null>;
  eventId: string;
  isCameraActive: boolean;
  isPaused: boolean;
  isLocked?: boolean;
  isMirrored?: boolean;
  onCandidateDetected?: (
    rawToken: string,
    summary: DetectedQrSummary,
  ) => void;
}

export function useQrScanner(options: UseQrScannerOptions) {
  const {
    videoRef,
    targetFrameRef,
    eventId,
    isCameraActive,
    isPaused,
    isLocked = false,
    isMirrored = false,
    onCandidateDetected,
  } = options;

  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const decoderRef = useRef<QrDecoderSession | null>(null);
  const isDecodingRef = useRef(false);
  const processingLockRef = useRef(false);
  const cachedCropRef = useRef<QrSourceCrop | null>(null);
  const adaptiveIntervalRef = useRef<number>(SCAN_INTERVAL_MS);
  const lastScannedRef = useRef<{
    value: string;
    timestamp: number;
    leftFrameSinceLast: boolean;
  } | null>(null);
  const onCandidateDetectedRef = useRef(onCandidateDetected);

  useEffect(() => {
    onCandidateDetectedRef.current = onCandidateDetected;
  }, [onCandidateDetected]);

  const [decoderEngine, setDecoderEngine] = useState<QrDecoderEngine | null>(
    null,
  );
  const [decoderError, setDecoderError] = useState<string | null>(null);
  const [guidanceMessage, setGuidanceMessage] = useState<string | null>(null);
  const [detectedSummary, setDetectedSummary] =
    useState<DetectedQrSummary | null>(null);

  const clearDetection = useCallback(() => {
    processingLockRef.current = false;
    setDetectedSummary(null);
    setGuidanceMessage(null);
  }, []);

  const resetAllTemporaryState = useCallback(() => {
    processingLockRef.current = false;
    lastScannedRef.current = null;
    setDetectedSummary(null);
    setGuidanceMessage(null);
    setDecoderError(null);
  }, []);

  useEffect(() => {
    resetAllTemporaryState();
  }, [eventId, resetAllTemporaryState]);

  useEffect(() => {
    if (!isCameraActive) {
      processingLockRef.current = false;
      lastScannedRef.current = null;
      return;
    }

    let cancelled = false;

    async function initDecoder() {
      if (decoderRef.current) {
        if (!cancelled) {
          setDecoderEngine(decoderRef.current.engine);
          setDecoderError(null);
        }
        return;
      }

      try {
        const session = await createQrDecoderSession();
        if (!cancelled) {
          decoderRef.current = session;
          setDecoderEngine(session.engine);
          setDecoderError(null);
        }
      } catch (err) {
        if (!cancelled) {
          setDecoderError(
            err instanceof Error
              ? err.message
              : "QR okuma bileşeni başlatılamadı.",
          );
        }
      }
    }

    void initDecoder();
    return () => {
      cancelled = true;
    };
  }, [isCameraActive]);

  // Geometri değişimlerinde kırpma bölgesini yeniden hesapla (her karede DOM ölçümü yapma)
  const refreshCropGeometry = useCallback(() => {
    const video = videoRef.current;
    if (!video || video.videoWidth <= 0 || video.videoHeight <= 0) {
      cachedCropRef.current = null;
      return;
    }
    const videoRect = video.getBoundingClientRect();
    const targetRect = targetFrameRef?.current?.getBoundingClientRect() ?? null;
    cachedCropRef.current = calculateQrSourceCrop({
      videoWidth: video.videoWidth,
      videoHeight: video.videoHeight,
      videoRect,
      targetRect,
      isMirrored,
    });
  }, [videoRef, targetFrameRef, isMirrored]);

  useEffect(() => {
    if (!isCameraActive) {
      cachedCropRef.current = null;
      return;
    }

    refreshCropGeometry();

    const video = videoRef.current;
    const target = targetFrameRef?.current;
    const observer =
      typeof ResizeObserver !== "undefined"
        ? new ResizeObserver(() => refreshCropGeometry())
        : null;

    if (observer) {
      if (video) observer.observe(video);
      if (target) observer.observe(target);
    }

    const onEvent = () => refreshCropGeometry();
    video?.addEventListener("loadedmetadata", onEvent);
    video?.addEventListener("resize", onEvent);
    window.addEventListener("resize", onEvent);
    window.addEventListener("orientationchange", onEvent);

    return () => {
      observer?.disconnect();
      video?.removeEventListener("loadedmetadata", onEvent);
      video?.removeEventListener("resize", onEvent);
      window.removeEventListener("resize", onEvent);
      window.removeEventListener("orientationchange", onEvent);
    };
  }, [isCameraActive, refreshCropGeometry, videoRef, targetFrameRef]);

  useEffect(() => {
    if (
      !isCameraActive ||
      isPaused ||
      isLocked ||
      detectedSummary ||
      decoderError
    ) {
      return;
    }

    let cancelled = false;
    let timeoutId: number | null = null;
    let vfcId: number | null = null;

    const videoWithVfc = videoRef.current as
      | (HTMLVideoElement & {
          requestVideoFrameCallback?: (cb: () => void) => number;
          cancelVideoFrameCallback?: (id: number) => void;
        })
      | null;

    const scheduleNext = () => {
      if (cancelled) return;
      const delay = adaptiveIntervalRef.current;
      timeoutId = window.setTimeout(() => {
        if (cancelled) return;
        if (
          videoWithVfc &&
          typeof videoWithVfc.requestVideoFrameCallback === "function"
        ) {
          vfcId = videoWithVfc.requestVideoFrameCallback(() => {
            void runDecodeCycle();
          });
        } else {
          void runDecodeCycle();
        }
      }, delay);
    };

    const runDecodeCycle = async () => {
      if (cancelled) return;
      if (
        document.hidden ||
        isDecodingRef.current ||
        processingLockRef.current ||
        !decoderRef.current
      ) {
        scheduleNext();
        return;
      }

      const video = videoRef.current;
      if (
        !video ||
        video.readyState < 2 ||
        video.videoWidth <= 0 ||
        video.videoHeight <= 0
      ) {
        scheduleNext();
        return;
      }

      isDecodingRef.current = true;
      const t0 = performance.now();
      try {
        if (!canvasRef.current) {
          canvasRef.current = document.createElement("canvas");
        }
        const canvas = canvasRef.current;
        const vw = video.videoWidth;
        const vh = video.videoHeight;

        if (!cachedCropRef.current) {
          refreshCropGeometry();
        }
        const crop =
          cachedCropRef.current ??
          calculateQrSourceCrop({ videoWidth: vw, videoHeight: vh });

        const targetSize = Math.max(160, Math.min(480, Math.max(crop.sw, crop.sh)));
        if (canvas.width !== targetSize || canvas.height !== targetSize) {
          canvas.width = targetSize;
          canvas.height = targetSize;
        }

        const ctx = canvas.getContext("2d", { willReadFrequently: true });
        if (!ctx) return;

        ctx.drawImage(
          video,
          crop.sx,
          crop.sy,
          crop.sw,
          crop.sh,
          0,
          0,
          targetSize,
          targetSize,
        );

        const outcome = await decoderRef.current.decodeFrame(canvas);

        // Çözümleme süresine göre uyarlanabilir tarama aralığı (4–12 fps)
        const elapsed = performance.now() - t0;
        if (elapsed > 65) {
          adaptiveIntervalRef.current = 200; // düşük performanslı mobil (~5 fps)
        } else if (elapsed > 30) {
          adaptiveIntervalRef.current = 125; // standart mobil (~8 fps)
        } else {
          adaptiveIntervalRef.current = 95; // hızlı masaüstü/modern mobil (~10.5 fps)
        }

        if (outcome.kind === "multiple") {
          setGuidanceMessage("Lütfen çerçeveye yalnızca bir QR kod yerleştirin.");
          return;
        }

        if (outcome.kind !== "decoded" || !outcome.text) {
          // Sabit duran QR kod çerçeveden çıktıysa bir sonraki okumaya izin ver
          if (lastScannedRef.current) {
            lastScannedRef.current.leftFrameSinceLast = true;
          }
          return;
        }

        const now = Date.now();
        const prev = lastScannedRef.current;
        if (prev && prev.value === outcome.text) {
          const withinCooldown = now - prev.timestamp < DUPLICATE_SCAN_COOLDOWN_MS;
          if (!prev.leftFrameSinceLast || withinCooldown) {
            return;
          }
        }

        processingLockRef.current = true;
        lastScannedRef.current = {
          value: outcome.text,
          timestamp: now,
          leftFrameSinceLast: false,
        };

        const validation = validateDecodedQrStructure(outcome.text, eventId);
        const summary: DetectedQrSummary = {
          validation,
          engine: outcome.engine,
          detectedAtIso: new Date().toISOString(),
        };

        setGuidanceMessage(null);
        setDetectedSummary(summary);
        onCandidateDetectedRef.current?.(outcome.text, summary);
      } finally {
        isDecodingRef.current = false;
        scheduleNext();
      }
    };

    scheduleNext();

    return () => {
      cancelled = true;
      if (timeoutId !== null) {
        window.clearTimeout(timeoutId);
      }
      if (
        vfcId !== null &&
        videoWithVfc &&
        typeof videoWithVfc.cancelVideoFrameCallback === "function"
      ) {
        videoWithVfc.cancelVideoFrameCallback(vfcId);
      }
    };
  }, [
    isCameraActive,
    isPaused,
    isLocked,
    detectedSummary,
    decoderError,
    eventId,
    videoRef,
    refreshCropGeometry,
  ]);

  useEffect(() => {
    return () => {
      decoderRef.current = null;
      canvasRef.current = null;
    };
  }, []);

  return {
    decoderEngine,
    decoderError,
    guidanceMessage,
    detectedSummary,
    clearDetection,
    resetAllTemporaryState,
  };
}
