import type { ScannerState } from "@/types/checkin-admin";

export interface MappedCameraError {
  state: Extract<ScannerState, "CAMERA_ERROR" | "PERMISSION_DENIED">;
  message: string;
}

export function isSecureCameraContext(): boolean {
  if (typeof window === "undefined") return false;
  if (window.isSecureContext) return true;
  const host = window.location.hostname;
  return host === "localhost" || host === "127.0.0.1";
}

export function hasCameraMediaSupport(): boolean {
  return (
    typeof navigator !== "undefined" &&
    typeof navigator.mediaDevices !== "undefined" &&
    typeof navigator.mediaDevices.getUserMedia === "function"
  );
}

export function mapCameraError(error: unknown): MappedCameraError {
  if (error instanceof DOMException || error instanceof Error) {
    switch (error.name) {
      case "NotAllowedError":
      case "PermissionDeniedError":
        return {
          state: "PERMISSION_DENIED",
          message:
            "Kamera erişimine izin verilmedi. Tarayıcı ayarlarından kamera iznini etkinleştirebilirsiniz.",
        };
      case "NotFoundError":
      case "DevicesNotFoundError":
        return {
          state: "CAMERA_ERROR",
          message: "Kullanılabilir kamera bulunamadı.",
        };
      case "NotReadableError":
      case "TrackStartError":
        return {
          state: "CAMERA_ERROR",
          message:
            "Kamera başka bir uygulama tarafından kullanılıyor olabilir.",
        };
      case "OverconstrainedError":
      case "ConstraintNotSatisfiedError":
        return {
          state: "CAMERA_ERROR",
          message: "Kameranız seçilen görüntü ayarlarını desteklemiyor.",
        };
      case "SecurityError":
        return {
          state: "CAMERA_ERROR",
          message: "Kamera erişimi güvenlik ayarları nedeniyle engellendi.",
        };
      default:
        break;
    }
  }

  return {
    state: "CAMERA_ERROR",
    message: "Kamera başlatılırken beklenmeyen bir hata oluştu.",
  };
}
