"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import {
  hasCameraMediaSupport,
  isSecureCameraContext,
  mapCameraError,
} from "@/lib/checkin/camera-errors";
import { PREFERRED_VIDEO_CONSTRAINTS } from "@/lib/checkin/scanner-config";
import type { ScannerState } from "@/types/checkin-admin";

export interface SafeCameraDevice {
  deviceId: string;
  label: string;
}

interface ExtendedCapabilities extends MediaTrackCapabilities {
  torch?: boolean;
  focusMode?: string[];
  exposureMode?: string[];
}

export interface UseCameraStreamResult {
  videoRef: React.RefObject<HTMLVideoElement | null>;
  cameraState: Extract<
    ScannerState,
    | "IDLE"
    | "REQUESTING_PERMISSION"
    | "CAMERA_READY"
    | "CAMERA_ERROR"
    | "PERMISSION_DENIED"
    | "STOPPED"
  >;
  errorMessage: string | null;
  devices: SafeCameraDevice[];
  activeDeviceIndex: number;
  torchSupported: boolean;
  torchEnabled: boolean;
  isSwitching: boolean;
  isMirrored: boolean;
  startCamera: (overrideDeviceId?: string) => Promise<boolean>;
  stopCamera: () => void;
  switchCamera: () => Promise<boolean>;
  toggleTorch: () => Promise<void>;
}

function stopMediaStreamTracks(stream: MediaStream | null): void {
  if (!stream) return;
  for (const track of stream.getTracks()) {
    try {
      track.stop();
    } catch {
      // yoksay
    }
  }
}

