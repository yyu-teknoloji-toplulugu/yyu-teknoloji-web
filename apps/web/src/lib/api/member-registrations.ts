import { ApiClientError, apiRequest } from "@/lib/api/client";
import type { AuthSession } from "@/types/admin";

/**
 * Backend `POST /api/v1/events/:id/register` artık `Membership.status === ACTIVE`
 * ve onaylı topluluk üyeliği doğrulamasını uygulamaktadır.
 */
export const APPROVED_MEMBERSHIP_BACKEND_VERIFIED = true;

export type MemberRegistrationStatus =
  | "REGISTERED"
  | "ATTENDED"
  | "CANCELLED";

export interface MemberRegistrationItem {
  id: string;
  eventId?: string;
  status: MemberRegistrationStatus;
  qrPayload?: string | null;
  checkedInAt?: string | null;
  createdAt: string;
  event?: {
    id: string;
    title: string;
    slug: string;
    startsAt: string;
    endsAt?: string | null;
    location: string;
    status?: string;
    coverImageUrl?: string | null;
  };
}

export interface RegistrationEligibility {
  eligible: boolean;
  reason?: string;
  existingRegistration?: MemberRegistrationItem;
}

export function mapRegistrationError(error: unknown): {
  statusCode: number;
  message: string;
} {
  if (error instanceof ApiClientError) {
    switch (error.statusCode) {
      case 401:
        return {
          statusCode: 401,
          message: "Oturumunuz sona erdi. Lütfen tekrar giriş yapın.",
        };
      case 403:
        return {
          statusCode: 403,
          message:
            "Etkinliğe katılmak için onaylı topluluk üyeliğiniz bulunmalıdır.",
        };
      case 409:
        return {
          statusCode: 409,
          message: "Bu etkinliğe zaten kayıtlısınız.",
        };
      case 404:
        return {
          statusCode: 404,
          message: "Etkinlik bulunamadı.",
        };
      case 400: {
        const lower = error.message.toLocaleLowerCase("tr-TR");
        if (lower.includes("kontenjan")) {
          return {
            statusCode: 400,
            message: "Etkinlik kontenjanı dolmuştur.",
          };
        }
        if (lower.includes("kapalı")) {
          return {
            statusCode: 400,
            message: "Bu etkinlik için kayıtlar kapalıdır.",
          };
        }
        return {
          statusCode: 400,
          message: "Etkinlik kaydı şu anda oluşturulamadı.",
        };
      }
      case 500:
      case 502:
      case 503:
      case 504:
        return {
          statusCode: error.statusCode,
          message: "İşlem şu anda gerçekleştirilemiyor.",
        };
      case 0:
        return {
          statusCode: 0,
          message: "Bağlantınızı kontrol ederek tekrar deneyin.",
        };
      default:
        return {
          statusCode: error.statusCode,
          message: "İşlem şu anda gerçekleştirilemiyor.",
        };
    }
  }

  return {
    statusCode: 0,
    message: "Bağlantınızı kontrol ederek tekrar deneyin.",
  };
}

export async function fetchMyRegistrations(
  accessToken: string,
  signal?: AbortSignal,
): Promise<MemberRegistrationItem[]> {
  const { data } = await apiRequest<
    MemberRegistrationItem[] | { items?: MemberRegistrationItem[] }
  >("/me/registrations", {
    method: "GET",
    accessToken,
    signal,
  });

  if (Array.isArray(data)) return data;
  return data?.items ?? [];
}

export async function registerMemberForEvent(
  eventId: string,
  accessToken: string,
): Promise<MemberRegistrationItem> {
  if (!APPROVED_MEMBERSHIP_BACKEND_VERIFIED) {
    throw new Error(
      "Etkinlik kaydı, backend onaylı üyelik doğrulaması tamamlanana kadar devre dışıdır.",
    );
  }

  const { data } = await apiRequest<MemberRegistrationItem>(
    `/events/${encodeURIComponent(eventId)}/register`,
    {
      method: "POST",
      accessToken,
      body: {},
    },
  );
  return data;
}

export async function cancelMyRegistration(
  registrationId: string,
  accessToken: string,
): Promise<MemberRegistrationItem | null> {
  try {
    const { data } = await apiRequest<MemberRegistrationItem | null>(
      `/me/registrations/${encodeURIComponent(registrationId)}`,
      {
        method: "DELETE",
        accessToken,
      },
    );
    return data ?? null;
  } catch (error) {
    if (error instanceof ApiClientError) {
      if (
        error.statusCode === 404 ||
        error.statusCode === 405 ||
        error.statusCode === 501
      ) {
        throw new ApiClientError(
          "Bilet iptali servisi (DELETE /me/registrations/:id) henüz backend tarafında aktif değil veya kayıt bulunamadı.",
          error.statusCode,
        );
      }
      throw error;
    }
    throw new ApiClientError(
      "Bilet iptali sırasında beklenmeyen bir hata oluştu. Lütfen tekrar deneyin.",
      503,
    );
  }
}

export function checkRegistrationEligibility(
  session: AuthSession | null,
  registrations: MemberRegistrationItem[],
  eventId: string,
): RegistrationEligibility {
  if (!session) {
    return {
      eligible: false,
      reason: "Etkinliğe kayıt olmak için üye girişi yapmanız gerekiyor.",
    };
  }

  const existing = registrations.find(
    (r) => (r.eventId ?? r.event?.id) === eventId && r.status !== "CANCELLED",
  );
  if (existing) {
    return {
      eligible: false,
      reason: "Bu etkinliğe zaten kayıtlısınız.",
      existingRegistration: existing,
    };
  }

  if (!APPROVED_MEMBERSHIP_BACKEND_VERIFIED) {
    return {
      eligible: false,
      reason:
        "Etkinlik kaydı yalnızca onaylı topluluk üyelerine açılmak üzere backend doğrulaması beklemektedir.",
    };
  }

  if (
    session.user.membershipStatus !== undefined &&
    session.user.membershipStatus !== "ACTIVE"
  ) {
    return {
      eligible: false,
      reason:
        "Etkinliğe katılmak için onaylı ve aktif topluluk üyeliğiniz bulunmalıdır.",
    };
  }

  return { eligible: true };
}
