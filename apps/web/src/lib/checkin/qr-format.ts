import { validateQrTokenInput } from "@/lib/api/admin-checkin";

export type LocalQrValidationStatus =
  | "VALID_FORMATTED"
  | "VALID_RAW_TOKEN"
  | "EVENT_MISMATCH"
  | "INVALID_FORMAT";

export interface LocalQrValidationResult {
  valid: boolean;
  status: LocalQrValidationStatus;
  formatLabel: string;
  guidanceMessage: string;
}

const HEX_RAW_TOKEN_REGEX = /^[a-f0-9]{48}$/i;
const HEX_FORMATTED_TOKEN_REGEX = /^[a-f0-9]{16,128}$/i;

export function validateDecodedQrStructure(
  rawText: string,
  selectedEventId: string,
): LocalQrValidationResult {
  const trimmed = rawText.trim();

  if (trimmed.length === 0) {
    return {
      valid: false,
      status: "INVALID_FORMAT",
      formatLabel: "Boş Bilet Kodu",
      guidanceMessage: "Lütfen bilet kodunu girin.",
    };
  }

  if (trimmed.includes("://") || /^https?:/i.test(trimmed)) {
    return {
      valid: false,
      status: "INVALID_FORMAT",
      formatLabel: "Desteklenmeyen URL",
      guidanceMessage: "Bilet kodu geçerli formatta değil.",
    };
  }

  if (trimmed.startsWith("YYU-EVT:")) {
    const fullErr = validateQrTokenInput(trimmed);
    const parts = trimmed.split(":");
    const embeddedEventId = parts[1]?.trim() ?? "";
    const tokenPart = parts[2]?.trim() ?? "";

    if (
      fullErr ||
      parts.length !== 3 ||
      !embeddedEventId ||
      !tokenPart ||
      !HEX_FORMATTED_TOKEN_REGEX.test(tokenPart)
    ) {
      return {
        valid: false,
        status: "INVALID_FORMAT",
        formatLabel: "Bozuk YYÜ Bilet Formatı",
        guidanceMessage: "Bilet kodu geçerli formatta değil.",
      };
    }

    const tokenErr = validateQrTokenInput(tokenPart);
    if (tokenErr) {
      return {
        valid: false,
        status: "INVALID_FORMAT",
        formatLabel: "Geçersiz Bilet Token Uzunluğu",
        guidanceMessage: tokenErr,
      };
    }

    if (embeddedEventId !== selectedEventId) {
      return {
        valid: false,
        status: "EVENT_MISMATCH",
        formatLabel: "Farklı Etkinlik Bileti",
        guidanceMessage:
          "Bu QR bilet seçili etkinliğe ait görünmüyor. Lütfen doğru etkinlik biletini okutun.",
      };
    }

    return {
      valid: true,
      status: "VALID_FORMATTED",
      formatLabel: "YYÜ Etkinlik Bileti (YYU-EVT)",
      guidanceMessage:
        "Bilet kodu algılandı. Katılım doğrulaması henüz yapılmadı (Faz 04).",
    };
  }

  const rawErr = validateQrTokenInput(trimmed);
  if (rawErr || /\s/.test(trimmed) || !HEX_RAW_TOKEN_REGEX.test(trimmed)) {
    return {
      valid: false,
      status: "INVALID_FORMAT",
      formatLabel: "Desteklenmeyen QR İçeriği",
      guidanceMessage: "Bilet kodu geçerli formatta değil.",
    };
  }

  return {
    valid: true,
    status: "VALID_RAW_TOKEN",
    formatLabel: "Ham Bilet Kodu",
    guidanceMessage:
      "Bilet kodu algılandı. Katılım doğrulaması henüz yapılmadı (Faz 04).",
  };
}