export function useCameraStream(options: {
  enabled: boolean;
  onCameraStopped?: () => void;
}): UseCameraStreamResult {
  const { enabled, onCameraStopped } = options;
  const videoRef = useRef<HTMLVideoElement | null>(null);
  const streamRef = useRef<MediaStream | null>(null);
  const requestEpochRef = useRef(0);
  const isSwitchingRef = useRef(false);
  const mountedRef = useRef(true);
  const onCameraStoppedRef = useRef(onCameraStopped);

  useEffect(() => {
    onCameraStoppedRef.current = onCameraStopped;
  }, [onCameraStopped]);

  const [cameraState, setCameraState] =
    useState<UseCameraStreamResult["cameraState"]>("IDLE");
  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  const [devices, setDevices] = useState<SafeCameraDevice[]>([]);
  const [activeDeviceIndex, setActiveDeviceIndex] = useState(0);
  const [torchSupported, setTorchSupported] = useState(false);
  const [torchEnabled, setTorchEnabled] = useState(false);
  const [isSwitching, setIsSwitching] = useState(false);
  const [isMirrored, setIsMirrored] = useState(false);

  const refreshDevices = useCallback(async (activeTrack?: MediaStreamTrack) => {
    if (!navigator.mediaDevices?.enumerateDevices) return;
    try {
      const all = await navigator.mediaDevices.enumerateDevices();
      const videoInputs = all
        .filter((d) => d.kind === "videoinput")
        .map((d, idx) => ({
          deviceId: d.deviceId,
          label: d.label.trim() || `Kamera ${idx + 1}`,
        }));

      if (!mountedRef.current) return;
      setDevices(videoInputs);

      const activeId = activeTrack?.getSettings().deviceId;
      if (activeId) {
        const idx = videoInputs.findIndex((d) => d.deviceId === activeId);
        if (idx >= 0) setActiveDeviceIndex(idx);
      }
    } catch {
      // enumerateDevices hatası kamera akışını engellemez
    }
  }, []);

  const releaseCurrentStream = useCallback(async () => {
    const stream = streamRef.current;
    streamRef.current = null;

    if (stream) {
      const videoTrack = stream.getVideoTracks()[0];
      if (videoTrack) {
        try {
          const caps = videoTrack.getCapabilities?.() as
            | ExtendedCapabilities
            | undefined;
          if (caps?.torch) {
            await videoTrack.applyConstraints({
              advanced: [{ torch: false } as MediaTrackConstraintSet],
            });
          }
        } catch {
          // torch kapatma başarısızsa devam et
        }
      }
      stopMediaStreamTracks(stream);
    }

    if (videoRef.current) {
      try {
        videoRef.current.pause();
        videoRef.current.srcObject = null;
      } catch {
        // yoksay
      }
    }

    if (mountedRef.current) {
      setTorchSupported(false);
      setTorchEnabled(false);
      setIsMirrored(false);
    }
  }, []);

  const stopCamera = useCallback(() => {
    requestEpochRef.current += 1;
    void releaseCurrentStream();
    if (mountedRef.current) {
      setErrorMessage(null);
      setCameraState("STOPPED");
    }
    onCameraStoppedRef.current?.();
  }, [releaseCurrentStream]);

  const startCamera = useCallback(
    async (overrideDeviceId?: string): Promise<boolean> => {
      if (!enabled) {
        setErrorMessage("Bu işlem için yetkiniz bulunmuyor.");
        setCameraState("CAMERA_ERROR");
        return false;
      }

      if (!isSecureCameraContext()) {
        setErrorMessage("Kamera için güvenli bağlantı gerekiyor.");
        setCameraState("CAMERA_ERROR");
        return false;
      }

      if (!hasCameraMediaSupport()) {
        setErrorMessage("Tarayıcınız kamera ile QR taramayı desteklemiyor.");
        setCameraState("CAMERA_ERROR");
        return false;
      }

      const epoch = ++requestEpochRef.current;
      await releaseCurrentStream();

      if (!mountedRef.current || requestEpochRef.current !== epoch) {
        return false;
      }

      setErrorMessage(null);
      setCameraState("REQUESTING_PERMISSION");

      const primaryConstraints: MediaStreamConstraints = {
        audio: false,
        video: overrideDeviceId
          ? {
              ...PREFERRED_VIDEO_CONSTRAINTS,
              facingMode: undefined,
              deviceId: { exact: overrideDeviceId },
            }
          : PREFERRED_VIDEO_CONSTRAINTS,
      };

      let stream: MediaStream;
      try {
        stream = await navigator.mediaDevices.getUserMedia(primaryConstraints);
      } catch (err) {
        const isConstraintErr =
          err instanceof Error &&
          (err.name === "OverconstrainedError" ||
            err.name === "ConstraintNotSatisfiedError");

        if (!isConstraintErr) {
          if (mountedRef.current && requestEpochRef.current === epoch) {
            const mapped = mapCameraError(err);
            setErrorMessage(mapped.message);
            setCameraState(mapped.state);
          }
          return false;
        }

        try {
          stream = await navigator.mediaDevices.getUserMedia({
            audio: false,
            video: overrideDeviceId
              ? { deviceId: { exact: overrideDeviceId } }
              : true,
          });
        } catch (fallbackErr) {
          if (mountedRef.current && requestEpochRef.current === epoch) {
            const mapped = mapCameraError(fallbackErr);
            setErrorMessage(mapped.message);
            setCameraState(mapped.state);
          }
          return false;
        }
      }

      // Kullanıcı izin beklerken ayrıldıysa dönen akışı hemen serbest bırak
      if (!mountedRef.current || requestEpochRef.current !== epoch) {
        stopMediaStreamTracks(stream);
        return false;
      }

      streamRef.current = stream;
      const videoEl = videoRef.current;
      if (videoEl) {
        videoEl.srcObject = stream;
        try {
          await new Promise<void>((resolve) => {
            if (videoEl.readyState >= 1 && videoEl.videoWidth > 0) {
              resolve();
              return;
            }
            const onReady = () => {
              videoEl.removeEventListener("loadedmetadata", onReady);
              resolve();
            };
            videoEl.addEventListener("loadedmetadata", onReady, { once: true });
            window.setTimeout(resolve, 1500);
          });
          await videoEl.play();
        } catch {
          // autoplay kısıtı olursa videoRef üzerinden tekrar denenir
        }
      }

      if (!mountedRef.current || requestEpochRef.current !== epoch) {
        stopMediaStreamTracks(stream);
        return false;
      }

      const track = stream.getVideoTracks()[0];
      const settings = track?.getSettings?.();
      const caps = track?.getCapabilities?.() as
        | ExtendedCapabilities
        | undefined;

      // Destekleniyorsa sürekli otomatik odak ve pozlama kısıtlarını uygula
      if (track && caps && typeof track.applyConstraints === "function") {
        const advanced: Record<string, unknown>[] = [];
        if (Array.isArray(caps.focusMode) && caps.focusMode.includes("continuous")) {
          advanced.push({ focusMode: "continuous" });
        }
        if (
          Array.isArray(caps.exposureMode) &&
          caps.exposureMode.includes("continuous")
        ) {
          advanced.push({ exposureMode: "continuous" });
        }
        if (advanced.length > 0) {
          void track
            .applyConstraints({
              advanced: advanced as MediaTrackConstraintSet[],
            })
            .catch(() => {
              // Gelişmiş kısıt başarısız olursa mevcut kamera akışını koru
            });
        }
      }

      if (track) {
        track.addEventListener(
          "ended",
          () => {
            if (!mountedRef.current || streamRef.current !== stream) return;
            void releaseCurrentStream();
            setErrorMessage("Kamera bağlantısı kesildi. Kullanılabilir kamera bulunamadı.");
            setCameraState("CAMERA_ERROR");
          },
          { once: true },
        );
      }

      setTorchSupported(Boolean(caps?.torch));
      setTorchEnabled(false);
      setIsMirrored(settings?.facingMode === "user");
      setCameraState("CAMERA_READY");
      void refreshDevices(track);

      return true;
    },
    [enabled, releaseCurrentStream, refreshDevices],
  );

  const switchCamera = useCallback(async (): Promise<boolean> => {
    if (isSwitchingRef.current || devices.length < 2) return false;
    isSwitchingRef.current = true;
    setIsSwitching(true);

    try {
      const nextIndex = (activeDeviceIndex + 1) % devices.length;
      const nextDevice = devices[nextIndex];
      if (!nextDevice) return false;
      const ok = await startCamera(nextDevice.deviceId);
      if (ok && mountedRef.current) {
        setActiveDeviceIndex(nextIndex);
      }
      return ok;
    } finally {
      isSwitchingRef.current = false;
      if (mountedRef.current) {
        setIsSwitching(false);
      }
    }
  }, [devices, activeDeviceIndex, startCamera]);

  const toggleTorch = useCallback(async (): Promise<void> => {
    const track = streamRef.current?.getVideoTracks()[0];
    if (!track || !torchSupported) return;

    const nextTorch = !torchEnabled;
    try {
      await track.applyConstraints({
        advanced: [{ torch: nextTorch } as MediaTrackConstraintSet],
      });
      if (mountedRef.current) {
        setTorchEnabled(nextTorch);
      }
    } catch {
      if (mountedRef.current) {
        setTorchEnabled(false);
      }
    }
  }, [torchSupported, torchEnabled]);

  useEffect(() => {
    mountedRef.current = true;

    const handleVisibilityChange = () => {
      if (document.hidden && streamRef.current) {
        stopCamera();
      }
    };

    const handleDeviceChange = () => {
      if (streamRef.current) {
        void refreshDevices(streamRef.current.getVideoTracks()[0]);
      }
    };

    document.addEventListener("visibilitychange", handleVisibilityChange);
    navigator.mediaDevices?.addEventListener?.(
      "devicechange",
      handleDeviceChange,
    );

    return () => {
      mountedRef.current = false;
      requestEpochRef.current += 1;
      document.removeEventListener("visibilitychange", handleVisibilityChange);
      navigator.mediaDevices?.removeEventListener?.(
        "devicechange",
        handleDeviceChange,
      );
      void releaseCurrentStream();
    };
  }, [releaseCurrentStream, refreshDevices, stopCamera]);

  return {
    videoRef,
    cameraState,
    errorMessage,
    devices,
    activeDeviceIndex,
    torchSupported,
    torchEnabled,
    isSwitching,
    isMirrored,
    startCamera,
    stopCamera,
    switchCamera,
    toggleTorch,
  };
}
