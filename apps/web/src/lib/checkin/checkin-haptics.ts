import type { CheckInOutcomeCode } from "@/types/checkin-admin";

export function isVibrationSupported(): boolean {
  return (
    typeof navigator !== "undefined" &&
    typeof navigator.vibrate === "function"
  );
}

export function triggerCheckInVibration(outcome: CheckInOutcomeCode): void {
  if (!isVibrationSupported()) return;
  if (
    typeof document !== "undefined" &&
    document.visibilityState === "hidden"
  ) {
    return;
  }

  try {
    switch (outcome) {
      case "SUCCESS":
        navigator.vibrate(100);
        break;
      case "ALREADY_CHECKED_IN":
      case "WRONG_EVENT":
        navigator.vibrate([80, 80, 80]);
        break;
      case "INVALID_TICKET":
      case "CANCELLED_REGISTRATION":
        navigator.vibrate(300);
        break;
      case "NETWORK_ERROR":
      case "UNAUTHORIZED":
      case "VALIDATION_ERROR":
      default:
        break;
    }
  } catch {
    // Titreşim hatası yoklama işlemini engellememelidir
  }
}

export function cancelCheckInVibration(): void {
  if (!isVibrationSupported()) return;
  try {
    navigator.vibrate(0);
  } catch {
    // yoksay
  }
}
