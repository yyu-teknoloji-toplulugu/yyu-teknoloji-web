import { hasPermission } from "@/lib/admin/permissions";
import { IS_DEMO_AUTH_ENABLED } from "@/lib/api/auth";
import { ApiClientError, apiRequest } from "@/lib/api/client";
import type { UserRole } from "@/types/admin";
import type {
  CheckInOutcomeCode,
  CheckInResponse,
  CheckInResult,
} from "@/types/checkin-admin";

const MIN_QR_TOKEN_LENGTH = 16;
const MAX_QR_TOKEN_LENGTH = 200;

export function validateQrTokenInput(rawInput: string): string | null {
  const trimmed = rawInput.trim();
  if (trimmed.length < MIN_QR_TOKEN_LENGTH) {
    return "QR bilet kodu en az 16 karakter olmalıdır.";
  }
  if (trimmed.length > MAX_QR_TOKEN_LENGTH) {
    return "QR bilet kodu 200 karakteri aşamaz.";
  }
  return null;
}

function isValidCheckInResponse(
  data: CheckInResponse | null | undefined,
): data is CheckInResponse {
  return Boolean(
    data &&
      data.status === "ATTENDED" &&
      typeof data.alreadyCheckedIn === "boolean" &&
      data.attendee &&
      typeof data.attendee.fullName === "string" &&
      data.attendee.fullName.trim().length > 0,
  );
}

function mapCheckInError(error: ApiClientError): {
  outcome: CheckInOutcomeCode;
  message: string;
} {
  const msg = error.message.toLocaleLowerCase("tr");

  if (error.statusCode === 401) {
    return {
      outcome: "UNAUTHORIZED",
      message: "Oturum süreniz doldu. Lütfen tekrar giriş yapın.",
    };
  }
  if (error.statusCode === 403) {
    return {
      outcome: "UNAUTHORIZED",
      message: "QR check-in işlemi için yetkiniz bulunmuyor.",
    };
  }
  if (error.statusCode === 404) {
    if (msg.includes("geçersiz qr") || msg.includes("bilet")) {
      return {
        outcome: "INVALID_TICKET",
        message: "Bu QR koduna ait geçerli bir etkinlik kaydı bulunamadı.",
      };
    }
    return {
      outcome: "NETWORK_ERROR",
      message:
        "İşlem sonucu doğrulanamadı. Doğrulama servisine şu anda ulaşılamıyor.",
    };
  }
  if (error.statusCode === 400 || error.statusCode === 422 || error.statusCode === 409) {
    if (msg.includes("seçili etkinliğe ait değildir")) {
      return {
        outcome: "WRONG_EVENT",
        message:
          "Bu bilet seçili etkinliğe ait değil. Lütfen doğru etkinliğin biletini okutun.",
      };
    }
    if (msg.includes("iptal edilmiştir")) {
      return {
        outcome: "CANCELLED_REGISTRATION",
        message: "Bu etkinliğe ait katılımcı kaydı iptal edilmiştir.",
      };
    }
    if (msg.includes("geçersiz qr")) {
      return {
        outcome: "INVALID_TICKET",
        message: "Bu QR koduna ait geçerli bir etkinlik kaydı bulunamadı.",
      };
    }
    return {
      outcome: "VALIDATION_ERROR",
      message: error.message,
    };
  }
  if (error.statusCode === 429) {
    return {
      outcome: "NETWORK_ERROR",
      message: "Çok fazla istek gönderildi. Lütfen birkaç saniye bekleyip tekrar okutun.",
    };
  }
  if (
    error.statusCode === 500 ||
    error.statusCode === 503 ||
    error.statusCode === 504
  ) {
    return {
      outcome: "NETWORK_ERROR",
      message:
        "Bağlantı kesilmiş olabilir. Katılım durumunu kontrol etmek için bileti yeniden okutun.",
    };
  }

  return {
    outcome: "NETWORK_ERROR",
    message:
      "Bağlantı kesilmiş olabilir. Katılım durumunu kontrol etmek için bileti yeniden okutun.",
  };
}

function simulateDemoCheckIn(qrToken: string): CheckInResult {
  const normalized = qrToken.trim();
  const nowIso = new Date().toISOString();

  if (normalized.includes("ALREADY")) {
    return {
      ok: true,
      outcome: "ALREADY_CHECKED_IN",
      message: "Bu katılımcının yoklaması daha önce alınmıştır.",
      isMockData: true,
      data: {
        alreadyCheckedIn: true,
        status: "ATTENDED",
        checkedInAt: nowIso,
        attendee: {
          id: "demo-attendee-1",
          fullName: "Demo Katılımcı (Tekrar)",
          email: "de***@example.invalid",
          department: "Bilgisayar Mühendisliği",
          studentNumber: null,
        },
      },
    };
  }

  if (normalized.includes("WRONG")) {
    return {
      ok: false,
      outcome: "WRONG_EVENT",
      message:
        "Bu bilet seçili etkinliğe ait değil. Lütfen doğru etkinliğin biletini okutun.",
      isMockData: true,
    };
  }

  if (normalized.includes("CANCEL")) {
    return {
      ok: false,
      outcome: "CANCELLED_REGISTRATION",
      message: "Bu etkinliğe ait katılımcı kaydı iptal edilmiştir.",
      isMockData: true,
    };
  }

  if (normalized.includes("INVALID")) {
    return {
      ok: false,
      outcome: "INVALID_TICKET",
      message: "Bu QR koduna ait geçerli bir etkinlik kaydı bulunamadı.",
      isMockData: true,
    };
  }

  return {
    ok: true,
    outcome: "SUCCESS",
    message: "Katılım kaydı başarıyla oluşturuldu.",
    isMockData: true,
    data: {
      alreadyCheckedIn: false,
      status: "ATTENDED",
      checkedInAt: nowIso,
      attendee: {
        id: "demo-attendee-2",
        fullName: "Demo Katılımcı",
        email: "de***@example.invalid",
        department: "Bilgisayar Programcılığı",
        studentNumber: null,
      },
    },
  };
}

export interface CheckInParticipantOptions {
  role: UserRole;
  isDemo: boolean;
  accessToken?: string;
  eventId: string;
  qrToken: string;
}

export async function checkInParticipant(
  options: CheckInParticipantOptions,
): Promise<CheckInResult> {
  const { role, isDemo, accessToken, eventId, qrToken } = options;

  if (!hasPermission(role, "events:checkin")) {
    return {
      ok: false,
      outcome: "UNAUTHORIZED",
      message: "QR check-in işlemi için yetkiniz bulunmuyor.",
      isMockData: false,
    };
  }

  const validationError = validateQrTokenInput(qrToken);
  if (validationError) {
    return {
      ok: false,
      outcome: "VALIDATION_ERROR",
      message: validationError,
      isMockData: isDemo && IS_DEMO_AUTH_ENABLED,
    };
  }

  if (isDemo && IS_DEMO_AUTH_ENABLED) {
    return simulateDemoCheckIn(qrToken);
  }

  if (!accessToken) {
    return {
      ok: false,
      outcome: "UNAUTHORIZED",
      message: "Oturum anahtarı bulunamadı. Lütfen yeniden giriş yapın.",
      isMockData: false,
    };
  }

  try {
    const { data } = await apiRequest<CheckInResponse>(
      `/admin/events/${encodeURIComponent(eventId)}/check-in`,
      {
        method: "POST",
        accessToken,
        body: { qrToken: qrToken.trim() },
      },
    );

    if (!isValidCheckInResponse(data)) {
      return {
        ok: false,
        outcome: "NETWORK_ERROR",
        message:
          "Sunucudan beklenen katılım doğrulama yanıtı alınamadı. Lütfen bileti yeniden okutun.",
        isMockData: false,
      };
    }

    const outcome: CheckInOutcomeCode = data.alreadyCheckedIn
      ? "ALREADY_CHECKED_IN"
      : "SUCCESS";

    return {
      ok: true,
      outcome,
      message: data.alreadyCheckedIn
        ? "Bu katılımcının yoklaması daha önce alınmıştır."
        : "Katılım kaydı başarıyla oluşturuldu.",
      data,
      isMockData: false,
    };
  } catch (error) {
    if (error instanceof ApiClientError) {
      const mapped = mapCheckInError(error);
      return {
        ok: false,
        outcome: mapped.outcome,
        message: mapped.message,
        isMockData: false,
      };
    }
    return {
      ok: false,
      outcome: "NETWORK_ERROR",
      message:
        "Bağlantı kesilmiş olabilir. Katılım durumunu kontrol etmek için bileti yeniden okutun.",
      isMockData: false,
    };
  }
}
